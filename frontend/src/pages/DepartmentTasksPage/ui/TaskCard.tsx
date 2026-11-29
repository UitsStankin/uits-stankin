import { Select } from '@shared/ui/Controls';
import type { TaskChange } from '@entities/department-task';
import { accountName } from '@shared/lib';
import Markdown from '@shared/ui/Markdown';
import type { DepartmentTask, PersonalTaskStatus, TaskStatus } from '@shared/types/departmentTask.types';

import { allStatuses, statusLabels, taskAppearance, taskPermissions, workStatuses } from '../lib/tasks';

type Props = {
  task: DepartmentTask;
  userId: number | undefined;
  today: string;
  canManage: boolean;
  busy: boolean;
  onChange: (change: TaskChange) => void;
  onEdit: (task: DepartmentTask) => void;
  onDelete: (task: DepartmentTask) => void;
};

const priorityLabels = { LOW: 'Низкий', NORMAL: 'Обычный', HIGH: 'Высокий' } as const;

export function TaskCard({ task, today, userId, canManage, busy, onChange, onEdit, onDelete }: Props) {
  const tone = taskAppearance(task, today);
  const permissions = taskPermissions(task, userId, canManage);
  const done = task.assignees.filter(({ status }) => status === 'DONE').length;

  return (
    <article className="grid gap-3 rounded bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-bold text-text-heading">{task.title}</h2>
        <span className={`rounded-full px-2 py-1 text-sm ${tone.badge}`}>{tone.label}</span>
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
          <button type="button" disabled={busy} className="rounded bg-primary px-3 py-2 text-white disabled:opacity-50"
            onClick={() => onChange({ type: 'claim', id: task.id })}>Взять в работу</button>
        )}
        {permissions.personalStatus && (
          <label className="grid gap-1 text-sm">
            Мой статус
            <Select disabled={busy} value={permissions.personalStatus}
              onChange={(event) => onChange({ type: 'my-status', id: task.id, status: event.target.value as PersonalTaskStatus })}>
              {workStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
            </Select>
          </label>
        )}
        {permissions.canChangeStatus && (
          <label className="grid gap-1 text-sm">
            Общий статус
            <Select disabled={busy} value={task.status}
              onChange={(event) => onChange({ type: 'status', id: task.id, status: event.target.value as TaskStatus })}>
              {(permissions.canEdit ? allStatuses : workStatuses).map((status) =>
                <option key={status} value={status}>{statusLabels[status]}</option>)}
            </Select>
          </label>
        )}
        {permissions.canEdit && (
          <>
            <button type="button" disabled={busy} className="rounded border px-3 py-2" onClick={() => onEdit(task)}>Изменить</button>
            <button type="button" disabled={busy} className="rounded border px-3 py-2 text-danger" onClick={() => onDelete(task)}>Удалить</button>
          </>
        )}
      </div>
    </article>
  );
}
