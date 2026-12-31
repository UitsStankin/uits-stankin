import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';

import { accountName, errorId } from '@shared/lib';
import { Input, Select, Textarea } from '@shared/ui/Controls';
import { DateInput } from '@shared/ui/DateInput';
import { FormButtons } from '@shared/ui/FormButtons';
import { FieldShell } from '@shared/ui/FormFields';
import type { UserDirectoryEntry } from '@shared/types';
import type { DepartmentTask, TaskInput, TaskPriority, TaskScope } from '@shared/types/departmentTask.types';

import type { useTaskEditor } from '../model/useTaskEditor';

type Props = {
  task: DepartmentTask | null;
  state: ReturnType<typeof useTaskEditor>;
  staff: readonly UserDirectoryEntry[];
  directoryIssue: string | null;
  loadingDirectory: boolean;
  error: string | null;
  fieldErrors: Record<string, string[]> | null;
  busy: boolean;
  onRetryDirectory: () => void;
  onSave: (input: TaskInput) => void;
  onCancel: () => void;
};

export function TaskForm({
  task, state, staff, directoryIssue, loadingDirectory, error, fieldErrors, busy, onRetryDirectory, onSave, onCancel,
}: Props) {
  const { draft, change } = state;
  const staffIds = new Set(staff.map(({ id }) => id));
  const existing = new Map(task?.assignees.map((person) => [person.userId, person]));
  const choices = [...staff, ...draft.assigneeIds.filter((id) => !staffIds.has(id)).map((id) => ({
    id, firstName: existing.get(id)?.firstName ?? null, lastName: existing.get(id)?.lastName ?? null,
  }))];

  function selectPerson(id: number, selected: boolean) {
    change('assigneeIds', selected ? [...draft.assigneeIds, id] : draft.assigneeIds.filter((value) => value !== id));
  }

  const errorOf = (field: keyof TaskInput) => state.errors[field] ?? fieldErrors?.[field]?.join(' ');

  /** Подпись, ошибка и связь с ней — одинаковые у всех полей формы. */
  function field(name: keyof TaskInput, id: string) {
    const message = errorOf(name);
    return {
      shell: { id, error: message },
      input: { id, 'aria-invalid': message !== undefined, 'aria-describedby': message && errorId(id) },
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    let isReady = false;
    flushSync(() => { isReady = state.check(); });
    if (isReady) onSave(state.payload);
    else form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  const title = field('title', 'task-title');
  const description = field('description', 'task-description');
  const start = field('startDate', 'task-start');
  const due = field('dueDate', 'task-due');
  const audience = field('audienceLabel', 'task-audience');
  const assigneesError = errorOf('assigneeIds');

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
        <FieldShell {...title.shell} label="Название" isRequired>
          <Input {...title.input} aria-required maxLength={255} value={draft.title} onChange={(event) => change('title', event.target.value)} />
        </FieldShell>
        <FieldShell {...description.shell} label="Описание">
          <Textarea {...description.input} rows={4} value={draft.description ?? ''} onChange={(event) => change('description', event.target.value)} />
        </FieldShell>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldShell {...start.shell} label="Дата начала" isRequired>
            <DateInput {...start.input} aria-required value={draft.startDate} onValueChange={(value) => change('startDate', value)} />
          </FieldShell>
          <FieldShell {...due.shell} label="Срок" isRequired>
            <DateInput {...due.input} aria-required value={draft.dueDate} onValueChange={(value) => change('dueDate', value)} />
          </FieldShell>
        </div>
        <FieldShell id="task-priority" label="Приоритет">
          <Select id="task-priority" value={draft.priority} onChange={(event) => change('priority', event.target.value as TaskPriority)}>
            <option value="LOW">Низкий</option>
            <option value="NORMAL">Обычный</option>
            <option value="HIGH">Высокий</option>
          </Select>
        </FieldShell>
        <FieldShell id="task-scope" label="Кому назначить">
          <Select id="task-scope" value={draft.targetScope} onChange={(event) => change('targetScope', event.target.value as TaskScope)}>
            <option value="CUSTOM">Выбрать сотрудников</option>
            <option value="ALL_STAFF">Все сотрудники</option>
            <option value="ALL_TEACHERS">Все преподаватели</option>
          </Select>
        </FieldShell>
        <FieldShell {...audience.shell} label="Название группы исполнителей">
          <Input {...audience.input} maxLength={150} value={draft.audienceLabel ?? ''} onChange={(event) => change('audienceLabel', event.target.value)} />
        </FieldShell>
        {draft.targetScope === 'CUSTOM' && (
          <fieldset className="flex min-w-0 flex-col gap-1.5">
            <legend className="mb-1.5 text-base font-bold text-text-heading">Исполнители</legend>
            {loadingDirectory && <p role="status" className="text-sm text-text-muted">Загружаем справочник сотрудников…</p>}
            {directoryIssue && (
              <div role="alert" className="text-sm text-danger">
                <p>{directoryIssue}</p>
                <button type="button" className="underline" onClick={onRetryDirectory}>Повторить загрузку</button>
              </div>
            )}
            {choices.length > 0 && (
              <div className="flex max-h-60 flex-col gap-2 overflow-y-auto rounded border border-gray-300 p-3">
                {choices.map((person) => (
                  <label key={person.id} className="flex items-center gap-2 text-base text-text-default">
                    <input type="checkbox" className="size-4 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={draft.assigneeIds.includes(person.id)}
                      onChange={(event) => selectPerson(person.id, event.target.checked)} />
                    {accountName(person)}
                  </label>
                ))}
              </div>
            )}
            {assigneesError && <p role="alert" className="text-sm text-danger">{assigneesError}</p>}
          </fieldset>
        )}
      </fieldset>
      <FormButtons submitLabel="Сохранить задачу" error={error} isPending={busy} onCancel={onCancel} />
    </form>
  );
}
