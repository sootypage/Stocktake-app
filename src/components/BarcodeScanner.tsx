import { Ionicons } from '@expo/vector-icons';
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';
import { Button } from './Button';

const BARCODE_TYPES = [
  'qr',
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code39',
  'code93',
  'code128',
  'itf14',
  'codabar',
  'datamatrix',
  'pdf417',
] as const;

type Props = {
  hint: string;
  onScanned: (code: string) => void;
  onCancel: () => void;
};

export function BarcodeScanner({ hint, onScanned, onCancel }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const handledRef = useRef(false);

  const handle = (result: BarcodeScanningResult) => {
    if (handledRef.current) return;
    handledRef.current = true;
    onScanned(result.data);
  };

  // Allow callers to re-arm scanning after a dismissed prompt.
  const rearm = () => {
    handledRef.current = false;
  };

  if (!permission) {
    return <View style={styles.center} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-outline" size={56} color={colors.textMuted} />
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permText}>
          We use the camera to scan barcodes and QR codes on your stock items.
        </Text>
        <Button title="Grant camera permission" onPress={requestPermission} />
        <Button title="Cancel" variant="secondary" onPress={onCancel} />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
        onBarcodeScanned={handle}
      />
      <View style={styles.overlay} pointerEvents="box-none">
        <Text style={styles.hint}>{hint}</Text>
        <View style={styles.frame} />
        <View style={styles.actions}>
          <Button
            title={torch ? 'Torch off' : 'Torch on'}
            variant="secondary"
            onPress={() => setTorch((t) => !t)}
            style={styles.actionBtn}
          />
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => {
              rearm();
              onCancel();
            }}
            style={styles.actionBtn}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  permTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  permText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xl * 2,
  },
  hint: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    overflow: 'hidden',
    textAlign: 'center',
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  actions: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.xl },
  actionBtn: { flex: 1 },
});
