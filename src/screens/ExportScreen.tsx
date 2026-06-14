import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';
import { exportItemsCsv } from '../utils/csv';

export function ExportScreen() {
  const { data } = useStore();
  const [exporting, setExporting] = useState(false);

  const stats = useMemo(() => {
    const totalItems = data.items.length;
    const totalUnits = data.items.reduce((sum, it) => sum + it.quantity, 0);
    const lowStock = data.items.filter(
      (it) => it.quantity <= it.reorderThreshold
    ).length;
    return { totalItems, totalUnits, lowStock };
  }, [data.items]);

  const handleExport = async () => {
    if (data.items.length === 0) {
      Alert.alert('Nothing to export', 'Add some items first.');
      return;
    }
    try {
      setExporting(true);
      await exportItemsCsv(data);
    } catch (err) {
      Alert.alert('Export failed', String(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.statsRow}>
        <StatCard label="Items" value={stats.totalItems} icon="cube-outline" />
        <StatCard label="Total units" value={stats.totalUnits} icon="layers-outline" />
        <StatCard
          label="Low stock"
          value={stats.lowStock}
          icon="alert-circle-outline"
          highlight={stats.lowStock > 0}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="download-outline" size={20} color={colors.primary} />
          <Text style={styles.cardTitle}>Export stock list</Text>
        </View>
        <Text style={styles.cardText}>
          Generate a CSV file of every item (name, SKU, quantity, unit, category,
          location, reorder threshold and low-stock flag). You can share it to
          email, save it to files, or open it in a spreadsheet.
        </Text>
        <Button
          title="Export to CSV"
          onPress={handleExport}
          loading={exporting}
        />
      </View>
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.stat, highlight && styles.statHighlight]}>
      <Ionicons
        name={icon}
        size={20}
        color={highlight ? colors.warning : colors.primary}
      />
      <Text style={[styles.statValue, highlight && styles.statValueHighlight]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statHighlight: { backgroundColor: colors.warningBg, borderColor: colors.warning },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.text },
  statValueHighlight: { color: colors.warning },
  statLabel: { fontSize: 12, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  cardText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
});
