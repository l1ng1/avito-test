import { create } from 'zustand';
import type { Category, ListFilters, SortOption } from '@/types';

type FiltersStore = ListFilters & {
  setQ: (q: string) => void;
  toggleCategory: (cat: Category) => void;
  setNeedsRevision: (v: boolean) => void;
  setPage: (page: number) => void;
  setSort: (sort: SortOption | null) => void;
  resetFilters: () => void;
};

const defaultState: ListFilters = {
  q: '',
  categories: [],
  needsRevision: false,
  page: 1,
  sort: { column: 'createdAt', direction: 'desc' },
};

export const useFiltersStore = create<FiltersStore>((set) => ({
  ...defaultState,

  setQ: (q) => set({ q, page: 1 }),

  toggleCategory: (cat) =>
    set((state) => ({
      categories: state.categories.includes(cat)
        ? state.categories.filter((c) => c !== cat)
        : [...state.categories, cat],
      page: 1,
    })),

  setNeedsRevision: (v) => set({ needsRevision: v, page: 1 }),

  setPage: (page) => set({ page }),

  setSort: (sort) => set({ sort, page: 1 }),

  resetFilters: () => set({ ...defaultState }),
}));
