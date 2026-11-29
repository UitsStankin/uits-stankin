import { fireEvent, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@shared/api/mocks/server';
import { teacherHandlers } from '@shared/api/mocks/teachers';
import { renderWithProviders } from '@/test/render';

import { ImportTeachersDialog } from './index';

const IMPORT = '*/api/teachers/import';

function choose(name = 'teachers.csv') {
  fireEvent.change(screen.getByLabelText('Файл с карточками преподавателей'), {
    target: { files: [new File(['ФИО,Должность'], name)] },
  });
}

describe('массовый импорт преподавателей', () => {
  it('отправляет файл на предпросмотр и подтверждение, показывает ошибки строк', async () => {
    const requests: { dryRun: string | null; strategy: string | null; hasFile: boolean }[] = [];
    server.use(http.post(IMPORT, async ({ request }) => {
      const { searchParams } = new URL(request.url);
      const raw = await request.clone().text();
      requests.push({
        dryRun: searchParams.get('dryRun'), strategy: searchParams.get('onDuplicate'),
        hasFile: raw.includes('name="file"'),
      });
    }), ...teacherHandlers([]));

    renderWithProviders(<ImportTeachersDialog onClose={() => undefined} />);
    choose();
    fireEvent.change(screen.getByLabelText('Если карточка уже есть'), { target: { value: 'UPDATE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Проверить файл' }));

    const preview = await screen.findByRole('region', { name: 'Предпросмотр импорта' });
    expect(within(preview).getByText('Укажите должность')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Подтвердить импорт' }));

    expect(await screen.findByRole('region', { name: 'Результат импорта' })).toBeInTheDocument();
    expect(requests).toEqual([
      { dryRun: 'true', strategy: 'UPDATE', hasFile: true },
      { dryRun: 'false', strategy: 'UPDATE', hasFile: true },
    ]);
  });

  it('не отправляет файл неподдерживаемого формата', () => {
    renderWithProviders(<ImportTeachersDialog onClose={() => undefined} />);
    choose('teachers.pdf');
    expect(screen.getByRole('alert')).toHaveTextContent('Выберите файл XLSX или CSV.');
    expect(screen.getByRole('button', { name: 'Проверить файл' })).toBeDisabled();
  });

  it('показывает срок ожидания при ограничении загрузок', async () => {
    server.use(http.post(IMPORT, () => new HttpResponse(null, { status: 429, headers: { 'Retry-After': '15' } })));
    renderWithProviders(<ImportTeachersDialog onClose={() => undefined} />);
    choose();
    fireEvent.click(screen.getByRole('button', { name: 'Проверить файл' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Повторите через 15 секунд.');
  });
  it('сохраняет файл для повторной проверки после 503', async () => {
    server.use(
      http.post(IMPORT, () => new HttpResponse(null, { status: 503 }), { once: true }),
      ...teacherHandlers([]),
    );
    renderWithProviders(<ImportTeachersDialog onClose={() => undefined} />);
    choose();
    fireEvent.click(screen.getByRole('button', { name: 'Проверить файл' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Сервис разбора файлов временно недоступен.');
    expect(screen.queryByRole('button', { name: 'Подтвердить импорт' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Проверить файл' }));
    expect(await screen.findByRole('region', { name: 'Предпросмотр импорта' })).toBeInTheDocument();
  });

});
