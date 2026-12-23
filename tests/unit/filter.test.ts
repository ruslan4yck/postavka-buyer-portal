import { describe, expect, it } from 'vitest';
import { sourceOrder } from '../../src/data/order';
import { countByFilter, filterItems, normalizeSearch } from '../../src/lib/filter';
import { getOrderTotals } from '../../src/lib/totals';

const items = sourceOrder.items;
const ids = (list: { id: number }[]) => list.map((i) => i.id);

describe('фильтрация', () => {
  it('«Все» возвращает 10 позиций', () => {
    expect(filterItems(items, '', 'all')).toHaveLength(10);
  });

  it('«Подобрано» — 9, «Ожидает подбора» — только позиция 10', () => {
    expect(filterItems(items, '', 'matched')).toHaveLength(9);
    expect(ids(filterItems(items, '', 'pending'))).toEqual([10]);
  });

  it('счётчики вкладок', () => {
    expect(countByFilter(items, '')).toEqual({ all: 10, matched: 9, pending: 1 });
  });
});

describe('поиск', () => {
  it('ищет по исходному наименованию клиента', () => {
    expect(ids(filterItems(items, 'клапан', 'all'))).toEqual([9]);
  });

  it('ищет по наименованию поставщика без учёта регистра', () => {
    expect(ids(filterItems(items, 'sinikon', 'all'))).toEqual([1]);
  });

  it('ищет по артикулу', () => {
    expect(ids(filterItems(items, 'DEMO-008', 'all'))).toEqual([8]);
  });

  it('находит неподобранную позицию по наименованию клиента', () => {
    expect(ids(filterItems(items, 'DN160/110', 'all'))).toEqual([10]);
  });

  it('сочетает поиск и фильтр', () => {
    expect(ids(filterItems(items, 'тройник', 'all'))).toEqual([5, 10]);
    expect(ids(filterItems(items, 'тройник', 'pending'))).toEqual([10]);
    expect(countByFilter(items, 'тройник')).toEqual({ all: 2, matched: 1, pending: 1 });
  });

  it('пустой результат, если ничего не найдено', () => {
    expect(filterItems(items, 'несуществующий товар', 'all')).toEqual([]);
  });

  it('нормализует пробелы и ё', () => {
    expect(normalizeSearch('  Отвод   DN110  ')).toBe('отвод dn110');
    expect(normalizeSearch('Ёлка')).toBe('елка');
  });

  it('не меняет общую стоимость заявки', () => {
    const before = getOrderTotals(items).totalKopecks;
    filterItems(items, 'тройник', 'pending');
    expect(getOrderTotals(items).totalKopecks).toBe(before);
  });
});
