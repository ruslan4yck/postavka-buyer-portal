import { CheckCircle2, Clock, Info, ListChecks, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { formatRub } from '../../lib/money';
import { PAYMENT_STATUS_LABEL } from '../../lib/status';
import type { DataCheck, OrderTotals } from '../../lib/totals';
import type { OrderScenario } from '../../types/scenario';
import { PAYMENT_VIEW } from './stageView';

interface OrderSummaryProps {
  scenario: OrderScenario;
  totals: OrderTotals;
  check: DataCheck;
}

function costLabel(scenario: OrderScenario, totals: OrderTotals): string {
  if (totals.totalKopecks === null) return 'Стоимость';
  if (!totals.isComplete) return 'Предварительная стоимость';
  return scenario.stage === 'completed' ? 'Стоимость заказа' : 'Стоимость предложения';
}

function paymentNote(scenario: OrderScenario): string {
  if (scenario.paymentStatus === 'paid') {
    return 'Оплата получена (демонстрационные данные). Сведения об отгрузке в прототипе не показываются.';
  }
  if (!scenario.invoice) return 'Счёт ещё не выставлен, оплачивать пока нечего.';
  return 'Статус оплаты не зависит от этапа обработки. Счёт учебный, реальная оплата невозможна.';
}

export function OrderSummary({ scenario, totals, check }: OrderSummaryProps) {
  const paymentView = PAYMENT_VIEW[scenario.paymentStatus];
  const hasSynthetic = scenario.items.some((item) => item.isSynthetic && item.status === 'matched');

  return (
    <Card title="Стоимость и оплата" titleId="summary-title">
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <p className="text-sm text-muted">{costLabel(scenario, totals)}</p>
        {totals.totalKopecks === null ? (
          <>
            <p className="mt-0.5 text-xl font-semibold leading-8 text-ink" data-testid="order-total">
              Не рассчитана
            </p>
            <p className="mt-1 text-sm text-muted">Стоимость появится, когда менеджер подберёт товары.</p>
          </>
        ) : (
          <motion.p
            key={totals.totalKopecks}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="tabular mt-0.5 text-[28px] font-semibold leading-9 tracking-[-0.02em] text-ink"
            data-testid="order-total"
          >
            {formatRub(totals.totalKopecks)}
          </motion.p>
        )}

        <ul className="mt-3 flex flex-col gap-1.5 text-sm">
          <li className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted">
              <ListChecks aria-hidden="true" className="size-4" />
              Учтено в стоимости
            </span>
            <span className="tabular font-medium text-ink" data-testid="priced-count">
              {totals.pricedCount} из {totals.totalCount}
            </span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted">
              <Clock aria-hidden="true" className="size-4" />
              Ожидает подбора
            </span>
            <span className={`tabular font-medium ${totals.pendingCount > 0 ? 'text-warning' : 'text-ink'}`}>
              {totals.pendingCount}
            </span>
          </li>
        </ul>

        {totals.totalKopecks !== null && !totals.isComplete ? (
          <p className="mt-3 flex gap-2 rounded-md bg-warning-50 p-3 text-sm text-ink ring-1 ring-warning-200 ring-inset" data-testid="partial-note">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            В сумму включены {totals.pricedCount} из {totals.totalCount} позиций. Стоимость может измениться после
            завершения подбора.
          </p>
        ) : null}

        {hasSynthetic ? (
          <p className="mt-3 flex gap-2 rounded-md bg-subtle p-3 text-sm text-muted">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Цена позиции 10 — синтетические демо-данные. В исходной заявке она не рассчитана.
          </p>
        ) : null}

        {totals.totalKopecks !== null ? (
          check.ok ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted" data-testid="total-check">
              <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />
              {scenario.isOriginal
                ? 'Сумма пересчитана по позициям и совпадает с итогом заявки'
                : 'Сумма пересчитана по позициям'}
            </p>
          ) : (
            <p className="mt-3 flex items-start gap-1.5 text-xs text-danger" role="alert">
              <ShieldAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
              Расхождение с данными заявки. Уточните стоимость у менеджера.
            </p>
          )
        ) : null}

        <div className="mt-4 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">Статус оплаты</p>
            <span data-testid="summary-payment-status">
              <Badge tone={paymentView.tone} icon={paymentView.icon}>
                {PAYMENT_STATUS_LABEL[scenario.paymentStatus]}
              </Badge>
            </span>
          </div>
          <p className="mt-2 text-sm text-muted">{paymentNote(scenario)}</p>
        </div>
      </div>
    </Card>
  );
}
