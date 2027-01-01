import { Link } from 'react-router';

import { visibleAdminSections } from '@shared/config/adminNavigation';
import { PageHeading } from '@shared/ui/PageHeading';
import { useAuth } from '@features/auth';

/**
 * Витрина админки: с чего начать.
 *
 * Голый `/admin` — это раздел, а не страница, и в портале такие адреса
 * уводят на первый готовый экран (`/corp`, `/auth`). Здесь так не сделано
 * намеренно: разделов девять, готовы из них два, и редирект в один
 * из них прятал бы карту работ, которую эта витрина как раз и показывает.
 * Плитки заодно дают вход в разделы с телефона, где меню сворачивается
 * в ленту.
 */
export default function AdminHomePage() {
  const { isAdmin } = useAuth();

  const sections = visibleAdminSections(isAdmin);

  return (
    <div className="flex flex-col gap-gutter">
      <PageHeading>Управление порталом</PageHeading>

      <p className="max-w-prose text-base text-text-muted">
        Администратор и модератор могут редактировать содержимое сайта. Учётными
        записями управляет администратор.
      </p>

      <ul className="grid gap-gutter-sm sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ key, title, icon: Icon, path }) => (
          <li key={key}>
            <Link
              to={path}
              className="panel flex h-full min-h-14 items-center gap-3 px-5 py-3 transition-colors hover:border-field"
            >
              <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />

              <span className="text-base leading-tight font-medium text-text-heading">{title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
