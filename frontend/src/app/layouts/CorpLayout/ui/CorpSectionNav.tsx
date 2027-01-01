import { NavLink, useLocation } from 'react-router';

import { cn } from '@shared/lib';
import { useActiveInView } from '@shared/lib/useActiveInView';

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
 */
export function CorpSectionNav({ sections }: CorpSectionNavProps) {
  const navRef = useActiveInView<HTMLElement>(useLocation().pathname);

  return (
    <nav
      ref={navRef}
      aria-label="Разделы личного кабинета"
      className="-mx-gutter-sm overflow-x-auto px-gutter-sm [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max min-w-full gap-x-1 shadow-[inset_0_-1px_var(--color-default)]">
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
