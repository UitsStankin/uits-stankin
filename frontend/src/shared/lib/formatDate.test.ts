import { describe, expect, it } from 'vitest';

import { formatDate, formatDateTime } from './formatDate';

describe('даты и время портала', () => {
  it('показывает новый день с московской полуночи', () => {
    expect(formatDate('2026-07-24T20:59:59Z')?.replace(/\s/g, ' ')).toBe('24 июля 2026 г.');
    expect(formatDate('2026-07-24T21:00:00Z')?.replace(/\s/g, ' ')).toBe('25 июля 2026 г.');
  });

  it('учитывает смещение в ответе и подписывает московское время', () => {
    expect(formatDateTime('2026-07-24T10:15:30.123456+04:00')?.replace(/\s/g, ' '))
      .toBe('24 июля 2026 г. в 09:15 мск');
  });
});
