import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@shared/lib';
import { buttonClass, textButton } from '@shared/ui/buttonClass';

import type { NearestWeekHint } from '../model/useScheduleWeek';

interface WeekNavigationProps {
  weekLabel: string;
  isCurrentWeek: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onCurrent: () => void;
}

const navButtonClass = cn(buttonClass('secondary'), 'px-2.5 sm:px-3.5');

/**
 * Подпись недели и листание: предыдущая, текущая, следующая. Чистый —
 * состояние держит `model/useScheduleWeek`.
 */
export function WeekNavigation({
  weekLabel,
  isCurrentWeek,
  onPrevious,
  onNext,
  onCurrent,
}: WeekNavigationProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Подпись недели объявляется при листании: без этого читалка
          экрана после нажатия «Следующая неделя» молчит, и понять,
          что сетка сменилась, можно только перечитав её. */}
      <p aria-live="polite" className="text-h5 text-text-heading">
        {weekLabel}
      </p>

      <div className="grid grid-cols-[auto_1fr_auto] gap-2 sm:flex">
        <button type="button" onClick={onPrevious} className={navButtonClass}>
          <ChevronLeft size={16} aria-hidden />
          <span className="sr-only sm:not-sr-only">Предыдущая</span>
        </button>
        <button
          type="button"
          onClick={onCurrent}
          disabled={isCurrentWeek}
          className={navButtonClass}
        >
          Текущая неделя
        </button>
        <button type="button" onClick={onNext} className={navButtonClass}>
          <span className="sr-only sm:not-sr-only">Следующая</span>
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}

interface NearestWeekNoticeProps {
  hint: NearestWeekHint;
  onShow: () => void;
}

/** «На этой неделе пар нет» и переход к ближайшей неделе с парами. */
export function NearestWeekNotice({ hint, onShow }: NearestWeekNoticeProps) {
  return (
    <div className="flex flex-col gap-2 panel p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-base text-text-default">
        На этой неделе пар нет. {hint.isAhead ? 'Ближайшие — ' : 'Последние были — '}
        {hint.label}
      </p>
      <button
        type="button"
        onClick={onShow}
        className={cn(textButton, 'shrink-0')}
      >
        Перейти к {hint.label.replace(/ г\.$/, '')}
      </button>
    </div>
  );
}
