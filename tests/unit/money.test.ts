import { describe, expect, it } from 'vitest';
import { formatRub, formatRubPlain, multiplyKopecks } from '../../src/lib/money';
import { spaces } from './helpers';

describe('formatRub', () => {
  it('форматирует целые рубли без копеек по правилам ru-RU', () => {
    expect(spaces(formatRub(13178600))).toBe('131 786 ₽');
    expect(spaces(formatRub(203800))).toBe('2 038 ₽');
    expect(spaces(formatRub(0))).toBe('0 ₽');
  });

  it('показывает копейки, если они есть', () => {
    expect(spaces(formatRub(13178650))).toBe('131 786,50 ₽');
  });

  it('не принимает дробные копейки', () => {
    expect(() => formatRub(10.5)).toThrow();
  });

  it('формат для документа всегда с двумя знаками', () => {
    expect(spaces(formatRubPlain(13178600))).toBe('131 786,00');
  });
});

describe('multiplyKopecks', () => {
  it('считает сумму позиции в целых копейках', () => {
    expect(multiplyKopecks(203800, 8)).toBe(1630400);
    expect(multiplyKopecks(862100, 2)).toBe(1724200);
  });

  it('возвращает null для отсутствующей цены, а не 0', () => {
    expect(multiplyKopecks(null, 4)).toBeNull();
  });

  it('отклоняет некорректное количество', () => {
    expect(() => multiplyKopecks(100, 1.5)).toThrow();
    expect(() => multiplyKopecks(100, -1)).toThrow();
  });
});
