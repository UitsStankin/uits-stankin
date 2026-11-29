import { Temporal } from 'temporal-polyfill';

import { PORTAL_TIME_ZONE } from '@shared/config/time';

export function portalDateTime(date: Date | string) {
  const instant = typeof date === 'string'
    ? Temporal.Instant.from(date)
    : Temporal.Instant.fromEpochMilliseconds(date.getTime());
  return instant.toZonedDateTimeISO(PORTAL_TIME_ZONE);
}

export function portalMidnight(day: Temporal.PlainDate): Date {
  return new Date(day.toZonedDateTime(PORTAL_TIME_ZONE).epochMilliseconds);
}

export function portalMoment(date: string, time = '00:00'): string {
  const local = Temporal.PlainDateTime.from(`${date}T${time}`);
  return new Date(local.toZonedDateTime(PORTAL_TIME_ZONE).epochMilliseconds).toISOString();
}
