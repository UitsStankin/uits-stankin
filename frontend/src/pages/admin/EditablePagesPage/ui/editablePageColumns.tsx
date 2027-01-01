import { Pencil } from 'lucide-react';

import { adminEditablePageRoute } from '@shared/config/routes';
import { formatDateTime } from '@shared/lib';
import type { EditablePage } from '@shared/types';
import { adminColumns } from '@shared/ui/DataTable/model/adminTable';
import { RowLink } from '@shared/ui/RowAction';
import { Tag } from '@shared/ui/Tag';

const column = adminColumns<EditablePage>();

/** Как назвать раздел в ссылке: подписью, а без неё — слагом. */
function sectionName(section: EditablePage): string {
  return section.title ?? section.slug;
}

/**
 * Колонки таблицы разделов. Чистая функция: только описание.
 *
 * Слаг виден только у раздела без подписи (`title: null`): модератору он
 * ничего не говорит, но различить такие разделы больше не по чему.
 *
 * «Пуст» и «Заполнен» — главное, что модератору нужно знать о разделе:
 * на чистой базе пусты все тринадцать, и на сайте каждый из них показан
 * надписью «Раздел пока не заполнен». Считается так же, как на сайте
 * (`widgets/EditableSection`): текст из одних пробелов — тоже пустой.
 */
export function editablePageColumns() {
  return column.columns([
    column.accessor('title', {
      header: 'Раздел',
      enableSorting: false,
      cell: ({ row }) =>
        row.original.title === null ? (
          <span className="text-text-muted">Без подписи ({row.original.slug})</span>
        ) : (
          <span className="font-medium text-text-heading">{row.original.title}</span>
        ),
    }),

    column.accessor('text', {
      meta: { width: 8.5, phone: 'plain' },
      header: 'Текст',
      enableSorting: false,
      cell: ({ getValue }) =>
        getValue().trim() === '' ? (
          <Tag>Пуст</Tag>
        ) : (
          <Tag tone="success">Заполнен</Tag>
        ),
    }),

    column.accessor('updatedAt', {
      meta: { width: 13 },
      header: 'Изменён',
      enableSorting: false,
      cell: ({ getValue }) => (
        <span className="whitespace-nowrap">{formatDateTime(getValue()) ?? '—'}</span>
      ),
    }),

    column.display({
      id: 'actions',
      meta: { width: 7 },
      header: 'Действия',
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          {/* Ссылка, а не кнопка, — как у карточек ППС: форма живёт своим
              адресом, и открыть её в новой вкладке должно быть можно. */}
          <RowLink
            to={adminEditablePageRoute(row.original.slug)}
            label={`Править раздел «${sectionName(row.original)}»`}
            icon={<Pencil aria-hidden="true" className="size-4" />}
          />
        </div>
      ),
    }),
  ]);
}
