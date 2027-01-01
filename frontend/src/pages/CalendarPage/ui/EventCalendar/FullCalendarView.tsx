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
import { useMediaQuery } from '@shared/lib/useMediaQuery';

import { dayHours } from '../../lib/calendarItems';
import { visibleRange, WIDE_SCREEN } from '../../lib/calendarNavigation';
import type { EventCalendarProps } from './props';
import { TimedEventLabel } from './TimedEventLabel';

/** Наши виды — в виды FullCalendar. */
const FC_VIEWS = {
  month: 'dayGridMonth',
  week: 'timeGridWeek',
  day: 'timeGridDay',
  list: 'listMonth',
} as const;

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin, classicThemePlugin];

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const PHONE_MONTH = {
  dayMaxEvents: 0,
  moreLinkContent: ({ num }: { num: number }) => (
    <><span className="sr-only">Событий: </span>{num}</>
  ),
  rowMoreLinkClass: 'calendar-count',
};

const MORNING = 5;

const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

const wrappedTitle = 'whitespace-normal! break-words';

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
  const isPhone = !useMediaQuery(WIDE_SCREEN);
  const hours = dayHours(items, visibleRange(view, anchor));
  const hasNight = hours.from < MORNING && (view === 'week' || view === 'day');
  const fcView = isPhone && view === 'week' ? 'listWeek' : FC_VIEWS[view];

  // Эффект, а не обработчик: команда должна уйти после того, как календарь
  // смонтирован и привязал к контроллеру своё API. Дочерние эффекты
  // выполняются раньше родительских — к этой строке он уже готов.
  useEffect(() => {
    controller.changeView(fcView);
    controller.gotoDate(anchor);
  }, [controller, fcView, anchor]);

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
        initialView={fcView}
        initialDate={anchor}
        headerToolbar={false}
        // Во всю высоту, без прокрутки внутри: вторая полоса прокрутки
        // на странице мешала бы больше, чем помогала. Ночное событие —
        // исключение: сетка на сутки открывается сразу на рабочих часах.
        height={hasNight && fcView !== 'listWeek' ? '44rem' : 'auto'}
        scrollTime="07:00"
        slotMinTime={hourLabel(hours.from)}
        slotMaxTime={hourLabel(hours.to)}
        slotEventOverlap={false}
        events={items.map((item) => ({ ...item }))}
        // Событие — кнопка: фокус с клавиатуры, Enter открывает его,
        // как клик. Без этого события без адреса достижимы только мышью.
        eventInteractive
        blockEventClass="calendar-event"
        rowEventInnerClass="px-1.5!"
        rowEventTitleClass="truncate"
        slotHeaderInnerClass="my-1!"
        columnEventInnerClass="px-[3px]!"
        eventContent={({ event, timeText, isShort }) =>
          event.allDay || !/^timeGrid/.test(fcView) ? true : (
            <TimedEventLabel
              title={event.title}
              timeText={timeText}
              start={event.start}
              end={event.end}
              isShort={isShort}
            />
          )
        }
        eventClick={(info) => {
          info.jsEvent.preventDefault();
          onItemClick(Number(info.event.id));
        }}
        dateClick={({ dateStr, allDay }) =>
          onSlotClick(dateStr.slice(0, 10), allDay ? undefined : dateStr.slice(11, 16))
        }
        moreLinkClick={({ date }) => {
          if (!isPhone) return 'popover';

          onDayOpen(date);
          return 'day';
        }}
        views={{
          // Своя подпись: в узкой колонке библиотека оставляет от дня недели одну букву.
          dayGridMonth: {
            dayHeaderContent: ({ dow }) => WEEKDAYS[dow],
            listItemEventTitleClass: 'truncate',
            ...(isPhone && PHONE_MONTH),
          },
          timeGridDay: { dayHeaders: false, dayMaxEvents: false },
          list: {
            listDayFormat: { weekday: 'long', day: 'numeric', month: 'long' },
            listDayAltFormat: false,
            listDayHeaderInnerClass: 'block first-letter:uppercase',
            listItemEventTimeClass: 'w-24! tabular-nums',
            listItemEventTitleClass: wrappedTitle,
          },
          timeGridWeek: {
            eventMaxStack: 2,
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
        columnMoreLinkClass="calendar-more"
        nowIndicator
        noEventsText="За этот период событий нет"
      />
  );
}
