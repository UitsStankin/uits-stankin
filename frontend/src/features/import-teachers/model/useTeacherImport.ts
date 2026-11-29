import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { teacherKeys } from '@entities/teacher';
import { isApiError } from '@shared/api';
import { pluralize } from '@shared/lib';
import type { TeacherImportStrategy } from '@shared/types/teacherImport.types';

import { importTeachers } from '../api/importTeachers';

function fileError(file: File | null) {
  if (!file) return null;
  if (!/\.(xlsx|csv)$/i.test(file.name)) return 'Выберите файл XLSX или CSV.';
  if (file.size === 0) return 'Файл пуст.';
  if (file.size > 5 * 1024 * 1024) return 'Файл больше 5\u00a0МБ.';
  return null;
}

function importError(error: Error | null) {
  if (!error) return null;
  if (isApiError(error)) {
    if (error.status === 429 && error.retryAfter) {
      const seconds = error.retryAfter;
      return `Слишком много загрузок. Повторите через ${seconds} ${pluralize(seconds, ['секунду', 'секунды', 'секунд'])}.`;
    }
    if (error.status === 503) return 'Сервис разбора файлов временно недоступен. Повторите позже.';
  }
  return error.message;
}

export function useTeacherImport() {
  const [file, setFile] = useState<File | null>(null);
  const [strategy, setStrategy] = useState<TeacherImportStrategy>('SKIP');
  const cache = useQueryClient();
  const request = useMutation({
    mutationFn: ({ file, strategy, dryRun }: {
      file: File; strategy: TeacherImportStrategy; dryRun: boolean;
    }) => importTeachers(file, strategy, dryRun),
    onSuccess: (report) => {
      if (!report.dryRun) void cache.invalidateQueries({ queryKey: teacherKeys.all });
    },
  });
  const validationError = fileError(file);
  const report = request.data;
  const canCommit = Boolean(report?.dryRun && report.created + report.updated > 0);

  function submit(dryRun: boolean) {
    if (!file || validationError || request.isPending || (!dryRun && !canCommit)) return;
    request.mutate({ file, strategy, dryRun });
  }

  return {
    strategy, report, canCommit,
    canPreview: Boolean(file && !validationError),
    isPending: request.isPending,
    validationError,
    error: importError(request.error),
    selectFile(next: File | null) {
      setFile(next);
      request.reset();
    },
    selectStrategy(next: TeacherImportStrategy) {
      setStrategy(next);
      request.reset();
    },
    preview: () => submit(true),
    commit: () => submit(false),
  };
}
