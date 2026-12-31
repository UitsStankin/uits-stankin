import { ExternalLink, FileDown, Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { publicationSource, type Publication } from '@entities/publication';
import { PUBLICATIONS_ROUTE, publicationEditRoute } from '@shared/config/routes';
import { toWebUrl } from '@shared/lib/webUrl';
import { secondaryButton } from '@shared/ui/buttonClass';
import { PageHeading } from '@shared/ui/PageHeading';

import { panelClass } from './common';

export function PublicationDetail({ item, canEdit }: { item: Publication; canEdit: boolean }) {
  const url = item.url && toWebUrl(item.url);
  return (
    <article className={`${panelClass} flex flex-col gap-4 break-words`}>
      <PageHeading>{item.name}</PageHeading>
      <p className="text-base">{item.authors.join(', ')}</p>
      <p className="text-sm text-text-muted">{[publicationSource(item.source), item.year, item.volN, item.pages && `с. ${item.pages}`, item.isbn && `ISBN ${item.isbn}`]
        .filter(Boolean).join(' · ')}</p>
      <p className="whitespace-pre-wrap text-base">{item.description}</p>
      <div className="flex flex-wrap gap-2 empty:hidden">
        {url && <a className={secondaryButton} href={url}><ExternalLink aria-hidden className="size-4" />Открыть источник</a>}
        {item.fileUrl && <a className={secondaryButton} href={item.fileUrl}><FileDown aria-hidden className="size-4" />Скачать PDF</a>}
        {canEdit && <Link className={secondaryButton} to={publicationEditRoute(item.id)}><Pencil aria-hidden className="size-4" />Редактировать</Link>}
      </div>
      {item.tags.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <li key={tag.id}><Link className="rounded bg-secondary px-2 py-0.5 text-sm text-text-heading transition-colors hover:text-primary" to={`${PUBLICATIONS_ROUTE}?tagId=${tag.id}`}>{tag.name}</Link></li>
          ))}
        </ul>
      )}
    </article>
  );
}
