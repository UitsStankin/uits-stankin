import { useSyncExternalStore } from 'react';

import { type CalendarDay, calendarDayOf } from '../lib/calendarDay';

const MINUTE = 60_000;

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, MINUTE);
  document.addEventListener('visibilitychange', onChange);

  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

function currentDay(): CalendarDay {
  return calendarDayOf(new Date());
}

/** Сегодняшний день по Москве; в открытой вкладке сменяется сам. */
export function useToday(): CalendarDay {
  return useSyncExternalStore(subscribe, currentDay);
}
