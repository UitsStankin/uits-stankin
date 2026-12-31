import { useQuery } from '@tanstack/react-query';
import { useLocation, useSearchParams } from 'react-router';
import { isAuthor, publicationsBySurnameQuery } from '@entities/publication';
import { teacherFullName } from '@entities/teacher';
import { pageHref, parsePage } from '@shared/lib';

const PAGE_SIZE = 20;
const PREVIEW_SIZE = 5;

export function useTeacherPublications(teacher: Parameters<typeof teacherFullName>[0], standalone: boolean) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const page = standalone ? parsePage(params.get('page')) : 1;
  const query = useQuery(publicationsBySurnameQuery(teacher.lastName));
  const found = query.data?.filter(({ authors }) => authors.some((author) => isAuthor(author, teacher)));
  const size = standalone ? PAGE_SIZE : PREVIEW_SIZE;
  return {
    author: teacherFullName(teacher),
    surname: teacher.lastName,
    query,
    page,
    total: found?.length,
    totalPages: Math.ceil((found?.length ?? 0) / size),
    publications: found?.slice((page - 1) * size, page * size) ?? [],
    hrefForPage: (number: number) => pageHref(pathname, number),
  };
}
