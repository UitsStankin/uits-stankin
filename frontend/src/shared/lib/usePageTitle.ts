import { useEffect } from 'react';

const PORTAL_NAME = 'Кафедра УИТС';

/** Название страницы во вкладке браузера, в истории и в закладках. */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} — ${PORTAL_NAME}`;

    return () => {
      document.title = PORTAL_NAME;
    };
  }, [title]);
}
