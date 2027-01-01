import { Suspense, type ComponentType } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Module = typeof import('./preloadable');

let lib: Module;

beforeEach(async () => {
  vi.resetModules();
  lib = await import('./preloadable');
});

const load = () => Promise.resolve({ default: () => <p>Экран</p> });

function show(Screen: ComponentType<object>) {
  return render(
    <Suspense fallback={<p>Загрузка</p>}>
      <Screen />
    </Suspense>,
  );
}

describe('preloadable', () => {
  it('до загрузки показывает заглушку, затем экран', async () => {
    show(lib.preloadable(load));

    expect(screen.getByText('Загрузка')).toBeInTheDocument();
    expect(await screen.findByText('Экран')).toBeInTheDocument();
  });

  it('загруженный заранее экран рисует сразу', async () => {
    const Screen = lib.preloadable(load);
    await Screen.preload();

    show(Screen);

    expect(screen.getByText('Экран')).toBeInTheDocument();
  });

  it('раздаёт загрузку по правам и не больше заданного', () => {
    const [forAll, forStaff, forModerator] = [vi.fn(), vi.fn(), vi.fn()];
    lib.queuePreload(forModerator, 'moderator');
    lib.queuePreload(forAll);
    lib.queuePreload(forStaff, 'staff');

    expect(lib.takePreloads('all', 4)).toEqual([forAll]);
    expect(lib.takePreloads('all', 4)).toEqual([]);
    expect(lib.takePreloads('moderator', 1)).toEqual([forModerator]);
    expect(lib.takePreloads('moderator', 4)).toEqual([forStaff]);
  });

  it('отличает загрузку про запас от ожидаемого экрана', async () => {
    let finish = () => undefined as void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });

    expect(lib.isOnlyPreloading()).toBe(false);
    const background = lib.preloadInBackground(() => pending);
    expect(lib.isOnlyPreloading()).toBe(true);

    show(lib.preloadable(load));
    expect(lib.isOnlyPreloading()).toBe(false);

    await screen.findByText('Экран');
    finish();
    await expect(background).resolves.toBe(true);
    expect(lib.isOnlyPreloading()).toBe(false);
  });
});
