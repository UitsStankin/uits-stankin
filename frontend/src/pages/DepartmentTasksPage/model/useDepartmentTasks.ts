import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { changeTask, taskKeys, tasksQuery, type TaskChange } from '@entities/department-task';
import { staffDirectoryQuery } from '@entities/user';
import { useAuth } from '@features/auth';
import { toast } from '@shared/store';
import type { DepartmentTask, TaskFilters } from '@shared/types/departmentTask.types';

import { personalLabels, statusLabels } from '../lib/tasks';

function doneMessage(change: TaskChange, title: string): string {
  switch (change.type) {
    case 'create':
      return `Задача «${title}» создана`;
    case 'edit':
      return `Задача «${title}» сохранена`;
    case 'delete':
      return `Задача «${title}» удалена`;
    case 'claim':
      return `Задача «${title}» взята в работу`;
    case 'my-status':
      return `Мой статус в задаче «${title}»: ${personalLabels[change.status].toLowerCase()}`;
    case 'status':
      return change.status === 'ARCHIVED'
        ? `Задача «${title}» перенесена в архив`
        : `Статус задачи «${title}»: ${statusLabels[change.status].toLowerCase()}`;
  }
}

export function useDepartmentTasks() {
  const { profile, canEdit } = useAuth();
  const [filters, setFilters] = useState<TaskFilters>({});
  const [page, setPage] = useState(1);
  const [view, setView] = useState<'list' | 'gantt'>('list');
  const [editor, setEditor] = useState<{ task: DepartmentTask | null }>();
  const [deleting, setDeleting] = useState<DepartmentTask>();
  const query = useQuery(tasksQuery(filters, page));
  const directory = useQuery(staffDirectoryQuery);
  const cache = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ change }: { change: TaskChange; title: string }) => changeTask(change),
    onError: (error, { change }) => {
      // Отказ сохранения и удаления показан в их окне, у остальных окна нет.
      if (change.type === 'claim' || change.type === 'status' || change.type === 'my-status') {
        toast.error(error.message);
      }
    },
    onSuccess: async (_, { change, title }) => {
      await cache.invalidateQueries({ queryKey: taskKeys.all });
      toast.success(doneMessage(change, title));
      if (change.type === 'create' || change.type === 'edit') setEditor(undefined);
      if (change.type === 'delete') setDeleting(undefined);
    },
  });

  function changeFilters(next: TaskFilters) {
    setFilters(next);
    setPage(1);
  }

  async function act(change: TaskChange) {
    if (mutation.isPending) return;

    const known = 'id' in change && query.data?.content.find(({ id }) => id === change.id)?.title;
    const title = 'input' in change ? change.input.title : known || '';
    // Об отказе уже сказал `onError`.
    await mutation.mutateAsync({ change, title }).catch(() => undefined);
  }

  return {
    profile, canManage: canEdit, canCreate: canEdit || Boolean(profile?.teacher),
    filters, changeFilters, page, setPage, view, setView, query, directory,
    editor, deleting, act, mutation,
    edit(task: DepartmentTask | null) {
      mutation.reset();
      setEditor({ task });
    },
    closeEditor() {
      mutation.reset();
      setEditor(undefined);
    },
    askDelete(task: DepartmentTask) {
      mutation.reset();
      setDeleting(task);
    },
    cancelDelete() {
      mutation.reset();
      setDeleting(undefined);
    },
  };
}
