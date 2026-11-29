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
    const base = { id: String(event.id), title: event.name, color: event.color };

    if (!event.allDay) {
      return { ...base, start: event.startedAt, end: event.endedAt, allDay: false };
    }

    const start = portalDateTime(event.startedAt).toPlainDate();
    const end = portalDateTime(event.endedAt).toPlainDate().add({ days: 1 });

    return { ...base, start: start.toString(), end: end.toString(), allDay: true };
  });
}
