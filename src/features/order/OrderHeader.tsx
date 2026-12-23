import { Badge } from '../../components/Badge';
import { PAYMENT_STATUS_LABEL, STAGE_INFO } from '../../lib/status';
import type { OrderTotals } from '../../lib/totals';
import type { OrderScenario } from '../../types/scenario';
import { PAYMENT_VIEW, STAGE_VIEW } from './stageView';

interface OrderHeaderProps {
  orderNumber: string;
  buyerName: string;
  scenario: OrderScenario;
  totals: OrderTotals;
}

export function OrderHeader({ orderNumber, buyerName, scenario, totals }: OrderHeaderProps) {
  const stage = STAGE_INFO[scenario.stage];
  const stageView = STAGE_VIEW[scenario.stage];
  const paymentView = PAYMENT_VIEW[scenario.paymentStatus];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted">{buyerName}</p>
        <h1 className="text-[22px] font-semibold leading-8 tracking-[-0.015em] text-ink sm:text-2xl">
          Заявка <span className="tabular">№{orderNumber}</span>
        </h1>
      </div>
      <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <div className="flex items-center gap-2">
          <dt className="text-muted">Обработка</dt>
          <dd data-testid="processing-status">
            <Badge tone={stageView.tone} icon={stageView.icon}>
              {stage.title}
            </Badge>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted">Оплата</dt>
          <dd data-testid="payment-status">
            <Badge tone={paymentView.tone} icon={paymentView.icon}>
              {PAYMENT_STATUS_LABEL[scenario.paymentStatus]}
            </Badge>
          </dd>
        </div>
      </dl>
      <p className="max-w-[72ch] text-[15px] leading-6 text-ink">{stage.explain(totals)}</p>
    </div>
  );
}
