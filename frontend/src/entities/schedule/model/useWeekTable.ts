import { useSyncExternalStore } from 'react';

import { useMediaQuery } from '@shared/lib/useMediaQuery';

const MIN_WIDTH = 1280;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-font-size'] });
  return () => observer.disconnect();
}

const fontSize = () => Number(document.documentElement.dataset.fontSize ?? 100);

export function useWeekTable(): boolean {
  const size = useSyncExternalStore(subscribe, fontSize);

  return useMediaQuery(`(min-width: ${Math.round((MIN_WIDTH * size) / 100)}px)`);
}
