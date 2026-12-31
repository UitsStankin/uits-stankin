import { useState } from 'react';
import { Input, Select } from '@shared/ui/Controls';
import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import { DateInput } from '@shared/ui/DateInput';
import { accountName } from '@shared/lib';
import type { UserDirectoryEntry } from '@shared/types';
import type { TaskFilters as Filters, TaskStatus } from '@shared/types/departmentTask.types';

import { allStatuses, statusLabels } from '../lib/tasks';

const checkbox = 'size-4 rounded border-gray-300 text-primary focus:ring-primary';

export function TaskFilters({ filters, staff, onChange }: {
  filters: Filters;
  staff: readonly UserDirectoryEntry[];
  onChange: (filters: Filters) => void;
}) {
  const [resetCount, setResetCount] = useState(0);
  return (
    <form key={JSON.stringify([filters, resetCount])} className="grid gap-3 rounded bg-white p-4 sm:grid-cols-2 xl:grid-cols-4"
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
      <label className="grid gap-1 text-base font-bold text-text-heading">Название задачи<Input name="q" type="search" defaultValue={filters.q} /></label>
      <label className="grid gap-1 text-base font-bold text-text-heading">Статус
        <Select name="status" defaultValue={filters.status ?? ''}>
          <option value="">Все статусы</option>
          {allStatuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}
        </Select>
      </label>
      <label className="grid gap-1 text-base font-bold text-text-heading">Исполнитель
        <Select name="assigneeId" defaultValue={filters.assigneeId ?? ''}>
          <option value="">Все сотрудники</option>
          {staff.map((person) => <option value={person.id} key={person.id}>{accountName(person)}</option>)}
        </Select>
      </label>
      <div className="grid gap-1"><label htmlFor="task-from" className="text-base font-bold text-text-heading">Период с</label>
            <DateInput id="task-from" name="from" defaultValue={filters.from} /></div>
      <div className="grid gap-1"><label htmlFor="task-to" className="text-base font-bold text-text-heading">Период по</label>
            <DateInput id="task-to" name="to" defaultValue={filters.to} /></div>
      <div className="flex flex-col justify-center gap-2">
        <label className="flex items-center gap-2 text-base text-text-default"><input type="checkbox" className={checkbox} name="mine" defaultChecked={filters.mine} /> Мои задачи</label>
        <label className="flex items-center gap-2 text-base text-text-default"><input type="checkbox" className={checkbox} name="archived" defaultChecked={filters.archived} /> Показать архивные</label>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <button type="submit" className={primaryButton}>Найти</button>
        <button type="button" className={secondaryButton} onClick={() => { setResetCount(resetCount + 1); onChange({}); }}>Сбросить</button>
      </div>
    </form>
  );
}
