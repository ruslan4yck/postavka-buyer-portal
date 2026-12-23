import type { ReactNode } from 'react';

interface CardProps {
  title?: ReactNode;
  titleId?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  as?: 'section' | 'div';
}

export function Card({ title, titleId, action, children, className = '', id, as = 'section' }: CardProps) {
  const Tag = as;
  return (
    <Tag
      id={id}
      aria-labelledby={title && titleId ? titleId : undefined}
      className={`rounded-lg border border-line bg-surface shadow-(--shadow-card) ${className}`}
    >
      {title ? (
        <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
          <h2 id={titleId} className="text-[15px] font-semibold leading-6 text-ink">
            {title}
          </h2>
          {action}
        </div>
      ) : null}
      {children}
    </Tag>
  );
}
