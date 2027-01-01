import { useEffect } from 'react';
import FullCalendar, { useCalendarController } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import listPlugin from '@fullcalendar/react/list';
import ruLocale from '@fullcalendar/react/locales/ru';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import timeGridPlugin from '@fullcalendar/react/timegrid';

import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import './palette.css';

import { PORTAL_TIME_ZONE } from '@shared/config/time';

import { dayHours } from '../../lib/calendarItems';
import type { EventCalendarProps } from './props';

/** Наши виды — в виды FullCalendar. */
const FC_VIEWS = {
  month: 'dayGridMonth',
  week: 'timeGridWeek',
  day: 'timeGridDay',
  list: 'listMonth',
} as const;

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin, classicThemePlugin];

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const PHONE = '(max-width: 575px)';

const TIME_FORMAT = { hour: '2-digit', minute: '2-digit', hour12: false } as const;

/**
 * FullCalendar — отдельным куском. Грузится лениво из `index.tsx`,
 * поэтому default export и всё, что тянет библиотеку, — только здесь.
 *
 * **Календарь не хозяин даты и вида, а исполнитель.** Свою панель
 * FullCalendar не рисует (`headerToolbar: false`); вид и дату задаёт
 * страница, а этот компонент переводит их в команды контроллера.
 * Контроллер — единственное, чем v7 позволяет управлять календарём
 * снаружи, и он живёт здесь, чтобы библиотека не попала в основной кусок.
 */
export default function FullCalendarView({
  view,
  anchor,
  items,
  onItemClick,
  onSlotClick,
  onDayOpen,
}: EventCalendarProps) {
  const controller = useCalendarController();
  const hours = dayHours(items);

  // Эффект, а не обработчик: команда должна уйти после того, как календарь
  // смонтирован и привязал к контроллеру своё API. Дочерние эффекты
  // выполняются раньше родительских — к этой строке он уже готов.
  useEffect(() => {
    controller.changeView(FC_VIEWS[view]);
    controller.gotoDate(anchor);
  }, [controller, view, anchor]);

  return (
    <FullCalendar
        controller={controller}
        plugins={PLUGINS}
        locale={ruLocale}
        timeZone={PORTAL_TIME_ZONE}
        firstDay={1}
        allDayText="Весь день"
        allDayHeaderInnerClass="whitespace-nowrap"
        fixedWeekCount
        initialView={FC_VIEWS[view]}
        initialDate={anchor}
        headerToolbar={false}
        // Во всю высоту, без прокрутки внутри: вторая полоса прокрутки
        // на странице мешала бы больше, чем помогала.
        height="auto"
        slotMinTime={hours.from}
        slotMaxTime={hours.to}
        events={items.map((item) => ({ ...item }))}
        // Событие — кнопка: фокус с клавиатуры, Enter открывает его,
        // как клик. Без этого события без адреса достижимы только мышью.
        eventInteractive
        eventTitleClass="truncate"
        eventClick={(info) => {
          info.jsEvent.preventDefault();
          onItemClick(Number(info.event.id));
        }}
        dateClick={({ dateStr, allDay }) =>
          onSlotClick(dateStr.slice(0, 10), allDay ? undefined : dateStr.slice(11, 16))
        }
        moreLinkClick={({ date }) => {
          if (!window.matchMedia(PHONE).matches) return 'popover';

          onDayOpen(date);
          return 'day';
        }}
        views={{
          // Своя подпись: в узкой колонке библиотека оставляет от дня недели одну букву.
          dayGridMonth: { dayHeaderContent: ({ dow }) => WEEKDAYS[dow] },
          timeGridWeek: {
            dayHeaderFormat: { weekday: 'short', day: 'numeric' },
            dayHeaderContent: ({ dow, dayNumberText }) => (
              <span className="flex flex-wrap justify-center gap-x-1">
                <span>{WEEKDAYS[dow]}</span>
                <span>{dayNumberText}</span>
              </span>
            ),
          },
        }}
        eventTimeFormat={TIME_FORMAT}
        slotHeaderFormat={TIME_FORMAT}
        dayMaxEvents
        nowIndicator
        noEventsText="За этот период событий нет"
      />
  );
}
