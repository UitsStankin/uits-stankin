import { useSearchParams } from 'react-router';

import { PAGE_PARAM } from './pageParam';
import { SEARCH_PARAM, parseSearch } from './searchParam';
import { useSearchText } from './useSearchText';

/**
 * Поиск, запрос которого лежит в адресе (`?q=`): переживает перезагрузку,
 * ссылку и кнопку «назад». Смена запроса сбрасывает **только** номер
 * страницы, а отборы и порядок оставляет как были.
 */
export function useUrlSearch() {
  const [searchParams, setSearchParams] = useSearchParams();

  return useSearchText(parseSearch(searchParams.get(SEARCH_PARAM)), (value, replace) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);

        next.delete(PAGE_PARAM);
        if (value === '') next.delete(SEARCH_PARAM);
        else next.set(SEARCH_PARAM, value);

        return next;
      },
      { replace },
    );
  });
}
