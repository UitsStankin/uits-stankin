import { api, UPLOAD_TIMEOUT } from '@shared/api';
import type { TeacherImportReport, TeacherImportStrategy } from '@shared/types/teacherImport.types';

export async function importTeachers(file: File, onDuplicate: TeacherImportStrategy, dryRun: boolean) {
  const form = new FormData();
  form.append('file', file);

  const { data } = await api.post<TeacherImportReport>('/api/teachers/import', form, {
    params: { dryRun, onDuplicate },
    timeout: UPLOAD_TIMEOUT,
  });
  return data;
}
