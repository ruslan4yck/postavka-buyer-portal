import { Building2, FlaskConical } from 'lucide-react';
import { ProductMark } from './ProductMark';

interface AppHeaderProps {
  onShowRequisites: () => void;
}

export function AppHeader({ onShowRequisites }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <ProductMark />
          <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
            <span className="text-[15px] font-semibold leading-5 tracking-[-0.01em] text-ink">Поставка</span>
            <span aria-hidden="true" className="hidden h-4 w-px self-center bg-line sm:block" />
            <span className="truncate text-xs leading-4 text-muted sm:text-sm">Кабинет покупателя</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong px-2 py-0.5 text-xs font-medium text-muted"
            title="Учебный прототип: все данные и документы вымышленные"
          >
            <FlaskConical aria-hidden="true" className="size-3.5" />
            <span className="sm:hidden">Демо</span>
            <span className="hidden sm:inline">Учебное демо</span>
          </span>
          <button
            type="button"
            onClick={onShowRequisites}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
          >
            <Building2 aria-hidden="true" className="size-4 text-muted" />
            <span className="sr-only sm:not-sr-only">Реквизиты</span>
            <span className="sr-only">покупателя</span>
          </button>
        </div>
      </div>
    </header>
  );
}
