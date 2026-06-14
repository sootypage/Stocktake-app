import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';
import { Item } from '../types';
import { CountsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<CountsStackParamList, 'CountSessionDetail'>;

export function CountSessionDetailScreen({ navigation, route }: Props) {
  const { sessionId, scannedSku } = route.params;
  const { data, setCount, clearCount, completeSession, findItemBySku } = useStore();
  const session = data.sessions.find((s) => s.id === sessionId);
  const [query, setQuery] = useState('');

  const isDone = session?.status === 'completed';

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.name ?? 'Stock count',
      headerRight: () =>
        session && !isDone ? (
          <Pressable
            hitSlop={10}
            onPress={() => navigation.navigate('CountScan', { sessionId })}
            style={styles.headerBtn}
          >
            <Ionicons name="scan-outline" size={24} color={colors.primary} />
          </Pressable>
        ) : null,
    });
  }, [navigation, session, isDone, sessionId]);

  useEffect(() => {
    if (!scannedSku) return;
    navigation.setParams({ scannedSku: undefined });
    const item = findItemBySku(scannedSku);
    if (item) {
      setQuery(item.name);
    } else {
      Alert.alert('No match', `No item has the code "${scannedSku}".`);
    }
  }, [scannedSku, navigation, findItemBySku]);

  const counted = session ? Object.keys(session.entries).length : 0;

  const filtered = useMemo(() => {
    if (!session) return [];
    const q = query.trim().toLowerCase();
    return [...data.items]
      .filter(
        (it) =>
          !q ||
          it.name.toLowerCase().includes(q) ||
          it.sku.toLowerCase().includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [session, data.items, query]);

  if (!session) {
    return (
      <View style={styles.container}>
        <EmptyState icon="alert-circle-outline" title="Count not found" />
      </View>
    );
  }

  const handleComplete = () => {
    if (counted === 0) {
      Alert.alert('Nothing counted', 'Enter at least one counted quantity first.');
      return;
    }
    const changes = data.items.filter(
      (it) => session.entries[it.id] !== undefined && session.entries[it.id] !== it.quantity
    ).length;
    Alert.alert(
      'Complete count',
      `Apply counted quantities to ${counted} item${counted === 1 ? '' : 's'}? ` +
        `${changes} quantit${changes === 1 ? 'y' : 'ies'} will change. This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: () => completeSession(session.id),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {!isDone ? (
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            placeholder="Find item to count..."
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
      ) : (
        <View style={styles.doneBanner}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.doneText}>
            Completed {new Date(session.completedAt ?? 0).toLocaleString()}
          </Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(it) => it.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          filtered.length === 0 ? styles.empty : styles.listContent
        }
        ListHeaderComponent={
          <Text style={styles.progress}>
            {counted} of {data.items.length} items counted
          </Text>
        }
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title={data.items.length === 0 ? 'No items to count' : 'No matches'}
            message={
              data.items.length === 0
                ? 'Add items in the Items tab first.'
                : undefined
            }
          />
        }
        renderItem={({ item }) => (
          <CountRow
            item={item}
            value={session.entries[item.id]}
            readOnly={isDone}
            onSet={(n) => setCount(session.id, item.id, n)}
            onClear={() => clearCount(session.id, item.id)}
          />
        )}
      />

      {!isDone ? (
        <View style={styles.footer}>
          <Button title="Complete count" onPress={handleComplete} />
        </View>
      ) : null}
    </View>
  );
}

function CountRow({
  item,
  value,
  readOnly,
  onSet,
  onClear,
}: {
  item: Item;
  value: number | undefined;
  readOnly: boolean;
  onSet: (n: number) => void;
  onClear: () => void;
}) {
  const [text, setText] = useState(value !== undefined ? String(value) : '');

  useEffect(() => {
    setText(value !== undefined ? String(value) : '');
  }, [value]);

  const commit = (t: string) => {
    setText(t);
    if (t.trim() === '') {
      onClear();
    } else {
      const n = Math.max(0, parseInt(t, 10) || 0);
      onSet(n);
    }
  };

  const step = (delta: number) => {
    const base = value ?? item.quantity;
    commit(String(Math.max(0, base + delta)));
  };

  const diff = value !== undefined ? value - item.quantity : null;

  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <Text style={styles.rowName}>{item.name}</Text>
        <Text style={styles.rowMeta}>
          On hand: {item.quantity}
          {item.sku ? ` · #${item.sku}` : ''}
          {diff !== null && diff !== 0 ? (
            <Text style={diff > 0 ? styles.diffUp : styles.diffDown}>
              {'  '}
              {diff > 0 ? '+' : ''}
              {diff}
            </Text>
          ) : null}
        </Text>
      </View>
      {readOnly ? (
        <Text style={styles.readOnlyVal}>{value ?? '—'}</Text>
      ) : (
        <View style={styles.stepper}>
          <Pressable style={styles.stepBtn} onPress={() => step(-1)}>
            <Ionicons name="remove" size={18} color={colors.primary} />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={commit}
            keyboardType="number-pad"
            placeholder="—"
            placeholderTextColor={colors.textMuted}
            style={styles.countInput}
          />
          <Pressable style={styles.stepBtn} onPress={() => step(1)}>
            <Ionicons name="add" size={18} color={colors.primary} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerBtn: { paddingHorizontal: spacing.sm },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, paddingVertical: spacing.md, fontSize: 15, color: colors.text },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  doneText: { color: colors.success, fontWeight: '600' },
  progress: {
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  listContent: { paddingBottom: spacing.xl },
  empty: { flexGrow: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowMain: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  diffUp: { color: colors.success, fontWeight: '700' },
  diffDown: { color: colors.danger, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  countInput: {
    width: 52,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  readOnlyVal: { fontSize: 18, fontWeight: '700', color: colors.text, minWidth: 40, textAlign: 'right' },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
