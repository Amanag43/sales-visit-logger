import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useVisitStore } from '../../src/store/visitStore';
import { VisitCard } from '../../src/components/VisitCard';
import { colors, spacing, radii } from '../../src/utils/theme';
import { VisitLog } from '../../src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VisitsListScreen() {
  const { user, logout } = useAuthStore();
  const { visits, isLoading, syncAll, syncVisit } = useVisitStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'draft' | 'failed' | 'synced'>('all');
  const [syncing, setSyncing] = useState(false);

  const filtered = visits.filter((v) => {
    const matchSearch =
      !search ||
      v.customerName.toLowerCase().includes(search.toLowerCase()) ||
      v.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
      v.location.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || v.syncStatus === filter;
    return matchSearch && matchFilter;
  });

  const pendingCount = visits.filter(
    (v) => v.syncStatus === 'draft' || v.syncStatus === 'failed'
  ).length;

  const handleSyncAll = async () => {
    if (pendingCount === 0) return;
    setSyncing(true);
    await syncAll();
    setSyncing(false);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const renderItem = useCallback(
    ({ item }: { item: VisitLog }) => (
      <VisitCard
        visit={item}
        onPress={() => router.push(`/visits/${item.id}`)}
        onRetrySync={() => syncVisit(item.id)}
      />
    ),
    [syncVisit]
  );

  const FILTERS: Array<{ key: typeof filter; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'draft', label: 'Draft' },
    { key: 'failed', label: 'Failed' },
    { key: 'synced', label: 'Synced' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>FIELDLOG</Text>
          <Text style={styles.greeting}>
            {user?.name ?? 'Welcome'} · {user?.role}
          </Text>
        </View>
        <View style={styles.headerActions}>
          {pendingCount > 0 && (
            <Pressable
              style={({ pressed }) => [styles.syncBtn, pressed && { opacity: 0.7 }]}
              onPress={handleSyncAll}
              disabled={syncing}
            >
              <Text style={styles.syncBtnText}>{syncing ? '↻' : '↑'} {pendingCount}</Text>
            </Pressable>
          )}
          <Pressable onPress={handleLogout} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>
              {(user?.name ?? 'U').charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by customer, contact, location..."
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearIcon}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterTabText, filter === f.key && styles.filterTabTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
        <Text style={styles.countText}>{filtered.length} visits</Text>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {}}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>
              {search ? 'No results found' : 'No visits yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {search
                ? 'Try a different search term'
                : 'Log your first customer visit to get started'}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => router.push('/visits/new')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 3,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
  greeting: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  syncBtn: {
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: `${colors.accent}44`,
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  syncBtnText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.accent}33`,
    borderWidth: 1,
    borderColor: `${colors.accent}55`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.md,
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    gap: 8,
  },
  searchIcon: {
    fontSize: 18,
    color: colors.textMuted,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    height: '100%',
  },
  clearIcon: {
    fontSize: 12,
    color: colors.textMuted,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: 6,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterTabActive: {
    backgroundColor: `${colors.accent}22`,
    borderColor: `${colors.accent}66`,
  },
  filterTabText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: colors.accent,
  },
  countText: {
    marginLeft: 'auto',
    fontSize: 12,
    color: colors.textMuted,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
  },
  emptyState: {
    paddingTop: spacing.xxl,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: spacing.md,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabPressed: {
    backgroundColor: colors.accentDim,
    shadowOpacity: 0.2,
  },
  fabIcon: {
    fontSize: 32,
    color: '#fff',
    lineHeight: 38,
    fontWeight: '300',
  },
});
