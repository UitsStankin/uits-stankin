import { parseId } from '@shared/lib';

export function catalogFilters(params: URLSearchParams) {
  return {
    author: params.get('author') || undefined,
    year: parseId(params.get('year') ?? undefined) ?? undefined,
    tagId: parseId(params.get('tagId') ?? undefined) ?? undefined,
  };
}
