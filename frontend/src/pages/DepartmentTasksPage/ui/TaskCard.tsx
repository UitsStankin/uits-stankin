import { ChevronRight, Pencil, Trash2 } from 'lucide-react';

import type { TaskChange } from '@entities/department-task';
import { accountName } from '@shared/lib';
import type { DepartmentTask } from '@shared/types/departmentTask.types';
import { Button } from '@shared/ui/Button';
import Markdown from '@shared/ui/Markdown';
import { cardText } from '@shared/ui/richTextClass';
import { RowMenu } from '@shared/ui/RowMenu';
import { Tag } from '@shared/ui/Tag';

import { allStatuses, isOverdue, statusLabels, taskPermissions, taskTones, workStatuses } from '../lib/tasks';
import { StatusSelect } from './StatusSelect';
import { taskGrid } from './taskGrid';

type Props = {
  task: DepartmentTask;
  userId: number | undefined;
  today: string;
  canManage: boolean;
  busy: boolean;
  isExpanded?: boolean;
  onChange: (change: TaskChange) => Promise<void>;
  onEdit: (task: DepartmentTask) => void;
  onDelete: (task: DepartmentTask) => void;
};

const priorityLabels = { LOW: 'Низкий', NORMAL: 'Обычный', HIGH: 'Высокий' } as const;
const dateLabel = (iso: string) => iso.split('-').reverse().join('.');

export function TaskCard({
  task,
  today,
  userId,
  canManage,
  busy,
  isExpanded = false,
  onChange,
  onEdit,
  onDelete,
}: Props) {
  const permissions = taskPermissions(task, userId, canManage);
  const done = task.assignees.filter(({ status }) => status === 'DONE').length;
  const hasDetails = Boolean(task.description) || task.assignees.length > 0;

  return (
    <article className="@container rounded-none break-words">
      <div className={`relative items-start ${taskGrid}`}>
        <div className="col-span-2 flex min-w-0 flex-col gap-1.5 @min-[56rem]:col-span-1">
          <h2 className="pr-10 text-h5 text-text-heading @min-[56rem]:pr-0">{task.title}</h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
            <span>{priorityLabels[task.priority]} приоритет</span>
            {task.assignees.length > 0 && (
              <span>{`Выполнили ${String(done)} из ${String(task.assignees.length)}`}</span>
            )}
            {task.audienceLabel && <Tag>{task.audienceLabel}</Tag>}
          </p>
          {hasDetails && (
            <details className="group" open={isExpanded}>
              <summary className="flex w-fit list-none items-center gap-1 rounded text-sm font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
                <ChevronRight
                  aria-hidden
                  className="size-4 transition-transform duration-120 group-open:rotate-90"
                />
                Подробнее
              </summary>
              <div className="flex flex-col gap-3 pt-2 pb-1">
                {task.description && <Markdown text={task.description} className={cardText} />}
                {task.assignees.length > 0 && (
                  <ul aria-label="Исполнители" className="flex flex-col gap-1 text-sm">
                    {task.assignees.map((person) => (
                      <li key={person.userId}>
                        {accountName({ ...person, id: person.userId })}:{' '}
                        {statusLabels[person.status].toLowerCase()}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          )}
        </div>

        <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm @min-[56rem]:col-span-1 @min-[56rem]:flex-col @min-[56rem]:items-start">
          <p>
            <time dateTime={task.startDate}>{dateLabel(task.startDate)}</time>
            {' — '}
            <time dateTime={task.dueDate}>{dateLabel(task.dueDate)}</time>
          </p>
          {isOverdue(task, today) && <Tag tone="danger">{taskTones.overdue.label}</Tag>}
        </div>

        <div className="flex min-w-0 flex-col justify-end self-stretch @min-[56rem]:justify-start">
          {permissions.personalStatus ? (
            <StatusSelect
              label="Мой статус"
              value={permissions.personalStatus}
              options={workStatuses}
              isBusy={busy}
              onCommit={(status) => onChange({ type: 'my-status', id: task.id, status })}
            />
          ) : (
            permissions.canClaim && (
              <Button
                disabled={busy}
                className="w-full px-2"
                onClick={() => void onChange({ type: 'claim', id: task.id })}
              >
                Взять в работу
              </Button>
            )
          )}
        </div>

        <div className="min-w-0">
          {permissions.canChangeStatus ? (
            <StatusSelect
              label="Общий статус"
              value={task.status}
              options={permissions.canEdit ? allStatuses : workStatuses}
              isBusy={busy}
              onCommit={(status) => onChange({ type: 'status', id: task.id, status })}
            />
          ) : (
            <div className="flex flex-col gap-1 text-sm">
              <span className="text-text-muted @min-[56rem]:sr-only">Общий статус</span>
              <span className="flex min-h-10 items-center">
                <Tag tone={taskTones[task.status].tag}>{taskTones[task.status].label}</Tag>
              </span>
            </div>
          )}
        </div>

        <div className="absolute -top-1 right-0 @min-[56rem]:static @min-[56rem]:pt-1">
          {permissions.canEdit && (
            <RowMenu
              label={`Действия с задачей «${task.title}»`}
              items={[
                {
                  text: 'Изменить',
                  label: 'Изменить',
                  icon: <Pencil aria-hidden="true" className="size-4" />,
                  onClick: () => onEdit(task),
                  disabled: busy,
                },
                {
                  text: 'Удалить',
                  label: 'Удалить',
                  icon: <Trash2 aria-hidden="true" className="size-4" />,
                  onClick: () => onDelete(task),
                  tone: 'danger',
                  disabled: busy,
                },
              ]}
            />
          )}
        </div>
      </div>
    </article>
  );
}
