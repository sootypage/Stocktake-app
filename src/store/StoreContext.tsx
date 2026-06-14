import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  AppData,
  Category,
  CountSession,
  Item,
  StorageLocation,
} from '../types';
import { generateId } from '../utils/id';

const STORAGE_KEY = 'stocktake.data.v1';

const emptyData: AppData = {
  items: [],
  categories: [],
  locations: [],
  sessions: [],
};

export type ItemInput = Omit<Item, 'id' | 'createdAt' | 'updatedAt'>;

type StoreContextValue = {
  data: AppData;
  isLoading: boolean;
  // items
  addItem: (input: ItemInput) => Item;
  updateItem: (id: string, input: ItemInput) => void;
  deleteItem: (id: string) => void;
  adjustQuantity: (id: string, delta: number) => void;
  findItemBySku: (sku: string) => Item | undefined;
  // categories
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  // locations
  addLocation: (name: string) => void;
  deleteLocation: (id: string) => void;
  // count sessions
  createSession: (name: string) => CountSession;
  setCount: (sessionId: string, itemId: string, countedQty: number) => void;
  clearCount: (sessionId: string, itemId: string) => void;
  completeSession: (sessionId: string) => void;
  deleteSession: (id: string) => void;
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AppData>;
          setData({
            items: parsed.items ?? [],
            categories: parsed.categories ?? [],
            locations: parsed.locations ?? [],
            sessions: parsed.sessions ?? [],
          });
        }
      } catch (err) {
        console.warn('Failed to load stock data', err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const persist = useCallback((next: AppData) => {
    setData(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((err) =>
      console.warn('Failed to save stock data', err)
    );
  }, []);

  const addItem = useCallback(
    (input: ItemInput) => {
      const now = Date.now();
      const item: Item = { ...input, id: generateId(), createdAt: now, updatedAt: now };
      persist({ ...data, items: [...data.items, item] });
      return item;
    },
    [data, persist]
  );

  const updateItem = useCallback(
    (id: string, input: ItemInput) => {
      persist({
        ...data,
        items: data.items.map((it) =>
          it.id === id ? { ...it, ...input, updatedAt: Date.now() } : it
        ),
      });
    },
    [data, persist]
  );

  const deleteItem = useCallback(
    (id: string) => {
      persist({ ...data, items: data.items.filter((it) => it.id !== id) });
    },
    [data, persist]
  );

  const adjustQuantity = useCallback(
    (id: string, delta: number) => {
      persist({
        ...data,
        items: data.items.map((it) =>
          it.id === id
            ? { ...it, quantity: Math.max(0, it.quantity + delta), updatedAt: Date.now() }
            : it
        ),
      });
    },
    [data, persist]
  );

  const findItemBySku = useCallback(
    (sku: string) => data.items.find((it) => it.sku && it.sku === sku),
    [data.items]
  );

  const addCategory = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const category: Category = { id: generateId(), name: trimmed };
      persist({ ...data, categories: [...data.categories, category] });
    },
    [data, persist]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      persist({
        ...data,
        categories: data.categories.filter((c) => c.id !== id),
        items: data.items.map((it) =>
          it.categoryId === id ? { ...it, categoryId: null } : it
        ),
      });
    },
    [data, persist]
  );

  const addLocation = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const location: StorageLocation = { id: generateId(), name: trimmed };
      persist({ ...data, locations: [...data.locations, location] });
    },
    [data, persist]
  );

  const deleteLocation = useCallback(
    (id: string) => {
      persist({
        ...data,
        locations: data.locations.filter((l) => l.id !== id),
        items: data.items.map((it) =>
          it.locationId === id ? { ...it, locationId: null } : it
        ),
      });
    },
    [data, persist]
  );

  const createSession = useCallback(
    (name: string) => {
      const now = Date.now();
      const session: CountSession = {
        id: generateId(),
        name: name.trim() || `Count ${new Date(now).toLocaleDateString()}`,
        status: 'in_progress',
        entries: {},
        createdAt: now,
        completedAt: null,
      };
      persist({ ...data, sessions: [session, ...data.sessions] });
      return session;
    },
    [data, persist]
  );

  const setCount = useCallback(
    (sessionId: string, itemId: string, countedQty: number) => {
      persist({
        ...data,
        sessions: data.sessions.map((s) =>
          s.id === sessionId
            ? { ...s, entries: { ...s.entries, [itemId]: countedQty } }
            : s
        ),
      });
    },
    [data, persist]
  );

  const clearCount = useCallback(
    (sessionId: string, itemId: string) => {
      persist({
        ...data,
        sessions: data.sessions.map((s) => {
          if (s.id !== sessionId) return s;
          const entries = { ...s.entries };
          delete entries[itemId];
          return { ...s, entries };
        }),
      });
    },
    [data, persist]
  );

  const completeSession = useCallback(
    (sessionId: string) => {
      const session = data.sessions.find((s) => s.id === sessionId);
      if (!session) return;
      const now = Date.now();
      const items = data.items.map((it) => {
        const counted = session.entries[it.id];
        if (counted === undefined) return it;
        return { ...it, quantity: Math.max(0, counted), updatedAt: now };
      });
      persist({
        ...data,
        items,
        sessions: data.sessions.map((s) =>
          s.id === sessionId ? { ...s, status: 'completed', completedAt: now } : s
        ),
      });
    },
    [data, persist]
  );

  const deleteSession = useCallback(
    (id: string) => {
      persist({ ...data, sessions: data.sessions.filter((s) => s.id !== id) });
    },
    [data, persist]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      data,
      isLoading,
      addItem,
      updateItem,
      deleteItem,
      adjustQuantity,
      findItemBySku,
      addCategory,
      deleteCategory,
      addLocation,
      deleteLocation,
      createSession,
      setCount,
      clearCount,
      completeSession,
      deleteSession,
    }),
    [
      data,
      isLoading,
      addItem,
      updateItem,
      deleteItem,
      adjustQuantity,
      findItemBySku,
      addCategory,
      deleteCategory,
      addLocation,
      deleteLocation,
      createSession,
      setCount,
      clearCount,
      completeSession,
      deleteSession,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
