import type { QueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { bindSessionToCache } from '@app/providers/sessionCache';
import { useAuth } from '@features/auth';
import LoginPage from '@pages/LoginPage';
import PersonalPage from '@pages/PersonalPage';
import { clearSession, setAccessToken } from '@shared/api';
import { makeProfile, problemResponse, profileHandlers } from '@shared/api/mocks';
import { server } from '@shared/api/mocks/server';
import { createTestQueryClient, renderWithProviders } from '@/test/render';

import ProtectedRoute from './protectedRoute';

const REFRESH = '*/api/users/auth/refresh';
const PROFILE = '*/api/users/profile';

function Who() {
  const { profile, canEdit } = useAuth();
  return <p>{profile ? `Вошёл ${profile.username}${canEdit ? ', модератор' : ''}` : 'Гость'}</p>;
}

let queryClient: QueryClient;
let unbind: () => void;

function renderApp(route = '/corp/personal') {
  return renderWithProviders(
    <>
      <Who />
      <Routes>
        <Route path="/" element={<p>Главная</p>} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/corp/personal" element={<ProtectedRoute><PersonalPage /></ProtectedRoute>} />
      </Routes>
    </>,
    { route, queryClient },
  );
}

/** Вход или выход в соседней вкладке — так, как их видит эта. */
function neighbourTab(value: '1' | null) {
  act(() => {
    if (value === null) localStorage.removeItem('session');
    else localStorage.setItem('session', value);
    window.dispatchEvent(new StorageEvent('storage', { key: 'session', newValue: value }));
  });
}

beforeEach(() => {
  queryClient = createTestQueryClient();
  unbind = bindSessionToCache(queryClient);
});

afterEach(() => {
  unbind();
  act(clearSession);
});

describe('сессия вкладки', () => {
  it('после смены пароля ведёт на вход и объясняет почему', async () => {
    server.use(
      ...profileHandlers(makeProfile()),
      http.post('*/api/users/change-password', () => new HttpResponse(null, { status: 200 })),
    );
    setAccessToken('token');
    renderApp();

    const fill = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    await screen.findByLabelText('Текущий пароль');
    fill('Текущий пароль', 'old-test-password');
    fill('Новый пароль', 'new-test-password');
    fill('Новый пароль ещё раз', 'new-test-password');
    fireEvent.click(screen.getByRole('button', { name: 'Сменить пароль' }));

    expect(await screen.findByText('Пароль изменён, войдите с новым паролем.')).toBeInTheDocument();
    expect(screen.getByText('Гость')).toBeInTheDocument();
  });

  it('забывает прежнего пользователя, когда в соседней вкладке вошёл другой', async () => {
    server.use(...profileHandlers(makeProfile({ username: 'admin', superuser: true })));
    setAccessToken('token');
    renderApp('/');
    expect(await screen.findByText('Вошёл admin, модератор')).toBeInTheDocument();

    neighbourTab(null);
    expect(screen.getByText('Гость')).toBeInTheDocument();

    server.use(
      http.post(REFRESH, () => HttpResponse.json({ accessToken: 'teacher-token' })),
      ...profileHandlers(makeProfile({ username: 'teacher' })),
    );
    neighbourTab('1');

    expect(await screen.findByText('Вошёл teacher')).toBeInTheDocument();
  });

  it('подхватывает повторный вход из соседней вкладки, даже если сама уже восстанавливалась', async () => {
    server.use(
      http.post(REFRESH, () => HttpResponse.json({ accessToken: 'token' })),
      ...profileHandlers(makeProfile()),
    );
    renderApp('/');
    neighbourTab('1');
    expect(await screen.findByText('Вошёл petrov')).toBeInTheDocument();

    neighbourTab(null);
    expect(screen.getByText('Гость')).toBeInTheDocument();
    neighbourTab('1');
    expect(await screen.findByText('Вошёл petrov')).toBeInTheDocument();
  });
});

describe('закрытая страница', () => {
  it('держит экран с кнопкой «Повторить», пока сервер не отвечает', async () => {
    let isDown = true;
    server.use(
      http.get(PROFILE, () =>
        isDown
          ? problemResponse(502, { title: 'Bad Gateway', detail: '', instance: '/' })
          : HttpResponse.json(makeProfile()),
      ),
    );
    setAccessToken('token');
    renderApp();

    expect(await screen.findByText('Не удалось проверить вход')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Вход для персонала' })).not.toBeInTheDocument();

    isDown = false;
    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(await screen.findByRole('heading', { name: 'Личный кабинет' })).toBeInTheDocument();
  });

  it('сохраняет введённое, если сессия закончилась при отправке', async () => {
    let isExpired = true;
    const saved: unknown[] = [];
    const unauthorized = () => problemResponse(401, { title: 'Unauthorized', detail: '', instance: '/' });
    server.use(
      http.get(PROFILE, () => HttpResponse.json(makeProfile())),
      http.put(PROFILE, async ({ request }) => {
        if (isExpired) return unauthorized();
        saved.push(await request.json());
        return HttpResponse.json(makeProfile({ firstName: 'Павел' }));
      }),
      http.post(REFRESH, () =>
        isExpired ? unauthorized() : HttpResponse.json({ accessToken: 'token-2' }),
      ),
    );
    setAccessToken('token');
    renderApp();

    fireEvent.click(await screen.findByRole('button', { name: /Редактировать|Изменить|Править/ }));
    fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Павел' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(await screen.findByRole('dialog', { name: 'Сессия закончилась' })).toBeInTheDocument();
    expect(screen.getByLabelText('Имя')).toHaveValue('Павел');

    isExpired = false;
    neighbourTab('1');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByLabelText('Имя')).toHaveValue('Павел');

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    await waitFor(() => expect(saved).toHaveLength(1));
  });
});
