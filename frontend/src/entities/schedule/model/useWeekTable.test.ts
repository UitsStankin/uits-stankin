import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useWeekTable } from './useWeekTable';

const initialWidth = window.innerWidth;

describe('useWeekTable', () => {
  beforeEach(() => {
    window.innerWidth = 1440;
  });

  afterEach(() => {
    window.innerWidth = initialWidth;
    delete document.documentElement.dataset.fontSize;
  });

  it('включает таблицу недели с 1280 px', () => {
    window.innerWidth = 1280;
    expect(renderHook(useWeekTable).result.current).toBe(true);

    window.innerWidth = 1279;
    expect(renderHook(useWeekTable).result.current).toBe(false);
  });

  it.each([
    ['110', true],
    ['125', false],
    ['150', false],
  ])('при шрифте %s%% на ширине 1440 px отвечает %s', (size, expected) => {
    document.documentElement.dataset.fontSize = size;

    expect(renderHook(useWeekTable).result.current).toBe(expected);
  });

  it('переключается вместе с размером шрифта', async () => {
    const { result } = renderHook(useWeekTable);
    expect(result.current).toBe(true);

    act(() => {
      document.documentElement.dataset.fontSize = '150';
    });
    await waitFor(() => expect(result.current).toBe(false));

    act(() => {
      delete document.documentElement.dataset.fontSize;
    });
    await waitFor(() => expect(result.current).toBe(true));
  });
});
