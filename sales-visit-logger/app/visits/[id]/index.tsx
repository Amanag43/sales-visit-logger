import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisitStore } from '../../../src/store/visitStore';
import { SyncBadge } from '../../../src/components/SyncBadge';
import { AISummaryCard } from '../../../src/components/AISummaryCard';
import { colors, spacing, radii, outcomeColors } from '../../../src/utils/theme';
import { formatDateTime, formatDate } from '../../../src/utils/validation';
import { loadApiKey, saveApiKey } from '../../../src/services/storage';

export default function VisitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { visits, syncVisit, generateAISummary, deleteVisit } = useVisitStore();
  const visit = visits.find((v) => v.id === id);

  const [generatingAI, setGeneratingAI] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);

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

  const outcomeColor = outcomeColors[visit.outcomeStatus] ?? colors.textMuted;

  const handleSync = async () => {
    setSyncing(true);
    await syncVisit(visit.id);
    setSyncing(false);
  };

  const handleGenerateAI = async () => {
    const key = await loadApiKey();
    if (!key) {
      setShowApiModal(true);
      return;
    }
    triggerAIGeneration(key);
  };

  const triggerAIGeneration = async (key: string) => {
    setGeneratingAI(true);
    try {
      await generateAISummary(visit.id, key);
    } catch (err: any) {
      Alert.alert(
        'AI Generation Failed',
        err?.message ?? 'Could not generate summary. Check your API key.',
        [{ text: 'OK' }]
      );
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) {
      Alert.alert('Error', 'Please enter your API key');
      return;
    }
    setSavingKey(true);
    await saveApiKey(apiKeyInput.trim());
    setSavingKey(false);
    setShowApiModal(false);
    setApiKeyInput('');
    triggerAIGeneration(apiKeyInput.trim());
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Visit',
      `Are you sure you want to delete the visit to ${visit.customerName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteVisit(visit.id);
            router.replace('/visits');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            style={styles.editBtn}
            onPress={() => router.push(`/visits/${visit.id}/edit`)}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </Pressable>
          <Pressable style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>⊗</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroLeft}>
              <Text style={styles.customerName}>{visit.customerName}</Text>
              <Text style={styles.contactInfo}>
                {visit.contactPerson}
              </Text>
              <Text style={styles.locationInfo}>📍 {visit.location}</Text>
            </View>
            <SyncBadge status={visit.syncStatus} size="md" />
          </View>

          <View style={styles.heroMeta}>
            <View style={[styles.outcomePill, { borderColor: `${outcomeColor}55`, backgroundColor: `${outcomeColor}18` }]}>
              <View style={[styles.outcomeDot, { backgroundColor: outcomeColor }]} />
              <Text style={[styles.outcomeText, { color: outcomeColor }]}>
                {visit.outcomeStatus.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.dateText}>
              {formatDateTime(visit.visitDateTime)}
            </Text>
          </View>

          {visit.nextFollowUpDate && (
            <View style={styles.followUpBar}>
              <Text style={styles.followUpIcon}>📆</Text>
              <Text style={styles.followUpText}>
                Follow-up scheduled: <Text style={styles.followUpDate}>{formatDate(visit.nextFollowUpDate)}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* Sync Status Banner */}
        {visit.syncStatus !== 'synced' && (
          <View style={[
            styles.syncBanner,
            visit.syncStatus === 'failed' ? styles.syncBannerFailed : styles.syncBannerPending,
          ]}>
            <View style={styles.syncBannerLeft}>
              <Text style={styles.syncBannerIcon}>
                {visit.syncStatus === 'failed' ? '⚠' : visit.syncStatus === 'syncing' ? '↻' : '◦'}
              </Text>
              <Text style={styles.syncBannerText}>
                {visit.syncStatus === 'failed'
                  ? visit.syncError ?? 'Sync failed'
                  : visit.syncStatus === 'syncing'
                  ? 'Syncing to server...'
                  : 'Not yet synced to server'}
              </Text>
            </View>
            {(visit.syncStatus === 'draft' || visit.syncStatus === 'failed') && (
              <Pressable
                style={styles.retryBtn}
                onPress={handleSync}
                disabled={syncing}
              >
                {syncing ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Text style={styles.retryBtnText}>
                    {visit.syncStatus === 'failed' ? 'RETRY' : 'SYNC'}
                  </Text>
                )}
              </Pressable>
            )}
          </View>
        )}

        {/* Raw Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MEETING NOTES</Text>
          <View style={styles.notesBox}>
            <Text style={styles.notesText}>{visit.rawNotes}</Text>
          </View>
        </View>

        {/* AI Summary */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>AI SUMMARY</Text>
            <Pressable
              style={({ pressed }) => [
                styles.aiBtn,
                pressed && { opacity: 0.7 },
                generatingAI && styles.aiBtnDisabled,
              ]}
              onPress={handleGenerateAI}
              disabled={generatingAI}
            >
              {generatingAI ? (
                <ActivityIndicator size="small" color="#8B5CF6" />
              ) : (
                <Text style={styles.aiBtnText}>
                  {visit.aiSummary ? '↺ Regenerate' : '✦ Generate'}
                </Text>
              )}
            </Pressable>
          </View>

          {generatingAI ? (
            <View style={styles.aiLoading}>
              <ActivityIndicator color="#8B5CF6" size="large" />
              <Text style={styles.aiLoadingText}>Analyzing meeting notes with Claude AI...</Text>
            </View>
          ) : visit.aiSummary ? (
            <AISummaryCard summary={visit.aiSummary} />
          ) : (
            <Pressable style={styles.aiEmptyState} onPress={handleGenerateAI}>
              <Text style={styles.aiEmptyIcon}>✦</Text>
              <Text style={styles.aiEmptyTitle}>Generate AI Summary</Text>
              <Text style={styles.aiEmptySubtitle}>
                Claude will analyze your notes and extract pain points, action items, and recommended next steps.
              </Text>
            </Pressable>
          )}
        </View>

        {/* Meta info */}
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            Created {formatDateTime(visit.createdAt)}
          </Text>
          {visit.updatedAt !== visit.createdAt && (
            <Text style={styles.metaText}>
              Updated {formatDateTime(visit.updatedAt)}
            </Text>
          )}
        </View>
      </ScrollView>

      {/* API Key Modal */}
      <Modal
        visible={showApiModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowApiModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowApiModal(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>ANTHROPIC API KEY</Text>
            <Text style={styles.modalSubtitle}>
              Enter your Anthropic API key to enable AI summaries. It's stored securely on your device.
            </Text>
            <TextInput
              style={styles.apiKeyInput}
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              placeholder="sk-ant-..."
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
              selectionColor={colors.accent}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setShowApiModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.saveKeyBtn, savingKey && { opacity: 0.7 }]}
                onPress={handleSaveApiKey}
                disabled={savingKey}
              >
                <Text style={styles.saveKeyBtnText}>
                  {savingKey ? 'Saving...' : 'Save & Generate'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { paddingVertical: 4 },
  backText: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.bgCard,
  },
  editBtnText: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: `${colors.statusFailed}15`,
    borderWidth: 1,
    borderColor: `${colors.statusFailed}33`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: { fontSize: 16, color: colors.statusFailed },

  scroll: { paddingBottom: 48 },

  hero: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bgCard,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  heroLeft: { flex: 1, marginRight: spacing.sm },
  customerName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'SpaceGrotesk_700Bold',
    marginBottom: 4,
  },
  contactInfo: { fontSize: 14, color: colors.textSecondary, marginBottom: 2 },
  locationInfo: { fontSize: 13, color: colors.textMuted },

  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  outcomePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  outcomeDot: { width: 6, height: 6, borderRadius: 3 },
  outcomeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  dateText: { fontSize: 12, color: colors.textMuted },

  followUpBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  followUpIcon: { fontSize: 14 },
  followUpText: { fontSize: 13, color: colors.textSecondary },
  followUpDate: { color: colors.statusSyncing, fontWeight: '700' },

  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  syncBannerFailed: {
    backgroundColor: `${colors.statusFailed}0F`,
    borderColor: `${colors.statusFailed}33`,
  },
  syncBannerPending: {
    backgroundColor: `${colors.statusSyncing}0F`,
    borderColor: `${colors.statusSyncing}33`,
  },
  syncBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  syncBannerIcon: { fontSize: 16, color: colors.statusFailed },
  syncBannerText: { fontSize: 12, color: colors.textSecondary, flex: 1 },
  retryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: `${colors.accent}44`,
    minWidth: 60,
    alignItems: 'center',
  },
  retryBtnText: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 0.8 },

  section: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  notesBox: {
    backgroundColor: colors.bgInput,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  notesText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
    fontFamily: 'SpaceMono_400Regular',
  },

  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: '#1A1050',
    borderWidth: 1,
    borderColor: '#4B3A90',
    minWidth: 60,
    justifyContent: 'center',
  },
  aiBtnDisabled: { opacity: 0.5 },
  aiBtnText: { fontSize: 12, fontWeight: '700', color: '#8B5CF6' },

  aiLoading: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  aiLoadingText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },

  aiEmptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: '#0D0F1A',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: '#2D2060',
    borderStyle: 'dashed',
    gap: spacing.sm,
  },
  aiEmptyIcon: { fontSize: 28, color: '#8B5CF6' },
  aiEmptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
  aiEmptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    lineHeight: 19,
  },

  metaRow: {
    padding: spacing.md,
    gap: 4,
  },
  metaText: { fontSize: 11, color: colors.textMuted },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalSheet: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  modalTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  apiKeyInput: {
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    height: 48,
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: 'SpaceMono_400Regular',
    marginBottom: spacing.md,
  },
  modalActions: { flexDirection: 'row', gap: spacing.sm },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  saveKeyBtn: {
    flex: 2,
    height: 46,
    borderRadius: radii.sm,
    backgroundColor: '#4C1D95',
    borderWidth: 1,
    borderColor: '#6D28D9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveKeyBtnText: { fontSize: 14, fontWeight: '700', color: '#E9D5FF' },
});
