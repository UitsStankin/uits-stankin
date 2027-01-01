import { useState } from 'react';
import { Plus } from 'lucide-react';
import { isApiError } from '@shared/api';
import { usePortalDay } from '@shared/lib/usePortalDay';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { Button } from '@shared/ui/Button';
import FormModal from '@shared/ui/FormModal';
import Modal from '@shared/ui/Modal';
import StatusBlock from '@shared/ui/StatusBlock';
import { RetryButton } from '@shared/ui/StatusAction';
import type { DepartmentTask } from '@shared/types/departmentTask.types';
import { PageHeading } from '@shared/ui/PageHeading';
import { Segmented } from '@shared/ui/Segmented';

import { useDepartmentTasks } from './model/useDepartmentTasks';
import { useTaskEditor } from './model/useTaskEditor';
import { TaskCard } from './ui/TaskCard';
import { TaskFilters } from './ui/TaskFilters';
import { TaskForm } from './ui/TaskForm';
import { TaskGantt } from './ui/TaskGantt';
import { taskGrid } from './ui/taskGrid';

const VIEWS = [
  { value: 'list', label: 'Список' },
  { value: 'gantt', label: 'Диаграмма Ганта' },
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
  const today = usePortalDay();
  const tasks = state.query.data?.content ?? [];
  const [detailId, setDetailId] = useState<number | null>(null);
  const selected = tasks.find(({ id }) => id === detailId);
  const totalPages = state.query.data?.totalPages ?? 0;

  function renderCard(task: DepartmentTask, isExpanded = false) {
    return <TaskCard task={task} isExpanded={isExpanded} today={today} userId={state.profile?.id}
            canManage={state.canManage} busy={state.mutation.isPending} onChange={state.act}
            onEdit={(item) => { setDetailId(null); state.edit(item); }}
            onDelete={(item) => { setDetailId(null); state.askDelete(item); }} />;
  }

  return (
    <div className="grid w-full gap-gutter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeading>Задачи кафедры</PageHeading>
        {state.canCreate && <Button variant="primary" onClick={() => state.edit(null)}><Plus aria-hidden="true" className="size-4" />Создать задачу</Button>}
      </div>
      <TaskFilters filters={state.filters} staff={state.directory.data ?? []} onChange={state.changeFilters} />
      <Segmented label="Вид задач" options={VIEWS} current={state.view} onChange={state.setView} />
      {state.query.isPaused && !state.query.data && <StatusBlock title="Нет связи с сервером" action={<RetryButton onClick={() => void state.query.refetch()} />} />}
      {state.query.isLoading && <p role="status">Загружаем задачи…</p>}
      {state.query.isError && <StatusBlock tone="danger" title="Не удалось загрузить задачи"
        description={state.query.error.message} action={<RetryButton onClick={() => void state.query.refetch()} />} />}
      {state.query.isSuccess && tasks.length === 0 && (
        <StatusBlock title={state.page > 1 ? 'На этой странице задач нет' : 'Задачи не найдены'}
          action={state.page > 1 ? <Button onClick={() => state.setPage(1)}>На первую страницу</Button> : undefined} />
      )}
      {tasks.length > 0 && (state.view === 'gantt' ? <TaskGantt tasks={tasks} today={today} onSelect={(task) => setDetailId(task.id)} /> : (
        <div className="panel @container">
          <div aria-hidden="true" className={`hidden h-11 items-center border-b border-default px-5 text-sm font-medium text-text-muted @min-[59rem]:grid ${taskGrid}`}>
            <span>Задача</span><span>Срок</span><span>Мой статус</span><span>Общий статус</span>
          </div>
          <ul className="divide-y divide-default">
            {tasks.map((task) => <li key={task.id} className="px-5 py-4">{renderCard(task)}</li>)}
          </ul>
        </div>
      ))}
      {totalPages > 1 && (
        <nav aria-label="Страницы задач" className="flex flex-wrap items-center justify-center gap-3">
          <Button disabled={state.page === 1} onClick={() => state.setPage(state.page - 1)}>Назад</Button>
          <span>Страница {state.page} из {totalPages}</span>
          <Button disabled={state.page >= totalPages} onClick={() => state.setPage(state.page + 1)}>Дальше</Button>
        </nav>
      )}
      {selected && <Modal title="Подробности задачи" onClose={() => setDetailId(null)}>{renderCard(selected, true)}</Modal>}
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
