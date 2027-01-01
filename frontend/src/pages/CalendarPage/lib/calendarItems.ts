import { portalDateTime } from '@shared/lib/calendarTime';
import type { UserEvent } from '@shared/types';

/**
 * Событие в том виде, в каком его ест календарь: подмножество `EventInput`
 * FullCalendar, но без импорта оттуда — библиотека приезжает ленивым
 * куском, а эта функция работает в основном и в тестах.
 */
export type CalendarItem = {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  color: string;
};

/**
 * События ответа — в события календаря.
 *
 * **«Весь день»: конец сдвигается на день вперёд.** У бэкенда конец
 * такого события — полночь **последнего** дня (так писал старый портал,
 * `startOfDay(end)`, и `angular-calendar` читал его включительно),
 * а FullCalendar считает конец исключающим. Без сдвига трёхдневная
 * «Методическая неделя» 10–12 числа нарисовалась бы на 10–11, а
 * однодневное событие с равными началом и концом — нулевой длины.
 *
 * Даты «весь день» уходят строкой `YYYY-MM-DD` московского дня.
 *
 * Остальные события уходят моментами как есть, календарь сам переводит
 * их в московское время, как и `formatEventPeriod` в подписи.
 */
export function calendarItems(events: readonly UserEvent[]): CalendarItem[] {
  return events.map((event) => {
    const base = {
      id: String(event.id),
      title: event.name,
      color: event.color,
    };

    if (!event.allDay) {
      return { ...base, start: event.startedAt, end: event.endedAt, allDay: false };
    }

    const start = portalDateTime(event.startedAt).toPlainDate();
    const end = portalDateTime(event.endedAt).toPlainDate().add({ days: 1 });

    return { ...base, start: start.toString(), end: end.toString(), allDay: true };
  });
}

type Period = { start: Date; end: Date };

/**
 * Часы сетки в «Неделе» и «Дне»: с 7 до 22, шире — только если событие
 * не помещается. Учитывается лишь та часть события, что попала в `period`:
 * ночь с воскресенья на понедельник не растягивает обе недели на сутки.
 */
export function dayHours(items: readonly CalendarItem[], period: Period): { from: number; to: number } {
  let from = 7;
  let to = 22;

  for (const item of items) {
    if (item.allDay) continue;

    const startsAt = new Date(Math.max(Date.parse(item.start), period.start.getTime()));
    const endsAt = new Date(Math.min(Date.parse(item.end), period.end.getTime()));
    if (startsAt > endsAt) continue;

    const start = portalDateTime(startsAt);
    const end = portalDateTime(endsAt);
    const nights = start.toPlainDate().until(end.toPlainDate()).days;
    const isTillMidnight = end.hour === 0 && end.minute === 0;

    if (nights > 0) to = 24;
    if (nights > 1 || (nights === 1 && !isTillMidnight)) from = 0;
    from = Math.min(from, start.hour);
    if (nights === 0) to = Math.max(to, end.minute > 0 ? end.hour + 1 : end.hour);
  }

  return { from, to };
}
