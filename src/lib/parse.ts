import type { MatchStatus, Order, OrderItem, PaymentStatus } from '../types/order';

/**
 * Проверяет и типизирует сырые данные заявки.
 * JSON импортируется без строгих типов, поэтому значения статусов и денежных полей
 * проверяются явно: ошибка в данных должна обнаружиться сразу, а не превратиться в «0 ₽».
 */

type Raw = Record<string, unknown>;

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(raw: Raw, key: string): string {
  const value = raw[key];
  if (typeof value !== 'string') throw new Error(`Поле «${key}» должно быть строкой`);
  return value;
}

function nullableStr(raw: Raw, key: string): string | null {
  const value = raw[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new Error(`Поле «${key}» должно быть строкой или null`);
  return value;
}

function int(raw: Raw, key: string): number {
  const value = raw[key];
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new Error(`Поле «${key}» должно быть целым числом`);
  }
  return value;
}

function nullableKopecks(raw: Raw, key: string): number | null {
  const value = raw[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`Поле «${key}» должно быть неотрицательным целым числом копеек или null`);
  }
  return value;
}

function matchStatus(value: unknown): MatchStatus {
  if (value === 'matched' || value === 'pending') return value;
  throw new Error(`Неизвестный статус позиции: ${String(value)}`);
}

function paymentStatus(value: unknown): PaymentStatus {
  if (value === 'unpaid' || value === 'paid') return value;
  throw new Error(`Неизвестный статус оплаты: ${String(value)}`);
}

export function parseItem(value: unknown): OrderItem {
  if (!isRecord(value)) throw new Error('Позиция заявки должна быть объектом');
  const item: OrderItem = {
    id: int(value, 'id'),
    clientName: str(value, 'clientName'),
    supplierName: nullableStr(value, 'supplierName'),
    supplierSku: nullableStr(value, 'supplierSku'),
    quantity: int(value, 'quantity'),
    unit: str(value, 'unit'),
    unitPriceKopecks: nullableKopecks(value, 'unitPriceKopecks'),
    lineTotalKopecks: nullableKopecks(value, 'lineTotalKopecks'),
    shippingEta: nullableStr(value, 'shippingEta'),
    status: matchStatus(value.status),
  };
  if (value.isSynthetic === true) item.isSynthetic = true;
  return item;
}

export function parseOrder(value: unknown): Order {
  if (!isRecord(value)) throw new Error('Заявка должна быть объектом');
  const payer = value.payer;
  const invoice = value.invoice;
  const items = value.items;
  if (!isRecord(payer)) throw new Error('Нет реквизитов покупателя');
  if (!isRecord(invoice)) throw new Error('Нет данных счёта');
  if (!Array.isArray(items)) throw new Error('Нет списка позиций');
  if (value.currency !== 'RUB') throw new Error('Поддерживается только валюта RUB');

  const number = str(value, 'number');
  const invoiceNumber = str(invoice, 'number');

  return {
    number,
    paymentStatus: paymentStatus(value.paymentStatus),
    processedCount: int(value, 'processedCount'),
    totalCount: int(value, 'totalCount'),
    currency: 'RUB',
    totalKopecks: int(value, 'totalKopecks'),
    payer: {
      name: str(payer, 'name'),
      inn: str(payer, 'inn'),
      kpp: str(payer, 'kpp'),
      address: str(payer, 'address'),
      email: str(payer, 'email'),
      isFictional: payer.isFictional === true,
      note: str(payer, 'note'),
    },
    invoice: {
      number: invoiceNumber,
      filename: str(invoice, 'filename'),
      url: str(invoice, 'url'),
      downloadName: `Учебный счёт ${invoiceNumber} к заявке ${number}.pdf`,
      isTraining: invoice.isTraining === true,
      isSynthetic: false,
      note: str(invoice, 'note'),
    },
    items: items.map(parseItem),
    processingNote: str(value, 'processingNote'),
  };
}
