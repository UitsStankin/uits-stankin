import type { DepartmentTask } from '@shared/types/departmentTask.types';
import { cn } from '@shared/lib';
import { Tag } from '@shared/ui/Tag';

import { dayNumber, ganttScale } from '../lib/ganttScale';
import { isOverdue, taskDates, taskTones } from '../lib/tasks';

const toneOf = (task: DepartmentTask, today: string) => (isOverdue(task, today) ? 'overdue' : task.status);
const isOneDay = ({ startDate, dueDate }: DepartmentTask) => startDate === dueDate;

export function TaskGantt({ tasks, today, onSelect }: {
  tasks: readonly DepartmentTask[];
  today: string;
  onSelect: (task: DepartmentTask) => void;
}) {
  const scale = ganttScale(tasks, today);
  const percent = (days: number) => `${String((days / scale.span) * 100)}%`;
  const todayOffset = percent(scale.today + 0.5);
  const usedTones = new Set(tasks.map((task) => toneOf(task, today)));

  return (
    <section aria-label="Диаграмма Ганта" className="panel @container min-w-0 p-4">
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Условные обозначения">
        {Object.entries(taskTones).filter(([name]) => usedTones.has(name as ReturnType<typeof toneOf>)).map(
          ([name, { label, bar }]) => (
            <span key={name} className="inline-flex items-center gap-1.5">
              <i aria-hidden="true" className={cn('size-2 rounded-full', bar)} />
              {label}
            </span>
          ),
        )}
        {tasks.some(isOneDay) && (
          <span className="inline-flex items-center gap-1.5">
            <i aria-hidden="true" className="size-2 rotate-45 bg-gray-500" />
            Срок в один день
          </span>
        )}
      </div>

      <div className="grid grid-cols-[12rem_minmax(0,1fr)] gap-x-3 cards:grid-cols-[minmax(0,1fr)]">
        <span className="self-end pb-1.5 text-sm font-medium text-text-muted cards:hidden">Задача</span>
        <div aria-hidden="true" className="relative h-12 text-sm tabular-nums">
          <span
            className="absolute top-0 -translate-x-1/2 font-medium whitespace-nowrap text-danger"
            style={{ left: `clamp(5em, ${todayOffset}, calc(100% - 5em))` }}
          >
            Сегодня, {taskDates({ startDate: today, dueDate: today })}
          </span>
          {scale.ticks.filter(({ isWide }) => isWide).map(({ offset, label, isNarrow }) => (
            <span
              key={offset}
              className={cn('absolute bottom-1.5 text-text-muted', !isNarrow && 'cards:hidden')}
              style={{ left: `min(${percent(offset)}, calc(100% - 2.75em))` }}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="relative col-span-full grid grid-cols-subgrid">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-[12.75rem] cards:left-0">
            {scale.ticks.map(({ offset, isNarrow }) => (
              <i
                key={offset}
                className={cn('absolute inset-y-0 w-px bg-default', !isNarrow && 'cards:hidden')}
                style={{ left: percent(offset) }}
              />
            ))}
            <i className="absolute inset-y-0 z-10 w-px bg-danger" style={{ left: todayOffset }} />
          </div>

          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              tone={taskTones[toneOf(task, today)]}
              left={dayNumber(task.startDate) - scale.start}
              percent={percent}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TaskRow({ task, tone, left, percent, onSelect }: {
  task: DepartmentTask;
  tone: (typeof taskTones)[keyof typeof taskTones];
  left: number;
  percent: (days: number) => string;
  onSelect: (task: DepartmentTask) => void;
}) {
  const isLate = tone === taskTones.overdue;
  const done = task.assignees.filter(({ status }) => status === 'DONE').length;
  const total = task.assignees.length;
  const title = [
    taskDates(task),
    isLate && tone.label,
    taskTones[task.status].label,
    total > 0 && `Выполнено: ${String(done)}/${String(total)}`,
  ].filter(Boolean).join(', ');

  return (
    <button
      type="button"
      onClick={() => onSelect(task)}
      title={title}
      className="relative col-span-full grid grid-cols-subgrid items-center border-t border-default text-left hover:bg-primary/5"
    >
      <span className="grid min-w-0 grid-cols-[minmax(0,1fr)] justify-items-start gap-1 py-2 text-sm break-words cards:z-20 cards:justify-self-stretch cards:bg-white cards:pb-0">
        {task.title}
        <span className={cn('text-text-muted', !isOneDay(task) && 'hidden cards:block')}>{taskDates(task)}</span>
        {isLate && <Tag tone="danger">{tone.label}</Tag>}
      </span>
      <span className="relative h-8" role="img" aria-label={title}>
        {isOneDay(task) ? (
          <i
            className={cn('absolute top-2.5 size-3 -translate-x-1/2 rotate-45', tone.bar)}
            style={{ left: percent(left + 0.5) }}
          />
        ) : (
          <span
            className={cn('absolute inset-y-2 overflow-hidden rounded', tone.bar)}
            style={{
              left: percent(left),
              width: percent(dayNumber(task.dueDate) - dayNumber(task.startDate) + 1),
            }}
          >
            {total > 0 && <i className="block h-full bg-black/25" style={{ width: `${String((done / total) * 100)}%` }} />}
          </span>
        )}
      </span>
    </button>
  );
}
