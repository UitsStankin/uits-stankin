import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@shared/ui/Button';
import { Segmented } from '@shared/ui/Segmented';

import { CALENDAR_VIEWS, type CalendarViewKind } from '../lib/calendarNavigation';

interface CalendarToolbarProps {
  title: string;
  view: CalendarViewKind;
  isShowingToday: boolean;
  onViewChange: (view: CalendarViewKind) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  status: string | null;
}

/** Подписи стрелок для читалки экрана: у кнопок-стрелок нет текста. */
const STEP_LABELS: Record<CalendarViewKind, { previous: string; next: string }> = {
  month: { previous: 'Предыдущий месяц', next: 'Следующий месяц' },
  list: { previous: 'Предыдущий месяц', next: 'Следующий месяц' },
  week: { previous: 'Предыдущая неделя', next: 'Следующая неделя' },
  day: { previous: 'Предыдущий день', next: 'Следующий день' },
};

/**
 * Заголовок промежутка, листание и выбор вида — над календарём, как
 * у `angular-calendar` в оригинале: «‹ › Сегодня» слева, «Месяц · Неделя ·
 * День» справа. Чистый: состояние держит `model/useCalendarPage`.
 *
 * Своя панель, а не встроенная в FullCalendar: та рисуется своей вёрсткой
 * и своими кнопками, а у портала кнопки одни на все страницы — те же,
 * что у листания недель в расписании.
 */
export function CalendarToolbar({
  title,
  view,
  isShowingToday,
  onViewChange,
  onPrevious,
  onNext,
  onToday,
  status,
}: CalendarToolbarProps) {
  const labels = STEP_LABELS[view];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-h-10 items-center gap-3">
        <div className="order-last flex shrink-0 lg:order-none">
          <Button onClick={onPrevious} aria-label={labels.previous} className="w-10 rounded-r-none px-0">
            <ChevronLeft size={18} aria-hidden />
          </Button>
          <Button onClick={onNext} aria-label={labels.next} className="-ml-px w-10 rounded-l-none px-0">
            <ChevronRight size={18} aria-hidden />
          </Button>
        </div>
        <h2 aria-live="polite" className="min-w-0 flex-1 text-h5 text-balance text-text-heading lg:flex-none">
          {title}
        </h2>
        {!isShowingToday && (
          <Button variant="ghost" onClick={onToday} className="shrink-0 px-2 text-primary">
            Сегодня
          </Button>
        )}
        <p role="status" className="text-sm text-text-muted max-lg:sr-only">
          {status}
        </p>
      </div>

      <Segmented
        label="Вид календаря"
        options={CALENDAR_VIEWS.map(({ kind, title: label }) => ({ value: kind, label }))}
        current={view}
        onChange={onViewChange}
        className="max-sm:w-full max-sm:*:flex-1 max-sm:*:px-2.5"
      />
    </div>
  );
}
