/** Минималистичный знак продукта «Поставка»: строки заявки, сходящиеся к подбору. */
export function ProductMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#315CE8" />
      <path d="M9 11h14M9 16h10M9 21h6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
