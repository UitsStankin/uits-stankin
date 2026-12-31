import type { ScheduleLesson, ScheduleLessonDate, WeekDay } from '@shared/types';

import {
  type CalendarDay,
  formatDayMonth,
  isoWeekDay,
  parseDayMonth,
  weekStart,
  yearOf,
} from './calendarDay';

/**
 * Разворачивание расписания в конкретную неделю.
 *
 * Контракт отдаёт сетку семестра: пару (день недели и номер) и периоды
 * `ДД.ММ` без года, каждую неделю или через неделю. Какие пары идут
 * в неделю, которую смотрит посетитель, — работа клиента (docs/API.md,
 * «Сводное расписание», последний абзац).
 *
 * **Год.** В PDF его нет, но он восстанавливается: из трёх соседних
 * годов дата попадает на день недели пары ровно в одном. Если не попадает
 * ни в одном, берётся год, период которого ближе к сегодняшнему дню.
 * Период, чей конец раньше начала (`15.12`–`20.01`), считается перешедшим
 * через Новый год.
 *
 * **День недели берётся из `weekNumber`, а не из даты.** Период
 * определяет только, *в какие недели* идёт пара: от недели первой даты
 * до недели последней, с шагом в одну или две недели, считая от первой.
 * Если дата в PDF с днём недели разошлась, пара остаётся там, где она
 * стоит в бумажном расписании.
 */

/**
 * Один день недели в развёрнутом расписании. Тип пары — параметр:
 * сводное расписание разворачивает пары с подписанным преподавателем.
 */
export type ScheduleDay<L extends ScheduleLesson = ScheduleLesson> = {
  day: CalendarDay;
  weekDay: WeekDay;
  /** В порядке входного списка. */
  lessons: readonly L[];
};

type Period = {
  firstWeek: CalendarDay;
  lastWeek: CalendarDay;
  /** Шаг в днях: 7 — каждую неделю, 14 — через неделю. */
  step: 7 | 14;
};

type DatedPeriod = Period & { start: CalendarDay; end: CalendarDay };

const WEEK_DAYS: readonly WeekDay[] = [1, 2, 3, 4, 5, 6];

/**
 * Период пары в неделях. Нечитаемая дата даёт `null`: такой период
 * пропускается, а не роняет всю сетку — одна битая строка из PDF
 * не должна стоить посетителю расписания целиком.
 */
function periodInYear(date: ScheduleLessonDate, year: number): DatedPeriod | null {
  const start = parseDayMonth(date.startDate, year);
  if (start === null) return null;

  if (date.endDate === null) {
    // Разовое занятие: одна неделя, шаг неважен.
    return { start, end: start, firstWeek: weekStart(start), lastWeek: weekStart(start), step: 7 };
  }

  let end = parseDayMonth(date.endDate, year);
  if (end !== null && end < start) end = parseDayMonth(date.endDate, year + 1);
  if (end === null) return null;

  return {
    start,
    end,
    firstWeek: weekStart(start),
    lastWeek: weekStart(end),
    step: date.alternativelyPeriod ? 14 : 7,
  };
}

function distanceTo(day: CalendarDay, { start, end }: DatedPeriod): number {
  return Math.max(start - day, day - end, 0);
}

function periodOf(
  date: ScheduleLessonDate,
  weekDay: WeekDay,
  today: CalendarDay,
): Period | null {
  const year = yearOf(today);
  const candidates = [year - 1, year, year + 1].flatMap(
    (candidate) => periodInYear(date, candidate) ?? [],
  );
  const datesOnWeekDay = ({ start, end }: DatedPeriod) =>
    Number(isoWeekDay(start) === weekDay) + Number(isoWeekDay(end) === weekDay);

  const [best = null] = candidates.sort(
    (a, b) =>
      datesOnWeekDay(b) - datesOnWeekDay(a) || distanceTo(today, a) - distanceTo(today, b),
  );
  return best;
}

function occursInWeek(period: Period, monday: CalendarDay): boolean {
  return (
    monday >= period.firstWeek &&
    monday <= period.lastWeek &&
    (monday - period.firstWeek) % period.step === 0
  );
}

/**
 * Шесть дней недели — с понедельника по субботу — и пары каждого.
 * Дни без пар в результате есть, с пустым списком: сетке нужен каждый.
 *
 * `monday` — понедельник недели; день из её середины тоже годится,
 * он приводится к понедельнику.
 */
export function lessonsOfWeek<L extends ScheduleLesson>(
  lessons: readonly L[],
  monday: CalendarDay,
  today: CalendarDay,
): ScheduleDay<L>[] {
  const week = weekStart(monday);

  return WEEK_DAYS.map((weekDay) => ({
    day: week + weekDay - 1,
    weekDay,
    lessons: lessons.filter(
      (lesson) =>
        lesson.weekNumber === weekDay &&
        lesson.dates.some((date) => {
          const period = periodOf(date, lesson.weekNumber, today);
          return period !== null && occursInWeek(period, week);
        }),
    ),
  }));
}

/** Понедельники всех недель, в которые есть хоть одна пара, по возрастанию. */
export function lessonWeeks(
  lessons: readonly ScheduleLesson[],
  today: CalendarDay,
): CalendarDay[] {
  const weeks = new Set<CalendarDay>();

  for (const lesson of lessons) {
    for (const date of lesson.dates) {
      const period = periodOf(date, lesson.weekNumber, today);
      if (period === null) continue;
      for (let week = period.firstWeek; week <= period.lastWeek; week += period.step) {
        weeks.add(week);
      }
    }
  }

  return [...weeks].sort((a, b) => a - b);
}

/**
 * Ближайшая к `from` неделя с парами: первая не раньше неё, а если
 * семестр уже кончился — последняя. Пар нет вовсе — `null`.
 */
export function nearestLessonWeek(
  weeks: readonly CalendarDay[],
  from: CalendarDay,
): CalendarDay | null {
  const monday = weekStart(from);
  return weeks.find((week) => week >= monday) ?? weeks.at(-1) ?? null;
}

const WEEK_DAY_NAMES: Record<WeekDay, string> = {
  1: 'Понедельник',
  2: 'Вторник',
  3: 'Среда',
  4: 'Четверг',
  5: 'Пятница',
  6: 'Суббота',
};

/** «Понедельник, 16 марта» — заголовок дня на карточке и в сводной. */
export function formatScheduleDay(day: ScheduleDay<ScheduleLesson>): string {
  return `${WEEK_DAY_NAMES[day.weekDay]}, ${formatDayMonth(day.day)}`;
}
