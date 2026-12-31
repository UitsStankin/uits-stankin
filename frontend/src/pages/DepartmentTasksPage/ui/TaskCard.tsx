import type { TaskChange } from '@entities/department-task';
import { accountName } from '@shared/lib';
import { dangerButton, primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import Markdown from '@shared/ui/Markdown';
import type { DepartmentTask } from '@shared/types/departmentTask.types';

import { allStatuses, isOverdue, statusLabels, taskPermissions, taskTones, workStatuses } from '../lib/tasks';
import { StatusSelect } from './StatusSelect';

type Props = {
  task: DepartmentTask;
  userId: number | undefined;
  today: string;
  canManage: boolean;
  busy: boolean;
  onChange: (change: TaskChange) => Promise<void>;
  onEdit: (task: DepartmentTask) => void;
  onDelete: (task: DepartmentTask) => void;
};

const priorityLabels = { LOW: 'Низкий', NORMAL: 'Обычный', HIGH: 'Высокий' } as const;

export function TaskCard({ task, today, userId, canManage, busy, onChange, onEdit, onDelete }: Props) {
  const permissions = taskPermissions(task, userId, canManage);
  const done = task.assignees.filter(({ status }) => status === 'DONE').length;

  return (
    <article className="grid grid-cols-[minmax(0,1fr)] gap-3 break-words rounded bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 text-h5 text-text-heading">{task.title}</h2>
        <span className="flex flex-wrap gap-1">
          {isOverdue(task, today) && <Badge {...taskTones.overdue} />}
          <Badge {...taskTones[task.status]} />
        </span>
      </div>
      <p className="text-sm">
        <time dateTime={task.startDate}>{task.startDate.split('-').reverse().join('.')}</time>
        {' — '}
        <time dateTime={task.dueDate}>{task.dueDate.split('-').reverse().join('.')}</time>
        {' · Приоритет '}{priorityLabels[task.priority].toLowerCase()}
      </p>
      {task.description && <Markdown text={task.description} />}
      {task.audienceLabel && <span className="w-fit rounded-full bg-secondary px-3 py-1 text-sm">{task.audienceLabel}</span>}
      {task.assignees.length > 0 && <details className="text-sm">
        <summary className="cursor-pointer">Исполнители · {done}/{task.assignees.length} выполнено</summary>
        <ul className="mt-2 grid gap-1">
          {task.assignees.map((person) => (
            <li key={person.userId}>
              {accountName({ ...person, id: person.userId })} · {statusLabels[person.status]}
            </li>
          ))}
        </ul>
      </details>}
      <div className="flex flex-wrap items-end gap-3">
        {permissions.canClaim && (
          <button type="button" disabled={busy} className={primaryButton}
            onClick={() => void onChange({ type: 'claim', id: task.id })}>Взять в работу</button>
        )}
        {permissions.personalStatus && (
          <StatusSelect label="Мой статус" value={permissions.personalStatus} options={workStatuses} isBusy={busy}
            onCommit={(status) => onChange({ type: 'my-status', id: task.id, status })} />
        )}
        {permissions.canChangeStatus && (
          <StatusSelect label="Общий статус" value={task.status} options={permissions.canEdit ? allStatuses : workStatuses}
            isBusy={busy} onCommit={(status) => onChange({ type: 'status', id: task.id, status })} />
        )}
        {permissions.canEdit && (
          <>
            <button type="button" disabled={busy} className={secondaryButton} onClick={() => onEdit(task)}>Изменить</button>
            <button type="button" disabled={busy} className={dangerButton} onClick={() => onDelete(task)}>Удалить</button>
          </>
        )}
      </div>
    </article>
  );
}

function Badge({ label, badge }: { label: string; badge: string }) {
  return <span className={`rounded-full px-2 py-1 text-sm ${badge}`}>{label}</span>;
}
