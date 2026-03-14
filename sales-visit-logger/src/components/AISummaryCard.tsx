import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AISummary } from '../types';
import { colors, spacing, radii } from '../utils/theme';

interface AISummaryCardProps {
  summary: AISummary;
}

export function AISummaryCard({ summary }: AISummaryCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerIcon}>✦</Text>
        <Text style={styles.headerTitle}>AI-GENERATED SUMMARY</Text>
      </View>

      <Section title="Meeting Summary" icon="📋">
        <Text style={styles.bodyText}>{summary.meetingSummary}</Text>
      </Section>

      {summary.painPoints.length > 0 && (
        <Section title="Pain Points" icon="⚡">
          {summary.painPoints.map((p, i) => (
            <View key={i} style={styles.bulletRow}>
              <Text style={styles.bullet}>▸</Text>
              <Text style={styles.bulletText}>{p}</Text>
            </View>
          ))}
        </Section>
      )}

      {summary.actionItems.length > 0 && (
        <Section title="Action Items" icon="✓">
          {summary.actionItems.map((a, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={styles.checkBox}>
                <Text style={styles.checkIcon}>□</Text>
              </View>
              <Text style={styles.bulletText}>{a}</Text>
            </View>
          ))}
        </Section>
      )}

      {summary.recommendedNextStep && (
        <View style={styles.nextStepBox}>
          <Text style={styles.nextStepLabel}>RECOMMENDED NEXT STEP</Text>
          <Text style={styles.nextStepText}>{summary.recommendedNextStep}</Text>
        </View>
      )}
    </View>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionIcon}>{icon}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0D0F1A',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: '#2D2060',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: '#12103A',
    borderBottomWidth: 1,
    borderBottomColor: '#2D2060',
  },
  headerIcon: {
    fontSize: 14,
    color: '#8B5CF6',
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#8B5CF6',
  },
  section: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1640',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sectionIcon: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  sectionBody: {
    gap: 4,
  },
  bodyText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  bullet: {
    color: '#8B5CF6',
    fontSize: 13,
    lineHeight: 20,
  },
  checkBox: {
    width: 16,
    alignItems: 'center',
  },
  checkIcon: {
    color: '#8B5CF6',
    fontSize: 14,
    lineHeight: 21,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  nextStepBox: {
    margin: spacing.md,
    padding: spacing.md,
    backgroundColor: '#1A1050',
    borderRadius: radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: '#8B5CF6',
  },
  nextStepLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#8B5CF6',
    marginBottom: 4,
  },
  nextStepText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
});
