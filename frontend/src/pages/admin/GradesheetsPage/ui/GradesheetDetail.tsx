import { Link } from 'react-router';
import { isApiError } from '@shared/api';
import { ADMIN_GRADESHEETS_ROUTE } from '../lib/routes';
import { Button } from '@shared/ui/Button';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { PageHeading } from '@shared/ui/PageHeading';
import type { useGradesheet } from '../model/useGradesheets';
import { linkClass, LoadStatus } from './common';

const headCell = 'px-3.5 font-medium first:pl-5 last:pr-5';
const bodyCell = 'px-3.5 py-3 first:pl-5 last:pr-5';

export function GradesheetDetail({ state }: { state: ReturnType<typeof useGradesheet> }) {
  const { query, id, removal } = state;
  const sheet = query.data;
  const missing = id === null || (isApiError(query.error) && query.error.status === 404);
  return (
    <section className="grid min-w-0 gap-4">
      <Link className={linkClass} to={ADMIN_GRADESHEETS_ROUTE}>К ведомостям</Link>
      {missing ? <PageHeading>Ведомость не найдена</PageHeading> : (
        <LoadStatus pending={query.isPending} error={query.error} retry={query.refetch} />
      )}
      {sheet && !missing && (
        <>
          <header className="grid gap-1">
            <PageHeading>{sheet.discipline}</PageHeading>
            <p>{sheet.group} · {sheet.semester}</p>
            {sheet.department && <p>Кафедра: {sheet.department}</p>}
            {sheet.direction && <p>Направление: {sheet.direction}</p>}
            {sheet.teachers && <p>Преподаватели: {sheet.teachers}</p>}
            <p>Исходный файл: {sheet.importedFileName}</p>
          </header>
          {sheet.students.length === 0 ? <p>В ведомости нет студентов.</p> : (
            <div className="panel overflow-x-auto focus-visible:-outline-offset-2" tabIndex={0} role="region" aria-label="Таблица оценок">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="h-11 border-b border-default text-sm text-text-muted">
                    <th scope="col" className={headCell}>№</th>
                    <th scope="col" className={headCell}>Студент</th>
                    {sheet.blocks.map((block) => <th key={block} scope="col" className={headCell}>{block}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {sheet.students.map((student) => {
                    return (
                      <tr key={student.id} className="border-b border-default align-top last:border-b-0">
                        <td className={`text-text-muted ${bodyCell}`}>{student.number ?? '—'}</td>
                        <th scope="row" className={`font-medium text-text-heading ${bodyCell}`}>
                          {[student.lastName, student.firstName, student.patronymic].filter(Boolean).join(' ')}
                        </th>
                        {sheet.blocks.map((block) => {
                          const marks = student.marks.filter((mark) => mark.block === block);
                          return <td key={block} className={bodyCell}>
                            {marks.map((mark) => (
                              <div key={mark.id}>
                                {[mark.score ?? mark.text, mark.grade, mark.date, mark.teacher]
                                  .filter((value) => value !== null).join(' · ')}
                              </div>
                            ))}
                            {marks.length === 0 && '—'}
                          </td>;
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Button variant="danger" className="w-fit" onClick={state.ask}>Удалить ведомость</Button>
          {removal.error && <p role="alert" className="text-danger">{removal.error.message}</p>}
          {state.confirming && (
            <ConfirmDialog title="Удалить ведомость?"
              description={`«${sheet.discipline}», ${sheet.group}, ${sheet.semester}. Вместе с ведомостью будут удалены список студентов и оценки из этой ведомости.`}
              confirmLabel="Удалить" isPending={removal.isPending} onConfirm={state.confirm} onCancel={state.cancel} />
          )}
        </>
      )}
    </section>
  );
}
