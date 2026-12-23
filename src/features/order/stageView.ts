import { CheckCircle2, CircleDashed, Inbox, MessageSquareWarning, PackageSearch, type LucideIcon } from 'lucide-react';
import type { BadgeTone } from '../../components/Badge';
import type { PaymentStatus, ProcessingStage } from '../../types/order';

/** Визуальное представление статусов: тон + иконка, текст берётся из lib/status. */
export const STAGE_VIEW: Record<ProcessingStage, { tone: BadgeTone; icon: LucideIcon }> = {
  received: { tone: 'neutral', icon: Inbox },
  matching: { tone: 'accent', icon: PackageSearch },
  approval: { tone: 'warning', icon: MessageSquareWarning },
  completed: { tone: 'success', icon: CheckCircle2 },
};

export const PAYMENT_VIEW: Record<PaymentStatus, { tone: BadgeTone; icon: LucideIcon }> = {
  unpaid: { tone: 'neutral', icon: CircleDashed },
  paid: { tone: 'success', icon: CheckCircle2 },
};
