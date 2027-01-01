import { useState } from 'react';
import type { NavItem } from '@shared/types';
import { collectOpenKeys } from '../lib/navTree';

/**
 * Какие группы раскрыты в мобильном аккордеоне.
 *
 * Множество, а не цепочка как у десктопных выпадающих: в аккордеоне
 * пользователь может держать открытыми сразу несколько разделов и
 * сравнивать их, ничто не мешает.
 */
export function useNavAccordion(
  items: readonly NavItem[],
  pathname: string,
  isMenuOpen: boolean,
) {
  const routeOpenKeys = collectOpenKeys(items, pathname);

  const [openKeys, setOpenKeys] = useState<ReadonlySet<string>>(routeOpenKeys);

  // Каждое открытие меню начинается с ветки текущей страницы. Разделы,
  // раскрытые в прошлый раз, иначе копились бы, и за ними терялся бы
  // нужный. Приём «правка состояния во время рендера» из документации
  // React: дешевле эффекта, React перезапускает рендер сразу.
  const [wasMenuOpen, setWasMenuOpen] = useState(isMenuOpen);
  if (wasMenuOpen !== isMenuOpen) {
    setWasMenuOpen(isMenuOpen);
    if (isMenuOpen) setOpenKeys(routeOpenKeys);
  }

  const isOpen = (key: string) => openKeys.has(key);

  const toggle = (key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return { isOpen, toggle };
}
