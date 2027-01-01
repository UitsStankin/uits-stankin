import type {
  DepartmentTask, PersonalTaskStatus, TaskInput, TaskStatus,
} from '@shared/types/departmentTask.types';

export const statusLabels: Record<TaskStatus, string> = {
  OPEN: 'Открыта',
  IN_PROGRESS: 'В работе',
  DONE: 'Выполнена',
  ARCHIVED: 'В архиве',
};

export const personalLabels: Record<PersonalTaskStatus, string> = {
  OPEN: 'Не начато',
  IN_PROGRESS: 'В работе',
  DONE: 'Выполнено',
};

const dateLabel = (iso: string) => iso.split('-').reverse().join('.');

export function taskDates({ startDate, dueDate }: Pick<DepartmentTask, 'startDate' | 'dueDate'>): string {
  return startDate === dueDate ? dateLabel(startDate) : `${dateLabel(startDate)} — ${dateLabel(dueDate)}`;
}

export const workStatuses = ['OPEN', 'IN_PROGRESS', 'DONE'] as const;
export const allStatuses = [...workStatuses, 'ARCHIVED'] as const;

export function taskPermissions(task: DepartmentTask, userId: number | undefined, canManage: boolean) {
  const assignee = task.assignees.find((person) => person.userId === userId);
  const canEdit = canManage || task.author.id === userId;
  const active = task.status !== 'ARCHIVED';
  return {
    canEdit,
    canChangeStatus: canEdit || (active && Boolean(assignee) && task.assignees.length === 1),
    canClaim: active && task.status !== 'DONE' && !assignee,
    personalStatus: active ? assignee?.status : undefined,
  };
}

export function taskInput(task: DepartmentTask | null, today: string): TaskInput {
  return {
    title: task?.title ?? '',
    description: task?.description ?? null,
    priority: task?.priority ?? 'NORMAL',
    targetScope: task?.targetScope ?? 'CUSTOM',
    audienceLabel: task?.audienceLabel ?? null,
    startDate: task?.startDate ?? today,
    dueDate: task?.dueDate ?? today,
    assigneeIds: task?.assignees.map(({ userId }) => userId) ?? [],
  };
}

export const taskTones = {
  OPEN: { label: statusLabels.OPEN, bar: 'bg-gray-500', tag: 'neutral' },
  IN_PROGRESS: { label: statusLabels.IN_PROGRESS, bar: 'bg-primary', tag: 'accent' },
  DONE: { label: statusLabels.DONE, bar: 'bg-success', tag: 'success' },
  ARCHIVED: { label: statusLabels.ARCHIVED, bar: 'bg-gray-400', tag: 'neutral' },
  overdue: { label: 'Просрочена', bar: 'bg-danger', tag: 'danger' },
} as const;

export function isOverdue(task: DepartmentTask, today: string) {
  return task.status !== 'DONE' && task.status !== 'ARCHIVED' && task.dueDate < today;
}
