import type { Category, ItemParams } from '@/types';
import { categoryLabel, formatParams } from '@/utils/formatters';

const OLLAMA_URL = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'llama3';

async function ollamaGenerate(prompt: string): Promise<string> {
  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status}`);
  }

  const data = (await response.json()) as { response: string };
  return data.response.trim();
}

function buildItemContext(
  title: string,
  category: Category,
  price: number | null,
  params: ItemParams,
  description?: string,
): string {
  const lines = [
    `Категория: ${categoryLabel(category)}`,
    `Название: ${title}`,
    price != null ? `Цена: ${price} ₽` : null,
    `Характеристики: ${formatParams(category, params)}`,
    description ? `Текущее описание: ${description}` : null,
  ].filter(Boolean);

  return lines.join('\n');
}

export async function generateDescription(
  title: string,
  category: Category,
  price: number | null,
  params: ItemParams,
  currentDescription?: string,
): Promise<string> {
  const context = buildItemContext(title, category, price, params, currentDescription);
  const action = currentDescription ? 'Улучши' : 'Придумай';

  const prompt = `Ты помощник продавца на Авито. ${action} привлекательное описание объявления на русском языке.
Отвечай ТОЛЬКО текстом описания, без вступления, заголовков и лишних слов.
Длина: 100–300 символов.

${context}

Описание:`;

  return ollamaGenerate(prompt);
}

export async function suggestPrice(
  title: string,
  category: Category,
  params: ItemParams,
): Promise<string> {
  const context = buildItemContext(title, category, null, params);

  const prompt = `Ты эксперт по вторичному рынку России. Оцени рыночную стоимость товара.
Отвечай кратко: диапазон цен в рублях и 1–2 предложения обоснования. Без лишних слов.

${context}

Оценка:`;

  return ollamaGenerate(prompt);
}
