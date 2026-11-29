import type { UserDirectoryEntry } from './auth.types';

export type TaskStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';
export type PersonalTaskStatus = Exclude<TaskStatus, 'ARCHIVED'>;
export type TaskPriority = 'LOW' | 'NORMAL' | 'HIGH';
export type TaskScope = 'CUSTOM' | 'ALL_STAFF' | 'ALL_TEACHERS';

export type DepartmentTask = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  targetScope: TaskScope;
  audienceLabel: string | null;
  startDate: string;
  dueDate: string;
  author: UserDirectoryEntry;
  assignees: {
    userId: number;
    firstName: string | null;
    lastName: string | null;
    status: PersonalTaskStatus;
    assignedAt: string;
    completedAt: string | null;
  }[];
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
};

export type TaskInput = {
  title: string;
  description: string | null;
  priority: TaskPriority;
  targetScope: TaskScope;
  audienceLabel: string | null;
  startDate: string;
  dueDate: string;
  assigneeIds: number[];
};

export type TaskFilters = {
  q?: string;
  status?: TaskStatus;
  archived?: boolean;
  mine?: boolean;
  assigneeId?: number;
  from?: string;
  to?: string;
};
