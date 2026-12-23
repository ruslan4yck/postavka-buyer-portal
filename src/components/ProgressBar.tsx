import { motion } from 'motion/react';

interface ProgressBarProps {
  value: number;
  label: string;
  tone?: 'accent' | 'success';
}

export function ProgressBar({ value, label, tone = 'accent' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped}%`}
      className="h-2 w-full overflow-hidden rounded-full bg-line"
    >
      <motion.div
        className={`h-full rounded-full ${tone === 'success' ? 'bg-success-500' : 'bg-accent'}`}
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      />
    </div>
  );
}
