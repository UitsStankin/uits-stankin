import type { DepartmentTask } from '@shared/types/departmentTask.types';

import { statusLabels } from '../lib/tasks';

const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const isoDay = (value: number) => new Date(value * 86_400_000).toISOString().slice(0, 10);
const dateLabel = (iso: string) => iso.split('-').reverse().join('.');

export function TaskGantt({ tasks, today }: { tasks: readonly DepartmentTask[]; today: string }) {
  const current = day(today);
  const min = Math.min(current, ...tasks.map((task) => day(task.startDate)));
  const max = Math.max(current, ...tasks.map((task) => day(task.dueDate)));
  const span = max - min + 1;
  const percent = (value: number) => `${String(value / span * 100)}%`;
  const todayOffset = percent(current - min + 0.5);

  return (
    <section aria-label="Диаграмма Ганта" className="overflow-x-auto rounded bg-white p-4">
      <div className="grid min-w-[36rem] grid-cols-[12rem_1fr] gap-x-3 gap-y-2">
        <div className="text-sm font-bold">Задача</div>
        <div className="flex justify-between text-sm text-text-muted">
          <time dateTime={isoDay(min)}>{dateLabel(isoDay(min))}</time>
          <time dateTime={today}>Сегодня, {dateLabel(today)}</time>
          <time dateTime={isoDay(max)}>{dateLabel(isoDay(max))}</time>
        </div>
        {tasks.map((task) => (
          <div key={task.id} className="col-span-2 grid grid-cols-subgrid items-center">
            <span className="py-1 text-sm">{task.title}</span>
            <div className="relative h-7 overflow-hidden rounded bg-light">
              <div className="absolute inset-y-0 z-10 w-0.5 bg-danger" style={{ left: todayOffset }} aria-hidden="true" />
              <div
                className="absolute inset-y-1 min-w-1 rounded bg-primary"
                role="img"
                aria-label={`${dateLabel(task.startDate)} — ${dateLabel(task.dueDate)}, ${statusLabels[task.status]}`}
                title={`${dateLabel(task.startDate)} — ${dateLabel(task.dueDate)}`}
                style={{
                  left: percent(day(task.startDate) - min),
                  width: percent(day(task.dueDate) - day(task.startDate) + 1),
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
