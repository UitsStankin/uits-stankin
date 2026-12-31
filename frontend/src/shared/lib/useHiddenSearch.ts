import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { PAGE_PARAM } from './pageParam';
import { SEARCH_PARAM, parseSearch } from './searchParam';
import { useSearchText } from './useSearchText';

export type HiddenSearchState = { search: string };

function savedSearch(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('search' in state)) return '';
  return typeof state.search === 'string' ? state.search : '';
}

/**
 * Поиск, запрос которого не попадает в адрес. Для публичных страниц, где
 * ищут по фамилии: адрес целиком читает счётчик посещаемости, а запись
 * истории браузера — нет. «Назад» и перезагрузку запрос переживает,
 * ссылкой не передаётся.
 *
 * Старые ссылки с `?q=` продолжают работать: запрос из них сразу
 * переезжает в историю.
 */
export function useHiddenSearch() {
  const { search: query, state } = useLocation();
  const navigate = useNavigate();

  const fromAddress = new URLSearchParams(query).get(SEARCH_PARAM);
  const search = parseSearch(fromAddress ?? savedSearch(state));

  function hrefWithout(...names: string[]) {
    const params = new URLSearchParams(query);
    for (const name of names) params.delete(name);
    return { search: params.toString() };
  }

  useEffect(() => {
    if (fromAddress === null) return;
    void navigate(hrefWithout(SEARCH_PARAM), { replace: true, state: { search } });
  });

  const field = useSearchText(search, (value, replace) => {
    void navigate(hrefWithout(SEARCH_PARAM, PAGE_PARAM), { replace, state: { search: value } });
  });

  /** Состояние для ссылок, которые обязаны сохранить запрос. */
  const linkState: HiddenSearchState = { search };

  return { ...field, search, linkState };
}
