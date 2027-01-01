import { useEffect } from 'react';

let locks = 0;
let previous = { overflow: '', paddingRight: '' };

/**
 * Останавливает прокрутку страницы под окном или панелью. Счётчик —
 * потому что окна открываются поверх друг друга и закрываются в любом
 * порядке. Отступ занимает место исчезнувшей полосы прокрутки, иначе
 * страница под окном дёрнулась бы вправо.
 */
export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    const { style } = document.documentElement;
    if (locks === 0) {
      previous = { overflow: style.overflow, paddingRight: style.paddingRight };
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbar > 0) style.paddingRight = `${String(scrollbar)}px`;
      style.overflow = 'hidden';
    }
    locks += 1;

    return () => {
      locks -= 1;
      if (locks === 0) Object.assign(style, previous);
    };
  }, [isLocked]);
}
