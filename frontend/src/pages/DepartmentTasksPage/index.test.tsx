import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';

import { clearSession } from '@shared/api';
import { makeProfile, problemResponse } from '@shared/api/mocks';
import { departmentTaskHandlers, makeDepartmentTask } from '@shared/api/mocks/departmentTasks';
import { server } from '@shared/api/mocks/server';
import { useToastStore } from '@shared/store';
import ToastViewport from '@shared/ui/Toast';
import { openPopup } from '@/test/popup';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import DepartmentTasksPage from './index';

function renderTasks(profile = makeProfile({ id: 2 })) {
  return renderWithProviders(<><DepartmentTasksPage /><ToastViewport /></>, {
    route: '/corp/tasks',
    queryClient: signInAs(profile),
  });
}

afterEach(() => {
  clearSession();
  useToastStore.setState({ toasts: [] });
});

describe('Задачи кафедры', () => {
  it('сотрудник берёт чужую задачу в работу и завершает своё назначение', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()], { id: 2, firstName: 'Анна', lastName: 'Иванова' }));
    renderTasks();

    expect(screen.queryByRole('button', { name: 'Создать задачу' })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Взять в работу' }));
    const personal = await screen.findByLabelText('Мой статус');
    expect(personal).toHaveValue('IN_PROGRESS');
    expect(screen.queryByRole('button', { name: /^Действия с задачей/ })).not.toBeInTheDocument();
    expect(within(screen.getByLabelText('Общий статус')).queryByRole('option', { name: 'В архиве' }))
      .not.toBeInTheDocument();

    fireEvent.change(personal, { target: { value: 'DONE' } });
    await waitFor(() => expect(screen.getByLabelText('Общий статус')).toHaveValue('DONE'));
    expect(screen.getByText('Выполнили 1 из 1')).toBeInTheDocument();
  });

  it('модератор назначает сотрудника из общего справочника и архивирует задачу', async () => {
    server.use(...departmentTaskHandlers([]));
    renderTasks(makeProfile({ id: 1, moderator: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Создать задачу' }));
    const dialog = await screen.findByRole('dialog', { name: 'Новая задача' });
    fireEvent.change(within(dialog).getByLabelText('Название'), { target: { value: 'Подготовить отчёт' } });
    fireEvent.click(await within(dialog).findByRole('checkbox', { name: 'Смирнова Вера' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Сохранить задачу' }));

    expect(await screen.findByRole('heading', { name: 'Подготовить отчёт' })).toBeInTheDocument();
    expect(screen.getByText('Выполнили 0 из 1')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Общий статус'), { target: { value: 'ARCHIVED' } });
    await screen.findByText('Задачи не найдены');

    fireEvent.click(screen.getByRole('checkbox', { name: 'Показать архивные' }));
    fireEvent.click(screen.getByRole('button', { name: 'Найти' }));
    expect(await screen.findByRole('heading', { name: 'Подготовить отчёт' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Взять в работу' })).not.toBeInTheDocument();
  });

  it('владелец изменяет название и удаляет задачу с подтверждением', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()]));
    renderTasks(makeProfile({ id: 1, teacher: true }));
    openPopup(await screen.findByRole('button', { name: /^Действия с задачей/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Изменить', hidden: true }));
    const editor = await screen.findByRole('dialog', { name: 'Редактирование задачи' });
    fireEvent.change(within(editor).getByLabelText('Название'), { target: { value: 'Уточнить список групп' } });
    fireEvent.click(within(editor).getByRole('button', { name: 'Сохранить задачу' }));

    expect(await screen.findByRole('heading', { name: 'Уточнить список групп' })).toBeInTheDocument();
    openPopup(screen.getByRole('button', { name: /^Действия с задачей/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Удалить', hidden: true }));
    const confirmation = await screen.findByRole('dialog', { name: 'Удалить задачу?' });
    fireEvent.click(within(confirmation).getByRole('button', { name: 'Удалить' }));
    expect(await screen.findByText('Задачи не найдены')).toBeInTheDocument();
  });

  it('переключает список на диаграмму с периодом задачи и линией сегодня', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()]));
    renderTasks();
    await screen.findByRole('heading', { name: 'Проверить список учебных групп' });
    fireEvent.click(screen.getByRole('button', { name: 'Диаграмма Ганта' }));
    const gantt = screen.getByRole('region', { name: 'Диаграмма Ганта' });

    expect(within(gantt).getByText(/Сегодня/)).toBeInTheDocument();
    expect(within(gantt).getByRole('img', { name: /25.11.2026 — 03.12.2026/ })).toBeInTheDocument();
    fireEvent.click(within(gantt).getByRole('button', { name: /Проверить список учебных групп/ }));
    const details = screen.getByRole('dialog', { name: 'Подробности задачи' });
    expect(within(details).getByRole('heading', { name: 'Проверить список учебных групп' })).toBeVisible();
    expect(within(details).queryByText('Изменить')).not.toBeInTheDocument();
  });
  it('показывает группу без счётчика 0/0 и отмечает просроченную задачу на один день', async () => {
    const task = makeDepartmentTask({ startDate: '2020-01-10', dueDate: '2020-01-10', audienceLabel: 'Оргкомитет' });
    server.use(...departmentTaskHandlers([task]));
    renderTasks();
    expect(await screen.findByText('Оргкомитет')).toBeVisible();
    expect(screen.getByText('Просрочена')).toBeVisible();
    expect(screen.getByText('10.01.2020')).toBeVisible();
    expect(screen.queryByText(/0\/0 выполнено/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Диаграмма Ганта' }));
    const row = screen.getByRole('button', { name: /Проверить список учебных групп/ });
    expect(within(row).getByText('10.01.2020')).toBeVisible();
    expect(within(row).getByText('Просрочена')).toBeVisible();
  });

  it('показывает ошибку у того поля, где она допущена, и ничего не отправляет', async () => {
    server.use(...departmentTaskHandlers([]));
    renderTasks(makeProfile({ id: 1, moderator: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Создать задачу' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Новая задача' }));
    fireEvent.change(dialog.getByLabelText('Название'), { target: { value: 'Отчёт' } });
    fireEvent.change(dialog.getByLabelText('Дата начала'), { target: { value: '31.02.2027' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Сохранить задачу' }));

    expect(dialog.getByLabelText('Дата начала')).toHaveAccessibleDescription('Введите дату в формате ДД.ММ.ГГГГ');
    expect(dialog.getByLabelText('Дата начала')).toHaveFocus();
    expect(dialog.getByLabelText('Срок')).toBeValid();

    fireEvent.click(dialog.getByRole('button', { name: 'Отмена' }));
    expect(screen.getByRole('dialog', { name: 'Уйти без сохранения?' })).toBeInTheDocument();
  });

  it('выполненную задачу в работу уже не берут', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask({ status: 'DONE' })]));
    renderTasks();

    await screen.findByRole('article');

    expect(screen.queryByRole('button', { name: 'Взять в работу' })).not.toBeInTheDocument();
  });

  it('выделяет высокий приоритет, а обычный не подписывает', async () => {
    server.use(...departmentTaskHandlers([
      makeDepartmentTask({ id: 1, title: 'Срочная', priority: 'HIGH' }),
      makeDepartmentTask({ id: 2, title: 'Обычная', priority: 'NORMAL' }),
    ]));
    renderTasks();

    expect(await screen.findByText('Высокий приоритет')).toBeVisible();
    expect(screen.queryByText('Обычный приоритет')).not.toBeInTheDocument();
  });

  it('состояние исполнителя называет отдельно от статуса задачи', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask({
      description: null,
      assignees: [{
        userId: 7, firstName: 'Ольга', lastName: 'Андреева', status: 'OPEN',
        assignedAt: '2026-11-25T09:00:00Z', completedAt: null,
      }],
    })]));
    renderTasks();

    const people = await screen.findByRole('list', { name: 'Исполнители', hidden: true });

    expect(people).toHaveTextContent('Андреева Ольга, не начато');
  });

  it('у просроченной задачи виден и её статус', async () => {
    server.use(...departmentTaskHandlers([
      makeDepartmentTask({ startDate: '2020-01-10', dueDate: '2020-01-12', status: 'IN_PROGRESS' }),
    ]));
    renderTasks();

    const card = within(await screen.findByRole('article'));
    expect(card.getByText('Просрочена')).toBeVisible();
    expect(card.getByText('В работе')).toBeVisible();
  });

  it('стрелки в списке статусов отправляют только итоговый выбор', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()]));
    const sent: unknown[] = [];
    server.use(http.patch('*/api/tasks/:id/status', async ({ request }) => {
      sent.push(await request.clone().json());
    }));
    renderTasks(makeProfile({ id: 1, moderator: true }));
    const status = await screen.findByLabelText('Общий статус');
    status.focus();

    for (const value of ['IN_PROGRESS', 'DONE']) {
      fireEvent.keyDown(status, { key: 'ArrowDown' });
      fireEvent.change(status, { target: { value } });
    }
    expect(status).toHaveValue('DONE');
    fireEvent.keyDown(status, { key: 'Enter' });

    await waitFor(() => expect(sent).toEqual([{ status: 'DONE' }]));
    expect(status).toHaveFocus();
  });

  it('сообщает исход уведомлением', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()]));
    renderTasks(makeProfile({ id: 1, moderator: true }));
    fireEvent.change(await screen.findByLabelText('Общий статус'), { target: { value: 'ARCHIVED' } });
    expect(await screen.findByText('Задача «Проверить список учебных групп» перенесена в архив')).toBeInTheDocument();
  });

  it('отказ статуса — тоже уведомлением', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()]));
    server.use(http.patch('*/api/tasks/:id/status', () =>
      problemResponse(403, { title: 'Forbidden', detail: 'Менять статус может автор задачи.', instance: '/api/tasks/1' })));
    renderTasks(makeProfile({ id: 1, moderator: true }));
    fireEvent.change(await screen.findByLabelText('Общий статус'), { target: { value: 'DONE' } });

    const alert = await screen.findByText(/Менять статус может автор|Недостаточно прав/);
    expect(alert).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Общий статус')).toHaveValue('OPEN'));
  });
});
