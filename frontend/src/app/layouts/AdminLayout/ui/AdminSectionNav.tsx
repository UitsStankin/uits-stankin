import { NavLink, useLocation } from 'react-router';

import type { AdminSection } from '@shared/config/adminNavigation';
import { ADMIN_ROUTE, PUBLICATIONS_BASE } from '@shared/config/routes';
import { cn } from '@shared/lib';
import { usePrefetch } from '@shared/lib/prefetch';
import { SectionMenu } from '@shared/ui/SectionMenu';

interface AdminSectionNavProps {
  sections: readonly AdminSection[];
}

/**
 * Меню разделов админки. Чистое: список приходит пропсом, активный пункт
 * определяет роутер.
 *
 * Колонкой слева на широком экране и раскрывающимся списком на узком:
 * десять пунктов столбцом отодвинули бы таблицу на второй экран, а ленту
 * с прокруткой вбок мышью не пролистать. На главной админки список не
 * нужен — там те же разделы стоят плитками. Это единственное место
 * портала с боковым меню:
 * публичная часть горизонтальная, как в оригинале, а здесь разделов
 * вдвое больше, чем помещается в строку.
 */
export function AdminSectionNav({ sections }: AdminSectionNavProps) {
  // Публикации правятся по своим адресам, вне `/admin`.
  const { pathname } = useLocation();
  const isPublications = pathname.startsWith(PUBLICATIONS_BASE);
  const activeKey = isPublications
    ? 'publications'
    : sections.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`))?.key;
  usePrefetch(sections.map(({ path }) => path));

  return (
    <nav
      aria-label="Разделы админки"
      className={cn(
        'lg:block lg:w-64 lg:shrink-0 lg:self-start lg:rounded-xl lg:border lg:border-default lg:bg-white lg:p-1.5',
        pathname === ADMIN_ROUTE && 'hidden',
      )}
    >
      <SectionMenu
        sections={sections}
        activeKey={activeKey}
        placeholder="Разделы админки"
        className="lg:hidden"
      />

      <ul className="hidden flex-col gap-0.5 lg:flex">
        {sections.map(({ key, title, icon: Icon, path }) => (
          <li key={key}>
            <NavLink
              to={path}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-2.5 rounded px-3 py-1.5 text-base leading-tight transition-colors duration-120 focus-visible:-outline-offset-2',
                  isActive || key === activeKey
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
