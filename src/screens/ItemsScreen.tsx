import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';
import { Item } from '../types';
import { ItemsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<ItemsStackParamList, 'ItemsList'>;

type Filter = { categoryId: string | null; lowStockOnly: boolean };

export function ItemsScreen({ navigation }: Props) {
  const { data } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>({ categoryId: null, lowStockOnly: false });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          hitSlop={10}
          onPress={() => navigation.navigate('Scan', { purpose: 'lookup' })}
          style={styles.headerBtn}
        >
          <Ionicons name="scan-outline" size={24} color={colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation]);

  const categoryName = (id: string | null) =>
    data.categories.find((c) => c.id === id)?.name;
  const locationName = (id: string | null) =>
    data.locations.find((l) => l.id === id)?.name;

  const lowStockCount = useMemo(
    () => data.items.filter((it) => it.quantity <= it.reorderThreshold).length,
    [data.items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.items
      .filter((it) => {
        if (filter.categoryId && it.categoryId !== filter.categoryId) return false;
        if (filter.lowStockOnly && it.quantity > it.reorderThreshold) return false;
        if (!q) return true;
        return (
          it.name.toLowerCase().includes(q) ||
          it.sku.toLowerCase().includes(q) ||
          (categoryName(it.categoryId)?.toLowerCase().includes(q) ?? false) ||
          (locationName(it.locationId)?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.items, query, filter]);

  const renderItem = ({ item }: { item: Item }) => {
    const low = item.quantity <= item.reorderThreshold;
    return (
      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('ItemForm', { itemId: item.id })}
      >
        <View style={styles.cardMain}>
          <Text style={styles.itemName}>{item.name}</Text>
          <View style={styles.metaRow}>
            {item.sku ? <Text style={styles.meta}>#{item.sku}</Text> : null}
            {categoryName(item.categoryId) ? (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{categoryName(item.categoryId)}</Text>
              </View>
            ) : null}
            {locationName(item.locationId) ? (
              <Text style={styles.meta}>
                <Ionicons name="location-outline" size={12} />{' '}
                {locationName(item.locationId)}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.qtyBox}>
          <Text style={[styles.qty, low && styles.qtyLow]}>{item.quantity}</Text>
          <Text style={styles.unit}>{item.unit || 'qty'}</Text>
          {low ? (
            <View style={styles.lowBadge}>
              <Text style={styles.lowBadgeText}>LOW</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          placeholder="Search name, SKU, category..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        <FilterChip
          label={`Low stock${lowStockCount ? ` (${lowStockCount})` : ''}`}
          active={filter.lowStockOnly}
          onPress={() =>
            setFilter((f) => ({ ...f, lowStockOnly: !f.lowStockOnly }))
          }
        />
        <FilterChip
          label="All categories"
          active={filter.categoryId === null}
          onPress={() => setFilter((f) => ({ ...f, categoryId: null }))}
        />
        {data.categories.map((c) => (
          <FilterChip
            key={c.id}
            label={c.name}
            active={filter.categoryId === c.id}
            onPress={() => setFilter((f) => ({ ...f, categoryId: c.id }))}
          />
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        contentContainerStyle={
          filtered.length === 0 ? styles.emptyContainer : styles.listContent
        }
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title={data.items.length === 0 ? 'No items yet' : 'No matches'}
            message={
              data.items.length === 0
                ? 'Tap the + button to add your first stock item.'
                : 'Try a different search or filter.'
            }
          />
        }
      />

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate('ItemForm', {})}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.filterChip, active && styles.filterChipActive]}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerBtn: { paddingHorizontal: spacing.sm },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, paddingVertical: spacing.md, fontSize: 15, color: colors.text },
  filterRow: { flexGrow: 0, marginTop: spacing.md },
  filterContent: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { color: colors.text, fontSize: 13, fontWeight: '500' },
  filterChipTextActive: { color: '#fff' },
  listContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
  emptyContainer: { flexGrow: 1 },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cardMain: { flex: 1, gap: spacing.xs },
  itemName: { fontSize: 16, fontWeight: '600', color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  meta: { fontSize: 12, color: colors.textMuted },
  chip: {
    backgroundColor: colors.chipBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  chipText: { fontSize: 11, color: colors.chipText, fontWeight: '600' },
  qtyBox: { alignItems: 'center', minWidth: 56 },
  qty: { fontSize: 22, fontWeight: '700', color: colors.text },
  qtyLow: { color: colors.warning },
  unit: { fontSize: 11, color: colors.textMuted },
  lowBadge: {
    marginTop: spacing.xs,
    backgroundColor: colors.warningBg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  lowBadgeText: { fontSize: 10, fontWeight: '700', color: colors.warning },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
