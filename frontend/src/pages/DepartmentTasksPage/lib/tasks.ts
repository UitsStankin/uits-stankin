import type { DepartmentTask, TaskInput, TaskStatus } from '@shared/types/departmentTask.types';

export const statusLabels: Record<TaskStatus, string> = {
  OPEN: 'Открыта',
  IN_PROGRESS: 'В работе',
  DONE: 'Выполнена',
  ARCHIVED: 'В архиве',
};

export const workStatuses = ['OPEN', 'IN_PROGRESS', 'DONE'] as const;
export const allStatuses = [...workStatuses, 'ARCHIVED'] as const;

export function taskPermissions(task: DepartmentTask, userId: number | undefined, canManage: boolean) {
  const assignee = task.assignees.find((person) => person.userId === userId);
  const canEdit = canManage || task.author.id === userId;
  const active = task.status !== 'ARCHIVED';
  return {
    canEdit,
    canChangeStatus: canEdit || (active && Boolean(assignee) && task.assignees.length === 1),
    canClaim: active && assignee?.status !== 'IN_PROGRESS',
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
