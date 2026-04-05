import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Skeleton,
  Typography,
  message,
} from 'antd';
import { BulbOutlined, DollarOutlined, LeftOutlined } from '@ant-design/icons';
import { fetchItem, updateItem } from '@/api/items';
import { generateDescription, suggestPrice } from '@/api/llm';
import { LlmResultCard } from '@/components/LlmResultCard';
import type {
  AutoParams,
  Category,
  ElectronicsParams,
  ItemUpdatePayload,
  RealEstateParams,
} from '@/types';

const DRAFT_KEY = (id: string) => `ad_draft_${id}`;

type FormValues = {
  title: string;
  price: number;
  description?: string;
  auto?: AutoParams;
  real_estate?: RealEstateParams;
  electronics?: ElectronicsParams;
};

type LlmState = {
  loading: boolean;
  result: string | null;
  error: string | null;
};

const initialLlm: LlmState = { loading: false, result: null, error: null };

function AutoFields() {
  return (
    <>
      <Form.Item label="Бренд" name={['auto', 'brand']}>
        <Input allowClear />
      </Form.Item>
      <Form.Item label="Модель" name={['auto', 'model']}>
        <Input allowClear />
      </Form.Item>
      <Form.Item label="Год выпуска" name={['auto', 'yearOfManufacture']}>
        <InputNumber style={{ width: '100%' }} min={1900} max={2100} />
      </Form.Item>
      <Form.Item label="Коробка передач" name={['auto', 'transmission']}>
        <Select
          allowClear
          options={[
            { value: 'automatic', label: 'Автоматическая' },
            { value: 'manual', label: 'Механическая' },
          ]}
        />
      </Form.Item>
      <Form.Item label="Пробег, км" name={['auto', 'mileage']}>
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>
      <Form.Item label="Мощность двигателя, л.с." name={['auto', 'enginePower']}>
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>
    </>
  );
}

function RealEstateFields() {
  return (
    <>
      <Form.Item label="Тип" name={['real_estate', 'type']}>
        <Select
          allowClear
          options={[
            { value: 'flat', label: 'Квартира' },
            { value: 'house', label: 'Дом' },
            { value: 'room', label: 'Комната' },
          ]}
        />
      </Form.Item>
      <Form.Item label="Адрес" name={['real_estate', 'address']}>
        <Input allowClear />
      </Form.Item>
      <Form.Item label="Площадь, м²" name={['real_estate', 'area']}>
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>
      <Form.Item label="Этаж" name={['real_estate', 'floor']}>
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>
    </>
  );
}

function ElectronicsFields() {
  return (
    <>
      <Form.Item label="Тип" name={['electronics', 'type']}>
        <Select
          allowClear
          options={[
            { value: 'phone', label: 'Телефон' },
            { value: 'laptop', label: 'Ноутбук' },
            { value: 'misc', label: 'Другое' },
          ]}
        />
      </Form.Item>
      <Form.Item label="Бренд" name={['electronics', 'brand']}>
        <Input allowClear />
      </Form.Item>
      <Form.Item label="Модель" name={['electronics', 'model']}>
        <Input allowClear />
      </Form.Item>
      <Form.Item label="Состояние" name={['electronics', 'condition']}>
        <Select
          allowClear
          options={[
            { value: 'new', label: 'Новый' },
            { value: 'used', label: 'Б/У' },
          ]}
        />
      </Form.Item>
      <Form.Item label="Цвет" name={['electronics', 'color']}>
        <Input allowClear />
      </Form.Item>
    </>
  );
}

export function AdEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<FormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const [category, setCategory] = useState<Category>('electronics');
  const [descriptionLen, setDescriptionLen] = useState(0);
  const [descLlm, setDescLlm] = useState<LlmState>(initialLlm);
  const [priceLlm, setPriceLlm] = useState<LlmState>(initialLlm);
  const [showPriceLlm, setShowPriceLlm] = useState(false);

  const descLlmRef = useRef(descLlm);
  descLlmRef.current = descLlm;

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(Number(id)),
    enabled: !!id,
  });

  useEffect(() => {
    if (!item || !id) return;

    setCategory(item.category);

    const draftRaw = localStorage.getItem(DRAFT_KEY(id));
    const draft = draftRaw ? (JSON.parse(draftRaw) as FormValues) : null;

    if (draft) {
      form.setFieldsValue(draft);
      setDescriptionLen((draft.description ?? '').length);
    } else {
      const values: FormValues = {
        title: item.title,
        price: item.price ?? 0,
        description: item.description,
        [item.category]: item.params,
      };
      form.setFieldsValue(values);
      setDescriptionLen((item.description ?? '').length);
    }
  }, [item, id, form]);

  const saveDraft = useCallback(() => {
    if (!id) return;
    const values = form.getFieldsValue();
    localStorage.setItem(DRAFT_KEY(id), JSON.stringify(values));
  }, [form, id]);

  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: async (values: FormValues) => {
      if (!id) return;
      const params = values[category] ?? {};
      const payload: ItemUpdatePayload = {
        category,
        title: values.title,
        description: values.description,
        price: values.price,
        params,
      };
      await updateItem(Number(id), payload);
    },
    onSuccess: () => {
      if (id) localStorage.removeItem(DRAFT_KEY(id));
      queryClient.invalidateQueries({ queryKey: ['item', id] });
      navigate(`/ads/${id}`);
    },
    onError: () => {
      messageApi.error('Не удалось сохранить изменения');
    },
  });

  function getItemParams() {
    const values = form.getFieldsValue();
    return values[category] ?? {};
  }

  async function handleGenerateDesc(retry = false) {
    if (!item) return;
    setDescLlm({ loading: true, result: null, error: null });

    const values = form.getFieldsValue();
    const currentDesc = retry ? undefined : values.description;

    try {
      const result = await generateDescription(
        values.title || item.title,
        category,
        values.price ?? item.price,
        getItemParams(),
        currentDesc,
      );
      setDescLlm({ loading: false, result, error: null });
    } catch {
      setDescLlm({ loading: false, result: null, error: 'Не удалось подключиться к Ollama. Убедитесь, что сервис запущен.' });
    }
  }

  async function handleSuggestPrice() {
    if (!item) return;
    setShowPriceLlm(true);
    setPriceLlm({ loading: true, result: null, error: null });

    const values = form.getFieldsValue();
    try {
      const result = await suggestPrice(values.title || item.title, category, getItemParams());
      setPriceLlm({ loading: false, result, error: null });
    } catch {
      setPriceLlm({ loading: false, result: null, error: 'Не удалось подключиться к Ollama.' });
    }
  }

  function applyDescription(value: string) {
    form.setFieldValue('description', value);
    setDescriptionLen(value.length);
    setDescLlm(initialLlm);
  }

  function applyPrice(value: string) {
    const match = value.match(/[\d\s]+/);
    if (match) {
      const num = parseInt(match[0].replace(/\s/g, ''), 10);
      if (!isNaN(num)) form.setFieldValue('price', num);
    }
    setShowPriceLlm(false);
    setPriceLlm(initialLlm);
  }

  if (isLoading) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 24px' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 24px' }}>
        <Alert type="error" message="Объявление не найдено" />
      </div>
    );
  }

  const hasDesc = !!descLlm.result || descLlm.loading || !!descLlm.error;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 24px' }}>
      {contextHolder}

      <Link to={`/ads/${id}`}>
        <Button type="text" icon={<LeftOutlined />} style={{ marginBottom: 16, paddingLeft: 0 }}>
          К объявлению
        </Button>
      </Link>

      <Typography.Title level={2} style={{ marginTop: 0, marginBottom: 24 }}>
        Редактирование объявления
      </Typography.Title>

      <Form
        form={form}
        layout="vertical"
        onValuesChange={saveDraft}
        onFinish={(values) => save(values)}
        requiredMark="optional"
      >
        <Form.Item label="Категория">
          <Select
            value={category}
            disabled
            options={[
              { value: 'auto', label: 'Авто' },
              { value: 'real_estate', label: 'Недвижимость' },
              { value: 'electronics', label: 'Электроника' },
            ]}
          />
        </Form.Item>

        <Form.Item
          label={<strong>Название</strong>}
          name="title"
          rules={[{ required: true, message: 'Укажите название' }]}
        >
          <Input allowClear />
        </Form.Item>

        <Form.Item
          label={<strong>Цена</strong>}
          name="price"
          rules={[{ required: true, message: 'Укажите цену' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            min={0}
            addonAfter="₽"
          />
        </Form.Item>

        {showPriceLlm && (
          <div style={{ marginBottom: 16 }}>
            <LlmResultCard
              loading={priceLlm.loading}
              result={priceLlm.result}
              error={priceLlm.error}
              onApply={applyPrice}
              onClose={() => { setShowPriceLlm(false); setPriceLlm(initialLlm); }}
              onRetry={handleSuggestPrice}
            />
          </div>
        )}

        {!showPriceLlm && (
          <div style={{ marginBottom: 16 }}>
            <Button
              icon={<DollarOutlined />}
              onClick={handleSuggestPrice}
              style={{ background: '#fff7e6', borderColor: '#ffd591', color: '#d46b08' }}
            >
              Узнать рыночную цену
            </Button>
          </div>
        )}

        <Typography.Title level={5} style={{ marginBottom: 12 }}>
          Характеристики
        </Typography.Title>

        {category === 'auto' && <AutoFields />}
        {category === 'real_estate' && <RealEstateFields />}
        {category === 'electronics' && <ElectronicsFields />}

        <Form.Item
          label="Описание"
          name="description"
          style={{ marginTop: 8 }}
        >
          <Input.TextArea
            rows={4}
            maxLength={1000}
            onChange={(e) => setDescriptionLen(e.target.value.length)}
            style={{ resize: 'vertical' }}
          />
        </Form.Item>

        <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
          <Button
            icon={<BulbOutlined />}
            onClick={() => handleGenerateDesc()}
            style={{ background: '#fff7e6', borderColor: '#ffd591', color: '#d46b08' }}
          >
            {form.getFieldValue('description') ? 'Улучшить описание' : 'Придумать описание'}
          </Button>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {descriptionLen} / 1000
          </Typography.Text>
        </Flex>

        {hasDesc && (
          <div style={{ marginBottom: 16 }}>
            <LlmResultCard
              loading={descLlm.loading}
              result={descLlm.result}
              error={descLlm.error}
              onApply={applyDescription}
              onClose={() => setDescLlm(initialLlm)}
              onRetry={() => handleGenerateDesc(true)}
            />
          </div>
        )}

        <Flex gap={12} style={{ marginTop: 8 }}>
          <Button type="primary" htmlType="submit" loading={isSaving}>
            Сохранить
          </Button>
          <Button onClick={() => navigate(`/ads/${id}`)}>Отменить</Button>
        </Flex>
      </Form>
    </div>
  );
}
