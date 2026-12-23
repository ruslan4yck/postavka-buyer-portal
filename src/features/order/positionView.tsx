import { CheckCircle2, Clock, CornerDownRight, FlaskConical, Info } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { formatRub } from '../../lib/money';
import { MATCH_STATUS_LABEL } from '../../lib/status';
import { getLineTotal } from '../../lib/totals';
import type { OrderItem } from '../../types/order';

export function MatchBadge({ item }: { item: OrderItem }) {
  return item.status === 'matched' ? (
    <Badge tone="success" icon={CheckCircle2}>
      {MATCH_STATUS_LABEL.matched}
    </Badge>
  ) : (
    <Badge tone="warning" icon={Clock}>
      {MATCH_STATUS_LABEL.pending}
    </Badge>
  );
}

export function SyntheticBadge() {
  return (
    <span title="Синтетические данные для демонстрации, их нет в исходной заявке">
      <Badge tone="neutral" icon={FlaskConical}>
        Демо-данные
      </Badge>
    </span>
  );
}

/**
 * Связка «исходная позиция клиента → предложение поставщика».
 * Исходное наименование — сверху и приглушённо, предложение — ниже, через стрелку.
 */
export function PositionNames({ item, showSynthetic }: { item: OrderItem; showSynthetic: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div>
        <p className="text-xs text-muted">В вашей заявке</p>
        <p className="text-sm leading-5 text-ink [overflow-wrap:anywhere]">{item.clientName}</p>
      </div>
      <div className="flex gap-1.5">
        <CornerDownRight aria-hidden="true" className="mt-4 size-4 shrink-0 text-faint" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Предложение поставщика</p>
          {item.supplierName ? (
            <p className="text-sm font-medium leading-5 text-ink [overflow-wrap:anywhere]">{item.supplierName}</p>
          ) : (
            <p className="text-sm leading-5 text-warning">Товар ещё подбирается</p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            {item.supplierSku ? (
              <span className="tabular text-xs text-muted">
                Арт. <span className="text-ink">{item.supplierSku}</span>
              </span>
            ) : null}
            <MatchBadge item={item} />
            {showSynthetic && item.isSynthetic ? <SyntheticBadge /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PendingNote() {
  return (
    <p className="flex items-start gap-1.5 text-xs text-warning">
      <Info aria-hidden="true" className="mt-px size-3.5 shrink-0" />
      Цена появится после подбора. Позиция пока не включена в стоимость заявки.
    </p>
  );
}

export function formatQuantity(item: OrderItem): string {
  return `${new Intl.NumberFormat('ru-RU').format(item.quantity)} ${item.unit}`;
}

export function PriceValue({ kopecks }: { kopecks: number | null }) {
  if (kopecks === null) {
    return <span className="whitespace-nowrap text-[13px] text-muted">Не рассчитано</span>;
  }
  return <span className="tabular text-sm text-ink">{formatRub(kopecks)}</span>;
}

export function LineTotalValue({ item }: { item: OrderItem }) {
  const total = getLineTotal(item);
  if (total === null) {
    return <span className="whitespace-nowrap text-[13px] text-muted">Не рассчитано</span>;
  }
  return <span className="tabular text-sm font-semibold text-ink">{formatRub(total)}</span>;
}

export function EtaValue({ item }: { item: OrderItem }) {
  if (item.shippingEta) return <span className="text-sm text-ink">{item.shippingEta}</span>;
  return <span className="text-sm text-muted">Уточнится после подбора</span>;
}
