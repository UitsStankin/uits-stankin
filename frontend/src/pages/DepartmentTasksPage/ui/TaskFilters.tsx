import { accountName } from '@shared/lib';
import type { UserDirectoryEntry } from '@shared/types';
import type { TaskFilters as Filters, TaskStatus } from '@shared/types/departmentTask.types';

import { allStatuses, statusLabels } from '../lib/tasks';

export function TaskFilters({ filters, staff, onChange }: {
  filters: Filters;
  staff: readonly UserDirectoryEntry[];
  onChange: (filters: Filters) => void;
}) {
  return (
    <form key={JSON.stringify(filters)} className="grid gap-3 rounded bg-white p-4 sm:grid-cols-2 xl:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const field = (name: string) => String(data.get(name) ?? '').trim();
        const status = field('status');
        const assigneeId = Number(field('assigneeId'));
        onChange({
          q: field('q') || undefined,
          status: status ? status as TaskStatus : undefined,
          mine: data.has('mine') || undefined,
          archived: data.has('archived') || undefined,
          assigneeId: assigneeId || undefined,
          from: field('from') || undefined,
          to: field('to') || undefined,
        });
      }}>
      <label className="grid gap-1">Название задачи<input name="q" type="search" defaultValue={filters.q} /></label>
      <label className="grid gap-1">Статус
        <select name="status" defaultValue={filters.status ?? ''}>
          <option value="">Все статусы</option>
          {allStatuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}
        </select>
      </label>
      <label className="grid gap-1">Исполнитель
        <select name="assigneeId" defaultValue={filters.assigneeId ?? ''}>
          <option value="">Все сотрудники</option>
          {staff.map((person) => <option value={person.id} key={person.id}>{accountName(person)}</option>)}
        </select>
      </label>
      <label className="grid gap-1">Период с<input type="date" name="from" defaultValue={filters.from} /></label>
      <label className="grid gap-1">Период по<input type="date" name="to" defaultValue={filters.to} /></label>
      <div className="flex flex-col justify-center gap-2">
        <label><input type="checkbox" name="mine" defaultChecked={filters.mine} /> Мои задачи</label>
        <label><input type="checkbox" name="archived" defaultChecked={filters.archived} /> Показать архивные</label>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <button type="submit" className="rounded bg-primary px-3 py-2 text-white">Найти</button>
        <button type="button" className="rounded border px-3 py-2" onClick={() => onChange({})}>Сбросить</button>
      </div>
    </form>
  );
}
