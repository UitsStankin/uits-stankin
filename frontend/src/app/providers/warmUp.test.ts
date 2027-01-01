import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let warmUp: typeof import('./warmUp').warmUp;
let queuePreload: typeof import('@shared/lib/preloadable').queuePreload;

beforeEach(async () => {
  vi.resetModules();
  ({ queuePreload } = await import('@shared/lib/preloadable'));
  ({ warmUp } = await import('./warmUp'));
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, 'connection');
});

function queue(count: number, load: () => Promise<unknown> = () => Promise.resolve()) {
  const loads = Array.from({ length: count }, () => vi.fn(load));
  loads.forEach((preload) => queuePreload(preload));

  return () => loads.filter((preload) => preload.mock.calls.length > 0).length;
}

describe('warmUp', () => {
  it('ждёт после открытия страницы и грузит частями', async () => {
    const started = queue(6);
    warmUp('all');

    await vi.advanceTimersByTimeAsync(400);
    expect(started()).toBe(0);

    await vi.advanceTimersByTimeAsync(100);
    expect(started()).toBe(4);

    await vi.advanceTimersByTimeAsync(2000);
    expect(started()).toBe(6);
  });

  it('останавливается на сбое', async () => {
    const started = queue(6, () => Promise.reject(new Error('offline')));
    warmUp('all');

    await vi.advanceTimersByTimeAsync(5000);
    expect(started()).toBe(4);
  });

  it('останавливается, когда сменились права', async () => {
    const started = queue(6);
    warmUp('all')();

    await vi.advanceTimersByTimeAsync(5000);
    expect(started()).toBe(0);
  });

  it('не тратит трафик в режиме экономии', async () => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true });
    const started = queue(6);
    warmUp('all');

    await vi.advanceTimersByTimeAsync(5000);
    expect(started()).toBe(0);
  });
});
