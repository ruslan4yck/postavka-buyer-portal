import { forwardRef } from 'react';
import { Badge } from '../../components/Badge';
import { CopyButton } from '../../components/CopyButton';
import type { Payer } from '../../types/order';

interface RequisitesCardProps {
  payer: Payer;
  highlighted: boolean;
}

/** Реквизиты покупателя с копированием каждого значения. */
export const RequisitesCard = forwardRef<HTMLHeadingElement, RequisitesCardProps>(function RequisitesCard(
  { payer, highlighted },
  headingRef,
) {
  const rows: { label: string; value: string; copyLabel: string; mono?: boolean }[] = [
    { label: 'Покупатель', value: payer.name, copyLabel: 'наименование' },
    { label: 'ИНН', value: payer.inn, copyLabel: 'ИНН', mono: true },
    { label: 'КПП', value: payer.kpp, copyLabel: 'КПП', mono: true },
    { label: 'Адрес', value: payer.address, copyLabel: 'адрес' },
    { label: 'Email', value: payer.email, copyLabel: 'email' },
  ];

  return (
    <section
      id="requisites"
      aria-labelledby="requisites-title"
      className={`scroll-mt-header rounded-lg border bg-surface shadow-(--shadow-card) transition-[border-color,box-shadow] duration-200 ${
        highlighted ? 'border-accent ring-3 ring-accent-100' : 'border-line'
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <h2 id="requisites-title" ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold leading-6 text-ink">
          Реквизиты покупателя
        </h2>
        {payer.isFictional ? <Badge tone="neutral">Вымышленные</Badge> : null}
      </div>
      <dl className="mt-2 divide-y divide-line px-4 sm:px-5" data-testid="requisites">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2 py-2">
            <div className="min-w-0 flex-1">
              <dt className="text-xs text-muted">{row.label}</dt>
              <dd className={`text-sm text-ink [overflow-wrap:anywhere] ${row.mono ? 'tabular' : ''}`}>{row.value}</dd>
            </div>
            <CopyButton value={row.value} label={row.copyLabel} />
          </div>
        ))}
      </dl>
      <p className="mx-4 mb-4 mt-2 rounded-md bg-subtle p-3 text-xs text-muted sm:mx-5 sm:mb-5">{payer.note}</p>
    </section>
  );
});
