import type { MatchStatus, OrderItem } from '../types/order';

export type PositionFilter = 'all' | MatchStatus;

export const POSITION_FILTERS: { id: PositionFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'matched', label: 'Подобрано' },
  { id: 'pending', label: 'Ожидает подбора' },
];

/** Нижний регистр, ё → е, одинарные пробелы: «Отвод  DN110» найдёт «отвод dn110». */
export function normalizeSearch(value: string): string {
  return value.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').replace(/\s+/g, ' ').trim();
}

export function matchesQuery(item: OrderItem, query: string): boolean {
  const needle = normalizeSearch(query);
  if (needle === '') return true;
  const haystack = [item.clientName, item.supplierName ?? '', item.supplierSku ?? '']
    .map(normalizeSearch)
    .join('\n');
  return haystack.includes(needle);
}

export function matchesFilter(item: OrderItem, filter: PositionFilter): boolean {
  return filter === 'all' || item.status === filter;
}

export function filterItems(items: readonly OrderItem[], query: string, filter: PositionFilter): OrderItem[] {
  return items.filter((item) => matchesFilter(item, filter) && matchesQuery(item, query));
}

/** Счётчики для вкладок фильтра с учётом текущего поиска. */
export function countByFilter(items: readonly OrderItem[], query: string): Record<PositionFilter, number> {
  const found = items.filter((item) => matchesQuery(item, query));
  return {
    all: found.length,
    matched: found.filter((item) => item.status === 'matched').length,
    pending: found.filter((item) => item.status === 'pending').length,
  };
}
