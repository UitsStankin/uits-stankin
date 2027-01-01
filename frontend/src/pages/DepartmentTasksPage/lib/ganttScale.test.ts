import { describe, expect, it } from 'vitest';

import { makeDepartmentTask } from '@shared/api/mocks/departmentTasks';

import { ganttScale } from './ganttScale';

const scale = (startDate: string, dueDate: string, today: string) =>
  ganttScale([makeDepartmentTask({ startDate, dueDate })], today);

describe('ganttScale', () => {
  it('короткий срок размечает по дням от первой даты', () => {
    const { ticks, span, today } = scale('2027-01-04', '2027-01-08', '2027-01-06');

    expect(ticks.map(({ label }) => label)).toEqual(['04.01', '05.01', '06.01', '07.01', '08.01']);
    expect(span).toBe(5);
    expect(today).toBe(2);
  });

  it('длинный срок размечает по понедельникам целыми неделями', () => {
    const { ticks, span, today } = scale('2026-11-25', '2027-02-19', '2027-01-01');

    expect(ticks[0].label).toBe('23.11');
    expect(ticks[1].label).toBe('30.11');
    expect(ticks.at(-1)!.label).toBe('15.02');
    expect(span).toBe(ticks.length * 7);
    expect(today).toBe(39);
  });

  it('подписывает не больше десяти делений, на узком экране — пяти', () => {
    for (const due of ['2027-01-20', '2027-06-30', '2029-12-31']) {
      const { ticks } = scale('2027-01-01', due, '2027-01-05');

      expect(ticks.filter(({ isWide }) => isWide).length).toBeLessThanOrEqual(10);
      expect(ticks.filter(({ isNarrow }) => isNarrow).length).toBeLessThanOrEqual(5);
      expect(ticks.every(({ isNarrow, isWide }) => isWide || !isNarrow)).toBe(true);
    }
  });

  it('сегодняшний день входит в шкалу, даже если все задачи позже', () => {
    expect(scale('2027-03-10', '2027-03-12', '2027-03-01')).toMatchObject({ today: 0, span: 12 });
  });
});
