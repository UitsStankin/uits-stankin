import { useLocation } from 'react-router';

import { useAuth } from '@features/auth';
import { adminEditablePageRoute } from '@shared/config/routes';
import type { EditablePageSlug } from '@shared/types';
import EditLink from '@shared/ui/EditLink';
import { PageHeading } from '@shared/ui/PageHeading';

/** Заголовок страницы с разделом; у модератора в той же строке ссылка на форму. */
export function EditableSectionHeading({ slug, children }: {
  slug: EditablePageSlug;
  children: string;
}) {
  const { canEdit } = useAuth();
  const { pathname, search } = useLocation();

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <PageHeading>{children}</PageHeading>
      {canEdit && (
        <EditLink to={adminEditablePageRoute(slug)} returnTo={pathname + search}>
          Править раздел
        </EditLink>
      )}
    </div>
  );
}
