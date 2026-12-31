import { describe, expect, it } from 'vitest';

import { dateToIso, timeToValue, typeDate, typeTime } from './typedDate';

describe('набор даты', () => {
  it.each([
    ['31122026', '31.12.2026'],
    ['3112', '31.12'],
    ['31.', '31.'],
    ['31', '31'],
    ['1.2.2027', '1.2.2027'],
    ['1/2/2027', '1.2.2027'],
    ['2026-12-31', '31.12.2026'],
    ['31.12.20267', '31.12.2026'],
    ['завтра', ''],
  ])('%s → %s', (typed, shown) => {
    expect(typeDate(typed)).toBe(shown);
  });

  it.each([
    ['31.12.2026', '2026-12-31'],
    ['1.2.2027', '2027-02-01'],
    ['29.02.2025', ''],
    ['31.12', ''],
  ])('%s — это «%s»', (text, iso) => {
    expect(dateToIso(text)).toBe(iso);
  });
});

describe('набор времени', () => {
  it.each([
    ['1030', '10:30'],
    ['930', '9:30'],
    ['9:00', '9:00'],
    ['9.00', '9:00'],
    ['10', '10'],
    ['10:', '10:'],
  ])('%s → %s', (typed, shown) => {
    expect(typeTime(typed)).toBe(shown);
  });

  it('дополняет час нулём', () => {
    expect(timeToValue('9:00')).toBe('09:00');
    expect(timeToValue('9:0')).toBe('9:0');
  });
});
