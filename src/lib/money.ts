/**
 * Все деньги хранятся и считаются в целых копейках (number, безопасное целое).
 * Рубли с дробной частью появляются только при форматировании для показа.
 */

const rubWhole = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const rubWithKopecks = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const plainNumber = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function assertKopecks(kopecks: number): void {
  if (!Number.isSafeInteger(kopecks)) {
    throw new Error(`Сумма должна быть целым числом копеек, получено: ${kopecks}`);
  }
}

/** 13178600 → «131 786 ₽»; 13178650 → «131 786,50 ₽». */
export function formatRub(kopecks: number): string {
  assertKopecks(kopecks);
  const formatter = kopecks % 100 === 0 ? rubWhole : rubWithKopecks;
  return formatter.format(kopecks / 100);
}

/** Формат для документа: 13178600 → «131 786,00». */
export function formatRubPlain(kopecks: number): string {
  assertKopecks(kopecks);
  return plainNumber.format(kopecks / 100);
}

/** Сумма позиции = цена за единицу × количество. null, если цена не рассчитана. */
export function multiplyKopecks(unitPriceKopecks: number | null, quantity: number): number | null {
  if (unitPriceKopecks === null) return null;
  assertKopecks(unitPriceKopecks);
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new Error(`Количество должно быть целым неотрицательным числом, получено: ${quantity}`);
  }
  const result = unitPriceKopecks * quantity;
  assertKopecks(result);
  return result;
}
