import { AlertCircle, Download, Eye, FileClock, FileText, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { useToast } from '../../components/Toast';
import type { InvoiceDocument } from '../../types/order';
import type { OrderScenario } from '../../types/scenario';
import { InvoicePreviewDialog } from './InvoicePreviewDialog';
import { loadPdf, saveBlob } from './loadPdf';

interface InvoiceCardProps {
  scenario: OrderScenario;
  /** Счёт исходной заявки — нужен, чтобы явно пометить его неактуальным в изменённых сценариях. */
  originalInvoice: InvoiceDocument;
  pendingCount: number;
}

export function InvoiceCard({ scenario, originalInvoice, pendingCount }: InvoiceCardProps) {
  const invoice = scenario.invoice;
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewTrigger = useRef<HTMLButtonElement>(null);

  async function download(doc: InvoiceDocument) {
    setDownloading(true);
    setError(null);
    try {
      const blob = await loadPdf(doc.url);
      saveBlob(blob, doc.downloadName);
      toast.show('Счёт скачивается');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
    } finally {
      setDownloading(false);
    }
  }

  function closePreview() {
    setPreviewOpen(false);
    // Возвращаем фокус на кнопку, которая открыла окно.
    previewTrigger.current?.focus();
  }

  if (!invoice) {
    return (
      <Card title="Счёт" titleId="invoice-title">
        <div className="flex gap-3 px-4 pb-4 pt-3 sm:px-5 sm:pb-5" data-testid="invoice-missing">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-subtle text-muted">
            <FileClock aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">Счёт ещё не выставлен</p>
            <p className="text-sm text-muted">Он появится здесь, когда менеджер подберёт товары и рассчитает стоимость.</p>
          </div>
        </div>
      </Card>
    );
  }

  const replacesOriginal = invoice.number !== originalInvoice.number;

  return (
    <Card title="Счёт" titleId="invoice-title" action={<Badge tone="neutral">{invoice.isSynthetic ? 'Демо' : 'Учебный'}</Badge>}>
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5" data-testid="invoice-card">
        <div className="flex gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-50 text-accent">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="tabular text-sm font-medium text-ink" data-testid="invoice-number">
              {invoice.number}
            </p>
            <p className="text-xs text-muted [overflow-wrap:anywhere]">PDF · {invoice.downloadName}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void download(invoice)}
            disabled={downloading}
            data-testid="invoice-download"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-70"
          >
            {downloading ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Download aria-hidden="true" className="size-4" />
            )}
            Скачать PDF
          </button>
          <button
            ref={previewTrigger}
            type="button"
            onClick={() => setPreviewOpen(true)}
            data-testid="invoice-preview-open"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-subtle"
          >
            <Eye aria-hidden="true" className="size-4 text-muted" />
            Просмотреть
          </button>
        </div>

        {error ? (
          <div role="alert" className="mt-3 flex gap-2 rounded-md bg-danger-50 p-3 text-sm text-danger">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Не удалось скачать счёт</p>
              <p>
                {error}.{' '}
                <button type="button" onClick={() => void download(invoice)} className="font-medium underline underline-offset-2">
                  Попробовать снова
                </button>
              </p>
            </div>
          </div>
        ) : null}

        <ul className="mt-3 flex flex-col gap-1 text-xs text-muted">
          <li>{invoice.note}</li>
          {!invoice.isSynthetic && pendingCount > 0 ? (
            <li>В счёт вошли только подобранные позиции. Ожидающие подбора в нём не учтены.</li>
          ) : null}
          {replacesOriginal ? (
            <li data-testid="invoice-outdated-note">
              Счёт {originalInvoice.number} по исходной заявке больше не актуален: состав и сумма изменились.
            </li>
          ) : null}
        </ul>
      </div>
      <InvoicePreviewDialog
        invoice={invoice}
        open={previewOpen}
        onClose={closePreview}
        onDownload={() => void download(invoice)}
      />
    </Card>
  );
}
