import { describe, expect, it } from 'vitest';

import { makeLesson } from '@shared/api/mocks';

import { calendarDay, toIsoDate, weekStart } from './calendarDay';
import {
  formatScheduleDayShort,
  lessonsOfWeek,
  lessonWeeks,
  nearestLessonWeek,
  weekRows,
} from './scheduleWeek';

const TODAY = calendarDay(2026, 3, 18);

/** Понедельники весны 2026: 16, 23, 30 марта, 6 апреля. */
const MAR_16 = calendarDay(2026, 3, 16);
const MAR_23 = calendarDay(2026, 3, 23);
const MAR_30 = calendarDay(2026, 3, 30);
const APR_06 = calendarDay(2026, 4, 6);

function idsOn(days: ReturnType<typeof lessonsOfWeek>, weekDay: number): number[] {
  return days.find((day) => day.weekDay === weekDay)?.lessons.map((lesson) => lesson.id) ?? [];
}

describe('lessonsOfWeek', () => {
  it('отдаёт шесть дней с понедельника, пустые тоже', () => {
    const days = lessonsOfWeek([], MAR_16, TODAY);

    expect(days.map((day) => day.weekDay)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(days[0].day).toBe(MAR_16);
    expect(days[5].day).toBe(MAR_16 + 5);
    expect(days.every((day) => day.lessons.length === 0)).toBe(true);
  });

  it('ставит пару каждую неделю периода, включая крайние', () => {
    const lesson = makeLesson({
      dates: [{ id: 1, startDate: '16.03', endDate: '30.03', alternativelyPeriod: false }],
    });

    expect(idsOn(lessonsOfWeek([lesson], MAR_16, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_23, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_30, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], APR_06, TODAY), 1)).toEqual([]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_16 - 7, TODAY), 1)).toEqual([]);
  });

  it('пару через неделю ставит с шагом в две недели от первой', () => {
    const lesson = makeLesson({
      dates: [{ id: 1, startDate: '16.03', endDate: '27.04', alternativelyPeriod: true }],
    });

    expect(idsOn(lessonsOfWeek([lesson], MAR_16, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_23, TODAY), 1)).toEqual([]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_30, TODAY), 1)).toEqual([1]);
  });

  it('разовое занятие ставит только в его неделю', () => {
    const lesson = makeLesson({
      weekNumber: 6,
      dates: [{ id: 1, startDate: '21.03', endDate: null, alternativelyPeriod: false }],
    });

    expect(idsOn(lessonsOfWeek([lesson], MAR_16, TODAY), 6)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_23, TODAY), 6)).toEqual([]);
  });

  /**
   * Подгруппы А и Б чередуются: у одной периоды с 16.03, у другой с 23.03.
   * Так выглядит лабораторная в живом расписании (демо-карточка стенда).
   */
  it('разводит подгруппы, идущие через неделю по очереди', () => {
    const lessons = [
      makeLesson({
        id: 1,
        subgroup: 'Б',
        dates: [{ id: 1, startDate: '16.03', endDate: '27.04', alternativelyPeriod: true }],
      }),
      makeLesson({
        id: 2,
        subgroup: 'А',
        dates: [{ id: 2, startDate: '23.03', endDate: '04.05', alternativelyPeriod: true }],
      }),
    ];

    expect(idsOn(lessonsOfWeek(lessons, MAR_16, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek(lessons, MAR_23, TODAY), 1)).toEqual([2]);
    expect(idsOn(lessonsOfWeek(lessons, MAR_30, TODAY), 1)).toEqual([1]);
  });

  it('ставит пару в день из weekNumber, а не в день даты', () => {
    const lesson = makeLesson({
      weekNumber: 1,
      dates: [{ id: 1, startDate: '18.03', endDate: '01.04', alternativelyPeriod: false }],
    });

    const days = lessonsOfWeek([lesson], MAR_16, TODAY);
    expect(idsOn(days, 1)).toEqual([1]);
    expect(idsOn(days, 3)).toEqual([]);
  });

  it('держит порядок ответа внутри дня', () => {
    const dates = [{ id: 1, startDate: '07.09', endDate: '28.12', alternativelyPeriod: false }];
    const lessons = [
      makeLesson({ id: 3, classTime: 1, dates }),
      makeLesson({ id: 1, classTime: 2, dates }),
      makeLesson({ id: 2, classTime: 2, dates }),
    ];

    expect(idsOn(lessonsOfWeek(lessons, calendarDay(2026, 9, 7), TODAY), 1)).toEqual([3, 1, 2]);
  });

  it('пропускает нечитаемый период, не роняя остальные', () => {
    const lesson = makeLesson({
      dates: [
        { id: 1, startDate: '31.02', endDate: '30.03', alternativelyPeriod: false },
        { id: 2, startDate: '16.03', endDate: null, alternativelyPeriod: false },
      ],
    });

    expect(idsOn(lessonsOfWeek([lesson], MAR_16, TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], MAR_23, TODAY), 1)).toEqual([]);
  });

  it('период, кончающийся раньше начала, переходит через Новый год', () => {
    const lesson = makeLesson({
      dates: [{ id: 1, startDate: '21.12', endDate: '18.01', alternativelyPeriod: false }],
    });

    expect(idsOn(lessonsOfWeek([lesson], calendarDay(2026, 12, 28), TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], calendarDay(2027, 1, 18), TODAY), 1)).toEqual([1]);
    expect(idsOn(lessonsOfWeek([lesson], calendarDay(2027, 1, 25), TODAY), 1)).toEqual([]);
  });
});

describe('lessonWeeks и nearestLessonWeek', () => {
  const lessons = [
    makeLesson({
      dates: [{ id: 1, startDate: '16.03', endDate: '13.04', alternativelyPeriod: true }],
    }),
    makeLesson({
      id: 2,
      dates: [{ id: 2, startDate: '16.03', endDate: null, alternativelyPeriod: false }],
    }),
  ];

  it('собирает понедельники недель с парами без повторов', () => {
    expect(lessonWeeks(lessons, TODAY)).toEqual([MAR_16, MAR_30, calendarDay(2026, 4, 13)]);
  });

  it('ближайшая — первая не раньше заданной', () => {
    const weeks = lessonWeeks(lessons, TODAY);

    expect(nearestLessonWeek(weeks, MAR_23)).toBe(MAR_30);
    expect(nearestLessonWeek(weeks, MAR_23 + 3)).toBe(MAR_30);
    expect(nearestLessonWeek(weeks, calendarDay(2026, 1, 12))).toBe(MAR_16);
  });

  it('после конца семестра ближайшая — последняя', () => {
    const weeks = lessonWeeks(lessons, TODAY);

    expect(nearestLessonWeek(weeks, calendarDay(2026, 11, 16))).toBe(calendarDay(2026, 4, 13));
  });

  it('без пар ближайшей нет', () => {
    expect(nearestLessonWeek([], MAR_16)).toBeNull();
  });
});

describe('год расписания', () => {
  const autumn = makeLesson({
    weekNumber: 1,
    dates: [{ id: 1, startDate: '07.09', endDate: '28.12', alternativelyPeriod: false }],
  });
  const spring = makeLesson({
    weekNumber: 1,
    dates: [{ id: 1, startDate: '16.03', endDate: '30.03', alternativelyPeriod: false }],
  });
  const winter = makeLesson({
    weekNumber: 3,
    dates: [{ id: 1, startDate: '09.12', endDate: '20.01', alternativelyPeriod: false }],
  });
  const NOV_16 = calendarDay(2026, 11, 16);

  it.each([
    ['31 декабря', calendarDay(2026, 12, 31)],
    ['1 января', calendarDay(2027, 1, 1)],
    ['в феврале', calendarDay(2027, 2, 15)],
  ])('осенние пары остаются в 2026 году: %s', (_, today) => {
    expect(idsOn(lessonsOfWeek([autumn], NOV_16, today), 1)).toEqual([1]);
    expect(lessonWeeks([autumn], today).at(-1)).toBe(calendarDay(2026, 12, 28));
  });

  it('пара до 20 января видна и после Нового года', () => {
    const today = calendarDay(2027, 1, 11);

    expect(idsOn(lessonsOfWeek([winter], today, today), 3)).toEqual([1]);
  });

  it('весеннее расписание в декабре остаётся в прошедшей весне', () => {
    expect(lessonWeeks([spring], calendarDay(2026, 12, 20))).toEqual([MAR_16, MAR_23, MAR_30]);
  });

  it('весеннее расписание, загруженное в декабре, ложится на будущую весну', () => {
    const next = makeLesson({
      weekNumber: 1,
      dates: [{ id: 1, startDate: '15.03', endDate: null, alternativelyPeriod: false }],
    });

    expect(lessonWeeks([next], calendarDay(2026, 12, 20))).toEqual([calendarDay(2027, 3, 15)]);
  });

  it('пара 29 февраля стоит в високосном году', () => {
    const leap = makeLesson({
      weekNumber: 2,
      dates: [{ id: 1, startDate: '29.02', endDate: null, alternativelyPeriod: false }],
    });

    expect(lessonWeeks([leap], calendarDay(2027, 12, 20))).toEqual([calendarDay(2028, 2, 28)]);
    expect(lessonWeeks([leap], calendarDay(2028, 3, 1))).toEqual([calendarDay(2028, 2, 28)]);
  });

  /** Семестр из четырёх пар: понедельник, вторник, среда и пара через Новый год. */
  function semesterFrom(monday: number) {
    const dayMonth = (day: number) => toIsoDate(day).split('-').slice(1).reverse().join('.');
    const period = (start: number, end: number) => [
      { id: 1, startDate: dayMonth(start), endDate: dayMonth(end), alternativelyPeriod: false },
    ];
    return [
      makeLesson({ id: 1, weekNumber: 1, dates: period(monday, monday + 70) }),
      makeLesson({ id: 2, weekNumber: 2, dates: period(monday + 8, monday + 78) }),
      makeLesson({ id: 3, weekNumber: 3, dates: period(monday + 16, monday + 86) }),
      makeLesson({ id: 4, weekNumber: 4, dates: period(monday + 94, monday + 129) }),
    ];
  }

  it.each(
    [2026, 2027, 2028, 2029, 2030, 2031, 2032].flatMap((year) => [
      [`весна ${year}`, weekStart(calendarDay(year, 2, 10))],
      [`осень ${year}`, weekStart(calendarDay(year, 9, 3))],
    ] as const),
  )('%s не меняет год ещё два года', (_, monday) => {
    const lessons = semesterFrom(monday);
    const weeks = Array.from({ length: 19 }, (__, index) => monday + index * 7);

    for (let today = monday - 60; today < monday + 730; today += 11) {
      expect(lessonWeeks(lessons, today)).toEqual(weeks);
    }
  });

  it('опечатка в дате одной пары не уводит её в другой год', () => {
    const lessons = semesterFrom(calendarDay(2026, 8, 31));
    // 9 сентября 2026 — среда; четверг в этот день был бы в 2027 и 2021 годах.
    const typo = makeLesson({
      id: 5,
      weekNumber: 4,
      dates: [{ id: 1, startDate: '09.09', endDate: null, alternativelyPeriod: false }],
    });
    const days = lessonsOfWeek([...lessons, typo], calendarDay(2026, 9, 7), calendarDay(2027, 1, 2));

    expect(idsOn(days, 4)).toEqual([5]);
  });

  it('в сводном расписании у каждого преподавателя свой семестр', () => {
    const autumn2026 = semesterFrom(calendarDay(2026, 8, 31)).map((lesson) => ({ ...lesson, teacherId: 1 }));
    const spring2027 = semesterFrom(calendarDay(2027, 2, 8)).map((lesson) => ({ ...lesson, teacherId: 2 }));
    const weeks = lessonWeeks([...autumn2026, ...spring2027], calendarDay(2027, 3, 1));

    expect(weeks[0]).toBe(calendarDay(2026, 8, 31));
    expect(weeks.at(-1)).toBe(calendarDay(2027, 2, 8) + 18 * 7);
  });
});

describe('weekRows', () => {
  const dates = [{ id: 1, startDate: '16.03', endDate: '30.03', alternativelyPeriod: false }];

  it('собирает строки по номеру пары, в каждой — все шесть дней', () => {
    const days = lessonsOfWeek(
      [
        makeLesson({ id: 1, weekNumber: 1, classTime: 4, dates }),
        makeLesson({
          id: 2,
          weekNumber: 2,
          classTime: 2,
          dates: [{ ...dates[0], startDate: '17.03', endDate: '31.03' }],
        }),
        makeLesson({ id: 3, weekNumber: 1, classTime: 4, dates }),
      ],
      MAR_16,
      TODAY,
    );

    expect(
      weekRows(days).map(({ classTime, cells }) => [
        classTime,
        cells.map((lessons) => lessons.map((lesson) => lesson.id)),
      ]),
    ).toEqual([
      [2, [[], [2], [], [], [], []]],
      [4, [[1, 3], [], [], [], [], []]],
    ]);
  });

  it('без пар строк нет', () => {
    expect(weekRows(lessonsOfWeek([], MAR_16, TODAY))).toEqual([]);
  });

  it('подписывает столбец коротким днём и датой', () => {
    expect(lessonsOfWeek([], MAR_16, TODAY).map(formatScheduleDayShort)).toEqual([
      'Пн, 16 марта',
      'Вт, 17 марта',
      'Ср, 18 марта',
      'Чт, 19 марта',
      'Пт, 20 марта',
      'Сб, 21 марта',
    ]);
  });
});
