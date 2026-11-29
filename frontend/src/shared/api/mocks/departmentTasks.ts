import { http, HttpResponse } from 'msw';

import type {
  DepartmentTask, PersonalTaskStatus, TaskInput, TaskStatus,
} from '@shared/types/departmentTask.types';

import { pageFromUrl } from './page';
import { problemResponse } from './problemResponse';
import { staffOnlyFixture, userDirectoryFixture } from './users';

const TASKS = '*/api/tasks';
const ITEM = `${TASKS}/:id`;
const timestamp = '2026-11-25T09:00:00Z';
const demoUser = { id: 1, firstName: 'Пётр', lastName: 'Петров' };
const demoStaff = [demoUser, ...userDirectoryFixture, staffOnlyFixture];

export function makeDepartmentTask(overrides: Partial<DepartmentTask> = {}): DepartmentTask {
  return {
    id: 1,
    title: 'Проверить список учебных групп',
    description: 'Сверить список перед началом сессии.',
    status: 'OPEN',
    priority: 'NORMAL',
    targetScope: 'CUSTOM',
    audienceLabel: null,
    startDate: '2026-11-25',
    dueDate: '2026-12-03',
    author: demoUser,
    assignees: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    archivedAt: null,
    ...overrides,
  };
}

export function departmentTaskHandlers(initial: readonly DepartmentTask[] = [makeDepartmentTask()], user = demoUser) {
  let tasks = [...initial];
  let nextId = Math.max(0, ...tasks.map(({ id }) => id)) + 1;

  function update(id: number, fn: (task: DepartmentTask) => DepartmentTask) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return problemResponse(404, { title: 'Not Found', detail: 'Задача не найдена.', instance: `/api/tasks/${id}` });
    const saved = { ...fn(task), updatedAt: timestamp };
    tasks = tasks.map((item) => item.id === id ? saved : item);
    return HttpResponse.json(saved);
  }

  function assignees({ targetScope, assigneeIds }: TaskInput, previous: DepartmentTask['assignees'] = []) {
    const people = targetScope === 'ALL_STAFF' ? demoStaff : targetScope === 'ALL_TEACHERS'
      ? userDirectoryFixture : demoStaff.filter((person) => assigneeIds.includes(person.id));

    return people.map(({ id, firstName, lastName }) => previous.find(({ userId }) => userId === id) ?? ({
      userId: id, firstName, lastName, status: 'OPEN' as const, assignedAt: timestamp, completedAt: null,
    }));
  }

  return [
    http.get(TASKS, ({ request }) => {
      const url = new URL(request.url);
      const status = url.searchParams.get('status');
      const q = url.searchParams.get('q')?.toLowerCase() ?? '';
      const from = url.searchParams.get('from');
      const to = url.searchParams.get('to');
      const assignee = Number(url.searchParams.get('assigneeId'));
      const visible = tasks.filter((task) =>
        (status ? task.status === status : url.searchParams.get('archived') === 'true' || task.status !== 'ARCHIVED') &&
        task.title.toLowerCase().includes(q) &&
        (!assignee || task.assignees.some(({ userId }) => userId === assignee)) &&
        (url.searchParams.get('mine') !== 'true' || task.assignees.some(({ userId }) => userId === user.id)) &&
        (!from || task.dueDate >= from) && (!to || task.startDate <= to),
      ).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id);
      return HttpResponse.json(pageFromUrl(visible, url));
    }),
    http.post(TASKS, async ({ request }) => {
      const { assigneeIds, ...input } = await request.json() as TaskInput;
      const task = makeDepartmentTask({ ...input, id: nextId++, author: user, assignees: assignees({ ...input, assigneeIds }) });
      tasks = [...tasks, task];
      return HttpResponse.json(task, { status: 201, headers: { Location: `/api/tasks/${task.id}` } });
    }),
    http.put(ITEM, async ({ params, request }) => {
      const { assigneeIds, ...input } = await request.json() as TaskInput;
      return update(Number(params.id), (task) => ({ ...task, ...input, assignees: assignees({ ...input, assigneeIds }, task.assignees) }));
    }),
    http.patch(`${ITEM}/status`, async ({ params, request }) => {
      const { status } = await request.json() as { status: TaskStatus };
      return update(Number(params.id), (task) => ({ ...task, status, archivedAt: status === 'ARCHIVED' ? timestamp : null }));
    }),
    http.post(`${ITEM}/claim`, ({ params }) => update(Number(params.id), (task) => ({
      ...task,
      status: task.status === 'OPEN' ? 'IN_PROGRESS' : task.status,
      assignees: [
        ...task.assignees.filter(({ userId }) => userId !== user.id),
        { userId: user.id, firstName: user.firstName, lastName: user.lastName,
          status: 'IN_PROGRESS', assignedAt: timestamp, completedAt: null },
      ],
    }))),
    http.patch(`${ITEM}/my-status`, async ({ params, request }) => {
      const { status } = await request.json() as { status: PersonalTaskStatus };
      return update(Number(params.id), (task) => ({
        ...task,
        status: status === 'DONE' && task.assignees.length === 1 ? 'DONE' : task.status,
        assignees: task.assignees.map((entry) => entry.userId === user.id
          ? { ...entry, status, completedAt: status === 'DONE' ? timestamp : null }
          : entry),
      }));
    }),
    http.delete(ITEM, ({ params }) => {
      tasks = tasks.filter(({ id }) => id !== Number(params.id));
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
