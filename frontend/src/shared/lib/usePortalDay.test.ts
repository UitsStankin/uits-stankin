import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { usePortalDay } from './usePortalDay';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it.each([
  ['2026-12-31T20:59:30Z', '2026-12-31', '2027-01-01'],
  ['2028-02-28T20:59:30Z', '2028-02-28', '2028-02-29'],
  ['2028-02-29T20:59:30Z', '2028-02-29', '2028-03-01'],
])('сменяет день в открытой вкладке в московскую полночь: %s', (moment, before, after) => {
  vi.setSystemTime(new Date(moment));
  const { result, unmount } = renderHook(() => usePortalDay());
  expect(result.current).toBe(before);

  act(() => {
    vi.advanceTimersByTime(60_000);
  });
  expect(result.current).toBe(after);
  unmount();
});
