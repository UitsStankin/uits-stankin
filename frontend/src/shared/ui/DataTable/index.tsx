import { useRef, type CSSProperties } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { useTable, type RowData, type SortingState, type Updater } from '@tanstack/react-table';

import { cn } from '@shared/lib';

import { adminTableFeatures, type AdminColumn } from './model/adminTable';
import { useRowFocusRescue } from './model/useRowFocusRescue';
import { DataTableSkeleton } from './ui/DataTableSkeleton';

interface DataTableProps<TData extends RowData> {
  columns: AdminColumn<TData>[];
  data: TData[];
  /** Ключ строки: `(subject) => String(subject.id)`. */
  getRowId: (row: TData) => string;
  /** Подпись таблицы — для диктора и для прокручиваемой области. */
  label: string;
  /** Первая загрузка: вместо строк скелет. */
  isLoading?: boolean;
  /** Едет следующая страница: прошлая остаётся на экране притушенной. */
  isSwitching?: boolean;
  /**
   * Порядок сортировки — тот, что уехал в запрос. Пропущен, если таблица
   * не сортируется вовсе; заголовки тогда обычные, без кнопок.
   */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
}

/**
 * Колонка действий прибита к правому краю: широкая таблица прокручивается
 * под ней, и кнопки видны всегда.
 */
const PINNED = 'sticky right-0 bg-white group-hover/row:bg-gray-100 cards:static';

const FLEXIBLE_WIDTH = 10;

/**
 * Таблица админки: заголовки, строки, сортировка по клику.
 *
 * Общая на все разделы (ARCHITECTURE §5.5): пятнадцать сущностей,
 * написанных таблицей каждая, — это пятнадцать разошедшихся вёрсток
 * и пятнадцать мест, где однажды забыли `aria-busy`. Раздел описывает
 * только колонки (`shared/ui/DataTable/model/adminTable.ts`), всё
 * остальное здесь.
 *
 * **Сортировка серверная.** `manualSorting` означает «мне уже отсортировали,
 * не трогай порядок строк»: сортирует Spring по `?sort=`, а таблица лишь
 * показывает, по какой колонке и куда. Без этого флага она переставила бы
 * двадцать загруженных строк и выдала бы это за сортировку всего списка.
 *
 * **Пагинация тоже серверная** и живёт вне таблицы — общий `Pagination`
 * портала под ней. Номер страницы у нас в адресе, а не в состоянии
 * компонента, и пагинатор один на публичную часть и на админку.
 */
export default function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  label,
  isLoading = false,
  isSwitching = false,
  sorting,
  onSortingChange,
}: DataTableProps<TData>) {
  const regionRef = useRef<HTMLDivElement>(null);

  // Удалённая строка не должна уносить с собой фокус — разбор в хуке.
  useRowFocusRescue(regionRef, data);

  const table = useTable({
    features: adminTableFeatures,
    columns,
    data,
    getRowId,
    manualSorting: true,
    // Клик по заголовку переключает «по возрастанию → по убыванию»
    // и обратно. Третьего состояния «без сортировки» нет: у списков
    // контракта всегда есть порядок по умолчанию, и «снятая» сортировка
    // означала бы возврат к нему — тот же порядок, но объяснить это
    // стрелкой невозможно.
    enableSortingRemoval: false,
    enableSorting: sorting !== undefined,
    state: { sorting: sorting ?? [] },
    onSortingChange: (updater: Updater<SortingState>) => {
      if (!onSortingChange) return;

      // Библиотека присылает либо новое состояние, либо функцию от старого.
      onSortingChange(typeof updater === 'function' ? updater(sorting ?? []) : updater);
    },
  });

  const widths = columns.map((column) => column.meta?.width);
  const minWidth = columns.map(({ meta }) => meta?.width ?? meta?.minWidth ?? FLEXIBLE_WIDTH).reduce((sum, width) => sum + width, 0);

  if (isLoading) return <DataTableSkeleton columnCount={columns.length} label={`Загрузка: ${label}`} />;

  return (
    <div className="@container panel overflow-hidden">
      {/*
        Прокрутка внутри карточки, а не сжатие колонок, — как в таблице
        аспирантов: колонки на телефоне либо едут вбок внутри себя, либо
        распирают страницу целиком вместе с шапкой и подвалом.

        `tabIndex` и `role` — не украшение: до прокручиваемой области,
        не попадающей в обход табом, доберётся только тот, у кого есть
        мышь или тачскрин.
      */}
      <div
        ref={regionRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto focus-visible:-outline-offset-2"
      >
        <table
          role="table"
          className={cn(
            'w-full min-w-(--table-width) table-fixed border-separate border-spacing-0 text-base transition-opacity cards:block cards:min-w-0',
            isSwitching && 'opacity-50 delay-150',
          )}
          // Иначе диктор прочитает строки прошлой страницы как актуальные.
          aria-busy={isSwitching}
          style={{ '--table-width': `${String(minWidth)}rem` } as CSSProperties}
        >
          <colgroup className="cards:hidden">
            {widths.map((width, index) => (
              <col key={index} style={width === undefined ? undefined : { width: `${String(width)}rem` }} />
            ))}
          </colgroup>
          <thead role="rowgroup" className={cn(sorting ? 'cards:block' : 'cards:hidden')}>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                role="row"
                className="h-11 text-left text-sm whitespace-nowrap text-text-muted cards:flex cards:items-center cards:gap-4 cards:border-b cards:border-default cards:px-4 cards:before:content-['Порядок:']"
              >
                {headerGroup.headers.map((header) => {
                  const sortDirection = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      role="columnheader"
                      scope="col"
                      className={cn(
                        'border-b border-default px-3.5 font-medium first:pl-5 last:pr-5 cards:border-0 cards:p-0 cards:first:pl-0',
                        !header.column.getCanSort() && 'cards:hidden',
                        header.column.id === 'actions' && [PINNED, 'text-right'],
                      )}
                      // Диктор объявляет направление сортировки колонки
                      // только по этому атрибуту — стрелка ему не видна.
                      aria-sort={
                        sortDirection === 'asc'
                          ? 'ascending'
                          : sortDirection === 'desc'
                            ? 'descending'
                            : undefined
                      }
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            'flex h-8 items-center gap-1 font-medium transition-colors hover:text-text-heading',
                            sortDirection && 'text-text-heading',
                          )}
                        >
                          <table.FlexRender header={header} />

                          <SortIcon direction={sortDirection} />
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody role="rowgroup" className="cards:block">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                role="row"
                className="group/row h-14 transition-colors hover:bg-gray-100 cards:grid cards:h-auto cards:grid-cols-[minmax(0,1fr)_auto] cards:gap-x-3 cards:gap-y-1 cards:border-b cards:border-default cards:px-4 cards:py-3 cards:last:border-b-0"
              >
                {row.getAllCells().map((cell, index) => {
                  const { header, meta } = cell.column.columnDef;
                  const isActions = cell.column.id === 'actions';
                  const isTitle = index === 0;

                  return (
                    <td
                      key={cell.id}
                      role="cell"
                      data-label={typeof header === 'string' ? header : undefined}
                      className={cn(
                        'border-b border-default px-3.5 py-2 leading-snug group-last/row:border-b-0 first:pl-5 last:pr-5 cards:border-0 cards:p-0 cards:first:pl-0 cards:last:pr-0',
                        isActions && [PINNED, 'cards:col-start-2 cards:row-start-1 cards:bg-transparent'],
                        isTitle && 'cards:col-start-1 cards:row-start-1 cards:self-center',
                        !isActions && !isTitle && 'cards:col-span-2 cards:flex cards:gap-2 cards:text-sm',
                        !isActions &&
                          !isTitle &&
                          meta?.phone === undefined &&
                          'cards:before:shrink-0 cards:before:text-text-muted cards:before:content-[attr(data-label)]',
                        meta?.phone === 'inset' && 'cards:pl-12',
                      )}
                    >
                      <div className="min-w-0 break-words">
                        <table.FlexRender cell={cell} />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Стрелка у заголовка. Двусторонняя — у колонки, по которой сейчас
 * не сортируют: без неё непонятно, что заголовок вообще нажимается.
 */
function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') return <ArrowUp aria-hidden="true" className="size-4 text-primary" />;
  if (direction === 'desc') return <ArrowDown aria-hidden="true" className="size-4 text-primary" />;

  return <ChevronsUpDown aria-hidden="true" className="size-4 text-text-muted" />;
}
