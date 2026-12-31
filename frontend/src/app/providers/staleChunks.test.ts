import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isStaleChunkError, reloadOnStaleChunk } from './staleChunks';

const fail = () => window.dispatchEvent(new Event('vite:preloadError'));

describe('reloadOnStaleChunk', () => {
  const reload = vi.fn();
  let stop: () => void;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    reload.mockReset();
    sessionStorage.clear();
    stop = reloadOnStaleChunk(reload);
  });

  afterEach(() => {
    stop();
    vi.useRealTimers();
  });

  it('перезагружает один раз и не зацикливается', () => {
    fail();
    fail();
    expect(reload).toHaveBeenCalledTimes(1);

    vi.setSystemTime(Date.now() + 120_000);
    fail();
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('без хранилища не перезагружает вовсе', () => {
    stop();
    stop = reloadOnStaleChunk(reload, null);
    fail();
    expect(reload).not.toHaveBeenCalled();
  });
});

it('отличает сбой загрузки куска от ошибки страницы', () => {
  expect(isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: /a.js'))).toBe(true);
  expect(isStaleChunkError(new Error('x is not a function'))).toBe(false);
});
