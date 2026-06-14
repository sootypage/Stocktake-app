import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { AppData, Item } from '../types';

function escapeCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildItemsCsv(data: AppData): string {
  const categoryName = (id: string | null) =>
    data.categories.find((c) => c.id === id)?.name ?? '';
  const locationName = (id: string | null) =>
    data.locations.find((l) => l.id === id)?.name ?? '';

  const header = [
    'Name',
    'SKU/Barcode',
    'Quantity',
    'Unit',
    'Category',
    'Location',
    'Reorder threshold',
    'Low stock',
    'Notes',
  ];

  const rows = data.items.map((item: Item) => [
    item.name,
    item.sku,
    item.quantity,
    item.unit,
    categoryName(item.categoryId),
    locationName(item.locationId),
    item.reorderThreshold,
    item.quantity <= item.reorderThreshold ? 'YES' : '',
    item.notes,
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\n');
}

export async function exportItemsCsv(data: AppData): Promise<void> {
  const csv = buildItemsCsv(data);
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `stocktake-${stamp}.csv`);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.write(csv);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export stock list',
      UTI: 'public.comma-separated-values-text',
    });
  }
}
