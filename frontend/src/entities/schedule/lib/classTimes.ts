import type { ClassTime, ScheduleLesson } from '@shared/types';

/** Сетка звонков 2026 года для расписаний, сохранённых без времени из PDF. */
const CLASS_TIMES: Partial<Record<ClassTime, string>> = {
  1: '08:30–10:05',
  2: '10:15–11:50',
  3: '12:20–13:55',
  4: '14:05–15:40',
  5: '15:50–17:25',
  6: '18:00–19:30',
  7: '19:40–21:10',
  8: '21:20–22:50',
};

export function classTimeRange(classTime: ClassTime): string {
  return CLASS_TIMES[classTime] ?? 'Время не указано';
}

export function lessonTimeRange(lesson: Pick<ScheduleLesson, 'classTime' | 'timeStart' | 'timeEnd'>): string {
  const { classTime, timeStart, timeEnd } = lesson;
  if (timeStart && timeEnd) return `${timeStart}–${timeEnd}`;
  return classTimeRange(classTime);
}
