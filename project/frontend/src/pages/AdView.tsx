import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Descriptions,
  Flex,
  Skeleton,
  Tag,
  Typography,
} from 'antd';
import { EditOutlined, LeftOutlined } from '@ant-design/icons';
import { fetchItem } from '@/api/items';
import { ImagePlaceholder } from '@/components/ImagePlaceholder';
import {
  categoryLabel,
  conditionLabel,
  electronicsTypeLabel,
  formatDate,
  formatPrice,
  getMissingFields,
  realEstateTypeLabel,
  transmissionLabel,
} from '@/utils/formatters';
import type { AutoParams, ElectronicsParams, ItemDetail, RealEstateParams } from '@/types';

function ParamsDescriptions({ item }: { item: ItemDetail }) {
  if (item.category === 'auto') {
    const p = item.params as AutoParams;
    return (
      <Descriptions column={1} size="small" labelStyle={{ color: '#8c8c8c', width: 160 }}>
        {p.brand && <Descriptions.Item label="Бренд">{p.brand}</Descriptions.Item>}
        {p.model && <Descriptions.Item label="Модель">{p.model}</Descriptions.Item>}
        {p.yearOfManufacture && (
          <Descriptions.Item label="Год выпуска">{p.yearOfManufacture}</Descriptions.Item>
        )}
        {p.transmission && (
          <Descriptions.Item label="Коробка передач">
            {transmissionLabel(p.transmission)}
          </Descriptions.Item>
        )}
        {p.mileage != null && (
          <Descriptions.Item label="Пробег">{p.mileage} км</Descriptions.Item>
        )}
        {p.enginePower != null && (
          <Descriptions.Item label="Мощность двигателя">{p.enginePower} л.с.</Descriptions.Item>
        )}
      </Descriptions>
    );
  }

  if (item.category === 'real_estate') {
    const p = item.params as RealEstateParams;
    return (
      <Descriptions column={1} size="small" labelStyle={{ color: '#8c8c8c', width: 160 }}>
        {p.type && (
          <Descriptions.Item label="Тип">{realEstateTypeLabel(p.type)}</Descriptions.Item>
        )}
        {p.address && <Descriptions.Item label="Адрес">{p.address}</Descriptions.Item>}
        {p.area != null && (
          <Descriptions.Item label="Площадь">{p.area} м²</Descriptions.Item>
        )}
        {p.floor != null && (
          <Descriptions.Item label="Этаж">{p.floor}</Descriptions.Item>
        )}
      </Descriptions>
    );
  }

  const p = item.params as ElectronicsParams;
  return (
    <Descriptions column={1} size="small" labelStyle={{ color: '#8c8c8c', width: 160 }}>
      {p.type && (
        <Descriptions.Item label="Тип">{electronicsTypeLabel(p.type)}</Descriptions.Item>
      )}
      {p.brand && <Descriptions.Item label="Бренд">{p.brand}</Descriptions.Item>}
      {p.model && <Descriptions.Item label="Модель">{p.model}</Descriptions.Item>}
      {p.condition && (
        <Descriptions.Item label="Состояние">{conditionLabel(p.condition)}</Descriptions.Item>
      )}
      {p.color && <Descriptions.Item label="Цвет">{p.color}</Descriptions.Item>}
    </Descriptions>
  );
}

export function AdView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(Number(id)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
        <Alert
          type="error"
          message="Объявление не найдено"
          description="Проверьте правильность ссылки или вернитесь к списку."
          action={
            <Button onClick={() => navigate('/ads')} size="small">
              К списку
            </Button>
          }
        />
      </div>
    );
  }

  const missingFields = getMissingFields(item.category, item.params, item.description);

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
      <Link to="/ads">
        <Button type="text" icon={<LeftOutlined />} style={{ marginBottom: 12, paddingLeft: 0 }}>
          Мои объявления
        </Button>
      </Link>

      <Flex justify="space-between" align="flex-start" style={{ marginBottom: 8 }}>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            {item.title}
          </Typography.Title>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => navigate(`/ads/${item.id}/edit`)}
            style={{ marginTop: 12 }}
          >
            Редактировать
          </Button>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Typography.Title level={3} style={{ margin: 0 }}>
            {formatPrice(item.price)}
          </Typography.Title>
          <Typography.Text type="secondary" style={{ display: 'block', fontSize: 13 }}>
            Опубликовано: {formatDate(item.createdAt)}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', fontSize: 13 }}>
            Отредактировано: {formatDate(item.updatedAt)}
          </Typography.Text>
        </div>
      </Flex>

      <div style={{ borderTop: '1px solid #f0f0f0', margin: '16px 0' }} />

      <Flex gap={32} align="flex-start" style={{ marginTop: 8 }}>
        <div style={{ flexShrink: 0 }}>
          <ImagePlaceholder width={280} height={240} />
          <Flex gap={8} style={{ marginTop: 8 }}>
            {[1, 2, 3, 4].map((i) => (
              <ImagePlaceholder key={i} width={62} height={62} />
            ))}
          </Flex>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {missingFields.length > 0 && (
            <Alert
              type="warning"
              icon={<span>⚠️</span>}
              message={<strong>Требуются доработки</strong>}
              description={
                <>
                  <div style={{ marginBottom: 4 }}>У объявления не заполнены поля:</div>
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {missingFields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </>
              }
              style={{ marginBottom: 16 }}
            />
          )}

          <Flex align="center" gap={8} style={{ marginBottom: 12 }}>
            <Typography.Text strong style={{ fontSize: 15 }}>
              Характеристики
            </Typography.Text>
            <Tag color="default">{categoryLabel(item.category)}</Tag>
          </Flex>

          <ParamsDescriptions item={item} />
        </div>
      </Flex>

      {item.description && (
        <div style={{ marginTop: 32 }}>
          <Typography.Title level={4}>Описание</Typography.Title>
          <Typography.Paragraph>{item.description}</Typography.Paragraph>
        </div>
      )}
    </div>
  );
}
