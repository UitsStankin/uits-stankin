import { PORTAL_TIME_ZONE } from '@shared/config/time';

/**
 * Дата из контракта — в вид, пригодный для показа.
 *
 * Формат на входе — ISO-8601 со смещением: `2026-07-24T10:15:30.123456+04:00`
 * (docs/API.md, «Нюансы, которые из Swagger не видны»). Микросекунд в нём
 * шесть знаков, а не три: спецификация ECMAScript такого не описывает,
 * но движки лишние знаки отбрасывают, а не роняют разбор — проверено
 * на строке из контракта.
 *
 * Форматтер создаётся один раз на модуль, а не на вызов. `Intl.DateTimeFormat`
 * — дорогой конструктор, и в списке из двадцати карточек разница заметна;
 * React Compiler здесь не поможет, он мемоизирует компоненты, а не то,
 * что лежит вне их.
 *
 * Везде используется московская дата, а рядом со временем указан пояс.
 */

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * «24 июля 2026 г.» либо `null`, если строку не удалось разобрать.
 *
 * `null`, а не пустая строка и не сама строка из ответа: вызывающий код
 * должен решить, что показать вместо даты, — и уж точно не «Invalid Date»,
 * которое вернул бы `toLocaleDateString` на мусоре.
 */
export function formatDate(iso: string): string | null {
  return format(iso, dateFormatter);
}

/** «24 июля 2026 г. в 09:15 мск». */
export function formatDateTime(iso: string): string | null {
  const dateTime = format(iso, dateTimeFormatter);
  return dateTime === null ? null : `${dateTime}\u00a0мск`;
}

const shortDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const shortDateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: PORTAL_TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** «24.07.2026» — для таблиц, где словами дата не помещается. */
export function formatShortDate(iso: string): string | null {
  return format(iso, shortDateFormatter);
}

/** «24.07.2026, 09:15» по Москве — для таблиц. */
export function formatShortDateTime(iso: string): string | null {
  return format(iso, shortDateTimeFormatter);
}

function format(iso: string, formatter: Intl.DateTimeFormat): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : formatter.format(date);
}
