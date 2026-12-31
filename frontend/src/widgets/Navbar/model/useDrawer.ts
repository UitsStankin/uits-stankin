import { useEffect, useRef, useState } from 'react';

import { keepTabInside, useScrollLock } from '@shared/lib';
import { useAppStore } from '@shared/store';

/**
 * Выдвижная панель мобильного меню.
 *
 * Само «открыта или нет» лежит в общем сторе, потому что кнопка-бургер
 * живёт в другом виджете — в шапке. Здесь только поведение вокруг этого
 * флага: закрытие при смене адреса и по Escape, блокировка прокрутки фона.
 */
export function useDrawer(pathname: string) {
  const isOpen = useAppStore((s) => s.isMobileNavOpen);
  const close = useAppStore((s) => s.closeMobileNav);

  // Закрываем при переходе — иначе панель осталась бы поверх страницы,
  // на которую пользователь только что ушёл. Приём «правка состояния во
  // время рендера» из документации React: дешевле эффекта, промежуточный
  // кадр не показывается.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (isOpen) close();
  }

  const panelRef = useRef<HTMLDivElement>(null);

  // Панель перекрывает страницу, поэтому клавиатура живёт внутри неё:
  // фокус входит при открытии, не выходит по Tab и возвращается на кнопку.
  useEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return;

    const returnTo = document.activeElement;
    // `preventScroll`: панель ещё едет из-за края экрана.
    panel.querySelector('button')?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      else keepTabInside(panel, event);
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (returnTo instanceof HTMLElement) returnTo.focus({ preventScroll: true });
    };
  }, [isOpen, close]);

  useScrollLock(isOpen);

  return { isOpen, close, panelRef };
}
