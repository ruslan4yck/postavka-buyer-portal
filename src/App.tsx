import { MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { ToastProvider } from './components/Toast';
import { sourceOrder } from './data/order';
import { InvoiceCard } from './features/invoice/InvoiceCard';
import { DemoSwitcher } from './features/order/DemoSwitcher';
import { OrderHeader } from './features/order/OrderHeader';
import { OrderSummary } from './features/order/OrderSummary';
import { PositionsSection } from './features/order/PositionsSection';
import { ProcessingPanel } from './features/order/ProcessingPanel';
import { RequisitesCard } from './features/order/RequisitesCard';
import { useOrderScenario } from './features/order/useOrderScenario';

export default function App() {
  const { scenario, totals, check, setScenarioId, reset, isDefault } = useOrderScenario();
  const requisitesHeading = useRef<HTMLHeadingElement>(null);
  const [highlightRequisites, setHighlightRequisites] = useState(false);

  useEffect(() => {
    if (!check.ok) console.warn('Расхождение данных заявки:', check.problems);
  }, [check]);

  useEffect(() => {
    if (!highlightRequisites) return;
    const timer = window.setTimeout(() => setHighlightRequisites(false), 1600);
    return () => window.clearTimeout(timer);
  }, [highlightRequisites]);

  const showRequisites = useCallback(() => {
    const heading = requisitesHeading.current;
    if (!heading) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.closest('section')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    heading.focus({ preventScroll: true });
    setHighlightRequisites(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow-(--shadow-pop)"
        >
          Перейти к заявке
        </a>
        <AppHeader onShowRequisites={showRequisites} />
        <DemoSwitcher current={scenario.id} onChange={setScenarioId} onReset={reset} isDefault={isDefault} />

        <main id="main" className="mx-auto max-w-[1360px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          <OrderHeader
            orderNumber={sourceOrder.number}
            buyerName={sourceOrder.payer.name}
            scenario={scenario}
            totals={totals}
          />

          <motion.div
            key={scenario.id}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="mt-6 flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start xl:gap-6"
          >
            <div className="contents xl:flex xl:min-w-0 xl:flex-col xl:gap-6">
              <ProcessingPanel stage={scenario.stage} totals={totals} className="order-1" />
              <PositionsSection
                items={scenario.items}
                totals={totals}
                showSynthetic={!scenario.isOriginal}
                className="order-3 min-w-0"
              />
            </div>
            <div className="contents xl:flex xl:flex-col xl:gap-4">
              <div className="order-2 grid gap-4 md:grid-cols-2 md:items-start xl:flex xl:flex-col">
                <OrderSummary scenario={scenario} totals={totals} check={check} />
                <InvoiceCard
                  scenario={scenario}
                  originalInvoice={sourceOrder.invoice}
                  pendingCount={totals.pendingCount}
                />
              </div>
              <div className="order-4">
                <RequisitesCard ref={requisitesHeading} payer={sourceOrder.payer} highlighted={highlightRequisites} />
              </div>
            </div>
          </motion.div>

          <footer className="mt-10 border-t border-line pt-5 text-xs text-muted">
            «Поставка» — вымышленное название интерфейса. Учебный прототип: реквизиты и документы вымышленные, счёт не
            предназначен для оплаты.
          </footer>
        </main>
      </ToastProvider>
    </MotionConfig>
  );
}
