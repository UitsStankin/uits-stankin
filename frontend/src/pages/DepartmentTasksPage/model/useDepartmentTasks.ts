import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { changeTask, taskKeys, tasksQuery, type TaskChange } from '@entities/department-task';
import { staffDirectoryQuery } from '@entities/user';
import { useAuth } from '@features/auth';
import type { DepartmentTask, TaskFilters } from '@shared/types/departmentTask.types';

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
    mutationFn: changeTask,
    onSuccess: async (_, change) => {
      await cache.invalidateQueries({ queryKey: taskKeys.all });
      if (change.type === 'create' || change.type === 'edit') setEditor(undefined);
      if (change.type === 'delete') setDeleting(undefined);
    },
  });

  function changeFilters(next: TaskFilters) {
    setFilters(next);
    setPage(1);
  }

  function act(change: TaskChange) {
    if (!mutation.isPending) mutation.mutate(change);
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
