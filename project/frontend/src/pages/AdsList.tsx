import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Flex,
  Input,
  Pagination,
  Select,
  Skeleton,
  Space,
  Tooltip,
  Typography,
} from 'antd';
import { AppstoreOutlined, BarsOutlined } from '@ant-design/icons';
import { fetchItems } from '@/api/items';
import { ItemCard } from '@/components/ItemCard';
import { FilterSidebar } from '@/components/FilterSidebar';
import { useFiltersStore } from '@/store/filters';
import type { SortOption } from '@/types';

const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'По новизне (сначала новые)' },
  { value: 'createdAt_asc', label: 'По новизне (сначала старые)' },
  { value: 'title_asc', label: 'По названию А–Я' },
  { value: 'title_desc', label: 'По названию Я–А' },
];

function sortValueToOption(val: string): SortOption | null {
  const [column, direction] = val.split('_');
  if (!column || !direction) return null;
  return { column: column as SortOption['column'], direction: direction as SortOption['direction'] };
}

function sortOptionToValue(sort: SortOption | null): string {
  if (!sort) return 'createdAt_desc';
  return `${sort.column}_${sort.direction}`;
}

export function AdsList() {
  const [gridView, setGridView] = useState(true);

  const { q, categories, needsRevision, page, sort, setQ, setPage, setSort } = useFiltersStore();

  const filters = { q, categories, needsRevision, page, sort };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['items', filters],
    queryFn: () => fetchItems(filters),
  });

  const handleSearch = useCallback(
    (value: string) => {
      setQ(value.trim());
    },
    [setQ],
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      <Typography.Title level={2} style={{ margin: 0 }}>
        Мои объявления
      </Typography.Title>
      <Typography.Text type="secondary">
        {data != null ? `${data.total} объявлений` : '\u00a0'}
      </Typography.Text>

      <Flex gap={12} style={{ marginTop: 20, marginBottom: 24 }} align="center">
        <Input.Search
          placeholder="Найти объявление…"
          allowClear
          defaultValue={q}
          onSearch={handleSearch}
          onClear={() => setQ('')}
          style={{ flex: 1 }}
          size="large"
        />
        <Space>
          <Tooltip title="Сетка">
            <AppstoreOutlined
              style={{
                fontSize: 20,
                cursor: 'pointer',
                color: gridView ? '#1677ff' : '#bfbfbf',
              }}
              onClick={() => setGridView(true)}
            />
          </Tooltip>
          <Tooltip title="Список">
            <BarsOutlined
              style={{
                fontSize: 20,
                cursor: 'pointer',
                color: !gridView ? '#1677ff' : '#bfbfbf',
              }}
              onClick={() => setGridView(false)}
            />
          </Tooltip>
        </Space>
        <Select
          value={sortOptionToValue(sort)}
          onChange={(v) => setSort(sortValueToOption(v))}
          options={SORT_OPTIONS}
          style={{ width: 240 }}
          size="large"
        />
      </Flex>

      <Flex gap={24} align="flex-start">
        <FilterSidebar />

        <div style={{ flex: 1, minWidth: 0 }}>
          {isError && (
            <Alert
              type="error"
              message="Не удалось загрузить объявления"
              description="Проверьте, запущен ли сервер на порту 8080."
              style={{ marginBottom: 16 }}
            />
          )}

          {isLoading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: gridView ? 'repeat(auto-fill, minmax(180px, 1fr))' : '1fr',
                gap: 16,
              }}
            >
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} active />
              ))}
            </div>
          ) : (
            <>
              {data?.items.length === 0 && (
                <Typography.Text type="secondary">Объявления не найдены</Typography.Text>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: gridView
                    ? 'repeat(auto-fill, minmax(180px, 1fr))'
                    : '1fr',
                  gap: 16,
                }}
              >
                {data?.items.map((item) => (
                  <ItemCard key={item.id} item={item} listView={!gridView} />
                ))}
              </div>

              {data && data.total > 10 && (
                <Flex justify="center" style={{ marginTop: 32 }}>
                  <Pagination
                    current={page}
                    pageSize={10}
                    total={data.total}
                    onChange={setPage}
                    showSizeChanger={false}
                  />
                </Flex>
              )}
            </>
          )}
        </div>
      </Flex>
    </div>
  );
}
