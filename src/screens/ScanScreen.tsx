import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert } from 'react-native';

import { BarcodeScanner } from '../components/BarcodeScanner';
import { useStore } from '../store/StoreContext';
import { ItemsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<ItemsStackParamList, 'Scan'>;

export function ScanScreen({ navigation, route }: Props) {
  const { purpose } = route.params;
  const { findItemBySku } = useStore();
  const [scanKey, setScanKey] = useState(0);

  const handleScanned = (code: string) => {
    if (purpose === 'sku') {
      navigation.navigate({
        name: 'ItemForm',
        params: { scannedSku: code },
        merge: true,
      });
      return;
    }

    const existing = findItemBySku(code);
    if (existing) {
      navigation.replace('ItemForm', { itemId: existing.id });
    } else {
      Alert.alert(
        'No match',
        `No item with code "${code}". Create a new item with this code?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setScanKey((k) => k + 1),
          },
          {
            text: 'Create',
            onPress: () => navigation.replace('ItemForm', { prefillSku: code }),
          },
        ]
      );
    }
  };

  return (
    <BarcodeScanner
      key={scanKey}
      hint={
        purpose === 'sku'
          ? 'Point at a barcode to fill the SKU'
          : 'Point at a barcode to find the item'
      }
      onScanned={handleScanned}
      onCancel={() => navigation.goBack()}
    />
  );
}
