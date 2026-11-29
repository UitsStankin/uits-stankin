import { useState } from 'react';

import { useUnsavedChanges } from '@shared/lib';
import type { DepartmentTask, TaskInput } from '@shared/types/departmentTask.types';

import { taskInput } from '../lib/tasks';

export function useTaskEditor(task: DepartmentTask | null, today: string) {
  const [initial] = useState(() => taskInput(task, today));
  const [draft, setDraft] = useState(initial);
  useUnsavedChanges(JSON.stringify(draft) !== JSON.stringify(initial));
  const dateError = [draft.startDate, draft.dueDate].includes('invalid') ? 'Введите дату в формате ДД.ММ.ГГГГ.'
    : draft.dueDate < draft.startDate ? 'Срок должен быть не раньше даты начала.' : null;

  function change<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return {
    draft, change, dateError,
    canSave: Boolean(draft.title.trim() && draft.startDate && draft.dueDate && !dateError),
    payload: {
      ...draft,
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      audienceLabel: draft.audienceLabel?.trim() || null,
      assigneeIds: draft.targetScope === 'CUSTOM' ? draft.assigneeIds : [],
    },
  };
}
