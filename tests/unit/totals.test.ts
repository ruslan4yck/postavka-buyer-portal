import { describe, expect, it } from 'vitest';
import { sourceOrder } from '../../src/data/order';
import { getLineTotal, getOrderTotals, reconcile } from '../../src/lib/totals';
import type { OrderItem } from '../../src/types/order';

const items = sourceOrder.items;

describe('сумма каждой позиции', () => {
  it('совпадает с lineTotalKopecks из order.json для всех подобранных позиций', () => {
    for (const item of items.filter((i) => i.status === 'matched')) {
      expect(getLineTotal(item)).toBe(item.lineTotalKopecks);
    }
  });

  it('для неподобранной позиции равна null', () => {
    const pending = items.find((i) => i.id === 10);
    expect(pending?.status).toBe('pending');
    expect(pending && getLineTotal(pending)).toBeNull();
  });
});

describe('общий итог', () => {
  const totals = getOrderTotals(items);

  it('ровно 131 786 ₽ и совпадает с totalKopecks источника', () => {
    expect(totals.totalKopecks).toBe(13178600);
    expect(totals.totalKopecks).toBe(sourceOrder.totalKopecks);
  });

  it('исключает неподобранную позицию', () => {
    const withoutPending = items.filter((i) => i.status === 'matched');
    expect(getOrderTotals(withoutPending).totalKopecks).toBe(totals.totalKopecks);
    expect(totals.pricedCount).toBe(9);
  });

  it('считает подобранные и ожидающие позиции', () => {
    expect(totals.totalCount).toBe(10);
    expect(totals.matchedCount).toBe(9);
    expect(totals.pendingCount).toBe(1);
    expect(totals.matchingPercent).toBe(90);
    expect(totals.isComplete).toBe(false);
  });

  it('итог равен null, если ни одна позиция не оценена', () => {
    const none = items.map((i) => ({ ...i, status: 'pending' as const, unitPriceKopecks: null }));
    expect(getOrderTotals(none).totalKopecks).toBeNull();
  });
});

describe('обработка null в денежных полях', () => {
  it('подобранная позиция без цены не попадает в сумму и считается расхождением', () => {
    const broken: OrderItem = { ...items[0]!, unitPriceKopecks: null, lineTotalKopecks: null };
    expect(getLineTotal(broken)).toBeNull();
    expect(getOrderTotals([broken]).totalKopecks).toBeNull();
    expect(reconcile([broken], null).ok).toBe(false);
  });

  it('позиция с ценой, но в статусе pending, в сумму не входит', () => {
    const odd: OrderItem = { ...items[0]!, status: 'pending' };
    expect(getLineTotal(odd)).toBeNull();
  });
});

describe('сверка с источником', () => {
  it('исходная заявка сходится', () => {
    expect(reconcile(items, sourceOrder.totalKopecks)).toEqual({ ok: true, problems: [] });
  });

  it('находит ошибку в сумме позиции и в итоге', () => {
    const tampered = items.map((i) => (i.id === 1 ? { ...i, lineTotalKopecks: 1 } : i));
    expect(reconcile(tampered, sourceOrder.totalKopecks).ok).toBe(false);
    expect(reconcile(items, 100).ok).toBe(false);
  });
});
