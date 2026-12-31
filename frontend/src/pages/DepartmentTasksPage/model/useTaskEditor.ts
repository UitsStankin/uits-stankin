import { useState } from 'react';

import { useUnsavedChanges } from '@shared/lib';
import { isIsoDate } from '@shared/lib/typedDate';
import type { DepartmentTask, TaskInput } from '@shared/types/departmentTask.types';

import { taskInput } from '../lib/tasks';

type TaskErrors = Partial<Record<keyof TaskInput, string>>;

function dateProblem(value: string, whenEmpty: string) {
  if (value === '') return whenEmpty;
  return isIsoDate(value) ? undefined : 'Введите дату в формате ДД.ММ.ГГГГ';
}

function findProblems(draft: TaskInput): TaskErrors {
  const isEarly =
    isIsoDate(draft.startDate) && isIsoDate(draft.dueDate) && draft.dueDate < draft.startDate;

  return {
    title: draft.title.trim() ? undefined : 'Укажите название',
    startDate: dateProblem(draft.startDate, 'Укажите дату начала'),
    dueDate:
      dateProblem(draft.dueDate, 'Укажите срок') ??
      (isEarly ? 'Срок раньше даты начала' : undefined),
  };
}

export function useTaskEditor(task: DepartmentTask | null, today: string) {
  const [initial] = useState(() => taskInput(task, today));
  const [draft, setDraft] = useState(initial);
  // Ошибки — после первой отправки: недописанная дата ещё не ошибка.
  const [isChecked, setChecked] = useState(false);
  useUnsavedChanges(JSON.stringify(draft) !== JSON.stringify(initial));
  const problems = findProblems(draft);

  function change<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return {
    draft,
    change,
    errors: isChecked ? problems : {},
    /** `false` — отправлять нечего, ошибки показаны. */
    check() {
      setChecked(true);
      return Object.values(problems).every((problem) => problem === undefined);
    },
    payload: {
      ...draft,
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      audienceLabel: draft.audienceLabel?.trim() || null,
      assigneeIds: draft.targetScope === 'CUSTOM' ? draft.assigneeIds : [],
    },
  };
}
