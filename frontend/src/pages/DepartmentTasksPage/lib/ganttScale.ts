import type { DepartmentTask } from '@shared/types/departmentTask.types';

const DAY = 86_400_000;
const DAILY_SPAN = 21;
const WIDE_LABELS = 10;
const NARROW_LABELS = 5;

export const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;

const monday = (day: number) => day - ((((day + 3) % 7) + 7) % 7);

const shortDate = (day: number) => {
  const [, month, date] = new Date(day * DAY).toISOString().slice(0, 10).split('-');
  return `${date}.${month}`;
};

export interface GanttTick {
  offset: number;
  label: string;
  isWide: boolean;
  isNarrow: boolean;
}

export function ganttScale(tasks: readonly DepartmentTask[], today: string) {
  const current = dayNumber(today);
  const first = Math.min(current, ...tasks.map(({ startDate }) => dayNumber(startDate)));
  const last = Math.max(current, ...tasks.map(({ dueDate }) => dayNumber(dueDate)));

  const isDaily = last - first + 1 <= DAILY_SPAN;
  const step = isDaily ? 1 : 7 * Math.ceil((last - first + 1) / 140);
  const start = isDaily ? first : monday(first);
  const count = Math.ceil((last - start + 1) / step);
  const everyWide = Math.ceil(count / WIDE_LABELS);
  const everyNarrow = everyWide * Math.ceil(count / everyWide / NARROW_LABELS);

  const ticks: GanttTick[] = Array.from({ length: count }, (_, index) => ({
    offset: index * step,
    label: shortDate(start + index * step),
    isWide: index % everyWide === 0,
    isNarrow: index % everyNarrow === 0,
  }));

  return { start, span: count * step, today: current - start, ticks };
}
