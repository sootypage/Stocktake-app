import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { ItemInput, useStore } from '../store/StoreContext';
import { colors, radius, spacing } from '../theme';
import { ItemsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<ItemsStackParamList, 'ItemForm'>;

export function ItemFormScreen({ navigation, route }: Props) {
  const { itemId, prefillSku, scannedSku } = route.params ?? {};
  const { data, addItem, updateItem, deleteItem } = useStore();
  const existing = itemId ? data.items.find((it) => it.id === itemId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [sku, setSku] = useState(existing?.sku ?? prefillSku ?? '');
  const [quantity, setQuantity] = useState(String(existing?.quantity ?? 0));
  const [unit, setUnit] = useState(existing?.unit ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(
    existing?.categoryId ?? null
  );
  const [locationId, setLocationId] = useState<string | null>(
    existing?.locationId ?? null
  );
  const [reorderThreshold, setReorderThreshold] = useState(
    String(existing?.reorderThreshold ?? 0)
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? 'Edit item' : 'New item' });
  }, [navigation, existing]);

  useEffect(() => {
    if (scannedSku) {
      setSku(scannedSku);
      navigation.setParams({ scannedSku: undefined });
    }
  }, [scannedSku, navigation]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter an item name.');
      return;
    }
    const input: ItemInput = {
      name: name.trim(),
      sku: sku.trim(),
      quantity: Math.max(0, parseInt(quantity, 10) || 0),
      unit: unit.trim(),
      categoryId,
      locationId,
      reorderThreshold: Math.max(0, parseInt(reorderThreshold, 10) || 0),
      notes: notes.trim(),
    };
    if (existing) {
      updateItem(existing.id, input);
    } else {
      addItem(input);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Delete item', `Delete "${existing.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteItem(existing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field
          label="Name *"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Cordless drill"
          autoFocus={!existing}
        />

        <Text style={styles.label}>SKU / Barcode</Text>
        <View style={styles.skuRow}>
          <TextInput
            value={sku}
            onChangeText={setSku}
            placeholder="Scan or type a code"
            placeholderTextColor={colors.textMuted}
            style={styles.skuInput}
            autoCapitalize="characters"
          />
          <Pressable
            style={styles.scanBtn}
            onPress={() => navigation.navigate('Scan', { purpose: 'sku' })}
          >
            <Ionicons name="scan-outline" size={22} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.row}>
          <View style={styles.flexItem}>
            <Field
              label="Quantity"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              placeholder="0"
            />
          </View>
          <View style={styles.flexItem}>
            <Field
              label="Unit"
              value={unit}
              onChangeText={setUnit}
              placeholder="pcs, kg, box"
            />
          </View>
        </View>

        <Field
          label="Low-stock alert at"
          value={reorderThreshold}
          onChangeText={setReorderThreshold}
          keyboardType="number-pad"
          placeholder="0"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.pickerWrap}>
          <Picker
            selectedValue={categoryId ?? ''}
            onValueChange={(v) => setCategoryId(v ? String(v) : null)}
          >
            <Picker.Item label="— None —" value="" />
            {data.categories.map((c) => (
              <Picker.Item key={c.id} label={c.name} value={c.id} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Location</Text>
        <View style={styles.pickerWrap}>
          <Picker
            selectedValue={locationId ?? ''}
            onValueChange={(v) => setLocationId(v ? String(v) : null)}
          >
            <Picker.Item label="— None —" value="" />
            {data.locations.map((l) => (
              <Picker.Item key={l.id} label={l.name} value={l.id} />
            ))}
          </Picker>
        </View>

        <Field
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional notes"
          multiline
          style={styles.notes}
        />

        <Button title={existing ? 'Save changes' : 'Add item'} onPress={handleSave} />
        {existing ? (
          <Button
            title="Delete item"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteBtn}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  flexItem: { flex: 1 },
  skuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  skuInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  scanBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerWrap: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  notes: { height: 90, textAlignVertical: 'top' },
  deleteBtn: { marginTop: spacing.md },
});
