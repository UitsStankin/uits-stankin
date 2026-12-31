import { useLocation, useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';

import { editablePageQuery, parseEditablePageSlug } from '@entities/editable-page';
import { isApiError } from '@shared/api';
import { ADMIN_PAGES_ROUTE, readReturnTo } from '@shared/config/routes';
import { useFreshData } from '@shared/lib';

/**
 * Форма раздела: разбор адреса, чтение раздела, дорога назад.
 *
 * Раздел читается **публичной** ручкой (`GET /api/public/pages/{slug}`) —
 * той же, что у страницы на сайте. Модераторской ручки одного раздела
 * в контракте нет, скрытых разделов не бывает, а DTO тот же. Кэш страницы
 * форма не берёт — см. `useFreshData`.
 *
 * Слаг из адреса сверяется с закрытым набором до запроса: опечатка обязана
 * показать «раздела нет», а не уйти на сервер.
 */
export function useEditablePageFormPage() {
  const { slug: rawSlug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const returnTo = readReturnTo(useLocation().state);

  const slug = parseEditablePageSlug(rawSlug);

  const query = useQuery({
    // Ключ-заглушка нужен только потому, что хуки не бывают условными:
    // при негодном слаге запрос выключен.
    ...editablePageQuery(slug ?? 'contacts'),
    enabled: slug !== null,
    staleTime: 0,
  });
  const fresh = useFreshData(query);
  const section = slug === null ? null : fresh;

  const isNotFound = isApiError(query.error) && query.error.status === 404;

  return {
    /**
     * Загруженный раздел; `null` — ещё не доехал или адрес негодный.
     *
     * При негодном слаге — `null` даже с данными в кэше: ключ-заглушка
     * указывает на настоящий раздел, и открытые раньше «Контакты» иначе
     * подставились бы в форму по адресу с опечаткой.
     */
    section,

    isLoading: slug !== null && section === null && query.isFetching,
    /** Запрос приостановлен: нет сети либо вкладка в фоне, показать нечего. */
    isOffline: slug !== null && section === null && query.isPaused,
    /**
     * Раздела нет. Сюда попадают и негодный слаг в адресе, и `404`
     * по настоящему слагу — второе значит, что на стенде не прошла
     * миграция, но для человека это тот же несуществующий раздел.
     */
    isNotFound: slug === null || isNotFound,
    isError: query.isError && !isNotFound,
    errorMessage: query.error?.message ?? null,
    refetch: () => void query.refetch(),

    /**
     * Страница сайта, с которой открыли форму ссылкой «Править» (F-52), —
     * или `null`, если пришли из списка, по присланному адресу или после
     * перезагрузки. Разбор — у `ReturnToState`.
     */
    returnTo,

    /**
     * После сохранения и по «Отмене» — откуда пришли, а не `history.back()`:
     * на страницу сайта, если открыли с неё, иначе к списку разделов.
     */
    goBack: () => void navigate(returnTo ?? ADMIN_PAGES_ROUTE),
  };
}
