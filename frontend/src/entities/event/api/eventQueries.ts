import { queryOptions } from '@tanstack/react-query';

import { fetchEvents } from './eventApi';

/**
 * Ключи кэша календаря. Корень один: правка события (F-60) сбросит его
 * целиком — событие меняет и месяц, и список.
 */
export const eventKeys = {
  all: ['event'] as const,
  list: (from: string, to: string) => [...eventKeys.all, 'list', from, to] as const,
};

export function eventsQuery({ start, end }: { start: Date; end: Date }) {
  const from = start.toISOString();
  const to = end.toISOString();

  return queryOptions({
    queryKey: eventKeys.list(from, to),
    queryFn: ({ signal }) => fetchEvents({ from, to }, signal),
  });
}
