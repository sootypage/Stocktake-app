import type { NavigatorScreenParams } from '@react-navigation/native';

export type ScanPurpose = 'lookup' | 'sku';

export type ItemsStackParamList = {
  ItemsList: undefined;
  ItemForm: { itemId?: string; prefillSku?: string; scannedSku?: string };
  Scan: { purpose: ScanPurpose };
};

export type CountsStackParamList = {
  CountSessions: undefined;
  CountSessionDetail: { sessionId: string; scannedSku?: string };
  CountScan: { sessionId: string };
};

export type TabParamList = {
  ItemsTab: NavigatorScreenParams<ItemsStackParamList>;
  CountsTab: NavigatorScreenParams<CountsStackParamList>;
  SetupTab: undefined;
  ExportTab: undefined;
};
