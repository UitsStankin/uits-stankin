import { Input, Select, Textarea } from '@shared/ui/Controls';
import { DateInput } from '@shared/ui/DateInput';
import { accountName } from '@shared/lib';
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
};

export function TaskForm({
  task, state, staff, directoryIssue, loadingDirectory, error, fieldErrors, busy, onRetryDirectory, onSave,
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

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (state.canSave && !busy) onSave(state.payload);
    }}>
      {error && <p role="alert" className="mb-3 text-danger">{error}</p>}
      <fieldset disabled={busy} className="grid gap-4">
        <label className="grid gap-1">Название
          <Input required maxLength={255} value={draft.title} onChange={(event) => change('title', event.target.value)} />
          <FieldError messages={fieldErrors?.title} />
        </label>
        <label className="grid gap-1">Описание
          <Textarea rows={4} value={draft.description ?? ''} onChange={(event) => change('description', event.target.value)} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1"><label htmlFor="task-start">Дата начала</label>
            <DateInput id="task-start" required value={draft.startDate} onValueChange={(value) => change('startDate', value)} />
            <FieldError messages={fieldErrors?.startDate} />
          </div>
          <div className="grid gap-1"><label htmlFor="task-due">Срок</label>
            <DateInput id="task-due" required value={draft.dueDate} onValueChange={(value) => change('dueDate', value)} />
            <FieldError messages={fieldErrors?.dueDate ?? (state.dateError ? [state.dateError] : undefined)} />
          </div>
        </div>
        <label className="grid gap-1">Приоритет
          <Select value={draft.priority} onChange={(event) => change('priority', event.target.value as TaskPriority)}>
            <option value="LOW">Низкий</option>
            <option value="NORMAL">Обычный</option>
            <option value="HIGH">Высокий</option>
          </Select>
        </label>
        <label className="grid gap-1">Кому назначить
          <Select value={draft.targetScope} onChange={(event) => change('targetScope', event.target.value as TaskScope)}>
            <option value="CUSTOM">Выбрать сотрудников</option>
            <option value="ALL_STAFF">Все сотрудники</option>
            <option value="ALL_TEACHERS">Все преподаватели</option>
          </Select>
        </label>
        <label className="grid gap-1">Название группы исполнителей
          <Input maxLength={150} value={draft.audienceLabel ?? ''} onChange={(event) => change('audienceLabel', event.target.value)} />
          <FieldError messages={fieldErrors?.audienceLabel} />
        </label>
        {draft.targetScope === 'CUSTOM' && (
          <fieldset className="grid gap-2">
            <legend className="font-semibold">Исполнители</legend>
            {loadingDirectory && <p role="status">Загружаем справочник сотрудников…</p>}
            {directoryIssue && (
              <div role="alert">
                <p>{directoryIssue}</p>
                <button type="button" className="underline" onClick={onRetryDirectory}>Повторить загрузку</button>
              </div>
            )}
            {choices.length > 0 && (
              <div className="grid max-h-48 gap-1 overflow-y-auto rounded border border-default p-2">
                {choices.map((person) => (
                  <label key={person.id} className="flex items-center gap-2">
                    <input type="checkbox" checked={draft.assigneeIds.includes(person.id)}
                      onChange={(event) => selectPerson(person.id, event.target.checked)} />
                    {accountName(person)}
                  </label>
                ))}
              </div>
            )}
            <FieldError messages={fieldErrors?.assigneeIds} />
          </fieldset>
        )}
        <button type="submit" disabled={!state.canSave} className="justify-self-start rounded bg-primary px-4 py-2 font-bold text-white disabled:opacity-50">
          {busy ? 'Сохраняем…' : 'Сохранить задачу'}
        </button>
      </fieldset>
    </form>
  );
}

function FieldError({ messages }: { messages?: readonly string[] }) {
  return messages?.length ? <span role="alert" className="text-sm text-danger">{messages.join(' ')}</span> : null;
}
