import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/clipboard';
import { useToast } from './Toast';

interface CopyButtonProps {
  value: string;
  /** Что копируется — для подписи кнопки и уведомления, например «ИНН». */
  label: string;
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy() {
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      toast.show(`Скопировано: ${label}`);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } else {
      toast.show('Не удалось скопировать. Выделите текст вручную', 'error');
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Скопировать: ${label}`}
      title={`Скопировать: ${label}`}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
    >
      {copied ? (
        <Check aria-hidden="true" className="size-4 text-success" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}
