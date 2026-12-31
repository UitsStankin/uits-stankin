import EditableSection from '@widgets/EditableSection';
import Pagination from '@shared/ui/Pagination';
import StatusBlock from '@shared/ui/StatusBlock';
import { useHiddenSearch } from '@shared/lib';
import { SearchField } from '@shared/ui/SearchField';
import { ActionLink, RetryButton } from '@shared/ui/StatusAction';
import { PageHeading } from '@shared/ui/PageHeading';

import { usePostgraduateList } from './model/usePostgraduateList';
import { PostgraduateTable } from './ui/PostgraduateTable';
import { PostgraduateTableSkeleton } from './ui/PostgraduateTableSkeleton';

/**
 * Аспирантура: общая информация. Сборка — редактируемый раздел сверху,
 * таблица аспирантов под ним, как в оригинале.
 *
 * Страница смешанная, вторая такая после контактов: текст приходит
 * с бэкенда разделом `scientific-activity-postgraduate`, таблица —
 * своим запросом, а вёрстка вокруг них написана руками. Ровно об этом
 * предупреждала оговорка блока 3 бэклога: редактируемая часть готова
 * с F-23, своей осталась обёртка.
 *
 * Раздел и таблица **не связаны запросами**: раздел молчит про аспирантов,
 * таблица — про текст. Поэтому и состояния у них раздельные — сбой одного
 * запроса не гасит то, что успешно приехало вторым. Общий скелет
 * на страницу выглядел бы честнее ровно до первой пятисотки.
 */
export default function PostgraduatePage() {
  const { text, setText, clear, search, linkState } = useHiddenSearch();
  const {
    postgraduates,
    page,
    totalPages,
    foundCount,
    firstRowNumber,
    isLoading,
    isOffline,
    isSwitching,
    isError,
    errorMessage,
    refetch,
    isEmpty,
    isNotFound,
    isOutOfRange,
    hrefForPage,
    hrefForAll,
  } = usePostgraduateList(search);

  return (
    <div className="flex w-full flex-col gap-gutter">
      <PageHeading>Аспирантура</PageHeading>

      <EditableSection slug="scientific-activity-postgraduate" />

      {/*
        В оригинале этот заголовок был `h3` — прямо под `h1` и без `h2`
        между ними: по заголовкам страница читалась с дыркой. Уровень
        восстановлен, размер оставлен тем же, каким его видит глаз
        (`text-h5`, как у секций карточки ППС).
      */}
      <section className="flex flex-col gap-gutter">
        <h2 className="text-h5 text-text-heading">Аспиранты, руководители и специальности</h2>

        {/* Поля нет ровно в одном случае — искать не в чем: раздел пуст
            целиком. При сбое и обрыве связи оно остаётся: набранное
            переживёт «Повторить», а не потеряется вместе с ошибкой. */}
        {!isEmpty && (
          <SearchField
            id="postgraduate-search"
            label="Поиск по таблице аспирантов"
            placeholder="Фамилия, тема, специальность, год, руководитель"
            value={text}
            onChange={setText}
            onClear={clear}
            foundText={foundCount === null ? null : `Найдено аспирантов: ${foundCount}`}
          />
        )}

        {isLoading && <PostgraduateTableSkeleton />}

        {isOffline && (
          <StatusBlock
            title="Нет связи с сервером"
            description="Проверьте подключение и повторите попытку."
            action={<RetryButton onClick={refetch} />}
          />
        )}

        {isError && (
          <StatusBlock
            tone="danger"
            title="Не удалось загрузить список аспирантов"
            description={errorMessage}
            action={<RetryButton onClick={refetch} />}
          />
        )}

        {isEmpty && (
          <StatusBlock
            title="Аспирантов пока нет"
            description="Записи появятся здесь, как только их заведут."
          />
        )}

        {/* Пустая выдача поиска — не пустой раздел: записи есть, просто
            не эти. Запрос повторяется в тексте, потому что к моменту
            прочтения он уже неочевиден — поле выше, а глаз внизу. */}
        {isNotFound && (
          <StatusBlock
            title="Ничего не найдено"
            description={`По запросу «${search}» аспирантов нет. Проверьте написание или поищите по другому полю — фамилии, теме, специальности, году, руководителю.`}
            action={<ActionLink to={hrefForAll}>Показать всех</ActionLink>}
          />
        )}

        {/* Страница за пределами данных — не ошибка: контракт отвечает на неё
            `200` с пустым `content`. Пустая таблица без объяснения выглядела бы
            так, будто аспиранты кончились совсем. */}
        {isOutOfRange && (
          <StatusBlock
            title="Такой страницы нет"
            description={`Всего страниц: ${totalPages}.`}
            action={<ActionLink to={hrefForPage(1)}>К первой странице</ActionLink>}
          />
        )}

        {postgraduates.length > 0 && (
          <>
            <PostgraduateTable
              postgraduates={postgraduates}
              firstRowNumber={firstRowNumber}
              isSwitching={isSwitching}
            />
            <Pagination page={page} totalPages={totalPages} buildHref={hrefForPage} linkState={linkState} />
          </>
        )}
      </section>
    </div>
  );
}
