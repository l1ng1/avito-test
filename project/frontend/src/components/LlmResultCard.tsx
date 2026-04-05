import { Button, Card, Flex, Spin, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

type Props = {
  loading: boolean;
  result: string | null;
  error: string | null;
  onApply: (value: string) => void;
  onClose: () => void;
  onRetry: () => void;
};

export function LlmResultCard({ loading, result, error, onApply, onClose, onRetry }: Props) {
  return (
    <Card
      size="small"
      style={{ maxWidth: 340, border: '1px solid #e8e8e8' }}
      styles={{ body: { padding: '12px 14px' } }}
    >
      {loading && (
        <Flex align="center" gap={8}>
          <Spin size="small" />
          <Typography.Text type="secondary">Генерирую ответ…</Typography.Text>
        </Flex>
      )}

      {!loading && error && (
        <Typography.Text type="danger" style={{ fontSize: 13 }}>
          {error}
        </Typography.Text>
      )}

      {!loading && result && (
        <>
          <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
            Ответ AI:
          </Typography.Text>
          <Typography.Text style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
            {result}
          </Typography.Text>
          <Flex gap={8}>
            <Button type="primary" size="small" onClick={() => onApply(result)}>
              Применить
            </Button>
            <Button size="small" onClick={onClose}>
              Закрыть
            </Button>
          </Flex>
        </>
      )}

      {!loading && (
        <Button
          type="link"
          size="small"
          icon={<ReloadOutlined />}
          onClick={onRetry}
          style={{ padding: 0, marginTop: result ? 8 : 0, color: '#fa8c16' }}
        >
          Повторить запрос
        </Button>
      )}
    </Card>
  );
}
