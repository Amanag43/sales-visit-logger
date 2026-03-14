import { StyleSheet } from 'react-native';

// ── Palette ──────────────────────────────────────────────────────────────────
export const colors = {
  // Base
  bg: '#0A0D14',
  bgCard: '#111520',
  bgCardHover: '#161C2E',
  bgInput: '#0D1117',
  border: '#1E2740',
  borderLight: '#2A3556',

  // Text
  textPrimary: '#E8EEFF',
  textSecondary: '#8A94B4',
  textMuted: '#4A5278',
  textOnAccent: '#FFFFFF',

  // Accent
  accent: '#3B82F6',
  accentDim: '#1D4ED8',
  accentGlow: 'rgba(59,130,246,0.15)',

  // Status
  statusDraft: '#6B7280',
  statusSyncing: '#F59E0B',
  statusSynced: '#10B981',
  statusFailed: '#EF4444',

  // Outcome
  followUp: '#F59E0B',
  dealClosed: '#10B981',
  noInterest: '#EF4444',
  needsEval: '#8B5CF6',
  pending: '#3B82F6',

  // AI
  aiGradientStart: '#6366F1',
  aiGradientEnd: '#8B5CF6',
};

// ── Typography ────────────────────────────────────────────────────────────────
export const typography = {
  displayFont: 'SpaceGrotesk_700Bold',
  bodyFont: 'Inter_400Regular',
  monoFont: 'SpaceMono_400Regular',
};

// ── Spacing ───────────────────────────────────────────────────────────────────
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// ── Radii ─────────────────────────────────────────────────────────────────────
export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  full: 999,
};

// ── Shared styles ──────────────────────────────────────────────────────────────
export const globalStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
});

// ── Sync badge colors ──────────────────────────────────────────────────────────
export const syncColors: Record<string, string> = {
  draft: colors.statusDraft,
  syncing: colors.statusSyncing,
  synced: colors.statusSynced,
  failed: colors.statusFailed,
};

// ── Outcome colors ────────────────────────────────────────────────────────────
export const outcomeColors: Record<string, string> = {
  'follow-up needed': colors.followUp,
  'deal closed': colors.dealClosed,
  'no interest': colors.noInterest,
  'needs evaluation': colors.needsEval,
  'pending decision': colors.pending,
};
