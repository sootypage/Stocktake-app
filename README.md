# StockTake

A simple, offline-first **stock take / inventory** app for Android, built with
React Native (Expo, SDK 54) and TypeScript. All data is stored locally on the
device, so it works without internet and without a backend.

## Features

- **Items** — add / edit / delete stock items with name, SKU/barcode, quantity,
  unit, category, storage location, low-stock threshold and notes.
- **Barcode / QR scanning** — scan a code to fill an item's SKU, to look up an
  existing item, or to jump to an item during a count (uses the phone camera).
- **Search & filter** — search by name, SKU, category or location; filter by
  category or "low stock only".
- **Categories & storage locations** — manage your own lists in the Setup tab.
- **Low-stock alerts** — items at or below their reorder threshold are flagged
  with a "LOW" badge and counted on the dashboard.
- **Stock count sessions** — start a count, record the physical quantity for
  each item (with steppers or by scanning), see the difference vs on-hand, then
  commit the counted quantities in one go.
- **CSV export** — export the full stock list and share it to email / files /
  a spreadsheet.

## Tech stack

- Expo SDK 54 / React Native 0.81 / React 19
- TypeScript (strict)
- React Navigation (bottom tabs + native stacks)
- AsyncStorage for local persistence
- `expo-camera` for barcode scanning
- `expo-file-system` + `expo-sharing` for CSV export

## Project structure

```
App.tsx                     Navigation (tabs + stacks)
src/
  types.ts                  Data models
  theme.ts                  Colors / spacing / radius
  store/StoreContext.tsx    App state + persistence + CRUD
  utils/
    csv.ts                  CSV build + share
    id.ts                   ID generator
  components/               Button, Field, EmptyState, BarcodeScanner
  navigation/types.ts       Typed navigation params
  screens/                  Items, ItemForm, Scan, Setup, Export,
                            CountSessions, CountSessionDetail, CountScan
```

## Getting started

```bash
npm install
npm start          # then press "a" for Android, or scan the QR with Expo Go
npm run android    # build/run on a connected device or emulator
```

Note: barcode scanning needs a real camera, so it is best tested on a physical
Android device (Android emulators have no real camera).

## Scripts

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # expo lint (eslint)
```

## Data & privacy

All data lives only on the device (AsyncStorage). There is no account, server or
network sync. Use **Export to CSV** to back up or move your data. A shared cloud
backend for multiple staff could be added later.
