import { AlertTriangle, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/Card';
import { Disclosure } from '../../components/Disclosure';
import { ProgressBar } from '../../components/ProgressBar';
import {
  getNextStage,
  getStepState,
  PROCESSING_STAGES,
  STAGE_INFO,
  STEP_STATE_LABEL,
} from '../../lib/status';
import type { OrderTotals } from '../../lib/totals';
import type { ProcessingStage, StepState } from '../../types/order';

interface ProcessingPanelProps {
  stage: ProcessingStage;
  totals: OrderTotals;
  className?: string;
}

function StepIcon({ state, index }: { state: StepState; index: number }) {
  if (state === 'done') {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-500 text-white">
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
      </span>
    );
  }
  if (state === 'current') {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white ring-4 ring-accent-100">
        {index + 1}
      </span>
    );
  }
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-xs font-semibold text-faint">
      {index + 1}
    </span>
  );
}

export function ProcessingPanel({ stage, totals, className = '' }: ProcessingPanelProps) {
  const info = STAGE_INFO[stage];
  const next = getNextStage(stage);
  const matchingStarted = stage !== 'received';

  return (
    <Card title="Ход обработки" titleId="processing-title" className={className}>
      <div className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
        <ol aria-label="Этапы обработки заявки" className="grid gap-3 sm:grid-cols-4 sm:gap-2">
          {PROCESSING_STAGES.map((step, index) => {
            const state = getStepState(step, stage);
            const isLast = index === PROCESSING_STAGES.length - 1;
            return (
              <li
                key={step}
                data-testid={`step-${step}`}
                data-state={state}
                aria-current={state === 'current' ? 'step' : undefined}
                className="relative flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2"
              >
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={`absolute left-3.5 top-8 h-[calc(100%-20px)] w-px sm:left-9 sm:right-1 sm:top-3.5 sm:h-px sm:w-auto ${
                      state === 'done' ? 'bg-success-500' : 'bg-line'
                    }`}
                  />
                ) : null}
                <StepIcon state={state} index={index} />
                <div className="min-w-0">
                  <p className={`text-sm font-medium leading-5 ${state === 'upcoming' ? 'text-muted' : 'text-ink'}`}>
                    {STAGE_INFO[step].title}
                  </p>
                  <p
                    className={`text-xs leading-4 ${
                      state === 'current' ? 'font-medium text-accent' : state === 'done' ? 'text-success' : 'text-faint'
                    }`}
                  >
                    {STEP_STATE_LABEL[state]}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 sm:gap-5">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium uppercase tracking-[0.04em] text-muted">Сейчас</p>
            <p className="text-sm text-ink">{info.explain(totals)}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              {next ? (
                <span>
                  Следующий этап: <span className="font-medium text-ink">{STAGE_INFO[next].title}</span>
                </span>
              ) : (
                <span>Это последний этап обработки</span>
              )}
            </p>
          </div>
          <div
            data-testid="buyer-action"
            data-required={info.actionRequired}
            className={`flex gap-2.5 rounded-md p-3 text-sm ${
              info.actionRequired ? 'bg-warning-50 text-ink ring-1 ring-warning-200 ring-inset' : 'bg-subtle text-ink'
            }`}
          >
            {info.actionRequired ? (
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
            )}
            <div>
              <p className="font-medium">{info.actionRequired ? 'Нужно ваше действие' : 'От вас ничего не нужно'}</p>
              <p className="text-muted">{info.buyerAction}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-md border border-line p-3 sm:p-4" data-testid="matching-progress">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm font-medium text-ink">Подбор товаров по позициям</p>
            <p className="tabular text-sm text-ink">
              <span className="font-semibold">{totals.matchingPercent}%</span>
              <span className="text-muted">
                {' '}
                · подобрано {totals.matchedCount} из {totals.totalCount}
              </span>
            </p>
          </div>
          <div className="mt-2.5">
            <ProgressBar
              value={totals.matchingPercent}
              label="Прогресс подбора товаров"
              tone={totals.pendingCount === 0 ? 'success' : 'accent'}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            {matchingStarted
              ? totals.pendingCount > 0
                ? `Ожидает подбора: ${totals.pendingCount}. `
                : 'Все позиции подобраны. '
              : 'Подбор ещё не начат. '}
            Показатель относится только к подбору товаров, это не процент готовности всей заявки.
          </p>
        </div>

        <div className="mt-3">
          <Disclosure summary="Как устроены статусы">
            <div className="grid gap-3 rounded-md bg-subtle p-3 text-sm text-ink sm:grid-cols-3">
              <div>
                <p className="font-medium">Обработка заявки</p>
                <p className="text-muted">
                  Четыре этапа: получена → подбор товаров → согласование предложения → обработка завершена.
                </p>
              </div>
              <div>
                <p className="font-medium">Подбор позиции</p>
                <p className="text-muted">
                  У каждой строки свой статус: «Подобрано» или «Ожидает подбора». Неподобранные позиции не входят в стоимость.
                </p>
              </div>
              <div>
                <p className="font-medium">Оплата</p>
                <p className="text-muted">
                  Отдельный статус: «Не оплачено» или «Оплачено». Он не меняет этап обработки и не зависит от него.
                </p>
              </div>
            </div>
          </Disclosure>
        </div>
      </div>
    </Card>
  );
}
