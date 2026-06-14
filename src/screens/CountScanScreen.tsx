import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';

import { BarcodeScanner } from '../components/BarcodeScanner';
import { CountsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<CountsStackParamList, 'CountScan'>;

export function CountScanScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const handleScanned = (code: string) => {
    navigation.navigate({
      name: 'CountSessionDetail',
      params: { sessionId, scannedSku: code },
      merge: true,
    });
  };

  return (
    <BarcodeScanner
      hint="Point at a barcode to count that item"
      onScanned={handleScanned}
      onCancel={() => navigation.goBack()}
    />
  );
}
