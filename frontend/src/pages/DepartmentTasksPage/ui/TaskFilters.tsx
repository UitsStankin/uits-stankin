import { useState } from 'react';
import { Input, Select } from '@shared/ui/Controls';
import { Button } from '@shared/ui/Button';
import { Checkbox } from '@shared/ui/Checkbox';
import { DateInput } from '@shared/ui/DateInput';
import { fieldLabel } from '@shared/ui/FormFields';
import { Picker } from '@shared/ui/Picker';
import { accountName, cn } from '@shared/lib';
import type { UserDirectoryEntry } from '@shared/types';
import type { TaskFilters as Filters, TaskStatus } from '@shared/types/departmentTask.types';

import { allStatuses, statusLabels } from '../lib/tasks';

const labelClass = cn('grid gap-1.5', fieldLabel);

export function TaskFilters({ filters, staff, onChange }: {
  filters: Filters;
  staff: readonly UserDirectoryEntry[];
  onChange: (filters: Filters) => void;
}) {
  const [resetCount, setResetCount] = useState(0);
  return (
    <form key={JSON.stringify([filters, resetCount])} className="panel flex flex-col gap-4 p-5"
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className={labelClass}>
          Название задачи
          <Input name="q" type="search" defaultValue={filters.q} />
        </label>
        <label className={labelClass}>
          Статус
          <Select name="status" defaultValue={filters.status ?? ''}>
            <option value="">Все статусы</option>
            {allStatuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}
          </Select>
        </label>
        <AssigneePicker staff={staff} initialId={filters.assigneeId ?? null} />
        <div className="grid gap-1.5">
          <label htmlFor="task-from" className={fieldLabel}>Период с</label>
          <DateInput id="task-from" name="from" defaultValue={filters.from} />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="task-to" className={fieldLabel}>Период по</label>
          <DateInput id="task-to" name="to" defaultValue={filters.to} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <Checkbox name="mine" defaultChecked={filters.mine}>Мои задачи</Checkbox>
          <Checkbox name="archived" defaultChecked={filters.archived}>Показать архивные</Checkbox>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => { setResetCount(resetCount + 1); onChange({}); }}>Сбросить</Button>
          <Button type="submit" variant="primary">Найти</Button>
        </div>
      </div>
    </form>
  );
}

function AssigneePicker({ staff, initialId }: { staff: readonly UserDirectoryEntry[]; initialId: number | null }) {
  const [selected, setSelected] = useState(initialId);
  const options = [
    { value: null, label: 'Все сотрудники' },
    ...staff.map((person) => ({ value: person.id, label: accountName(person) })),
  ];

  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor="task-assignee" className={fieldLabel}>Исполнитель</label>
      <Picker
        id="task-assignee"
        listLabel="Исполнитель"
        options={options}
        selected={[selected]}
        onPick={setSelected}
        text={options.find(({ value }) => value === selected)?.label ?? `Сотрудник №${String(selected)}`}
      />
      <input type="hidden" name="assigneeId" value={selected ?? ''} />
    </div>
  );
}
