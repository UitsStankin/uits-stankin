import { queryOptions } from '@tanstack/react-query';

import { api } from '@shared/api';
import type { Page } from '@shared/types';
import type {
  DepartmentTask, PersonalTaskStatus, TaskFilters, TaskInput, TaskStatus,
} from '@shared/types/departmentTask.types';

const TASKS = '/api/tasks';
export const taskKeys = { all: ['department-tasks'] as const };

export function tasksQuery(filters: TaskFilters, page: number) {
  return queryOptions({
    queryKey: [...taskKeys.all, filters, page],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Page<DepartmentTask>>(TASKS, {
        params: { ...filters, page: page - 1, size: 50 },
        signal,
      });
      return data;
    },
  });
}

export type TaskChange =
  | { type: 'create'; input: TaskInput }
  | { type: 'edit'; id: number; input: TaskInput }
  | { type: 'status'; id: number; status: TaskStatus }
  | { type: 'my-status'; id: number; status: PersonalTaskStatus }
  | { type: 'claim' | 'delete'; id: number };

export async function changeTask(change: TaskChange): Promise<void> {
  if (change.type === 'create') {
    await api.post(TASKS, change.input);
    return;
  }

  const path = `${TASKS}/${change.id}`;
  switch (change.type) {
    case 'edit':
      await api.put(path, change.input);
      break;
    case 'delete':
      await api.delete(path);
      break;
    case 'claim':
      await api.post(`${path}/claim`);
      break;
    case 'status':
    case 'my-status':
      await api.patch(`${path}/${change.type}`, { status: change.status });
      break;
  }
}
