import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { spaces } from './helpers';

function rows() {
  return within(screen.getByTestId('positions-table')).queryAllByTestId('position-row');
}

describe('интерфейс заявки', () => {
  it('показывает заявку, все 10 позиций и итог 131 786 ₽', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Заявка №853933');
    await waitFor(() => expect(rows()).toHaveLength(10));
    expect(spaces(screen.getByTestId('order-total').textContent)).toBe('131 786 ₽');
    expect(screen.getByTestId('partial-note')).toHaveTextContent(
      'В сумму включены 9 из 10 позиций. Стоимость может измениться после завершения подбора.',
    );
  });

  it('неподобранная позиция не показывает 0 ₽', () => {
    render(<App />);
    const pending = rows().find((row) => row.dataset.status === 'pending');
    expect(pending).toBeDefined();
    expect(pending).toHaveTextContent('Не рассчитано');
    expect(spaces(pending?.textContent)).not.toContain('0 ₽');
  });

  it('фильтры и поиск меняют список, но не итог', async () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('filter-pending'));
    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(spaces(screen.getByTestId('order-total').textContent)).toBe('131 786 ₽');

    fireEvent.click(screen.getByTestId('filter-matched'));
    await waitFor(() => expect(rows()).toHaveLength(9));

    fireEvent.click(screen.getByTestId('filter-all'));
    fireEvent.change(screen.getByPlaceholderText('Наименование или артикул'), { target: { value: 'DEMO-009' } });
    await waitFor(() => expect(rows()).toHaveLength(1));

    fireEvent.change(screen.getByPlaceholderText('Наименование или артикул'), { target: { value: 'zzz' } });
    expect(screen.getByTestId('positions-empty')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Сбросить поиск и фильтр'));
    await waitFor(() => expect(rows()).toHaveLength(10));
  });

  it('переключает демо-сценарии и возвращает исходное состояние', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('scenario-C'));
    expect(spaces(screen.getByTestId('order-total').textContent)).toBe('138 386 ₽');
    expect(screen.getByTestId('invoice-number')).toHaveTextContent('DEMO-853933-2');
    expect(screen.getByTestId('buyer-action').dataset.required).toBe('true');

    fireEvent.click(screen.getByTestId('scenario-A'));
    expect(screen.getByTestId('order-total')).toHaveTextContent('Не рассчитана');
    expect(screen.getByTestId('invoice-missing')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('scenario-D'));
    expect(screen.getByTestId('payment-status')).toHaveTextContent('Оплачено');
    expect(screen.getByTestId('processing-status')).toHaveTextContent('Обработка завершена');

    fireEvent.click(screen.getByText('Вернуть исходное состояние'));
    expect(screen.getByTestId('processing-status')).toHaveTextContent('Подбор товаров');
    expect(screen.getByTestId('payment-status')).toHaveTextContent('Не оплачено');
    expect(spaces(screen.getByTestId('order-total').textContent)).toBe('131 786 ₽');
  });

  it('копирует ИНН и показывает уведомление', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Скопировать: ИНН' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('0000000000'));
    expect(await screen.findByTestId('toast')).toHaveTextContent('Скопировано: ИНН');
  });
});
