import { useState } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Ответ, полученный уже на этой странице, а не оставшийся в кэше.
 *
 * Начальные значения формы берутся один раз, а сохранение заменяет запись
 * целиком. Форма, открытая на вчерашних значениях из кэша, молча вернула бы
 * всё, что поменяли с тех пор. Запросу нужен `staleTime: 0`, иначе свежий
 * кэш не перечитается.
 */
export function useFreshData<T>(query: UseQueryResult<T>): T | null {
  const [openedAt] = useState(() => Date.now());

  return query.data !== undefined && query.dataUpdatedAt >= openedAt ? query.data : null;
}
