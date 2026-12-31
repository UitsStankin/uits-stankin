import type { DepartmentTask } from '@shared/types/departmentTask.types';
import { isOverdue, taskTones } from '../lib/tasks';

const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const dateLabel = (iso: string) => iso.split('-').reverse().join('.');
const axisDate = (value: number) => dateLabel(new Date(value * 86_400_000).toISOString().slice(0, 10));

export function TaskGantt({ tasks, today, onSelect }: {
  tasks: readonly DepartmentTask[];
  today: string;
  onSelect: (task: DepartmentTask) => void;
}) {
  const current = day(today);
  const min = Math.min(current, ...tasks.map((task) => day(task.startDate)));
  const max = Math.max(current, ...tasks.map((task) => day(task.dueDate)));
  const span = max - min + 1;
  const percent = (offset: number) => String(offset / span * 100) + '%';
  const todayOffset = percent(current - min + 0.5);
  const gridStep = span <= 21 ? 1 : 7 * Math.ceil(span / 140);
  return (
    <section aria-label="Диаграмма Ганта" className="min-w-0 rounded-xl border border-default bg-white p-4">
      <div className="mb-4 flex flex-wrap gap-3 text-sm" aria-label="Условные обозначения">
        {Object.values(taskTones).map(({ label, bar }) => <span key={label} className="inline-flex items-center gap-1">
          <i aria-hidden="true" className={`size-2 rounded-full ${bar}`} />{label}</span>)}
        <span>◆ Веха</span>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[38rem] grid-cols-[12rem_minmax(0,1fr)] gap-x-3">
          <span className="self-end font-semibold">Задача</span>
          <div className="relative pt-6 text-sm tabular-nums">
            <span className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-semibold text-danger"
              style={{ left: `clamp(6em, ${todayOffset}, calc(100% - 6em))` }}>Сегодня, {dateLabel(today)}</span>
            <div className="flex justify-between"><span>{axisDate(min)}</span><span>{axisDate(max)}</span></div>
          </div>
          <div className="relative col-span-2 grid grid-cols-subgrid">
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-[12.75rem]"
              style={{ backgroundImage: 'linear-gradient(to right, #dde3ec 1px, transparent 1px)', backgroundSize: percent(gridStep) + ' 100%' }}>
              <div className="absolute inset-y-0 z-10 w-px bg-danger" style={{ left: todayOffset }} />
            </div>
            {tasks.map((task) => {
              const isLate = isOverdue(task, today);
              const tone = isLate ? taskTones.overdue : taskTones[task.status];
              const milestone = task.startDate === task.dueDate;
              const dates = milestone ? dateLabel(task.startDate) : dateLabel(task.startDate) + ' — ' + dateLabel(task.dueDate);
              const done = task.assignees.filter(({ status }) => status === 'DONE').length;
              const total = task.assignees.length;
              const title = [dates, isLate && taskTones.overdue.label, taskTones[task.status].label, total > 0 && `Выполнено: ${done}/${total}`].filter(Boolean).join(', ');
              return <button type="button" key={task.id} onClick={() => onSelect(task)} title={title}
                className="relative col-span-2 grid grid-cols-subgrid items-center border-t border-default text-left hover:bg-primary/5">
                <span className="grid min-w-0 grid-cols-[minmax(0,1fr)] justify-items-start gap-1 break-words py-2 text-sm">
                  {task.title}
                  {milestone && <time dateTime={task.startDate}>{dates}</time>}
                  {isLate && <span className={`rounded-full px-2 ${tone.badge}`}>{tone.label}</span>}
                </span>
                <span className="relative h-8" role="img" aria-label={title}>
                  {milestone ? <span className="absolute top-2 -translate-x-1/2" style={{ left: percent(day(task.startDate) - min + 0.5) }}>
                    <i className={`block size-3 rotate-45 ${tone.bar}`} /></span> :
                    <span className={`absolute inset-y-2 overflow-hidden rounded ${tone.bar}`} style={{
                      left: percent(day(task.startDate) - min), width: percent(day(task.dueDate) - day(task.startDate) + 1),
                    }}>
                      {total > 0 && <i className="block h-full bg-black/25" style={{ width: String(done / total * 100) + '%' }} />}
                    </span>}
                </span>
              </button>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
