import { Link } from 'react-router';
import { isApiError } from '@shared/api';
import { PUBLICATION_NEW_ROUTE } from '@shared/config/routes';
import { errorId } from '@shared/lib';
import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import { Input } from '@shared/ui/Controls';
import { FieldShell } from '@shared/ui/FormFields';
import { PageHeading } from '@shared/ui/PageHeading';
import type { useScholar } from '../model/useScholar';
import { CatalogLink, linkClass, panelClass, PublicationsLayout, QueryStatus } from './common';

function externalLink(url: string | null) {
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

export function Scholar({ state }: { state: ReturnType<typeof useScholar> }) {
  const { q, page, inputError, results, submit, setPage } = state;
  const retryAfter = isApiError(results.error) && results.error.status === 429 ? results.error.retryAfter : null;
  return (
    <PublicationsLayout>
      <CatalogLink />
      <PageHeading>Поиск в Google Scholar</PageHeading>
      <form noValidate className={`${panelClass} flex flex-col gap-4`} onSubmit={submit}>
        <FieldShell id="scholar-author" label="Имя автора" error={inputError || undefined}>
          <Input id="scholar-author" name="q" aria-required aria-invalid={inputError !== ''}
            aria-describedby={inputError ? errorId('scholar-author') : undefined} maxLength={200} />
        </FieldShell>
        <button className={`${primaryButton} w-fit`} disabled={results.isFetching}>Найти</button>
      </form>
      {q && (
        <>
          <QueryStatus pending={results.isPending} error={results.error} retry={results.refetch} />
          {retryAfter !== null && <p>Повторите запрос через {retryAfter} с.</p>}
          {results.data?.length === 0 && <p>На этой странице ничего не найдено.</p>}
          <ul className="flex flex-col gap-gutter-sm">
            {results.data?.map((item, index) => {
              const url = externalLink(item.link);
              const pdfUrl = externalLink(item.pdfUrl);
              const draft = new URLSearchParams({ title: item.title });
              if (url && url.length <= 200) draft.set('url', url);
              if (item.year) draft.set('year', String(item.year));
              return (
                <li key={`${item.id ?? item.title}-${index}`} className={`${panelClass} flex flex-col gap-2 break-words text-base`}>
                  <h2 className="text-h5 text-text-heading">{item.title}</h2>
                  {item.publicationInfo && <p>{item.publicationInfo}</p>}
                  {item.snippet && <p>{item.snippet}</p>}
                  {item.citedBy !== null && <p>Цитирований: {item.citedBy}</p>}
                  <div className="flex flex-wrap gap-4">
                    {url && <a className={linkClass} href={url}>Источник</a>}
                    {pdfUrl && <a className={linkClass} href={pdfUrl}>PDF</a>}
                    <Link className={linkClass} to={`${PUBLICATION_NEW_ROUTE}?${draft}`}>Использовать в новой публикации</Link>
                  </div>
                </li>
              );
            })}
          </ul>
          <nav aria-label="Страницы Google Scholar" className="flex flex-wrap items-center gap-3">
            <button className={secondaryButton} disabled={page === 0 || results.isFetching}
              onClick={() => setPage(page - 1)}>Предыдущая</button>
            <span>Страница {page + 1} из 3</span>
            <button className={secondaryButton} disabled={page === 2 || results.isFetching || !results.data?.length}
              onClick={() => setPage(page + 1)}>Следующая</button>
          </nav>
        </>
      )}
    </PublicationsLayout>
  );
}
