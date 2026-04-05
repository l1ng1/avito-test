import type { Category, ItemParams, AutoParams, RealEstateParams, ElectronicsParams } from '@/types';

export function formatPrice(price: number | null): string {
  if (price == null) return '—';
  return price.toLocaleString('ru-RU') + ' ₽';
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function categoryLabel(category: Category): string {
  const map: Record<Category, string> = {
    auto: 'Авто',
    real_estate: 'Недвижимость',
    electronics: 'Электроника',
  };
  return map[category];
}

export function transmissionLabel(v: string): string {
  return v === 'automatic' ? 'Автоматическая' : 'Механическая';
}

export function conditionLabel(v: string): string {
  return v === 'new' ? 'Новый' : 'Б/У';
}

export function realEstateTypeLabel(v: string): string {
  const map: Record<string, string> = { flat: 'Квартира', house: 'Дом', room: 'Комната' };
  return map[v] ?? v;
}

export function electronicsTypeLabel(v: string): string {
  const map: Record<string, string> = { phone: 'Телефон', laptop: 'Ноутбук', misc: 'Другое' };
  return map[v] ?? v;
}

export function formatParams(category: Category, params: ItemParams): string {
  const parts: string[] = [];

  if (category === 'auto') {
    const p = params as AutoParams;
    if (p.brand) parts.push(`Бренд: ${p.brand}`);
    if (p.model) parts.push(`Модель: ${p.model}`);
    if (p.yearOfManufacture) parts.push(`Год: ${p.yearOfManufacture}`);
    if (p.transmission) parts.push(`КПП: ${transmissionLabel(p.transmission)}`);
    if (p.mileage != null) parts.push(`Пробег: ${p.mileage} км`);
    if (p.enginePower != null) parts.push(`Мощность: ${p.enginePower} л.с.`);
  } else if (category === 'real_estate') {
    const p = params as RealEstateParams;
    if (p.type) parts.push(`Тип: ${realEstateTypeLabel(p.type)}`);
    if (p.address) parts.push(`Адрес: ${p.address}`);
    if (p.area != null) parts.push(`Площадь: ${p.area} м²`);
    if (p.floor != null) parts.push(`Этаж: ${p.floor}`);
  } else {
    const p = params as ElectronicsParams;
    if (p.type) parts.push(`Тип: ${electronicsTypeLabel(p.type)}`);
    if (p.brand) parts.push(`Бренд: ${p.brand}`);
    if (p.model) parts.push(`Модель: ${p.model}`);
    if (p.condition) parts.push(`Состояние: ${conditionLabel(p.condition)}`);
    if (p.color) parts.push(`Цвет: ${p.color}`);
  }

  return parts.join(', ') || 'не указаны';
}

export function getMissingFields(category: Category, params: ItemParams, description?: string): string[] {
  const missing: string[] = [];

  if (!description) missing.push('Описание');

  if (category === 'auto') {
    const p = params as AutoParams;
    if (!p.brand) missing.push('Бренд');
    if (!p.model) missing.push('Модель');
    if (!p.yearOfManufacture) missing.push('Год выпуска');
    if (!p.transmission) missing.push('Коробка передач');
    if (p.mileage == null) missing.push('Пробег');
    if (p.enginePower == null) missing.push('Мощность двигателя');
  } else if (category === 'real_estate') {
    const p = params as RealEstateParams;
    if (!p.type) missing.push('Тип');
    if (!p.address) missing.push('Адрес');
    if (p.area == null) missing.push('Площадь');
    if (p.floor == null) missing.push('Этаж');
  } else {
    const p = params as ElectronicsParams;
    if (!p.type) missing.push('Тип');
    if (!p.brand) missing.push('Бренд');
    if (!p.model) missing.push('Модель');
    if (!p.condition) missing.push('Состояние');
    if (!p.color) missing.push('Цвет');
  }

  return missing;
}
