import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';

export function SetupScreen() {
  const {
    data,
    addCategory,
    deleteCategory,
    addLocation,
    deleteLocation,
  } = useStore();
  const [newCategory, setNewCategory] = useState('');
  const [newLocation, setNewLocation] = useState('');

  const confirmDelete = (label: string, onConfirm: () => void) => {
    Alert.alert('Delete', `Delete "${label}"? Items using it will be left unassigned.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
  };

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={[]}
      renderItem={null}
      keyExtractor={() => 'x'}
      ListHeaderComponent={
        <View>
          <Section
            title="Categories"
            icon="pricetags-outline"
            value={newCategory}
            onChangeText={setNewCategory}
            placeholder="Add a category"
            onAdd={() => {
              addCategory(newCategory);
              setNewCategory('');
            }}
            rows={data.categories.map((c) => ({ id: c.id, name: c.name }))}
            onDelete={(id, name) =>
              confirmDelete(name, () => deleteCategory(id))
            }
            emptyText="No categories yet."
          />
          <Section
            title="Storage locations"
            icon="location-outline"
            value={newLocation}
            onChangeText={setNewLocation}
            placeholder="Add a location"
            onAdd={() => {
              addLocation(newLocation);
              setNewLocation('');
            }}
            rows={data.locations.map((l) => ({ id: l.id, name: l.name }))}
            onDelete={(id, name) =>
              confirmDelete(name, () => deleteLocation(id))
            }
            emptyText="No locations yet."
          />
        </View>
      }
    />
  );
}

type Row = { id: string; name: string };

function Section({
  title,
  icon,
  value,
  onChangeText,
  placeholder,
  onAdd,
  rows,
  onDelete,
  emptyText,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  onAdd: () => void;
  rows: Row[];
  onDelete: (id: string, name: string) => void;
  emptyText: string;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.addRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          onSubmitEditing={onAdd}
          returnKeyType="done"
        />
        <Pressable style={styles.addBtn} onPress={onAdd}>
          <Ionicons name="add" size={24} color="#fff" />
        </Pressable>
      </View>
      {rows.length === 0 ? (
        <Text style={styles.empty}>{emptyText}</Text>
      ) : (
        rows.map((row) => (
          <View key={row.id} style={styles.row}>
            <Text style={styles.rowText}>{row.name}</Text>
            <Pressable hitSlop={8} onPress={() => onDelete(row.id, row.name)}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  addRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rowText: { fontSize: 15, color: colors.text },
  empty: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic' },
});
