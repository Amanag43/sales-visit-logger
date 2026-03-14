import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisitStore } from '../../src/store/visitStore';
import { VisitForm, VisitFormValues } from '../../src/components/VisitForm';
import { colors, spacing } from '../../src/utils/theme';
import { OutcomeStatus } from '../../src/types';

export default function NewVisitScreen() {
  const { addVisit, syncVisit } = useVisitStore();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: VisitFormValues & { outcomeStatus: OutcomeStatus }) => {
    setLoading(true);
    try {
      const visit = await addVisit({
        customerName: values.customerName,
        contactPerson: values.contactPerson,
        location: values.location,
        visitDateTime: values.visitDateTime.toISOString(),
        rawNotes: values.rawNotes,
        outcomeStatus: values.outcomeStatus,
        nextFollowUpDate: values.nextFollowUpDate?.toISOString(),
      });
      // Auto-sync after save
      syncVisit(visit.id);
      router.replace(`/visits/${visit.id}`);
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not save visit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>NEW VISIT</Text>
        <View style={{ width: 60 }} />
      </View>
      <VisitForm onSubmit={handleSubmit} loading={loading} submitLabel="SAVE VISIT" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { paddingVertical: 4 },
  backText: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.textPrimary,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
});
