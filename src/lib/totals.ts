import type { OrderItem } from '../types/order';
import { multiplyKopecks } from './money';

/** Сумма позиции из цены и количества. null — позиция не оценена и в итог не входит. */
export function getLineTotal(item: OrderItem): number | null {
  if (item.status !== 'matched') return null;
  return multiplyKopecks(item.unitPriceKopecks, item.quantity);
}

/** Позиция подобрана и имеет цену — только такие позиции входят в стоимость. */
export function isPriced(item: OrderItem): boolean {
  return getLineTotal(item) !== null;
}

export interface OrderTotals {
  /** Сумма оценённых позиций в копейках; null, если ни одна позиция не оценена. */
  totalKopecks: number | null;
  totalCount: number;
  matchedCount: number;
  pendingCount: number;
  pricedCount: number;
  /** Доля подобранных позиций, 0–100, целое. Это не прогресс всей заявки. */
  matchingPercent: number;
  /** true — в сумму вошли все позиции заявки. */
  isComplete: boolean;
}

export function getOrderTotals(items: readonly OrderItem[]): OrderTotals {
  let total = 0;
  let pricedCount = 0;
  let matchedCount = 0;

  for (const item of items) {
    if (item.status === 'matched') matchedCount += 1;
    const line = getLineTotal(item);
    if (line !== null) {
      total += line;
      pricedCount += 1;
    }
  }

  const totalCount = items.length;
  return {
    totalKopecks: pricedCount > 0 ? total : null,
    totalCount,
    matchedCount,
    pendingCount: totalCount - matchedCount,
    pricedCount,
    matchingPercent: totalCount === 0 ? 0 : Math.round((matchedCount / totalCount) * 100),
    isComplete: totalCount > 0 && pricedCount === totalCount,
  };
}

export interface DataCheck {
  ok: boolean;
  problems: string[];
}

/**
 * Сверяет вычисленные значения с данными источника:
 * сумму каждой позиции с lineTotalKopecks и общий итог с ожидаемым totalKopecks.
 */
export function reconcile(items: readonly OrderItem[], expectedTotalKopecks: number | null): DataCheck {
  const problems: string[] = [];

  for (const item of items) {
    const computed = getLineTotal(item);
    if (item.status === 'matched' && item.unitPriceKopecks === null) {
      problems.push(`Позиция ${item.id}: подобрана, но цена не указана`);
    }
    if (computed !== null && item.lineTotalKopecks !== null && computed !== item.lineTotalKopecks) {
      problems.push(
        `Позиция ${item.id}: сумма ${item.lineTotalKopecks} не равна цене × количество (${computed})`,
      );
    }
  }

  const { totalKopecks } = getOrderTotals(items);
  if (expectedTotalKopecks !== null && totalKopecks !== expectedTotalKopecks) {
    problems.push(`Итог ${String(totalKopecks)} не совпадает с итогом источника ${expectedTotalKopecks}`);
  }

  return { ok: problems.length === 0, problems };
}
