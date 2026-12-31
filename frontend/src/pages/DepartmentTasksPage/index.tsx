import { useState } from 'react';
import { Plus } from 'lucide-react';
import { isApiError } from '@shared/api';
import { portalDateParts } from '@shared/lib/portalDate';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import FormModal from '@shared/ui/FormModal';
import Modal from '@shared/ui/Modal';
import StatusBlock from '@shared/ui/StatusBlock';
import { RetryButton } from '@shared/ui/StatusAction';
import type { DepartmentTask } from '@shared/types/departmentTask.types';
import { PageHeading } from '@shared/ui/PageHeading';

import { useDepartmentTasks } from './model/useDepartmentTasks';
import { useTaskEditor } from './model/useTaskEditor';
import { TaskCard } from './ui/TaskCard';
import { TaskFilters } from './ui/TaskFilters';
import { TaskForm } from './ui/TaskForm';
import { TaskGantt } from './ui/TaskGantt';

const VIEWS = [
  { kind: 'list', title: 'Список' },
  { kind: 'gantt', title: 'Диаграмма Ганта' },
] as const;

type Model = ReturnType<typeof useDepartmentTasks>;

function Editor({ task, today, state }: { task: DepartmentTask | null; today: string; state: Model }) {
  const editor = useTaskEditor(task, today);
  const error = state.mutation.error;
  return (
    <FormModal title={task ? 'Редактирование задачи' : 'Новая задача'} onClose={state.closeEditor} isBusy={state.mutation.isPending}>
      {(requestClose) => <TaskForm
        task={task}
        state={editor}
        staff={state.directory.data ?? []}
        loadingDirectory={state.directory.isPending}
        directoryIssue={state.directory.error?.message ?? null}
        onRetryDirectory={() => void state.directory.refetch()}
        error={error?.message ?? null}
        fieldErrors={isApiError(error) ? error.errors : null}
        busy={state.mutation.isPending}
        onSave={(input) => void state.act(task ? { type: 'edit', id: task.id, input } : { type: 'create', input })}
        onCancel={requestClose}
      />}
    </FormModal>
  );
}

export default function DepartmentTasksPage() {
  const state = useDepartmentTasks();
  const { year, month, day } = portalDateParts(new Date());
  const today = [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
  const tasks = state.query.data?.content ?? [];
  const [detailId, setDetailId] = useState<number | null>(null);
  const selected = tasks.find(({ id }) => id === detailId);
  const totalPages = state.query.data?.totalPages ?? 0;

  function renderCard(task: DepartmentTask) {
    return <TaskCard task={task} today={today} userId={state.profile?.id}
            canManage={state.canManage} busy={state.mutation.isPending} onChange={state.act}
            onEdit={(item) => { setDetailId(null); state.edit(item); }}
            onDelete={(item) => { setDetailId(null); state.askDelete(item); }} />;
  }

  return (
    <div className="grid w-full gap-gutter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeading>Задачи кафедры</PageHeading>
        {state.canCreate && <button type="button" onClick={() => state.edit(null)}
          className={primaryButton}><Plus aria-hidden="true" className="size-4" />Создать задачу</button>}
      </div>
      <TaskFilters filters={state.filters} staff={state.directory.data ?? []} onChange={state.changeFilters} />
      <div role="group" aria-label="Вид задач" className="flex flex-wrap gap-2">
        {VIEWS.map(({ kind, title }) => (
          <button key={kind} type="button" onClick={() => state.setView(kind)} aria-pressed={state.view === kind}
            className={state.view === kind ? primaryButton : secondaryButton}>{title}</button>
        ))}
      </div>
      {state.query.isPaused && !state.query.data && <StatusBlock title="Нет связи с сервером" action={<RetryButton onClick={() => void state.query.refetch()} />} />}
      {state.query.isLoading && <p role="status">Загружаем задачи…</p>}
      {state.query.isError && <StatusBlock tone="danger" title="Не удалось загрузить задачи"
        description={state.query.error.message} action={<RetryButton onClick={() => void state.query.refetch()} />} />}
      {state.query.isSuccess && tasks.length === 0 && (
        <StatusBlock title={state.page > 1 ? 'На этой странице задач нет' : 'Задачи не найдены'}
          action={state.page > 1 ? <button type="button" className="underline" onClick={() => state.setPage(1)}>На первую страницу</button> : undefined} />
      )}
      {tasks.length > 0 && (state.view === 'gantt' ? <TaskGantt tasks={tasks} today={today} onSelect={(task) => setDetailId(task.id)} /> : (
        <ul className="grid gap-3">
          {tasks.map((task) => <li key={task.id}>{renderCard(task)}</li>)}
        </ul>
      ))}
      {totalPages > 1 && (
        <nav aria-label="Страницы задач" className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={state.page === 1} className={secondaryButton}
            onClick={() => state.setPage(state.page - 1)}>Назад</button>
          <span>Страница {state.page} из {totalPages}</span>
          <button type="button" disabled={state.page >= totalPages} className={secondaryButton}
            onClick={() => state.setPage(state.page + 1)}>Дальше</button>
        </nav>
      )}
      {selected && <Modal title="Подробности задачи" onClose={() => setDetailId(null)}>{renderCard(selected)}</Modal>}
      {state.editor && <Editor task={state.editor.task} today={today} state={state} />}
      {state.deleting && <ConfirmDialog title="Удалить задачу?"
        description={state.mutation.error?.message ?? `Задача «${state.deleting.title}» и отметки исполнителей будут удалены.`}
        confirmLabel="Удалить" isPending={state.mutation.isPending}
        onCancel={state.cancelDelete} onConfirm={() => {
          if (state.deleting) void state.act({ type: 'delete', id: state.deleting.id });
        }} />}
    </div>
  );
}
