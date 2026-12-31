import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useSearchParams } from 'react-router';
import { authorsQuery, publicationsQuery, tagsQuery } from '@entities/publication';
import { pageHref, parseId, parsePage } from '@shared/lib';

export function useCatalog() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const author = params.get('author') ?? '';
  const year = parseId(params.get('year') ?? undefined);
  const tagId = parseId(params.get('tagId') ?? undefined);
  const catalog = useQuery(publicationsQuery({
    page: page - 1,
    author: author || undefined,
    year: year ?? undefined,
    tagId: tagId ?? undefined,
  }));
  const authors = useQuery(authorsQuery);
  const tags = useQuery(tagsQuery);

  const [resetCount, setResetCount] = useState(0);

  function applyFilters(filters: FormData) {
    const next = new URLSearchParams();
    for (const name of ['author', 'year', 'tagId']) {
      const value = String(filters.get(name) ?? '').trim();
      if (value) next.set(name, value);
    }
    setParams(next);
  }

  function resetFilters() {
    setParams({});
    // Набранное, но не применённое в адресе не лежит — поля пересоздаются.
    setResetCount(resetCount + 1);
  }

  // Каталог, авторы и теги падают вместе: одно сообщение вместо трёх.
  const failed = [catalog, authors, tags].filter((query) => query.error);
  const failure = {
    error: failed[0]?.error ?? null,
    retry: () => { for (const query of failed) void query.refetch(); },
  };

  const hrefForPage = (number: number) => pageHref(pathname, number, {
    author: author || null,
    year: year === null ? null : String(year),
    tagId: tagId === null ? null : String(tagId),
  });

  return {
    page, author, year, tagId, catalog, authors, tags, failure,
    formKey: JSON.stringify([author, year, tagId, resetCount]),
    applyFilters, resetFilters, hrefForPage,
  };
}
