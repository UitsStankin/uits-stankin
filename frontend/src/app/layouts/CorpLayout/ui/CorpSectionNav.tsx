import { NavLink, useLocation } from 'react-router';

import { cn } from '@shared/lib';
import { usePrefetch } from '@shared/lib/prefetch';
import { SectionMenu } from '@shared/ui/SectionMenu';

import type { CorpSection } from '../lib/corpSections';

interface CorpSectionNavProps {
  sections: readonly CorpSection[];
}

/**
 * Вкладки личного кабинета. Чистые: список приходит пропсом, активную
 * определяет роутер.
 *
 * **Строкой, а не боковым меню, как в оригинале.** Раскладка портала
 * горизонтальная, и колонка слева ради двух пунктов отняла бы у календаря
 * треть ширины. Оформлены так же, как строка меню портала, — подчёркиванием.
 * На узком экране, где вкладки в строку не помещаются, — раскрывающийся
 * список, как в админке.
 */
export function CorpSectionNav({ sections }: CorpSectionNavProps) {
  const { pathname } = useLocation();
  const activeKey = sections.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`))?.key;
  usePrefetch(sections.map(({ path }) => path));

  return (
    <nav aria-label="Разделы личного кабинета">
      <SectionMenu
        sections={sections}
        activeKey={activeKey}
        placeholder="Разделы личного кабинета"
        className="lg:hidden"
      />

      <ul className="hidden flex-wrap gap-x-1 shadow-[inset_0_-1px_var(--color-default)] lg:flex">
        {sections.map(({ key, title, path, icon: Icon }, index) => (
          <li key={key}>
            <NavLink
              to={path}
              className={({ isActive }) =>
                cn(
                  'flex h-12 items-center gap-2 border-b-2 px-3 text-base whitespace-nowrap transition-colors focus-visible:-outline-offset-2',
                  index === 0 && 'pl-0',
                  isActive
                    ? 'border-primary font-bold text-primary'
                    : 'border-transparent text-text-default hover:text-primary',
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
