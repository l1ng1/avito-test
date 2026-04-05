import { Card, Tag, Typography, Flex } from 'antd';
import { useNavigate } from 'react-router-dom';
import type { ItemListEntry } from '@/types';
import { formatPrice, categoryLabel } from '@/utils/formatters';
import { ImagePlaceholder } from './ImagePlaceholder';

type Props = {
  item: ItemListEntry;
  listView?: boolean;
};

export function ItemCard({ item, listView }: Props) {
  const navigate = useNavigate();

  if (listView) {
    return (
      <Card
        hoverable
        onClick={() => navigate(`/ads/${item.id}`)}
        styles={{ body: { padding: '12px 16px' } }}
      >
        <Flex gap={16} align="center">
          <div style={{ width: 72, height: 72, flexShrink: 0 }}>
            <ImagePlaceholder width={72} height={72} />
          </div>
          <Flex vertical gap={4} style={{ flex: 1, minWidth: 0 }}>
            <Tag color="default" style={{ width: 'fit-content' }}>
              {categoryLabel(item.category)}
            </Tag>
            <Typography.Text strong ellipsis>
              {item.title}
            </Typography.Text>
            <Typography.Text type="secondary">{formatPrice(item.price)}</Typography.Text>
          </Flex>
          {item.needsRevision && (
            <Tag color="orange" style={{ flexShrink: 0 }}>
              Требует доработок
            </Tag>
          )}
        </Flex>
      </Card>
    );
  }

  return (
    <Card
      hoverable
      onClick={() => navigate(`/ads/${item.id}`)}
      cover={<ImagePlaceholder width="100%" height={160} />}
      styles={{ body: { padding: '12px' } }}
    >
      <Flex vertical gap={6}>
        <Tag color="default" style={{ width: 'fit-content' }}>
          {categoryLabel(item.category)}
        </Tag>
        <Typography.Text strong ellipsis>
          {item.title}
        </Typography.Text>
        <Typography.Text strong style={{ fontSize: 15 }}>
          {formatPrice(item.price)}
        </Typography.Text>
        {item.needsRevision && (
          <Flex align="center" gap={4}>
            <span style={{ color: '#fa8c16', fontSize: 8 }}>●</span>
            <Typography.Text style={{ color: '#fa8c16', fontSize: 12 }}>
              Требует доработок
            </Typography.Text>
          </Flex>
        )}
      </Flex>
    </Card>
  );
}
