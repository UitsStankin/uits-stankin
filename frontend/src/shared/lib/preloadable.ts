import { createElement, lazy, useState, type ComponentType, type ReactElement } from 'react';

const LEVELS = ['all', 'staff', 'moderator'] as const;

export type Audience = (typeof LEVELS)[number];

export interface Preloadable<P> {
  (props: P): ReactElement;
  preload: () => Promise<unknown>;
}

let screens = 0;
let background = 0;

const waiting: { audience: Audience; preload: () => Promise<unknown> }[] = [];

export function preloadable<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  audience: Audience = 'all',
): Preloadable<P> {
  let loaded: ComponentType<P> | null = null;

  const preload = async () => {
    const module = await load();
    loaded = module.default;
    return module;
  };
  const Lazy = lazy(async () => {
    screens += 1;
    try {
      return await preload();
    } finally {
      screens -= 1;
    }
  });

  function PreloadableScreen(props: P) {
    const [Screen] = useState<ComponentType<P>>(() => loaded ?? (Lazy as unknown as ComponentType<P>));

    return createElement(Screen, props);
  }

  queuePreload(preload, audience);

  return Object.assign(PreloadableScreen, { preload });
}

export function queuePreload(preload: () => Promise<unknown>, audience: Audience = 'all'): void {
  waiting.push({ audience, preload });
}

export function takePreloads(audience: Audience, count: number): (() => Promise<unknown>)[] {
  const taken: (() => Promise<unknown>)[] = [];

  for (let index = 0; index < waiting.length && taken.length < count; ) {
    if (LEVELS.indexOf(waiting[index].audience) <= LEVELS.indexOf(audience)) {
      taken.push(...waiting.splice(index, 1).map(({ preload }) => preload));
    } else {
      index += 1;
    }
  }

  return taken;
}

export async function preloadInBackground(preload: () => Promise<unknown>): Promise<boolean> {
  background += 1;
  try {
    await preload();
    return true;
  } catch {
    return false;
  } finally {
    background -= 1;
  }
}

export function isOnlyPreloading(): boolean {
  return background > 0 && screens === 0;
}
