import { Search, SearchX, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Card } from '../../components/Card';
import { countByFilter, filterItems, POSITION_FILTERS, type PositionFilter } from '../../lib/filter';
import { formatRub } from '../../lib/money';
import type { OrderTotals } from '../../lib/totals';
import type { OrderItem } from '../../types/order';
import { PositionCards } from './PositionCards';
import { PositionsTable } from './PositionsTable';

interface PositionsSectionProps {
  items: OrderItem[];
  totals: OrderTotals;
  showSynthetic: boolean;
  className?: string;
}

export function PositionsSection({ items, totals, showSynthetic, className = '' }: PositionsSectionProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PositionFilter>('all');
  const searchId = useId();

  const visible = useMemo(() => filterItems(items, query, filter), [items, query, filter]);
  const counts = useMemo(() => countByFilter(items, query), [items, query]);
  // Подсветка «ожидает подбора» нужна, когда рядом есть подобранные позиции.
  const highlightPending = totals.matchedCount > 0;
  const activeFilterLabel = POSITION_FILTERS.find((f) => f.id === filter)?.label ?? '';

  function reset() {
    setQuery('');
    setFilter('all');
  }

  return (
    <Card
      title={
        <>
          Товарные позиции <span className="tabular font-normal text-muted">{totals.totalCount}</span>
        </>
      }
      titleId="positions-title"
      className={className}
    >
      <div className="flex flex-col gap-3 px-4 pb-4 pt-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[340px]">
          <label htmlFor={searchId} className="sr-only">
            Поиск по наименованиям и артикулам
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Наименование или артикул"
            autoComplete="off"
            className="h-10 w-full rounded-md border border-line bg-surface pl-9 pr-9 text-sm text-ink placeholder:text-faint transition-colors hover:border-line-strong focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent-100 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
        <div role="group" aria-label="Фильтр по статусу подбора" className="flex flex-wrap gap-1.5">
          {POSITION_FILTERS.map((option) => {
            const active = option.id === filter;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.id)}
                data-testid={`filter-${option.id}`}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'border-accent bg-accent-50 text-accent'
                    : 'border-line bg-surface text-ink hover:border-line-strong hover:bg-subtle'
                }`}
              >
                {option.label}
                <span
                  className={`tabular rounded px-1.5 text-xs leading-5 ${
                    active ? 'bg-accent text-white' : 'bg-line/70 text-muted'
                  }`}
                >
                  {counts[option.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Показано позиций: {visible.length} из {items.length}
      </p>

      {visible.length > 0 ? (
        <>
          <PositionsTable items={visible} highlightPending={highlightPending} showSynthetic={showSynthetic} />
          <PositionCards items={visible} highlightPending={highlightPending} showSynthetic={showSynthetic} />
        </>
      ) : (
        <div data-testid="positions-empty" className="flex flex-col items-center gap-2 border-t border-line px-4 py-10 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-subtle text-muted">
            <SearchX aria-hidden="true" className="size-5" />
          </span>
          <p className="text-sm font-medium text-ink">Позиции не найдены</p>
          <p className="max-w-[44ch] text-sm text-muted">
            {query.trim()
              ? `По запросу «${query.trim()}» в разделе «${activeFilterLabel}» ничего нет.`
              : `В разделе «${activeFilterLabel}» сейчас нет позиций.`}
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-1 inline-flex h-9 items-center rounded-md border border-line px-3 text-sm font-medium text-ink hover:bg-subtle"
          >
            Сбросить поиск и фильтр
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1 rounded-b-lg border-t border-line bg-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm text-muted">
          {totals.totalKopecks === null
            ? 'Стоимость появится после подбора товаров'
            : totals.isComplete
              ? `Итого по всем ${totals.totalCount} позициям`
              : `Итого по подобранным позициям (${totals.pricedCount} из ${totals.totalCount})`}
          {query || filter !== 'all' ? '. Поиск и фильтр на итог не влияют' : ''}
        </p>
        {totals.totalKopecks !== null ? (
          <p className="tabular text-base font-semibold text-ink" data-testid="positions-total">
            {formatRub(totals.totalKopecks)}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
