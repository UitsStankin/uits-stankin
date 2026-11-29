import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { clearSession } from '@shared/api';
import { makeProfile } from '@shared/api/mocks';
import { departmentTaskHandlers, makeDepartmentTask } from '@shared/api/mocks/departmentTasks';
import { server } from '@shared/api/mocks/server';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import DepartmentTasksPage from './index';

function renderTasks(profile = makeProfile({ id: 2 })) {
  return renderWithProviders(<DepartmentTasksPage />, {
    route: '/corp/tasks',
    queryClient: signInAs(profile),
  });
}

afterEach(() => clearSession());

describe('Задачи кафедры', () => {
  it('сотрудник берёт чужую задачу в работу и завершает своё назначение', async () => {
    server.use(...departmentTaskHandlers([makeDepartmentTask()], { id: 2, firstName: 'Анна', lastName: 'Иванова' }));
    renderTasks();

    expect(screen.queryByRole('button', { name: 'Создать задачу' })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Взять в работу' }));
    const personal = await screen.findByLabelText('Мой статус');
    expect(personal).toHaveValue('IN_PROGRESS');
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
    expect(within(screen.getByLabelText('Общий статус')).queryByRole('option', { name: 'В архиве' }))
      .not.toBeInTheDocument();

    fireEvent.change(personal, { target: { value: 'DONE' } });
    await waitFor(() => expect(screen.getByLabelText('Общий статус')).toHaveValue('DONE'));
    expect(screen.getByText('Исполнители · 1/1 выполнено')).toBeInTheDocument();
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
    expect(screen.getByText('Исполнители · 0/1 выполнено')).toBeInTheDocument();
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
    fireEvent.click(await screen.findByRole('button', { name: 'Изменить' }));
    const editor = await screen.findByRole('dialog', { name: 'Редактирование задачи' });
    fireEvent.change(within(editor).getByLabelText('Название'), { target: { value: 'Уточнить список групп' } });
    fireEvent.click(within(editor).getByRole('button', { name: 'Сохранить задачу' }));

    expect(await screen.findByRole('heading', { name: 'Уточнить список групп' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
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
  it('показывает группу без счётчика 0/0 и отмечает просроченную веху', async () => {
    const task = makeDepartmentTask({ startDate: '2020-01-10', dueDate: '2020-01-10', audienceLabel: 'Оргкомитет' });
    server.use(...departmentTaskHandlers([task]));
    renderTasks();
    expect(await screen.findByText('Оргкомитет')).toBeVisible();
    expect(screen.getByText('Просрочена')).toBeVisible();
    expect(screen.queryByText(/0\/0 выполнено/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Диаграмма Ганта' }));
    const row = screen.getByRole('button', { name: /Проверить список учебных групп/ });
    expect(within(row).getByText('10.01.2020')).toBeVisible();
    expect(within(row).getByText('Просрочена')).toBeVisible();
  });

});
