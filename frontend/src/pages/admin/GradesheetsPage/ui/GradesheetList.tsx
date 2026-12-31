import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import { Input } from '@shared/ui/Controls';
import { FormError } from '@shared/ui/FormButtons';
import { FilePicker } from '@shared/ui/FilePicker';
import { FieldShell } from '@shared/ui/FormFields';
import { Link } from 'react-router';
import { gradesheetFilters } from '@entities/gradesheet';
import { ADMIN_GRADESHEETS_ROUTE, adminGradesheetRoute } from '../lib/routes';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import Pagination from '@shared/ui/Pagination';
import { PageHeading } from '@shared/ui/PageHeading';
import type { useGradesheets } from '../model/useGradesheets';
import { linkClass, LoadStatus } from './common';

export function GradesheetList({ state }: { state: ReturnType<typeof useGradesheets> }) {
  const { filters, query, page, hrefForPage, upload, file, uploadError } = state;
  return (
    <section className="grid gap-5">
      <PageHeading>Ведомости</PageHeading>
      <form onSubmit={state.selectFile} className="grid gap-3 rounded bg-white p-gutter-sm shadow-sm sm:p-gutter">
        <h2 className="text-h5 text-text-heading">Импорт из Excel</h2>
        <FieldShell id="gradesheet-file" label={'Книга Excel (.xlsx, до 5\u00a0МБ)'}>
          <FilePicker id="gradesheet-file" name="file" accept=".xlsx" disabled={upload.isPending} />
        </FieldShell>
        <button className={`w-fit ${primaryButton}`} disabled={upload.isPending}>Загрузить книгу</button>
        <FormError message={uploadError || null} />
        {upload.data && (
          <div aria-live="polite">
            <p>Импортировано ведомостей: {upload.data.sheets.length}</p>
            <ul className="grid gap-2">
              {upload.data.sheets.map((sheet) => (
                <li key={sheet.id}>
                  Лист «{sheet.sheetName}» · <Link className={linkClass} to={adminGradesheetRoute(sheet.id)}>
                    {sheet.discipline} · {sheet.group} · {sheet.semester}
                  </Link> · Студентов: {sheet.studentCount}
                  {sheet.warnings.length > 0 && (
                    <ul className="list-disc pl-6">
                      {sheet.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
      {file && (
        <ConfirmDialog title="Импортировать ведомости?"
          description={`Книга «${file.name}» может содержать несколько ведомостей. Повторный импорт для той же дисциплины, группы и семестра заменит состав студентов и оценки.`}
          confirmLabel="Импортировать" pendingLabel="Импортируем…" isPending={upload.isPending}
          onConfirm={state.confirmUpload} onCancel={state.cancelUpload} />
      )}
      <form key={state.formKey} onSubmit={state.applyFilters}
        className="grid gap-3 rounded bg-white p-gutter-sm shadow-sm sm:p-gutter sm:grid-cols-3">
        {Object.entries(gradesheetFilters).map(([name, label]) => (
          <FieldShell key={name} id={`gradesheet-${name}`} label={label}>
            <Input id={`gradesheet-${name}`} name={name} defaultValue={filters[name] ?? ''} />
          </FieldShell>
        ))}
        <div className="flex items-center gap-3 sm:col-span-3">
          <button className={primaryButton}>Применить</button>
          <Link className={secondaryButton} to={ADMIN_GRADESHEETS_ROUTE} onClick={state.resetFilters}>Сбросить</Link>
        </div>
      </form>
      <LoadStatus pending={query.isPending} error={query.error} retry={query.refetch} />
      {query.data && (
        <>
          {query.data.content.length === 0 && (
            <p>{query.data.totalElements ? 'На этой странице нет ведомостей.' : 'Ведомости не найдены.'}</p>
          )}
          <ul className="grid gap-3">
            {query.data.content.map((sheet) => (
              <li key={sheet.id} className="rounded bg-white p-gutter-sm shadow-sm sm:p-gutter">
                <h2 className="text-h5 text-text-heading">
                  <Link className={linkClass} to={adminGradesheetRoute(sheet.id)}>{sheet.discipline} · {sheet.group}</Link>
                </h2>
                <p>{sheet.semester} · Студентов: {sheet.studentCount}</p>
                {sheet.teachers && <p>{sheet.teachers}</p>}
              </li>
            ))}
          </ul>
          {page > query.data.totalPages && query.data.totalElements > 0
            ? <Link className={linkClass} to={hrefForPage(1)}>На первую страницу</Link>
            : <Pagination page={page} totalPages={query.data.totalPages} buildHref={hrefForPage} />}
        </>
      )}
    </section>
  );
}
