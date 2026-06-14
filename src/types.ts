export type Item = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unit: string;
  categoryId: string | null;
  locationId: string | null;
  reorderThreshold: number;
  notes: string;
  createdAt: number;
  updatedAt: number;
};

export type Category = {
  id: string;
  name: string;
};

export type StorageLocation = {
  id: string;
  name: string;
};

export type CountSessionStatus = 'in_progress' | 'completed';

export type CountSession = {
  id: string;
  name: string;
  status: CountSessionStatus;
  // itemId -> counted quantity entered during this session
  entries: Record<string, number>;
  createdAt: number;
  completedAt: number | null;
};

export type AppData = {
  items: Item[];
  categories: Category[];
  locations: StorageLocation[];
  sessions: CountSession[];
};
