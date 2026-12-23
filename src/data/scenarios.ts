import type { InvoiceDocument, OrderItem } from '../types/order';
import type { OrderScenario, ScenarioId } from '../types/scenario';
import { parseItem } from '../lib/parse';
import { getOrderTotals } from '../lib/totals';
import { sourceOrder } from './order';
import rawSyntheticItem10 from './synthetic-item-10.json';

/**
 * Демонстрационные сценарии.
 * B — исходная заявка без изменений. A, C, D — синтетические производные,
 * собранные здесь и не меняющие sourceOrder.
 */

export const DEFAULT_SCENARIO_ID: ScenarioId = 'B';

const syntheticItem10 = parseItem(rawSyntheticItem10);

/** Сценарий A: позиции клиента есть, ничего ещё не подобрано. */
const receivedItems: OrderItem[] = sourceOrder.items.map((item) => ({
  id: item.id,
  clientName: item.clientName,
  quantity: item.quantity,
  unit: item.unit,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: 'pending',
  isSynthetic: true,
}));

/** Сценарии C и D: позиции 1–9 из источника + синтетическая позиция 10. */
const fullyMatchedItems: OrderItem[] = sourceOrder.items.map((item) =>
  item.id === syntheticItem10.id ? syntheticItem10 : item,
);

const fullyMatchedTotal = getOrderTotals(fullyMatchedItems).totalKopecks;

/** Демонстрационный счёт для полностью подобранного предложения (синтетический). */
export const syntheticProposalInvoice: InvoiceDocument = {
  number: `${sourceOrder.invoice.number}-2`,
  filename: 'invoice-demo-proposal.pdf',
  url: '/materials/invoice-demo-proposal.pdf',
  downloadName: `Демо-счёт ${sourceOrder.invoice.number}-2 к заявке ${sourceOrder.number}.pdf`,
  isTraining: true,
  isSynthetic: true,
  note: 'Демонстрационный счёт для синтетического сценария. Не для реальных платежей.',
};

export const SCENARIOS: Record<ScenarioId, OrderScenario> = {
  A: {
    id: 'A',
    label: 'Заявка получена',
    reviewerNote: 'Синтетическое состояние: товары ещё не подобраны, стоимость не рассчитана, счёт не выставлен.',
    isOriginal: false,
    stage: 'received',
    paymentStatus: 'unpaid',
    items: receivedItems,
    expectedTotalKopecks: null,
    invoice: null,
  },
  B: {
    id: 'B',
    label: 'Подбор товаров',
    reviewerNote: 'Исходные данные order.json без изменений: 9 из 10 позиций подобраны.',
    isOriginal: true,
    stage: 'matching',
    paymentStatus: sourceOrder.paymentStatus,
    items: sourceOrder.items,
    expectedTotalKopecks: sourceOrder.totalKopecks,
    invoice: sourceOrder.invoice,
  },
  C: {
    id: 'C',
    label: 'Согласование',
    reviewerNote:
      'Синтетическое состояние: позиция 10 заполнена демонстрационными данными, итог пересчитан, выставлен отдельный демо-счёт.',
    isOriginal: false,
    stage: 'approval',
    paymentStatus: 'unpaid',
    items: fullyMatchedItems,
    expectedTotalKopecks: fullyMatchedTotal,
    invoice: syntheticProposalInvoice,
  },
  D: {
    id: 'D',
    label: 'Обработка завершена',
    reviewerNote: 'Синтетическое состояние: предложение согласовано, оплата получена (мок). Отгрузка не показывается.',
    isOriginal: false,
    stage: 'completed',
    paymentStatus: 'paid',
    items: fullyMatchedItems,
    expectedTotalKopecks: fullyMatchedTotal,
    invoice: syntheticProposalInvoice,
  },
};

export const SCENARIO_IDS: readonly ScenarioId[] = ['A', 'B', 'C', 'D'];

export function getScenario(id: ScenarioId): OrderScenario {
  return SCENARIOS[id];
}
