import type { ClassTime, ScheduleLesson, ScheduleLessonDate, WeekDay } from '@shared/types';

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
 * **Год.** В PDF его нет, но он восстанавливается по всему расписанию
 * преподавателя: из пяти лет подряд даты попадают на дни недели своих пар
 * только в одном. Каждая дата ложится в этот семестр, поэтому опечатка
 * в одной паре не уводит её в другой год. Если не подошёл ни один год,
 * берётся ближайший к сегодняшнему дню.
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

/**
 * Где искать год: от трёх лет назад до следующего. Шире нельзя — в шести
 * годах день недели уже может повториться.
 */
const YEAR_OFFSETS = [0, 1, -1, -2, -3];

/** Пара и, в сводном расписании, чья она: семестр у каждого PDF свой. */
type OwnedLesson = ScheduleLesson & { teacherId?: number };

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

function middleOf(days: readonly CalendarDay[]): CalendarDay {
  return [...days].sort((a, b) => a - b)[Math.floor(days.length / 2)];
}

/** День внутри семестра, к которому относится расписание одного преподавателя. */
function semesterDay(lessons: readonly ScheduleLesson[], today: CalendarDay): CalendarDay {
  const [best] = YEAR_OFFSETS.map((offset) => {
    const starts = lessons.flatMap(({ weekNumber, dates }) =>
      dates.flatMap((date) => {
        const start = parseDayMonth(date.startDate, yearOf(today) + offset);
        return start !== null && isoWeekDay(start) === weekNumber ? [start] : [];
      }),
    );
    // Одна пара могла попасть на свой день недели и случайно.
    const isReliable = starts.length > (offset < -1 ? 1 : 0);
    return isReliable
      ? { matches: starts.length, day: middleOf(starts) }
      : { matches: 0, day: today };
  }).sort((a, b) => b.matches - a.matches || Math.abs(a.day - today) - Math.abs(b.day - today));

  return best.day;
}

function periodOf(date: ScheduleLessonDate, semester: CalendarDay): Period | null {
  const year = yearOf(semester);
  const [nearest = null] = [year, year + 1, year - 1]
    .flatMap((candidate) => periodInYear(date, candidate) ?? [])
    .sort((a, b) => distanceTo(semester, a) - distanceTo(semester, b));
  return nearest;
}

/** Периоды каждой пары — с годом. */
function lessonPeriods<L extends OwnedLesson>(
  lessons: readonly L[],
  today: CalendarDay,
): Map<L, Period[]> {
  const schedules = new Map<number | undefined, L[]>();
  for (const lesson of lessons) {
    const schedule = schedules.get(lesson.teacherId);
    if (schedule) schedule.push(lesson);
    else schedules.set(lesson.teacherId, [lesson]);
  }

  const periods = new Map<L, Period[]>();
  for (const schedule of schedules.values()) {
    const semester = semesterDay(schedule, today);
    for (const lesson of schedule) {
      periods.set(lesson, lesson.dates.flatMap((date) => periodOf(date, semester) ?? []));
    }
  }
  return periods;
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
export function lessonsOfWeek<L extends OwnedLesson>(
  lessons: readonly L[],
  monday: CalendarDay,
  today: CalendarDay,
): ScheduleDay<L>[] {
  const week = weekStart(monday);
  const periods = lessonPeriods(lessons, today);

  return WEEK_DAYS.map((weekDay) => ({
    day: week + weekDay - 1,
    weekDay,
    lessons: lessons.filter(
      (lesson) =>
        lesson.weekNumber === weekDay &&
        periods.get(lesson)?.some((period) => occursInWeek(period, week)),
    ),
  }));
}

/** Понедельники всех недель, в которые есть хоть одна пара, по возрастанию. */
export function lessonWeeks(
  lessons: readonly OwnedLesson[],
  today: CalendarDay,
): CalendarDay[] {
  const weeks = new Set<CalendarDay>();

  for (const period of [...lessonPeriods(lessons, today).values()].flat()) {
    for (let week = period.firstWeek; week <= period.lastWeek; week += period.step) {
      weeks.add(week);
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

const WEEK_DAY_SHORT: Record<WeekDay, string> = {
  1: 'Пн',
  2: 'Вт',
  3: 'Ср',
  4: 'Чт',
  5: 'Пт',
  6: 'Сб',
};

export function formatScheduleDayShort(day: ScheduleDay<ScheduleLesson>): string {
  return `${WEEK_DAY_SHORT[day.weekDay]}, ${formatDayMonth(day.day)}`;
}

export type WeekRow<L extends ScheduleLesson> = {
  classTime: ClassTime;
  cells: readonly (readonly L[])[];
};

export function weekRows<L extends ScheduleLesson>(days: readonly ScheduleDay<L>[]): WeekRow<L>[] {
  const classTimes = new Set(days.flatMap((day) => day.lessons.map((lesson) => lesson.classTime)));

  return [...classTimes]
    .sort((a, b) => a - b)
    .map((classTime) => ({
      classTime,
      cells: days.map((day) => day.lessons.filter((lesson) => lesson.classTime === classTime)),
    }));
}
