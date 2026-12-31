import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import { Select } from '@shared/ui/Controls';
import { FilePicker } from '@shared/ui/FilePicker';
import { FieldShell } from '@shared/ui/FormFields';
import type { TeacherImportReport, TeacherImportStrategy } from '@shared/types/teacherImport.types';
import type { useTeacherImport } from '../model/useTeacherImport';

const actions = {
  CREATE: 'Создание',
  UPDATE: 'Обновление',
  SKIP: 'Пропуск',
  ERROR: 'Ошибка',
} as const;

export function ImportTeachersForm({ state }: { state: ReturnType<typeof useTeacherImport> }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); state.preview(); }} className="grid gap-4">
      <fieldset disabled={state.isPending} className="grid gap-3">
        <FieldShell id="teachers-file" label="Файл с карточками преподавателей">
          <FilePicker id="teachers-file" accept=".xlsx,.csv" disabled={state.isPending} onSelect={state.selectFile} />
        </FieldShell>
        <p className="text-sm text-text-muted">XLSX или CSV, до 5&nbsp;МБ.</p>
        <FieldShell id="teachers-duplicates" label="Если карточка уже есть">
          <Select id="teachers-duplicates" value={state.strategy} onChange={(event) => state.selectStrategy(event.target.value as TeacherImportStrategy)}>
            <option value="SKIP">Пропустить</option>
            <option value="UPDATE">Обновить непустые поля</option>
          </Select>
        </FieldShell>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={!state.canPreview} className={secondaryButton}>
            Проверить файл
          </button>
          {state.canCommit && (
            <button type="button" onClick={state.commit} className={primaryButton}>
              Подтвердить импорт
            </button>
          )}
        </div>
      </fieldset>
      {state.isPending && <p role="status">Обрабатываем файл…</p>}
      {(state.validationError || state.error) && <p role="alert" className="text-danger">{state.validationError ?? state.error}</p>}
      {state.report && <ImportReport report={state.report} />}
    </form>
  );
}

function ImportReport({ report }: { report: TeacherImportReport }) {
  return (
    <section aria-label={report.dryRun ? 'Предпросмотр импорта' : 'Результат импорта'} className="grid gap-2">
      <h3 className="font-bold">{report.dryRun ? 'Предпросмотр импорта' : 'Результат импорта'}</h3>
      <p>Всего: {report.totalRows} · Создание: {report.created} · Обновление: {report.updated} · Пропуск: {report.skipped} · Ошибки: {report.failed}</p>
      {report.dryRun && <p>Изменения будут записаны после подтверждения импорта.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr><th scope="col" className="p-2">Строка</th><th scope="col" className="p-2">Преподаватель</th><th scope="col" className="p-2">Результат</th></tr></thead>
          <tbody>
            {report.items.map((item) => (
              <tr key={item.rowNumber} className="border-t border-default align-top">
                <td className="p-2">{item.rowNumber}</td>
                <td className="p-2">{item.fullName || '—'}{item.position && <p>{item.position}</p>}</td>
                <td className="p-2">
                  <p className="font-semibold">{actions[item.action]}</p>
                  {item.reason && <p>{item.reason}</p>}
                  {item.errors.map((error, index) => <p className="text-danger" key={index}>{error}</p>)}
                  {item.warnings.map((warning, index) => <p key={index}>{warning}</p>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
