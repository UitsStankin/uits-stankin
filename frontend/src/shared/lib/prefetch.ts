import { useEffect } from 'react';

type Prefetcher = (href: string) => void;

let prefetcher: Prefetcher = () => undefined;

export function setPrefetcher(next: Prefetcher): void {
  prefetcher = next;
}

export function usePrefetch(hrefs: readonly string[]): void {
  const key = hrefs.join('\n');

  useEffect(() => {
    if (key === '') return;

    const timer = setTimeout(() => key.split('\n').forEach((href) => prefetcher(href)), 300);

    return () => clearTimeout(timer);
  }, [key]);
}
