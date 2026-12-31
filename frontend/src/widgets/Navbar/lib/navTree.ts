import type { NavItem } from '@shared/types';

/**
 * Совпадает ли путь пункта меню с текущим адресом.
 *
 * Не строгое равенство: у разделов есть детальные страницы, и на
 * `/about/news/42` пункт «Новости кафедры» должен оставаться активным.
 *
 * Главная — особый случай. Без отдельной ветки `pathname.startsWith('/')`
 * было бы истиной всегда, и «Главная» подсвечивалась бы на каждой странице.
 */
export function isPathActive(path: string, pathname: string): boolean {
  if (path === '/') return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * Есть ли внутри поддерева пункт, соответствующий текущему адресу.
 *
 * Нужно, чтобы подсвечивать раздел в навбаре: на `/about/news` активна не
 * только сама ссылка внутри выпадающего, но и «О кафедре» в верхней строке.
 */
export function containsActivePath(
  items: readonly NavItem[],
  pathname: string
): boolean {
  return items.some(
    (item) =>
      (item.path !== undefined && isPathActive(item.path, pathname)) ||
      (item.children !== undefined && containsActivePath(item.children, pathname))
  );
}

/**
 * Ключи групп, которые должны быть раскрыты для текущего адреса.
 *
 * Раскрывается вся цепочка предков активного пункта: на
 * `/educational-activities/bachelor/edu-plans` откроются и «Учебная
 * деятельность», и «Бакалавриат».
 *
 * Нужно мобильному меню: там аккордеон, и открыв его на вложенной странице,
 * пользователь должен сразу видеть, где находится, а не искать вручную.
 * Десктопным выпадающим это не нужно — они закрыты, пока не наведёшь.
 */
export function collectOpenKeys(
  items: readonly NavItem[],
  pathname: string
): Set<string> {
  const open = new Set<string>();

  const walk = (nodes: readonly NavItem[]): void => {
    for (const node of nodes) {
      if (node.children === undefined) continue;
      if (containsActivePath(node.children, pathname)) open.add(node.key);
      walk(node.children);
    }
  };

  walk(items);
  return open;
}

/** Отступ пункта мобильной панели: общий у разделов и ссылок. */
export function navIndent(depth: number): string {
  return `${String(0.75 + depth * 0.75)}rem`;
}
