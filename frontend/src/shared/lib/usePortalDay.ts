import { useSyncExternalStore } from 'react';

import { portalDateParts } from './portalDate';

const MINUTE = 60_000;

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, MINUTE);
  document.addEventListener('visibilitychange', onChange);

  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

function currentDay(): string {
  const { year, month, day } = portalDateParts(new Date());
  return [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

/** Сегодня по Москве, `ГГГГ-ММ-ДД`; в открытой вкладке сменяется само. */
export function usePortalDay(): string {
  return useSyncExternalStore(subscribe, currentDay);
}
