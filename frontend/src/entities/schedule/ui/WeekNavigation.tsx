import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { NearestWeekHint } from '../model/useScheduleWeek';

interface WeekNavigationProps {
  weekLabel: string;
  isCurrentWeek: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onCurrent: () => void;
}

const navButtonClass =
  'inline-flex items-center gap-1 rounded border border-gray-300 justify-center whitespace-nowrap bg-white px-1.5 sm:px-3 py-1.5 text-sm text-text-default transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-50';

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
      <p aria-live="polite" className="text-base font-bold text-text-heading">
        {weekLabel}
      </p>

      <div className="grid grid-cols-[auto_1fr_auto] gap-1 sm:flex sm:gap-2">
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
    <div className="flex flex-col gap-2 rounded border border-default bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-base text-text-default">
        На этой неделе пар нет. {hint.isAhead ? 'Ближайшие — ' : 'Последние были — '}
        {hint.label}
      </p>
      <button
        type="button"
        onClick={onShow}
        className="w-fit shrink-0 text-base font-bold text-primary hover:underline"
      >
        Перейти к {hint.label.replace(/ г\.$/, '')}
      </button>
    </div>
  );
}
