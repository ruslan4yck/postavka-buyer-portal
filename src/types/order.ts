/** Статус подбора отдельной товарной позиции. */
export type MatchStatus = 'matched' | 'pending';

/** Статус оплаты. Не зависит от статуса обработки заявки. */
export type PaymentStatus = 'unpaid' | 'paid';

/** Этап обработки заявки глазами покупателя. */
export type ProcessingStage = 'received' | 'matching' | 'approval' | 'completed';

/** Состояние этапа на индикаторе. */
export type StepState = 'done' | 'current' | 'upcoming';

export interface OrderItem {
  id: number;
  /** Исходное наименование из заявки клиента. */
  clientName: string;
  /** Предложенный товар поставщика; null, пока позиция не подобрана. */
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  /** Цена за единицу в копейках; null — не рассчитана. */
  unitPriceKopecks: number | null;
  /** Сумма по позиции в копейках из источника; null — не рассчитана. */
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: MatchStatus;
  /** true — синтетические демонстрационные данные, которых нет в исходной заявке. */
  isSynthetic?: boolean;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceDocument {
  number: string;
  /** Имя файла в public/materials. */
  filename: string;
  url: string;
  /** Имя, под которым файл сохраняется у покупателя. */
  downloadName: string;
  isTraining: boolean;
  /** true — документ относится к синтетическому сценарию. */
  isSynthetic: boolean;
  note: string;
}

export interface Order {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: 'RUB';
  totalKopecks: number;
  payer: Payer;
  invoice: InvoiceDocument;
  items: OrderItem[];
  processingNote: string;
}
