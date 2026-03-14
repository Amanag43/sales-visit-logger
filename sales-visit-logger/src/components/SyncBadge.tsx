import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SyncStatus } from '../types';
import { syncColors, colors, radii } from '../utils/theme';

const LABELS: Record<SyncStatus, string> = {
  draft: 'DRAFT',
  syncing: 'SYNCING',
  synced: 'SYNCED',
  failed: 'FAILED',
};

const ICONS: Record<SyncStatus, string> = {
  draft: '◦',
  syncing: '↻',
  synced: '✓',
  failed: '✕',
};

interface SyncBadgeProps {
  status: SyncStatus;
  size?: 'sm' | 'md';
}

export function SyncBadge({ status, size = 'md' }: SyncBadgeProps) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status === 'syncing') {
      const anim = Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      anim.start();
      return () => anim.stop();
    } else {
      spin.setValue(0);
    }
  }, [status]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const color = syncColors[status] ?? colors.textMuted;
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        isSmall ? styles.badgeSm : styles.badgeMd,
        { borderColor: `${color}44`, backgroundColor: `${color}14` },
      ]}
    >
      <Animated.Text
        style={[
          styles.icon,
          isSmall ? styles.iconSm : styles.iconMd,
          { color },
          status === 'syncing' ? { transform: [{ rotate }] } : null,
        ]}
      >
        {ICONS[status]}
      </Animated.Text>
      <Text style={[styles.label, isSmall ? styles.labelSm : styles.labelMd, { color }]}>
        {LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radii.full,
  },
  badgeMd: { paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
  badgeSm: { paddingHorizontal: 7, paddingVertical: 2, gap: 3 },
  icon: { fontWeight: '700' },
  iconMd: { fontSize: 13 },
  iconSm: { fontSize: 10 },
  label: { fontWeight: '700', letterSpacing: 0.8 },
  labelMd: { fontSize: 11 },
  labelSm: { fontSize: 9 },
});
