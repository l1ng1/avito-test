import axios from 'axios';
import type { ItemDetail, ItemsResponse, ItemUpdatePayload, ListFilters } from '@/types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
});

export async function fetchItems(filters: ListFilters): Promise<ItemsResponse> {
  const params: Record<string, string> = {};

  if (filters.q) params.q = filters.q;
  if (filters.needsRevision) params.needsRevision = 'true';
  if (filters.categories.length) params.categories = filters.categories.join(',');
  if (filters.sort) {
    params.sortColumn = filters.sort.column;
    params.sortDirection = filters.sort.direction;
  }

  params.limit = '10';
  params.skip = String((filters.page - 1) * 10);

  const { data } = await api.get<ItemsResponse>('/items', { params });
  return data;
}

export async function fetchItem(id: number): Promise<ItemDetail> {
  const { data } = await api.get<ItemDetail>(`/items/${id}`);
  return data;
}

export async function updateItem(id: number, payload: ItemUpdatePayload): Promise<void> {
  await api.put(`/items/${id}`, payload);
}
