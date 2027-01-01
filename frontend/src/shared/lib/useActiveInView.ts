import { useEffect, useRef } from 'react';

export function useActiveInView<T extends HTMLElement>(activeKey: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const strip = ref.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!strip || !active) return;

    const offset = active.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollLeft += offset - (strip.clientWidth - active.offsetWidth) / 2;
  }, [activeKey]);

  return ref;
}
