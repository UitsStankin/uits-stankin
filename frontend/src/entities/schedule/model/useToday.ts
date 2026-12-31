import { usePortalDay } from '@shared/lib/usePortalDay';

import { type CalendarDay, calendarDay } from '../lib/calendarDay';

/** Сегодняшний день по Москве; в открытой вкладке сменяется сам. */
export function useToday(): CalendarDay {
  const [year, month, day] = usePortalDay().split('-').map(Number);
  return calendarDay(year, month, day);
}
