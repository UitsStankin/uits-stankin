import type { FormEvent } from 'react';
import { Pencil, Plus, Search, Tags as TagsIcon } from 'lucide-react';
import { Link } from 'react-router';

import { publicationSource } from '@entities/publication';
import {
  PUBLICATION_MANAGE_ROUTE, PUBLICATION_NEW_ROUTE,
  PUBLICATION_SCHOLAR_ROUTE, PUBLICATION_TAGS_ROUTE, publicationEditRoute, publicationRoute,
} from '@shared/config/routes';
import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import { Input, Select } from '@shared/ui/Controls';
import { FieldShell } from '@shared/ui/FormFields';
import Pagination from '@shared/ui/Pagination';
import { ActionLink } from '@shared/ui/StatusAction';
import StatusBlock from '@shared/ui/StatusBlock';
import { PageHeading } from '@shared/ui/PageHeading';

import type { useCatalog } from '../model/useCatalog';
import { CatalogLink, linkClass, panelClass, PublicationsLayout, QueryStatus } from './common';

export function Catalog({ state, canEdit, manage }: {
  state: ReturnType<typeof useCatalog>;
  canEdit: boolean;
  manage: boolean;
}) {
  const { page, author, year, tagId, catalog, authors, tags, failure, formKey, applyFilters, resetFilters, hrefForPage } = state;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters(new FormData(event.currentTarget));
  }

  return (
    <PublicationsLayout isWide>
      {manage && <CatalogLink />}
      <PageHeading>{manage ? 'Управление публикациями' : 'Научные публикации'}</PageHeading>
      {canEdit && (
        <nav aria-label="Управление публикациями" className="flex flex-wrap gap-2">
          <Link className={primaryButton} to={PUBLICATION_NEW_ROUTE}><Plus aria-hidden className="size-4" />Добавить публикацию</Link>
          {!manage && <Link className={secondaryButton} to={PUBLICATION_MANAGE_ROUTE}><Pencil aria-hidden className="size-4" />Управление публикациями</Link>}
          <Link className={secondaryButton} to={PUBLICATION_TAGS_ROUTE}><TagsIcon aria-hidden className="size-4" />Управление тегами</Link>
          <Link className={secondaryButton} to={PUBLICATION_SCHOLAR_ROUTE}><Search aria-hidden className="size-4" />Поиск в Google Scholar</Link>
        </nav>
      )}
      <form key={formKey} noValidate onSubmit={submit} className={`${panelClass} grid gap-4 sm:grid-cols-3`}>
        <FieldShell id="publication-author" label="Автор">
          <Input id="publication-author" name="author" list="publication-authors" defaultValue={author} />
          <datalist id="publication-authors">
            {authors.data?.map((name) => <option key={name} value={name} />)}
          </datalist>
        </FieldShell>
        <FieldShell id="publication-year" label="Год">
          <Input id="publication-year" name="year" inputMode="numeric" maxLength={4} defaultValue={year ?? ''} />
        </FieldShell>
        <FieldShell id="publication-tag" label="Тег">
          <Select id="publication-tag" name="tagId" defaultValue={tagId ?? ''}>
            <option value="">Все теги</option>
            {tagId && !tags.data?.some((tag) => tag.id === tagId) && <option value={tagId}>Тег №{tagId}</option>}
            {tags.data?.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
          </Select>
        </FieldShell>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
          <button className={primaryButton}>Применить</button>
          <button type="button" className={secondaryButton} onClick={resetFilters}>Сбросить</button>
        </div>
      </form>
      <QueryStatus pending={catalog.isPending} error={failure.error} retry={failure.retry} />
      {catalog.data && (
        <>
          {catalog.data.content.length === 0 && (
            catalog.data.totalElements ? (
              <StatusBlock title="На этой странице нет публикаций"
                action={<ActionLink to={hrefForPage(1)}>На первую страницу</ActionLink>} />
            ) : <StatusBlock title="Публикации не найдены" />
          )}
          <ul className="flex flex-col gap-gutter-sm">
            {catalog.data.content.map((item) => (
              <li key={item.id} className={`${panelClass} flex flex-col gap-2 break-words`}>
                <h2 className="text-h5"><Link className="text-text-heading transition-colors hover:text-primary" to={publicationRoute(item.id)}>{item.name}</Link></h2>
                <p className="text-base">{item.authors.join(', ')}</p>
                <p className="text-sm text-text-muted">{[publicationSource(item.source), item.year].filter(Boolean).join(' · ')}</p>
                {item.tags.length > 0 && (
                  <p className="flex flex-wrap gap-1">
                    {item.tags.map((tag) => <span key={tag.id} className="rounded bg-secondary px-2 py-0.5 text-sm text-text-heading">{tag.name}</span>)}
                  </p>
                )}
                {manage && <Link className={`${linkClass} w-fit text-base`} to={publicationEditRoute(item.id)}>Редактировать</Link>}
              </li>
            ))}
          </ul>
          {catalog.data.content.length > 0 && <Pagination page={page} totalPages={catalog.data.totalPages} buildHref={hrefForPage} />}
        </>
      )}
    </PublicationsLayout>
  );
}
