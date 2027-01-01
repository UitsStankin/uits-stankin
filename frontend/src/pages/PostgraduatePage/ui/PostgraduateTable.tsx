import { Link } from 'react-router';

import { teacherRoute } from '@shared/config/routes';
import { cn } from '@shared/lib';
import type { Postgraduate } from '@shared/types';

interface PostgraduateTableProps {
  postgraduates: readonly Postgraduate[];
  /**
   * Номер первой строки страницы. Счёт сквозной по списку: на второй
   * странице колонка «№» продолжается с двадцать первого.
   */
  firstRowNumber: number;
  /** Едет следующая страница: таблица притушена. */
  isSwitching?: boolean;
}

/**
 * Таблица аспирантов. Чистая: получает готовую страницу записей.
 *
 * Колонки и их порядок — из оригинала (`postgraduate-info.component.ts`):
 * номер, аспирант, тема, специальность, год поступления, руководитель.
 * Таблица здесь уместнее сетки карточек, которой показаны ППС и УВП:
 * значения короткие и однотипные, и читают их **сравнивая по колонке** —
 * кто у какого руководителя, кто с какого года.
 *
 * ### Что не перенесено из оригинала
 *
 * `ngx-datatable` — вместе со всей библиотекой. Из её возможностей
 * страница пользовалась одной, шаблоном колонки с номером; сортировку
 * по клику она там же и отключала (`sortable: false` у номера, а порядок
 * остальных задавал бэкенд). Обычная `<table>` даёт то же самое, читается
 * диктором как таблица без единой ARIA-подпорки и не тянет в бандл
 * компонент с виртуализацией ради двадцати строк.
 *
 * ### Разметка
 *
 * Имя аспиранта — `<th scope="row">`, а не ячейка: в строке это то, чему
 * принадлежат остальные значения, и диктор проговаривает его при переходе
 * между ячейками, вместо «столбец три, значение». Номер остаётся `<td>`
 * именно поэтому — заголовком строки он был бы формально верен и бесполезен.
 */
export function PostgraduateTable({
  postgraduates,
  firstRowNumber,
  isSwitching = false,
}: PostgraduateTableProps) {
  return (
    <div className="panel overflow-hidden">
      {/*
        Прокрутка внутри карточки — на случай, когда таблице всё же тесно:
        крупный шрифт, длинные названия.

        `tabIndex` и `role` — не украшение: прокручиваемую область,
        до которой нельзя добраться с клавиатуры, увидит только тот, у кого
        есть мышь или тачскрин. Фокусируемой её делает `tabIndex`, а имя
        и роль нужны, чтобы диктор объявил, куда попал фокус, — иначе
        он читает «группа» без единого слова о том, что это.
      */}
      <div
        role="region"
        aria-label="Аспиранты кафедры"
        tabIndex={0}
        className="overflow-x-auto focus-visible:-outline-offset-2"
      >
        <table
          // Уже `lg` колонок нет: строка становится карточкой, а названия
          // колонок стоят перед значениями.
          className={cn(
            'w-full text-base transition-opacity max-lg:block',
            isSwitching && 'opacity-50 delay-150',
          )}
          // Диктору сообщается, что таблица обновляется, иначе он прочитает
          // строки прошлой страницы как актуальные.
          aria-busy={isSwitching}
        >
          <thead className="max-lg:sr-only">
            <tr className="h-11 border-b border-default text-left text-sm text-text-muted">
              <th scope="col" className="w-12 px-3.5 font-medium first:pl-5 last:pr-5">
                №
              </th>
              <th scope="col" className="w-48 px-3.5 font-medium first:pl-5 last:pr-5">
                Аспирант
              </th>
              <th scope="col" className="px-3.5 font-medium first:pl-5 last:pr-5">
                Тема диссертации
              </th>
              <th scope="col" className="w-64 px-3.5 font-medium first:pl-5 last:pr-5">
                Специальность
              </th>
              <th scope="col" className="w-32 px-3.5 font-medium first:pl-5 last:pr-5">
                Год поступления
              </th>
              <th scope="col" className="w-48 px-3.5 font-medium first:pl-5 last:pr-5">
                Руководитель
              </th>
            </tr>
          </thead>

          <tbody className="max-lg:block">
            {postgraduates.map((postgraduate, index) => (
              <tr
                key={postgraduate.id}
                className="border-b border-default align-top last:border-b-0 max-lg:grid max-lg:gap-1.5 max-lg:px-5 max-lg:py-4"
              >
                {/* tabular-nums: без него номера разной ширины, и колонка
                    рябит при перелистывании. */}
                <td className="py-3.5 pr-3.5 pl-5 text-text-muted max-lg:hidden">
                  {firstRowNumber + index}
                </td>

                <th scope="row" className="px-3.5 py-3.5 text-left font-medium text-text-heading max-lg:p-0">
                  {postgraduate.studentName}
                </th>

                <td className={cell}>
                  <ColumnLabel>Тема диссертации</ColumnLabel>
                  <EmptyAware value={postgraduate.diplomaTheme} fallback="не указана" />
                </td>

                <td className={cell}>
                  <ColumnLabel>Специальность</ColumnLabel>
                  <EmptyAware value={postgraduate.speciality} fallback="не указана" />
                </td>

                <td className={cell}>
                  <ColumnLabel>Год поступления</ColumnLabel>
                  {postgraduate.admissionYear}
                </td>

                <td className={cell}>
                  <ColumnLabel>Руководитель</ColumnLabel>
                  <Supervisor
                    teacherId={postgraduate.teacherId}
                    teacherName={postgraduate.teacherName}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const cell = 'px-3.5 py-3.5 last:pr-5 max-lg:p-0';

/** Название колонки перед значением — только там, где шапки таблицы не видно. */
function ColumnLabel({ children }: { children: string }) {
  return <span className="mr-1.5 text-text-muted lg:hidden">{children}:</span>;
}

/**
 * Незаполненное поле — словами, а не прочерком.
 *
 * Специальность и тема в базе необязательны, и пустыми они приезжают
 * не в одном экзотическом случае, а у каждого первокурсника, тему которого
 * ещё не утвердили. Прочерк на этом месте диктор читает как «тире» либо
 * молчит вовсе, и строка звучит так, будто ячейку забыли.
 */
function EmptyAware({ value, fallback }: { value: string | null; fallback: string }) {
  if (value === null) return <span className="text-text-muted">{fallback}</span>;

  return <>{value}</>;
}

/**
 * Научный руководитель — ссылкой на его карточку ППС.
 *
 * Ссылки в оригинале не было, и не потому, что её не хотели: старый ответ
 * нёс одно `full_name` вложенным объектом, вести по имени было некуда.
 * Новый контракт отдаёт `teacherId` — тот же идентификатор, по которому
 * открывается публичная карточка, — и не связать две страницы портала,
 * зная это, значило бы потерять готовое.
 *
 * «Не назначен» — формулировка самого контракта: `teacherId` и `teacherName`
 * приходят `null` **оба сразу**, и подпись рисует интерфейс (docs/API.md,
 * «Аспирантура»). Случай не редкий: удаление карточки ППС обнуляет
 * руководителя у всех его аспирантов, а не удаляет записи.
 */
function Supervisor({
  teacherId,
  teacherName,
}: {
  teacherId: number | null;
  teacherName: string | null;
}) {
  if (teacherId === null || teacherName === null) {
    return <span className="text-text-muted">не назначен</span>;
  }

  return (
    <Link to={teacherRoute(teacherId)} className="text-primary hover:underline">
      {teacherName}
    </Link>
  );
}
