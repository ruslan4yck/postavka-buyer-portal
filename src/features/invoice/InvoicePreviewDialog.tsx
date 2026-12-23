import { AlertCircle, Download, ExternalLink, Loader2, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { InvoiceDocument } from '../../types/order';
import { loadPdf } from './loadPdf';

interface InvoicePreviewDialogProps {
  invoice: InvoiceDocument;
  open: boolean;
  onClose: () => void;
  onDownload: () => void;
}

type LoadState = { kind: 'loading' } | { kind: 'ready'; url: string } | { kind: 'error'; message: string };

/** Встроенный просмотрщик PDF есть не везде (например, Chrome на Android). */
function canEmbedPdf(): boolean {
  return typeof navigator !== 'undefined' && navigator.pdfViewerEnabled !== false;
}

/**
 * Модальное окно на нативном <dialog>: браузер сам удерживает фокус внутри,
 * закрывает окно по Escape и делает остальную страницу недоступной.
 */
export function InvoicePreviewDialog({ invoice, open, onClose, onDownload }: InvoicePreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const embed = canEmbedPdf();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || !embed) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    setState({ kind: 'loading' });
    loadPdf(invoice.url)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setState({ kind: 'ready', url: objectUrl });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({ kind: 'error', message: error instanceof Error ? error.message : 'Неизвестная ошибка' });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, embed, invoice.url, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="invoice-preview-title"
      onClose={onClose}
      onClick={(event) => {
        // Клик по затемнённому фону закрывает окно.
        if (event.target === event.currentTarget) onClose();
      }}
      data-testid="invoice-preview"
      className="m-auto h-[min(92dvh,960px)] w-[min(96vw,920px)] max-w-none overflow-hidden rounded-lg border border-line bg-surface p-0 text-ink shadow-(--shadow-pop)"
    >
      {open ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="flex h-full flex-col"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h2 id="invoice-preview-title" className="text-[15px] font-semibold leading-6">
                {invoice.isSynthetic ? 'Демо-счёт' : 'Учебный счёт'} {invoice.number}
              </h2>
              <p className="text-xs text-muted">{invoice.note}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <a
                href={invoice.url}
                target="_blank"
                rel="noopener"
                className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-ink hover:bg-subtle sm:inline-flex"
              >
                <ExternalLink aria-hidden="true" className="size-4 text-muted" />
                Открыть в новой вкладке
              </a>
              <button
                type="button"
                onClick={onClose}
                autoFocus
                aria-label="Закрыть предпросмотр"
                className="inline-flex size-9 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1 bg-[#EEF0F3]">
            {!embed ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="max-w-[40ch] text-sm text-muted">
                  Этот браузер не показывает PDF внутри страницы. Откройте счёт в системном просмотрщике или скачайте его.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <a
                    href={invoice.url}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-10 items-center gap-1.5 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover"
                  >
                    <ExternalLink aria-hidden="true" className="size-4" />
                    Открыть PDF
                  </a>
                  <button
                    type="button"
                    onClick={onDownload}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-subtle"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    Скачать
                  </button>
                </div>
              </div>
            ) : state.kind === 'loading' ? (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-muted" role="status">
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Загружаем счёт…
              </div>
            ) : state.kind === 'error' ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
                <AlertCircle aria-hidden="true" className="size-6 text-danger" />
                <p className="text-sm font-medium">Не удалось загрузить счёт</p>
                <p className="text-sm text-muted">{state.message}. Попробуйте ещё раз.</p>
                <button
                  type="button"
                  onClick={retry}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm font-medium hover:bg-subtle"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Повторить
                </button>
              </div>
            ) : (
              <iframe
                title={`Предпросмотр счёта ${invoice.number}`}
                src={`${state.url}#view=FitH`}
                className="size-full border-0"
                data-testid="invoice-frame"
              />
            )}
          </div>
        </motion.div>
      ) : null}
    </dialog>
  );
}
