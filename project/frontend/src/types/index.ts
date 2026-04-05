export type Category = 'auto' | 'real_estate' | 'electronics';

export type AutoParams = {
  brand?: string;
  model?: string;
  yearOfManufacture?: number;
  transmission?: 'automatic' | 'manual';
  mileage?: number;
  enginePower?: number;
};

export type RealEstateParams = {
  type?: 'flat' | 'house' | 'room';
  address?: string;
  area?: number;
  floor?: number;
};

export type ElectronicsParams = {
  type?: 'phone' | 'laptop' | 'misc';
  brand?: string;
  model?: string;
  condition?: 'new' | 'used';
  color?: string;
};

export type ItemParams = AutoParams | RealEstateParams | ElectronicsParams;

export type ItemListEntry = {
  id: number;
  category: Category;
  title: string;
  price: number | null;
  needsRevision: boolean;
};

export type ItemDetail = {
  id: number;
  category: Category;
  title: string;
  description?: string;
  price: number | null;
  createdAt: string;
  updatedAt: string;
  needsRevision: boolean;
  params: ItemParams;
};

export type ItemsResponse = {
  items: ItemListEntry[];
  total: number;
};

export type ItemUpdatePayload = {
  category: Category;
  title: string;
  description?: string;
  price: number;
  params: ItemParams;
};

export type SortOption = {
  column: 'title' | 'createdAt';
  direction: 'asc' | 'desc';
};

export type ListFilters = {
  q: string;
  categories: Category[];
  needsRevision: boolean;
  page: number;
  sort: SortOption | null;
};
