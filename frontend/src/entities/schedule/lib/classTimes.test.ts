import { describe, expect, it } from 'vitest';

import { lessonTimeRange } from './classTimes';

describe('время пары', () => {
  it('показывает время из PDF, если обе границы заданы', () => {
    expect(lessonTimeRange({ classTime: 10, timeStart: '20:05', timeEnd: '21:35' }))
      .toBe('20:05–21:35');
  });

  it('использует новую сетку звонков для старой или неполной записи', () => {
    expect(lessonTimeRange({ classTime: 2 })).toBe('10:15–11:50');
    expect(lessonTimeRange({ classTime: 4, timeStart: '14:30', timeEnd: null })).toBe('14:05–15:40');
  });

  it('показывает, что время 9-й и 10-й пары не задано', () => {
    expect(lessonTimeRange({ classTime: 9 })).toBe('Время не указано');
    expect(lessonTimeRange({ classTime: 10 })).toBe('Время не указано');
  });
});
