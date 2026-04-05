import { Button, Checkbox, Divider, Flex, Switch, Typography } from 'antd';
import { useFiltersStore } from '@/store/filters';
import type { Category } from '@/types';
import { categoryLabel } from '@/utils/formatters';

const CATEGORIES: Category[] = ['auto', 'electronics', 'real_estate'];

export function FilterSidebar() {
  const { categories, needsRevision, toggleCategory, setNeedsRevision, resetFilters } =
    useFiltersStore();

  return (
    <div
      style={{
        width: 240,
        flexShrink: 0,
        background: '#fff',
        borderRadius: 8,
        padding: '16px',
        border: '1px solid #f0f0f0',
        alignSelf: 'flex-start',
      }}
    >
      <Typography.Text strong style={{ fontSize: 15 }}>
        Фильтры
      </Typography.Text>

      <Divider style={{ margin: '12px 0' }} />

      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        Категория
      </Typography.Text>

      <Flex vertical gap={8} style={{ marginTop: 10 }}>
        {CATEGORIES.map((cat) => (
          <Checkbox
            key={cat}
            checked={categories.includes(cat)}
            onChange={() => toggleCategory(cat)}
          >
            {categoryLabel(cat)}
          </Checkbox>
        ))}
      </Flex>

      <Divider style={{ margin: '16px 0' }} />

      <Flex align="center" justify="space-between">
        <Typography.Text style={{ fontSize: 13, lineHeight: '1.4' }}>
          Только требующие доработок
        </Typography.Text>
        <Switch
          checked={needsRevision}
          onChange={setNeedsRevision}
          size="small"
          style={{ marginLeft: 8, flexShrink: 0 }}
        />
      </Flex>

      <Divider style={{ margin: '16px 0' }} />

      <Button
        block
        onClick={resetFilters}
        disabled={!categories.length && !needsRevision}
      >
        Сбросить фильтры
      </Button>
    </div>
  );
}
