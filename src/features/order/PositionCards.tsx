import { AnimatePresence, motion } from 'motion/react';
import type { OrderItem } from '../../types/order';
import { EtaValue, formatQuantity, LineTotalValue, PendingNote, PositionNames, PriceValue } from './positionView';

interface PositionCardsProps {
  items: OrderItem[];
  highlightPending: boolean;
  showSynthetic: boolean;
}

/** Карточки позиций для телефонов: без горизонтальной прокрутки. */
export function PositionCards({ items, highlightPending, showSynthetic }: PositionCardsProps) {
  return (
    <ul className="divide-y divide-line border-t border-line md:hidden" data-testid="positions-cards">
      <AnimatePresence initial={false}>
        {items.map((item) => {
          const pending = item.status === 'pending';
          const accent = pending && highlightPending;
          return (
            <motion.li
              key={item.id}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              data-testid="position-card"
              data-status={item.status}
              className={`px-4 py-4 ${accent ? 'bg-warning-50/70 shadow-[inset_3px_0_0_var(--color-warning-500)]' : ''}`}
            >
              <article aria-label={`Позиция ${item.id}: ${item.clientName}`}>
                <p className="tabular mb-2 text-xs font-medium text-muted">Позиция {item.id}</p>
                <PositionNames item={item} showSynthetic={showSynthetic} />
                {accent ? (
                  <div className="mt-2">
                    <PendingNote />
                  </div>
                ) : null}
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-md bg-subtle p-3">
                  <div>
                    <dt className="text-xs text-muted">Количество</dt>
                    <dd className="tabular text-sm text-ink">{formatQuantity(item)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Цена за ед.</dt>
                    <dd>
                      <PriceValue kopecks={item.status === 'matched' ? item.unitPriceKopecks : null} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Сумма</dt>
                    <dd>
                      <LineTotalValue item={item} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Срок отгрузки</dt>
                    <dd>
                      <EtaValue item={item} />
                    </dd>
                  </div>
                </dl>
              </article>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
