import { PORTAL_TIME_ZONE } from '@shared/config/time';

const formatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function portalDateParts(date: Date) {
  const parts = formatter.formatToParts(date);
  return {
    year: Number(parts.find(({ type }) => type === 'year')?.value),
    month: Number(parts.find(({ type }) => type === 'month')?.value),
    day: Number(parts.find(({ type }) => type === 'day')?.value),
  };
}

export function portalYear(): number {
  return portalDateParts(new Date()).year;
}
