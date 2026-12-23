import { describe, expect, it } from 'vitest';
import rawOrder from '../../src/data/order.json';
import { sourceOrder } from '../../src/data/order';
import { DEFAULT_SCENARIO_ID, getScenario, SCENARIO_IDS } from '../../src/data/scenarios';
import { getNextStage, getStepState, PROCESSING_STAGES } from '../../src/lib/status';
import { getOrderTotals, reconcile } from '../../src/lib/totals';

describe('демо-сценарии', () => {
  it('по умолчанию открывается исходный сценарий B', () => {
    expect(DEFAULT_SCENARIO_ID).toBe('B');
    const b = getScenario('B');
    expect(b.isOriginal).toBe(true);
    expect(b.items).toBe(sourceOrder.items);
    expect(b.stage).toBe('matching');
    expect(b.paymentStatus).toBe('unpaid');
    expect(b.invoice?.number).toBe('DEMO-853933');
    expect(getOrderTotals(b.items).totalKopecks).toBe(13178600);
  });

  it('A: ничего не подобрано, стоимость не рассчитана, счёта нет', () => {
    const a = getScenario('A');
    const totals = getOrderTotals(a.items);
    expect(a.stage).toBe('received');
    expect(totals.matchedCount).toBe(0);
    expect(totals.totalKopecks).toBeNull();
    expect(a.invoice).toBeNull();
  });

  it('C: все позиции подобраны, итог пересчитан, исходный счёт не используется', () => {
    const c = getScenario('C');
    const totals = getOrderTotals(c.items);
    expect(c.stage).toBe('approval');
    expect(totals.pendingCount).toBe(0);
    expect(totals.totalKopecks).toBe(13178600 + 660000);
    expect(c.items.find((i) => i.id === 10)?.isSynthetic).toBe(true);
    expect(c.invoice?.number).not.toBe(sourceOrder.invoice.number);
    expect(c.invoice?.isSynthetic).toBe(true);
    expect(reconcile(c.items, c.expectedTotalKopecks).ok).toBe(true);
  });

  it('D: обработка завершена, оплата получена', () => {
    const d = getScenario('D');
    expect(d.stage).toBe('completed');
    expect(d.paymentStatus).toBe('paid');
    expect(PROCESSING_STAGES.every((s) => getStepState(s, d.stage) === 'done')).toBe(true);
  });

  it('синтетические сценарии не изменяют исходные данные', () => {
    SCENARIO_IDS.forEach((id) => getScenario(id));
    const item10 = sourceOrder.items.find((i) => i.id === 10);
    expect(item10?.unitPriceKopecks).toBeNull();
    expect(item10?.supplierName).toBeNull();
    expect(rawOrder.items[9]?.unitPriceKopecks).toBeNull();
  });
});

describe('статусы', () => {
  it('статус оплаты и этап обработки независимы', () => {
    const combos = SCENARIO_IDS.map((id) => {
      const s = getScenario(id);
      return `${s.stage}/${s.paymentStatus}`;
    });
    // Один и тот же статус оплаты встречается на разных этапах обработки.
    expect(combos).toContain('matching/unpaid');
    expect(combos).toContain('approval/unpaid');
    expect(combos).toContain('completed/paid');
    // Смена оплаты не трогает этап: C и D различаются оплатой, а этап задаётся отдельно.
    expect(getScenario('C').items).toBe(getScenario('D').items);
  });

  it('состояния шагов для этапа «Подбор товаров»', () => {
    expect(PROCESSING_STAGES.map((s) => getStepState(s, 'matching'))).toEqual([
      'done',
      'current',
      'upcoming',
      'upcoming',
    ]);
    expect(getNextStage('matching')).toBe('approval');
    expect(getNextStage('completed')).toBeNull();
  });
});
