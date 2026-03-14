import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { VisitLog } from '../types';
import { SyncBadge } from './SyncBadge';
import { colors, spacing, radii, outcomeColors } from '../utils/theme';
import { formatDate, timeAgo } from '../utils/validation';

interface VisitCardProps {
  visit: VisitLog;
  onPress: () => void;
  onRetrySync?: () => void;
}

export function VisitCard({ visit, onPress, onRetrySync }: VisitCardProps) {
  const outcomeColor = outcomeColors[visit.outcomeStatus] ?? colors.textMuted;
  const preview = visit.aiSummary?.meetingSummary ?? visit.rawNotes;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.customerName} numberOfLines={1}>
            {visit.customerName}
          </Text>
          <Text style={styles.contact} numberOfLines={1}>
            {visit.contactPerson} · {visit.location}
          </Text>
        </View>
        <SyncBadge status={visit.syncStatus} size="sm" />
      </View>

      {/* Preview */}
      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>

      {/* Footer Row */}
      <View style={styles.footerRow}>
        <View style={[styles.outcomePill, { borderColor: `${outcomeColor}55`, backgroundColor: `${outcomeColor}18` }]}>
          <Text style={[styles.outcomeText, { color: outcomeColor }]}>
            {visit.outcomeStatus.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.date}>{formatDate(visit.visitDateTime)}</Text>
      </View>

      {/* Sync error + retry */}
      {visit.syncStatus === 'failed' && visit.syncError && (
        <Pressable onPress={onRetrySync} style={styles.errorRow}>
          <Text style={styles.errorText}>⚠ {visit.syncError}</Text>
          <Text style={styles.retryText}>RETRY →</Text>
        </Pressable>
      )}

      {/* AI Summary indicator */}
      {visit.aiSummary && (
        <View style={styles.aiIndicator}>
          <Text style={styles.aiText}>✦ AI Summary generated</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardPressed: {
    backgroundColor: colors.bgCardHover,
    borderColor: colors.borderLight,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  contact: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  preview: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  outcomePill: {
    borderWidth: 1,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  outcomeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
  errorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: `${colors.statusFailed}33`,
  },
  errorText: {
    fontSize: 11,
    color: colors.statusFailed,
    flex: 1,
  },
  retryText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
  },
  aiIndicator: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  aiText: {
    fontSize: 11,
    color: '#8B5CF6',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
