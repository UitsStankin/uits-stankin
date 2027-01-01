import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';

import { teacherCredentials, teacherFullName } from '@entities/teacher';
import { DEFAULT_AVATAR_URL } from '@shared/config/avatar';
import { adminTeacherRoute } from '@shared/config/routes';
import type { TeacherListItem } from '@shared/types';
import { adminColumns } from '@shared/ui/DataTable/model/adminTable';
import { RowLink } from '@shared/ui/RowAction';
import { RowMenu } from '@shared/ui/RowMenu';
import { Tag } from '@shared/ui/Tag';

const column = adminColumns<TeacherListItem>();

/**
 * Колонки таблицы карточек ППС.
 *
 * Функция, а не константа: в колонке действий сидит обработчик удаления,
 * и она пересобирается вместе с ним. Чистая при этом — ни состояния,
 * ни запросов, только описание.
 *
 * Колонки три — как у УВП: ФИО с фотографией, должность с регалиями
 * и действия. Четвёртой была «Имя», и она прожила ровно до первого
 * взгляда на живой стенд: сортировала по `firstName`, а показывала
 * отчество — «Иванова Мария Петровна» и рядом «Имя: Петровна».
 * Заведена она была ради сортировки по имени, но повторять имя третий
 * раз (оно уже в ФИО, и вторым ключом стоит в порядке по умолчанию)
 * незачем, а честной подписи для такой колонки не существует: назови
 * её «Отчество» — соврёт сортировка, оставь «Имя» — соврёт содержимое.
 *
 * Сортируются две — ФИО по фамилии и должность: это поля карточки,
 * и `sort` принимает именно их. Степень и звание не сортируются: в базе
 * это коды словаря, и порядок вышел бы по строке `CANDIDATE_ECONOM`,
 * а не по смыслу подписи.
 *
 * «Править» — **ссылка**, а не кнопка: форма живёт своим адресом,
 * и ссылку можно открыть в новой вкладке или переслать. Кнопка,
 * зовущая `navigate`, отняла бы и то и другое, ничего не дав взамен.
 *
 * Архив (F-53) — плашкой у ФИО, а не своей колонкой: в отборе
 * «Действующие» колонка была бы пустой целиком, а плашка появляется ровно
 * там, где есть что сказать. Действие в строке одно из двух — «В архив»
 * или «Вернуть из архива», по состоянию карточки. Первое только спрашивает
 * подтверждение — окно рисует раздел: с T-120 архив блокирует учётку.
 */
export function teacherColumns({
  onDelete,
  onArchive,
  onUnarchive,
}: {
  onDelete: (teacher: TeacherListItem) => void;
  onArchive: (teacher: TeacherListItem) => void;
  onUnarchive: (teacher: TeacherListItem) => void;
}) {
  return column.columns([
    column.accessor('lastName', {
      meta: { minWidth: 14 },
      // «ФИО», а не «Фамилия», хотя сортирует колонка по `lastName`:
      // в ячейке стоит имя целиком, и подпись обязана называть то, что
      // в ней лежит. Сортировка по фамилии при этом ровно та, которую
      // ждут от списка сотрудников, — она же стоит по умолчанию.
      header: 'ФИО',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {/* Фото — декоративное: рядом стоит ФИО, и диктор, прочитав
              его дважды, ничего не добавит. Отсюда пустой `alt`. */}
          <img
            src={row.original.avatarUrl ?? DEFAULT_AVATAR_URL}
            alt=""
            className="size-9 shrink-0 rounded-full object-cover"
          />
          <span className="min-w-0 font-medium text-text-heading">{teacherFullName(row.original)}</span>
          {row.original.archived && (
            // Словами, а не цветом строки: «в архиве» — это то, почему
            // карточки нет на сайте, и угадывать это по оттенку модератор
            // не должен (тот же довод у `PublicationStatus`).
            <Tag>В архиве</Tag>
          )}
        </div>
      ),
    }),

    column.accessor('position', {
      meta: { minWidth: 14, phone: 'inset' },
      // «Должность», хотя в ячейке стоят ещё степень и звание: сортирует
      // колонка по `position`, и подпись обязана называть то, по чему
      // сортирует. Степень со званием в базе — коды словаря, порядок
      // по ним вышел бы по строке `CANDIDATE_ECONOM`, а не по смыслу.
      header: 'Должность',
      // Должность, степень и звание одной строкой — тем же способом,
      // что и на публичной странице: три колонки под них съели бы
      // ширину, а читаются они всё равно вместе.
      cell: ({ row }) => <>{teacherCredentials(row.original)}</>,
    }),

    column.display({
      id: 'actions',
      meta: { width: 7 },
      header: 'Действия',
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <RowLink
            to={adminTeacherRoute(row.original.id)}
            label={`Править карточку «${teacherFullName(row.original)}»`}
            icon={<Pencil aria-hidden="true" className="size-4" />}
          />
          <RowMenu
            label={`Ещё действия: «${teacherFullName(row.original)}»`}
            items={[
              row.original.archived
                ? {
                    text: 'Вернуть из архива',
                    label: `Вернуть из архива карточку «${teacherFullName(row.original)}»`,
                    icon: <ArchiveRestore aria-hidden="true" className="size-4" />,
                    onClick: () => onUnarchive(row.original),
                  }
                : {
                    text: 'Отправить в архив',
                    label: `Отправить в архив карточку «${teacherFullName(row.original)}»`,
                    icon: <Archive aria-hidden="true" className="size-4" />,
                    onClick: () => onArchive(row.original),
                  },
              {
                text: 'Удалить',
                label: `Удалить карточку «${teacherFullName(row.original)}»`,
                icon: <Trash2 aria-hidden="true" className="size-4" />,
                onClick: () => onDelete(row.original),
                tone: 'danger',
              },
            ]}
          />
        </div>
      ),
    }),
  ]);
}
