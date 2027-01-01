import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { authKeys } from '@features/auth/api/profileQuery';
import { clearSession, setAccessToken } from '@shared/api';
import { makeProfile, postgraduateHandlers, profileHandlers, subjectHandlers, teacherHandlers } from '@shared/api/mocks';
import { publicationHandlers } from '@shared/api/mocks/publications';
import { server } from '@shared/api/mocks/server';

import './AdminScreens';

import { routes } from './index';
import { prefetchScreen } from './prefetchScreen';

let requests: string[];

const remember = ({ request }: { request: Request }) => {
  const { pathname, search } = new URL(request.url);
  requests.push(pathname + search);
};

beforeEach(() => {
  requests = [];
  server.events.on('request:start', remember);
  server.use(...subjectHandlers(), ...postgraduateHandlers(), ...teacherHandlers(), ...publicationHandlers());
});

afterEach(() => {
  server.events.removeListener('request:start', remember);
  clearSession();
});

function createClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
}

async function open(client: QueryClient, path: string) {
  prefetchScreen(client, path);
  await waitFor(() => {
    expect(requests).not.toHaveLength(0);
    expect(client.isFetching()).toBe(0);
  }, { timeout: 5000 });
  requests = [];

  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );
  await screen.findByRole('heading', { level: 1 }, { timeout: 5000 });
  await waitFor(() => expect(client.isFetching()).toBe(0));
}

describe('prefetchScreen', () => {
  it.each([
    '/',
    '/about/news?page=2',
    '/about/employee/teachers',
    '/educational-activities/schedule/schedule-summary',
    '/educational-activities/bachelor/edu-plans',
    '/scientific-activities/publications/main-science-page',
  ])('страница %s открывается без повторного запроса', async (path) => {
    await open(createClient(), path);

    expect(requests).toEqual([]);
  });

  it.each(['/admin/news?postType=news', '/admin/teachers', '/admin/subjects'])(
    'раздел %s открывается без повторного запроса',
    async (path) => {
      const profile = makeProfile({ moderator: true });
      const client = createClient();
      client.setQueryData(authKeys.profile, profile);
      setAccessToken('test-access-token');
      server.use(...profileHandlers(profile));

      await open(client, path);

      expect(requests).toEqual([]);
    },
  );

  it('чужой адрес не трогает', () => {
    const client = createClient();
    prefetchScreen(client, 'https://stankin.ru/about/news');

    expect(client.isFetching()).toBe(0);
    expect(requests).toEqual([]);
  });
});
