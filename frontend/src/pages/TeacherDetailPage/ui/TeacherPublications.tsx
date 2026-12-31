import { publicationSource } from '@entities/publication';
import { Link } from 'react-router';
import { PUBLICATIONS_ROUTE, publicationRoute } from '@shared/config/routes';
import { PageHeading } from '@shared/ui/PageHeading';
import Pagination from '@shared/ui/Pagination';
import Loader from '@shared/ui/Loader';
import StatusBlock from '@shared/ui/StatusBlock';
import { RetryButton } from '@shared/ui/StatusAction';
import type { useTeacherPublications } from '../model/useTeacherPublications';

const TITLE = 'Публикации преподавателя';

export function TeacherPublications({ state, standalone }: {
  state: ReturnType<typeof useTeacherPublications>;
  standalone: boolean;
}) {
  const { author, surname, query, page, total, totalPages, publications, hrefForPage } = state;
  return (
    <section className="flex flex-col gap-4 rounded bg-white p-6 text-base shadow-sm md:p-8" aria-label={TITLE}>
      {standalone ? <PageHeading>{TITLE}</PageHeading> : <h2 className="text-h5 text-text-heading">{TITLE}</h2>}
      {standalone && <p>{author}</p>}
      {query.isPending && <Loader />}
      {query.error && (
        <StatusBlock tone="danger" title="Не удалось загрузить публикации"
          description={query.error.message} action={<RetryButton onClick={query.refetch} />} />
      )}
      {total === 0 && <p>Публикации не найдены.</p>}
      {standalone && totalPages > 0 && (
        page > totalPages
          ? <Link className="text-primary hover:underline" to={hrefForPage(1)}>На первую страницу</Link>
          : <Pagination page={page} totalPages={totalPages} buildHref={hrefForPage} />
      )}
      {publications.length > 0 && (
        <ul className="grid gap-3">
          {publications.map((item) => (
            <li key={item.id}>
              <Link className="text-primary hover:underline" to={publicationRoute(item.id)}>{item.name}</Link>
              <p>{[publicationSource(item.source), item.year].filter(Boolean).join(' · ')}</p>
            </li>
          ))}
        </ul>
      )}
      <Link className="text-primary hover:underline" to={`${PUBLICATIONS_ROUTE}?${new URLSearchParams({ author: surname })}`}>
        Искать «{surname}» в каталоге публикаций
      </Link>
    </section>
  );
}
