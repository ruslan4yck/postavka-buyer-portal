import type { MatchStatus, PaymentStatus, ProcessingStage, StepState } from '../types/order';
import type { OrderTotals } from './totals';

export const PROCESSING_STAGES: readonly ProcessingStage[] = ['received', 'matching', 'approval', 'completed'];

export interface StageInfo {
  title: string;
  /** Что сейчас происходит — короткое объяснение для покупателя. */
  explain: (totals: OrderTotals) => string;
  /** Что требуется от покупателя. */
  /** Подробнее для панели обработки: как идёт этап. */
  detail: string;
  buyerAction: string;
  actionRequired: boolean;
}

export const STAGE_INFO: Record<ProcessingStage, StageInfo> = {
  received: {
    title: 'Заявка получена',
    explain: (t) =>
      `Заявка на ${t.totalCount} позиций поступила в работу. Менеджер скоро начнёт подбирать товары поставщиков.`,
    detail: 'Заявка зарегистрирована и передана менеджеру. Подбор товаров ещё не начат, поэтому цен и счёта пока нет.',
    buyerAction: 'Действий от вас не требуется',
    actionRequired: false,
  },
  matching: {
    title: 'Подбор товаров',
    explain: (t) =>
      t.pendingCount > 0
        ? `Менеджер подбирает товары поставщиков под позиции заявки: подобрано ${t.matchedCount} из ${t.totalCount}, ещё ${t.pendingCount} в работе.`
        : `Менеджер подбирает товары поставщиков под позиции заявки.`,
    detail: 'Менеджер сопоставляет позиции вашей заявки с товарами поставщиков. У подобранных позиций уже видны товар, цена и срок отгрузки, остальные появятся по мере подбора.',
    buyerAction: 'Действий от вас не требуется. Подобранные позиции можно посмотреть уже сейчас',
    actionRequired: false,
  },
  approval: {
    title: 'Согласование предложения',
    explain: () =>
      'Все позиции подобраны. Предложение с товарами, ценами и сроками отгрузки готово и ждёт вашего согласования.',
    detail: 'Проверьте, что предложенные товары соответствуют позициям заявки, а цены и сроки отгрузки вам подходят.',
    buyerAction: 'Проверьте позиции, цены и сроки и подтвердите предложение менеджеру',
    actionRequired: true,
  },
  completed: {
    title: 'Обработка завершена',
    explain: () =>
      'Предложение согласовано, обработка заявки завершена. Сроки отгрузки указаны по каждой позиции.',
    detail: 'Предложение согласовано. Сроки отгрузки указаны у каждой позиции и отсчитываются от оплаты.',
    buyerAction: 'Действий от вас не требуется',
    actionRequired: false,
  },
};

export function getStepState(step: ProcessingStage, current: ProcessingStage): StepState {
  const stepIndex = PROCESSING_STAGES.indexOf(step);
  const currentIndex = PROCESSING_STAGES.indexOf(current);
  if (current === 'completed') return 'done';
  if (stepIndex < currentIndex) return 'done';
  if (stepIndex === currentIndex) return 'current';
  return 'upcoming';
}

/** Следующий этап или null для последнего. */
export function getNextStage(current: ProcessingStage): ProcessingStage | null {
  const index = PROCESSING_STAGES.indexOf(current);
  return PROCESSING_STAGES[index + 1] ?? null;
}

export const STEP_STATE_LABEL: Record<StepState, string> = {
  done: 'Пройден',
  current: 'Текущий',
  upcoming: 'Предстоящий',
};

export const MATCH_STATUS_LABEL: Record<MatchStatus, string> = {
  matched: 'Подобрано',
  pending: 'Ожидает подбора',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Не оплачено',
  paid: 'Оплачено',
};
