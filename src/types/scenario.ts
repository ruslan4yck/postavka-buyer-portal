import type { InvoiceDocument, OrderItem, PaymentStatus, ProcessingStage } from './order';

export type ScenarioId = 'A' | 'B' | 'C' | 'D';

/** Состояние заявки, которое видит покупатель. */
export interface OrderScenario {
  id: ScenarioId;
  /** Короткая подпись для переключателя демо-состояний. */
  label: string;
  /** Пояснение для проверяющего. */
  reviewerNote: string;
  /** true — данные взяты из исходной заявки без изменений. */
  isOriginal: boolean;
  stage: ProcessingStage;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  /** Ожидаемый итог в копейках для сверки; null — итог не определён. */
  expectedTotalKopecks: number | null;
  /** Актуальный для сценария счёт; null — счёт не выставлен. */
  invoice: InvoiceDocument | null;
}
