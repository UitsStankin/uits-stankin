import { PORTAL_TIME_ZONE } from '@shared/config/time';
import { portalDateTime, portalMidnight } from '@shared/lib/calendarTime';

/**
 * Вид календаря и листание по московским датам.
 *
 * Состояние «какой вид и какая дата» держит страница, а не FullCalendar:
 * его контроллер при смене даты отдаёт тот же объект, и React Compiler,
 * мемоизирующий по ссылке, показал бы заголовок вчерашнего месяца.
 * Календарь только следует за этим состоянием (`ui/EventCalendar`).
 */

/**
 * Месяц, неделя и день — как в оригинале; «список» — вкладка оригинала,
 * здесь это события того же месяца строками, с тем же листанием.
 */
export type CalendarViewKind = 'month' | 'week' | 'day' | 'list';

export const WIDE_SCREEN = '(min-width: 576px)';

export function initialView(): CalendarViewKind {
  return window.matchMedia(WIDE_SCREEN).matches ? 'month' : 'list';
}

export const CALENDAR_VIEWS: readonly { kind: CalendarViewKind; title: string }[] = [
  { kind: 'month', title: 'Месяц' },
  { kind: 'week', title: 'Неделя' },
  { kind: 'day', title: 'День' },
  { kind: 'list', title: 'Список' },
];

/** Начало московского дня, в который попадает момент. */
export function startOfDay(date: Date): Date {
  return portalMidnight(portalDateTime(date).toPlainDate());
}

/**
 * Видимый промежуток `[start, end)`: месяц, неделя с понедельника или день.
 * Список показывает тот же месяц, что и сетка.
 */
export function visibleRange(view: CalendarViewKind, anchor: Date): { start: Date; end: Date } {
  const day = portalDateTime(anchor).toPlainDate();
  switch (view) {
    case 'month':
    case 'list': {
      const start = day.with({ day: 1 });
      return { start: portalMidnight(start), end: portalMidnight(start.add({ months: 1 })) };
    }
    case 'week': {
      const start = day.subtract({ days: day.dayOfWeek - 1 });
      return { start: portalMidnight(start), end: portalMidnight(start.add({ weeks: 1 })) };
    }
    case 'day':
      return { start: portalMidnight(day), end: portalMidnight(day.add({ days: 1 })) };
  }
}

/** Месячная сетка FullCalendar показывает шесть недель с соседними днями. */
export function eventRange(view: CalendarViewKind, anchor: Date): { start: Date; end: Date } {
  const range = visibleRange(view, anchor);
  if (view !== 'month') return range;

  const first = portalDateTime(range.start).toPlainDate();
  const start = first.subtract({ days: first.dayOfWeek - 1 });
  return { start: portalMidnight(start), end: portalMidnight(start.add({ weeks: 6 })) };
}

/**
 * Дата после шага «вперёд» (`+1`) или «назад» (`-1`).
 *
 * Месяц листается от первого числа: 31 января плюс месяц через
 * `setMonth` дало бы 3 марта, и февраль пропал бы из листания.
 */
export function shiftAnchor(view: CalendarViewKind, anchor: Date, step: 1 | -1): Date {
  const start = portalDateTime(visibleRange(view, anchor).start).toPlainDate();

  switch (view) {
    case 'month':
    case 'list':
      return portalMidnight(start.add({ months: step }));
    case 'week':
      return portalMidnight(start.add({ weeks: step }));
    case 'day':
      return portalMidnight(start.add({ days: step }));
  }
}

/** Попадает ли `today` в видимый промежуток — кнопка «Сегодня» тогда не нужна. */
export function containsDay(view: CalendarViewKind, anchor: Date, today: Date): boolean {
  const { start, end } = visibleRange(view, anchor);

  return today >= start && today < end;
}

/** Форматтеры создаются раз на модуль: конструктор `Intl` дорогой. */
const monthFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  month: 'long',
});

const dayFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const weekDayFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * Заголовок над календарём:
 *
 * - месяц и список — «Ноябрь 2026», как у `angular-calendar` в оригинале;
 * - неделя — «16–22 ноября 2026 г.», через месяц и год `formatRange`
 *   сам называет оба;
 * - день — «Понедельник, 16 ноября 2026 г.».
 */
export function calendarTitle(view: CalendarViewKind, anchor: Date): string {
  const { start, end } = visibleRange(view, anchor);

  switch (view) {
    case 'month':
    case 'list':
      return `${capitalize(monthFormatter.format(start))} ${String(portalDateTime(start).year)}`;
    case 'week': {
      const sunday = portalMidnight(portalDateTime(end).toPlainDate().subtract({ days: 1 }));
      return dayFormatter.formatRange(start, sunday);
    }
    case 'day':
      return capitalize(weekDayFormatter.format(start));
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
