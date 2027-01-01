import { describe, expect, it } from 'vitest';

import { makeEvent } from '@shared/api/mocks';

import { calendarItems, dayHours } from './calendarItems';

/** Московское время → ISO. В 2026 году смещение Москвы равно +03:00. */
const at = (month: number, day: number, hour = 0, minute = 0) =>
  new Date(Date.UTC(2026, month - 1, day, hour - 3, minute)).toISOString();

describe('calendarItems', () => {
  it('обычное событие уходит моментами как есть, с названием и цветом', () => {
    const event = makeEvent({ id: 7, startedAt: at(11, 3, 10), endedAt: at(11, 3, 11, 30) });

    expect(calendarItems([event])).toEqual([
      {
        id: '7',
        title: 'Заседание кафедры',
        start: event.startedAt,
        end: event.endedAt,
        allDay: false,
        color: '#3F51B5',
      },
    ]);
  });

  /**
   * Конец «весь день» у бэкенда включительный, у FullCalendar —
   * исключающий: 10–12 ноября обязаны дойти до календаря как 10–13.
   */
  it('«весь день» — даты без времени, конец на день позже', () => {
    const [item] = calendarItems([
      makeEvent({ startedAt: at(11, 10), endedAt: at(11, 12), allDay: true }),
    ]);

    expect(item).toMatchObject({ start: '2026-11-10', end: '2026-11-13', allDay: true });
  });

  it('«весь день» на один день — не нулевой длины', () => {
    const [item] = calendarItems([
      makeEvent({ startedAt: at(11, 10), endedAt: at(11, 10), allDay: true }),
    ]);

    expect(item).toMatchObject({ start: '2026-11-10', end: '2026-11-11' });
  });

  it('«весь день» в конце года переходит в следующий', () => {
    const [item] = calendarItems([
      makeEvent({ startedAt: at(12, 30), endedAt: at(12, 31), allDay: true }),
    ]);

    expect(item).toMatchObject({ start: '2026-12-30', end: '2027-01-01' });
  });
});

describe('dayHours', () => {
  const week = { start: new Date(at(11, 2)), end: new Date(at(11, 9)) };
  const hours = (startedAt: string, endedAt: string) =>
    dayHours(calendarItems([makeEvent({ startedAt, endedAt, allDay: false })]), week);

  it('показывает рабочий день и раздвигает его под событие', () => {
    expect(dayHours([], week)).toEqual({ from: 7, to: 22 });
    expect(hours(at(11, 3, 6, 30), at(11, 3, 22, 15))).toEqual({ from: 6, to: 23 });
    expect(hours(at(11, 3, 20), at(11, 4))).toEqual({ from: 7, to: 24 });
    expect(hours(at(11, 3, 23), at(11, 4, 1))).toEqual({ from: 0, to: 24 });
  });

  it('ночь на границе недель растягивает сетку только в свою сторону', () => {
    expect(hours(at(11, 8, 22), at(11, 9, 2))).toEqual({ from: 7, to: 24 });
    expect(hours(at(11, 1, 22), at(11, 2, 2))).toEqual({ from: 0, to: 22 });
  });

  it('событие вне недели сетку не меняет', () => {
    expect(hours(at(11, 20, 1), at(11, 20, 3))).toEqual({ from: 7, to: 22 });
  });
});
