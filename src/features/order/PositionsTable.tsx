import { AnimatePresence, motion } from 'motion/react';
import type { OrderItem } from '../../types/order';
import { EtaValue, formatQuantity, LineTotalValue, PendingNote, PositionNames, PriceValue } from './positionView';

interface PositionsTableProps {
  items: OrderItem[];
  highlightPending: boolean;
  showSynthetic: boolean;
}

/** Табличное представление для экранов от 768 px. */
export function PositionsTable({ items, highlightPending, showSynthetic }: PositionsTableProps) {
  return (
    <table className="hidden w-full border-collapse text-left md:table" data-testid="positions-table">
      <caption className="sr-only">Товарные позиции заявки</caption>
      <colgroup>
        <col className="w-12" />
        <col />
        <col className="w-[84px]" />
        <col className="w-[112px]" />
        <col className="w-[120px]" />
        <col className="w-[148px]" />
      </colgroup>
      <thead>
        <tr className="border-y border-line bg-subtle text-xs font-medium text-muted">
          <th scope="col" className="py-2.5 pl-5 pr-2 font-medium">
            №
          </th>
          <th scope="col" className="px-3 py-2.5 font-medium">
            Позиция
          </th>
          <th scope="col" className="px-3 py-2.5 text-right font-medium">
            Кол-во
          </th>
          <th scope="col" className="px-3 py-2.5 text-right font-medium">
            Цена за ед.
          </th>
          <th scope="col" className="px-3 py-2.5 text-right font-medium">
            Сумма
          </th>
          <th scope="col" className="py-2.5 pl-3 pr-5 font-medium">
            Срок отгрузки
          </th>
        </tr>
      </thead>
      <tbody>
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const pending = item.status === 'pending';
            const accent = pending && highlightPending;
            return (
              <motion.tr
                key={item.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                data-testid="position-row"
                data-status={item.status}
                className={`border-b border-line align-top last:border-b-0 ${accent ? 'bg-warning-50/70' : ''}`}
              >
                <td
                  className={`tabular py-3.5 pl-5 pr-2 text-sm font-medium text-muted ${
                    accent ? 'shadow-[inset_3px_0_0_var(--color-warning-500)]' : ''
                  }`}
                >
                  {item.id}
                </td>
                <td className="px-3 py-3.5">
                  <PositionNames item={item} showSynthetic={showSynthetic} />
                  {pending && highlightPending ? (
                    <div className="mt-2">
                      <PendingNote />
                    </div>
                  ) : null}
                </td>
                <td className="tabular whitespace-nowrap px-3 py-3.5 text-right text-sm text-ink">
                  {formatQuantity(item)}
                </td>
                <td className="px-3 py-3.5 text-right">
                  <PriceValue kopecks={item.status === 'matched' ? item.unitPriceKopecks : null} />
                </td>
                <td className="px-3 py-3.5 text-right">
                  <LineTotalValue item={item} />
                </td>
                <td className="py-4 pl-3 pr-5">
                  <EtaValue item={item} />
                </td>
              </motion.tr>
            );
          })}
        </AnimatePresence>
      </tbody>
    </table>
  );
}
