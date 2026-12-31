import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';

import type { ScheduleLesson } from '@shared/types';

import {
  type CalendarDay,
  formatWeekRange,
  parseIsoDate,
  toIsoDate,
  weekStart,
} from '../lib/calendarDay';
import { type ScheduleDay, lessonsOfWeek, lessonWeeks, nearestLessonWeek } from '../lib/scheduleWeek';
import { useToday } from './useToday';

/** Подсказка под пустой неделей: куда листать, чтобы увидеть пары. */
export type NearestWeekHint = {
  /** «16–21 марта 2026 г.». */
  label: string;
  /** `true` — неделя впереди, `false` — семестр уже кончился, она позади. */
  isAhead: boolean;
};

/** Показанная неделя расписания и листание. */
export type ScheduleWeekState<L extends ScheduleLesson = ScheduleLesson> = {
  /** Пары есть хоть в какую-то неделю. */
  hasLessons: boolean;
  days: readonly ScheduleDay<L>[];
  /** Сегодняшний день — его карточка подсвечивается. */
  today: CalendarDay;
  weekLabel: string;
  isCurrentWeek: boolean;
  /** Только когда в показанной неделе пар нет, а в расписании — есть. */
  nearestWeek: NearestWeekHint | null;
  showPreviousWeek: () => void;
  showNextWeek: () => void;
  showCurrentWeek: () => void;
  showNearestWeek: () => void;
};

const WEEK = 7;

/** Понедельник показанной недели в адресе, `ГГГГ-ММ-ДД`; без параметра — текущая. */
export const WEEK_PARAM = 'week';

function weekOf(params: URLSearchParams, currentWeek: CalendarDay): CalendarDay {
  const chosen = parseIsoDate(params.get(WEEK_PARAM) ?? '');
  return chosen === null ? currentWeek : weekStart(chosen);
}

/**
 * Неделя, которую смотрит посетитель, и пары в ней — общее у карточки
 * преподавателя (F-55) и сводного расписания (F-57).
 *
 * **Неделя — в адресе** (`?week=`): выбранная переживает переход
 * на карточку преподавателя, «назад» и перезагрузку. Листание заменяет
 * запись в истории, а не добавляет новую, и запросов не порождает —
 * ответ один на весь семестр.
 *
 * **Пустая неделя при непустом расписании** — обычное дело, а не край:
 * каникулы, сессия, и главное — расписание весеннего семестра, открытое
 * осенью. Оригинал показывал пустую сетку, и посетитель решал, что пар
 * нет вовсе. Здесь пустая неделя знает ближайшую с парами.
 *
 * Год пар восстанавливает `lib/scheduleWeek.ts`.
 */
export function useScheduleWeek<L extends ScheduleLesson>(
  lessons: readonly L[],
): ScheduleWeekState<L> {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = useToday();
  // Воскресенья в сетке нет, и в воскресенье «текущая» — завтрашняя неделя:
  // прошедшая, где сегодняшнего дня даже не видно, посетителю ни к чему.
  // `today + 1` с понедельника по субботу остаётся в той же неделе.
  const currentWeek = weekStart(today + 1);
  const week = weekOf(searchParams, currentWeek);

  // Роутер не накапливает правки адреса: второй быстрый клик получил бы
  // ту же неделю, что и первый.
  const latestWeek = useRef(week);
  useEffect(() => {
    latestWeek.current = week;
  }, [week]);

  const setWeek = (choose: (shown: CalendarDay) => CalendarDay) => {
    const chosen = choose(latestWeek.current);
    latestWeek.current = chosen;

    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (chosen === currentWeek) next.delete(WEEK_PARAM);
        else next.set(WEEK_PARAM, toIsoDate(chosen));
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  const weeks = lessonWeeks(lessons, today);
  const days = lessonsOfWeek(lessons, week, today);
  const isWeekEmpty = days.every((day) => day.lessons.length === 0);

  const nearest = isWeekEmpty ? nearestLessonWeek(weeks, week) : null;

  return {
    hasLessons: weeks.length > 0,
    days,
    today,
    weekLabel: formatWeekRange(week),
    isCurrentWeek: week === currentWeek,
    nearestWeek:
      nearest === null ? null : { label: formatWeekRange(nearest), isAhead: nearest > week },
    showPreviousWeek: () => setWeek((shown) => shown - WEEK),
    showNextWeek: () => setWeek((shown) => shown + WEEK),
    showCurrentWeek: () => setWeek(() => currentWeek),
    showNearestWeek: () => {
      if (nearest !== null) setWeek(() => nearest);
    },
  };
}
