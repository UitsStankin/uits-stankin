import { useLocation, useNavigate } from 'react-router';
import { PUBLICATION_MANAGE_ROUTE, publicationRoute } from '@shared/config/routes';
import { portalYear } from '@shared/lib/portalDate';
import { PageHeading } from '@shared/ui/PageHeading';

import type { Publication } from '@entities/publication';
import { usePublicationEditor, usePublicationToEdit } from './model/usePublication';
import { useScholar } from './model/useScholar';
import { useTags } from './model/useTags';
import { CatalogLink, NotFound, PublicationsLayout, QueryStatus } from './ui/common';
import { PublicationForm, type Draft } from './ui/PublicationForm';
import { Scholar } from './ui/Scholar';
import { Tags } from './ui/Tags';

export function PublicationEditorPage() {
  const { id, invalid, query, item, pending } = usePublicationToEdit();
  const { search } = useLocation();
  if (invalid) return <NotFound />;
  if (id !== null && !item) {
    return <QueryStatus pending={pending} error={query.error} retry={query.refetch} />;
  }
  const params = new URLSearchParams(search);
  const year = Number(params.get('year'));
  const draft = {
    name: params.get('title')?.slice(0, 200),
    url: params.get('url') ?? undefined,
    year: Number.isInteger(year) && year >= 1900 && year <= portalYear() + 1 ? year : undefined,
  };
  return <PublicationEditor key={id ?? search} item={item ?? undefined} draft={draft} />;
}

function PublicationEditor({ item, draft }: { item?: Publication; draft: Draft }) {
  const state = usePublicationEditor(item?.id ?? null, item?.file ?? null);
  const navigate = useNavigate();
  return (
    <PublicationsLayout>
      <CatalogLink />
      <PageHeading>{item ? 'Редактирование публикации' : 'Новая публикация'}</PageHeading>
      <PublicationForm item={item} draft={draft} state={state}
        onCancel={() => navigate(item ? publicationRoute(item.id) : PUBLICATION_MANAGE_ROUTE)} />
    </PublicationsLayout>
  );
}

export function PublicationTagsPage() {
  const state = useTags();
  return <Tags state={state} />;
}

export function PublicationScholarPage() {
  const state = useScholar();
  return <Scholar state={state} />;
}
