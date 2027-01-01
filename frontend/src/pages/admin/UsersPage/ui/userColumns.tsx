import { KeyRound, LogOut, Pencil } from 'lucide-react';

import { formatShortDate, formatShortDateTime } from '@shared/lib';
import type { AdminUser } from '@shared/types';
import { adminColumns } from '@shared/ui/DataTable/model/adminTable';
import { RowAction } from '@shared/ui/RowAction';
import { RowMenu } from '@shared/ui/RowMenu';
import { Tag } from '@shared/ui/Tag';

const column = adminColumns<AdminUser>();

/** Роли словами, в порядке убывания прав. Без ролей — «пользователь». */
function roleLabels(user: AdminUser): string[] {
  const labels = [
    user.superuser && 'Администратор',
    user.moderator && 'Модератор',
    user.teacher && 'Преподаватель',
  ].filter((label): label is string => typeof label === 'string');

  return labels.length > 0 ? labels : ['Пользователь'];
}

function fullName(user: AdminUser): string | null {
  const name = [user.lastName, user.firstName].filter(Boolean).join(' ');

  return name === '' ? null : name;
}

/**
 * Колонки таблицы учёток. Функция, а не константа: в колонке действий
 * обработчики. Чистая — только описание.
 *
 * Кнопки удаления нет и не будет: контракт её не предусматривает,
 * доступ закрывают блокировкой в форме правки (docs/API.md).
 */
export function userColumns({
  currentUserId,
  onEdit,
  onResetPassword,
  onTerminate,
}: {
  currentUserId: number | null;
  onEdit: (user: AdminUser) => void;
  onResetPassword: (user: AdminUser) => void;
  onTerminate: (user: AdminUser) => void;
}) {
  return column.columns([
    column.accessor('username', {
      header: 'Учётная запись',
      cell: ({ row }) => {
        const user = row.original;
        const name = fullName(user);

        return (
          <div className="flex flex-col">
            <span className="font-medium text-text-heading">
              {user.username}
              {user.id === currentUserId && (
                <span className="font-normal text-text-muted"> (вы)</span>
              )}
            </span>
            <span className="text-sm text-text-muted">{name ?? 'ФИО не заполнено'}</span>
          </div>
        );
      },
    }),

    column.accessor('email', {
      meta: { width: 12 },
      header: 'Почта',
      enableSorting: false,
      cell: ({ getValue }) => {
        const email = getValue();
        if (!email) return <span className="text-text-muted">не заполнена</span>;

        const at = email.lastIndexOf('@');
        return <>{email.slice(0, at)}<wbr />{email.slice(at)}</>;
      },
    }),

    column.display({
      id: 'roles',
      meta: { width: 9.5 },
      header: 'Роли',
      cell: ({ row }) => roleLabels(row.original).join(', '),
    }),

    column.accessor('active', {
      meta: { width: 9, phone: 'plain' },
      header: 'Состояние',
      enableSorting: false,
      // Словами, а не цветом: заблокирована учётка или нет — то, ради чего
      // в этот раздел приходят.
      cell: ({ getValue }) =>
        getValue() ? (
          <Tag tone="success">Действует</Tag>
        ) : (
          <Tag tone="danger">Заблокирована</Tag>
        ),
    }),

    column.accessor('lastLogin', {
      meta: { width: 8 },
      header: 'Последний вход',
      enableSorting: false,
      cell: ({ getValue }) => {
        const value = getValue();
        if (value === null) return 'ни разу';

        const [date, time] = (formatShortDateTime(value) ?? '—').split(', ');
        return (
          <span className="flex flex-col cards:flex-row cards:gap-1.5">
            <span>{date}</span>
            {time && <span className="text-sm text-text-muted">{time}</span>}
          </span>
        );
      },
    }),

    column.accessor('dateJoined', {
      meta: { width: 7 },
      header: 'Заведена',
      cell: ({ getValue }) => (
        <span className="whitespace-nowrap">{formatShortDate(getValue()) ?? '—'}</span>
      ),
    }),

    column.display({
      id: 'actions',
      meta: { width: 6.5 },
      header: 'Действия',
      cell: ({ row }) => {
        const { username } = row.original;

        return (
          <div className="flex justify-end gap-1">
            <RowAction
              label={`Править учётную запись «${username}»`}
              onClick={() => onEdit(row.original)}
              icon={<Pencil aria-hidden="true" className="size-4" />}
            />

            <RowMenu
              label={`Ещё действия: «${username}»`}
              items={[
                {
                  text: 'Сменить пароль',
                  label: `Сменить пароль учётной записи «${username}»`,
                  icon: <KeyRound aria-hidden="true" className="size-4" />,
                  onClick: () => onResetPassword(row.original),
                },
                {
                  text: 'Завершить сеансы',
                  label: `Завершить сеансы учётной записи «${username}»`,
                  icon: <LogOut aria-hidden="true" className="size-4" />,
                  onClick: () => onTerminate(row.original),
                  tone: 'danger',
                },
              ]}
            />
          </div>
        );
      },
    }),
  ]);
}
