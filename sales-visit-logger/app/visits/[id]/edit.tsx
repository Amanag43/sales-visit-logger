import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisitStore } from '../../../src/store/visitStore';
import { VisitForm, VisitFormValues } from '../../../src/components/VisitForm';
import { colors, spacing } from '../../../src/utils/theme';
import { OutcomeStatus } from '../../../src/types';

export default function EditVisitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { visits, updateVisit, syncVisit } = useVisitStore();
  const visit = visits.find((v) => v.id === id);
  const [loading, setLoading] = useState(false);

  if (!visit) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Visit not found</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>← Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleSubmit = async (values: VisitFormValues & { outcomeStatus: OutcomeStatus }) => {
    setLoading(true);
    try {
      await updateVisit(visit.id, {
        customerName: values.customerName,
        contactPerson: values.contactPerson,
        location: values.location,
        visitDateTime: values.visitDateTime.toISOString(),
        rawNotes: values.rawNotes,
        outcomeStatus: values.outcomeStatus,
        nextFollowUpDate: values.nextFollowUpDate?.toISOString(),
      });
      // Re-sync after edit
      syncVisit(visit.id);
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not update visit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Cancel</Text>
        </Pressable>
        <Text style={styles.title}>EDIT VISIT</Text>
        <View style={{ width: 70 }} />
      </View>
      <VisitForm
        initialValues={{
          customerName: visit.customerName,
          contactPerson: visit.contactPerson,
          location: visit.location,
          visitDateTime: new Date(visit.visitDateTime),
          rawNotes: visit.rawNotes,
          outcomeStatus: visit.outcomeStatus,
          nextFollowUpDate: visit.nextFollowUpDate
            ? new Date(visit.nextFollowUpDate)
            : undefined,
        }}
        onSubmit={handleSubmit}
        loading={loading}
        submitLabel="UPDATE VISIT"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  notFoundText: { fontSize: 18, color: colors.textSecondary },
  backLink: { fontSize: 14, color: colors.accent },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { paddingVertical: 4, width: 70 },
  backText: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.textPrimary,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
});
