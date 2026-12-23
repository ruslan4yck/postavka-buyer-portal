import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type BadgeTone = 'success' | 'warning' | 'accent' | 'neutral';

const TONE_CLASS: Record<BadgeTone, string> = {
  success: 'bg-success-50 text-success ring-success-200',
  warning: 'bg-warning-50 text-warning ring-warning-200',
  accent: 'bg-accent-50 text-accent ring-accent-100',
  neutral: 'bg-subtle text-muted ring-line',
};

interface BadgeProps {
  tone: BadgeTone;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}

/** Статус всегда передаётся текстом и иконкой, цвет только дополняет их. */
export function Badge({ tone, icon: Icon, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium leading-5 ring-1 ring-inset ${TONE_CLASS[tone]} ${className}`}
    >
      {Icon ? <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.25} /> : null}
      {children}
    </span>
  );
}
