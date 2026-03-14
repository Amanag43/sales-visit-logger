import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { FormField } from './FormField';
import { colors, spacing, radii, outcomeColors } from '../utils/theme';
import { validateVisitForm, hasErrors, ValidationErrors } from '../utils/validation';
import { OutcomeStatus } from '../types';

const OUTCOME_OPTIONS: OutcomeStatus[] = [
  'follow-up needed',
  'deal closed',
  'no interest',
  'needs evaluation',
  'pending decision',
];

export interface VisitFormValues {
  customerName: string;
  contactPerson: string;
  location: string;
  visitDateTime: Date;
  rawNotes: string;
  outcomeStatus: OutcomeStatus | '';
  nextFollowUpDate?: Date;
}

interface VisitFormProps {
  initialValues?: Partial<VisitFormValues>;
  onSubmit: (values: VisitFormValues & { outcomeStatus: OutcomeStatus }) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

function parseDateTime(str: string): Date | null {
  const parts = str.split(' ');
  if (parts.length < 1) return null;
  const dateParts = parts[0].split('/');
  if (dateParts.length !== 3) return null;
  const [day, month, year] = dateParts.map(Number);
  let hours = 0, minutes = 0;
  if (parts[1]) {
    const timeParts = parts[1].split(':');
    hours = Number(timeParts[0]) || 0;
    minutes = Number(timeParts[1]) || 0;
  }
  const d = new Date(year, month - 1, day, hours, minutes);
  if (isNaN(d.getTime())) return null;
  return d;
}

function parseDate(str: string): Date | null {
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  const d = new Date(year, month - 1, day);
  if (isNaN(d.getTime())) return null;
  return d;
}

function formatForInput(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function formatDateForInput(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function VisitForm({ initialValues, onSubmit, submitLabel = 'SAVE VISIT', loading = false }: VisitFormProps) {
  const [values, setValues] = useState<VisitFormValues>({
    customerName: initialValues?.customerName ?? '',
    contactPerson: initialValues?.contactPerson ?? '',
    location: initialValues?.location ?? '',
    visitDateTime: initialValues?.visitDateTime ?? new Date(),
    rawNotes: initialValues?.rawNotes ?? '',
    outcomeStatus: initialValues?.outcomeStatus ?? '',
    nextFollowUpDate: initialValues?.nextFollowUpDate,
  });

  const [visitDateText, setVisitDateText] = useState(
    initialValues?.visitDateTime ? formatForInput(initialValues.visitDateTime) : formatForInput(new Date())
  );
  const [followUpDateText, setFollowUpDateText] = useState(
    initialValues?.nextFollowUpDate ? formatDateForInput(initialValues.nextFollowUpDate) : ''
  );

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showOutcomePicker, setShowOutcomePicker] = useState(false);

  const set = (key: keyof VisitFormValues, value: any) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = async () => {
    const parsedVisit = parseDateTime(visitDateText);
    if (!parsedVisit) {
      setErrors((e) => ({ ...e, visitDateTime: 'Use format DD/MM/YYYY HH:MM' }));
      return;
    }
    const updatedValues = { ...values, visitDateTime: parsedVisit };
    if (values.outcomeStatus === 'follow-up needed') {
      const parsedFollowUp = parseDate(followUpDateText);
      if (!parsedFollowUp) {
        setErrors((e) => ({ ...e, nextFollowUpDate: 'Use format DD/MM/YYYY' }));
        return;
      }
      updatedValues.nextFollowUpDate = parsedFollowUp;
    }
    const errs = validateVisitForm({
      customerName: updatedValues.customerName,
      contactPerson: updatedValues.contactPerson,
      location: updatedValues.location,
      visitDateTime: updatedValues.visitDateTime.toISOString(),
      rawNotes: updatedValues.rawNotes,
      outcomeStatus: updatedValues.outcomeStatus,
      nextFollowUpDate: updatedValues.nextFollowUpDate?.toISOString(),
    });
    if (hasErrors(errs)) { setErrors(errs); return; }
    await onSubmit({ ...updatedValues, outcomeStatus: updatedValues.outcomeStatus as OutcomeStatus });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>CUSTOMER INFO</Text>
        <FormField label="Customer Name" required value={values.customerName} onChangeText={(t) => set('customerName', t)} placeholder="e.g. Acme Corporation" error={errors.customerName} />
        <FormField label="Contact Person" required value={values.contactPerson} onChangeText={(t) => set('contactPerson', t)} placeholder="e.g. Jane Smith, VP Sales" error={errors.contactPerson} />
        <FormField label="Location" required value={values.location} onChangeText={(t) => set('location', t)} placeholder="e.g. 123 Main St, Chicago" error={errors.location} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>VISIT DETAILS</Text>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>VISIT DATE & TIME <Text style={styles.required}>*</Text></Text>
          <Text style={styles.hint}>Format: DD/MM/YYYY HH:MM  e.g. 14/03/2025 14:30</Text>
          <TextInput
            style={[styles.input, errors.visitDateTime ? styles.inputError : null]}
            value={visitDateText}
            onChangeText={(t) => { setVisitDateText(t); const p = parseDateTime(t); if (p) set('visitDateTime', p); }}
            placeholder="14/03/2025 14:30"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            selectionColor={colors.accent}
          />
          {errors.visitDateTime ? <Text style={styles.errorText}>{errors.visitDateTime}</Text> : null}
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>OUTCOME STATUS <Text style={styles.required}>*</Text></Text>
          <Pressable style={[styles.pickerBtn, errors.outcomeStatus ? styles.inputError : null]} onPress={() => setShowOutcomePicker(true)}>
            {values.outcomeStatus ? (
              <View style={styles.outcomeSelected}>
                <View style={[styles.outcomeDot, { backgroundColor: outcomeColors[values.outcomeStatus] ?? colors.textMuted }]} />
                <Text style={styles.pickerText}>{values.outcomeStatus}</Text>
              </View>
            ) : (
              <Text style={[styles.pickerText, { color: colors.textMuted }]}>Select outcome...</Text>
            )}
            <Text style={styles.pickerChevron}>›</Text>
          </Pressable>
          {errors.outcomeStatus ? <Text style={styles.errorText}>{errors.outcomeStatus}</Text> : null}
        </View>

        {values.outcomeStatus === 'follow-up needed' && (
          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>FOLLOW-UP DATE <Text style={styles.required}>*</Text></Text>
            <Text style={styles.hint}>Format: DD/MM/YYYY  e.g. 21/03/2025</Text>
            <TextInput
              style={[styles.input, errors.nextFollowUpDate ? styles.inputError : null]}
              value={followUpDateText}
              onChangeText={(t) => { setFollowUpDateText(t); const p = parseDate(t); if (p) set('nextFollowUpDate', p); }}
              placeholder="21/03/2025"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              selectionColor={colors.accent}
            />
            {errors.nextFollowUpDate ? <Text style={styles.errorText}>{errors.nextFollowUpDate}</Text> : null}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>MEETING NOTES</Text>
        <FormField label="Raw Meeting Notes" required value={values.rawNotes} onChangeText={(t) => set('rawNotes', t)} placeholder="Write everything that happened — objections, budget, timelines..." multiline numberOfLines={8} style={styles.notesInput} textAlignVertical="top" error={errors.rawNotes} hint={`${values.rawNotes.length} chars`} />
      </View>

      <Pressable style={({ pressed }) => [styles.submitBtn, pressed && styles.submitBtnPressed, loading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitBtnText}>{loading ? 'SAVING...' : submitLabel}</Text>
      </Pressable>

      <Modal visible={showOutcomePicker} transparent animationType="slide" onRequestClose={() => setShowOutcomePicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowOutcomePicker(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>SELECT OUTCOME</Text>
            {OUTCOME_OPTIONS.map((opt) => (
              <Pressable key={opt} style={({ pressed }) => [styles.outcomeOption, pressed && { backgroundColor: colors.bgCardHover }, values.outcomeStatus === opt && styles.outcomeOptionSelected]}
                onPress={() => { set('outcomeStatus', opt); if (opt !== 'follow-up needed') { set('nextFollowUpDate', undefined); setFollowUpDateText(''); } setShowOutcomePicker(false); }}>
                <View style={[styles.outcomeDot, { backgroundColor: outcomeColors[opt] }]} />
                <Text style={styles.outcomeOptionText}>{opt}</Text>
                {values.outcomeStatus === opt && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            ))}
            <Pressable style={styles.cancelOption} onPress={() => setShowOutcomePicker(false)}>
              <Text style={styles.cancelOptionText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 60 },
  section: { marginBottom: spacing.lg },
  sectionHeader: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: colors.textMuted, marginBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: spacing.sm },
  fieldWrapper: { marginBottom: spacing.md },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase', color: colors.textSecondary, marginBottom: 4 },
  required: { color: colors.accent },
  hint: { fontSize: 11, color: colors.textMuted, marginBottom: 6 },
  input: { backgroundColor: colors.bgInput, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15, color: colors.textPrimary },
  inputError: { borderColor: colors.statusFailed },
  errorText: { marginTop: 4, fontSize: 12, color: colors.statusFailed },
  pickerBtn: { backgroundColor: colors.bgInput, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm, paddingHorizontal: spacing.md, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickerText: { fontSize: 15, color: colors.textPrimary, flex: 1, textTransform: 'capitalize' },
  pickerChevron: { fontSize: 22, color: colors.textMuted },
  outcomeSelected: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  outcomeDot: { width: 8, height: 8, borderRadius: 4 },
  notesInput: { height: 160, paddingTop: 12 },
  submitBtn: { backgroundColor: colors.accent, borderRadius: radii.sm, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: spacing.md },
  submitBtnPressed: { backgroundColor: colors.accentDim },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15, letterSpacing: 1.5, fontFamily: 'SpaceGrotesk_700Bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: colors.bgCard, borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, borderTopWidth: 1, borderTopColor: colors.border, padding: spacing.lg, paddingBottom: 40 },
  modalTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: colors.textMuted, marginBottom: spacing.md },
  outcomeOption: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: spacing.sm, borderRadius: radii.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  outcomeOptionSelected: { backgroundColor: `${colors.accent}14` },
  outcomeOptionText: { flex: 1, fontSize: 15, color: colors.textPrimary, textTransform: 'capitalize' },
  checkmark: { color: colors.accent, fontWeight: '700', fontSize: 16 },
  cancelOption: { marginTop: spacing.md, alignItems: 'center', paddingVertical: 12 },
  cancelOptionText: { fontSize: 15, color: colors.textSecondary },
});
