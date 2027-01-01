import { NavLink, useLocation } from 'react-router';

import type { AdminSection } from '@shared/config/adminNavigation';
import { PUBLICATIONS_BASE } from '@shared/config/routes';
import { cn } from '@shared/lib';
import { useActiveInView } from '@shared/lib/useActiveInView';

interface AdminSectionNavProps {
  sections: readonly AdminSection[];
}

/**
 * Меню разделов админки. Чистое: список приходит пропсом, активный пункт
 * определяет роутер.
 *
 * Колонкой слева на широком экране и горизонтальной лентой на узком —
 * вертикальный список из девяти пунктов на телефоне отодвинул бы таблицу
 * на второй экран. Это единственное место портала с боковым меню:
 * публичная часть горизонтальная, как в оригинале, а здесь разделов
 * вдвое больше, чем помещается в строку.
 */
export function AdminSectionNav({ sections }: AdminSectionNavProps) {
  // Публикации правятся по своим адресам, вне `/admin`.
  const { pathname } = useLocation();
  const isPublications = pathname.startsWith(PUBLICATIONS_BASE);
  const navRef = useActiveInView<HTMLElement>(pathname);

  return (
    <nav
      ref={navRef}
      aria-label="Разделы админки"
      className="-mx-gutter-sm overflow-x-auto [scrollbar-width:none] px-gutter-sm lg:mx-0 lg:w-64 lg:shrink-0 lg:self-start lg:overflow-visible lg:rounded-xl lg:border lg:border-default lg:bg-white lg:p-1.5"
    >
      <ul className="flex gap-0.5 lg:flex-col">
        {sections.map(({ key, title, icon: Icon, path }) => (
          <li key={key}>
            <NavLink
              to={path}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-2.5 rounded px-3 py-1.5 text-base leading-tight whitespace-nowrap transition-colors duration-120 focus-visible:-outline-offset-2 lg:whitespace-normal',
                  isActive || (key === 'publications' && isPublications)
                    ? 'bg-selected font-bold text-primary'
                    : 'text-text-heading hover:bg-gray-200',
                )
              }
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span data-text={title} className="steady">{title}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
