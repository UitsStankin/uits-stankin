import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { eventHandlers, makeEvent, pageResponse } from '@shared/api/mocks';
import { server } from '@shared/api/mocks/server';

import { fetchEvents } from './eventApi';

const EVENTS = '*/api/events';
const period = { from: '2026-09-01T00:00:00Z', to: '2026-10-01T00:00:00Z' };

describe('fetchEvents', () => {
  it('передаёт границы периода на каждой странице', async () => {
    // 230 событий при сотне на странице — три запроса.
    const many = Array.from({ length: 230 }, (_, index) => makeEvent({ id: index + 1 }));
    const requests: URLSearchParams[] = [];

    server.use(...eventHandlers(many));
    server.events.on('request:start', ({ request }) => {
      requests.push(new URL(request.url).searchParams);
    });

    const events = await fetchEvents(period);
    server.events.removeAllListeners();

    expect(events).toHaveLength(230);
    expect(events.at(-1)?.id).toBe(230);
    expect(requests.map((params) => Object.fromEntries(params))).toEqual([
      { ...period, page: '0', size: '100' },
      { ...period, page: '1', size: '100' },
      { ...period, page: '2', size: '100' },
    ]);
  });

  it('получает пересекающиеся события, включая окончание на нижней границе', async () => {
    server.use(...eventHandlers([
      makeEvent({ id: 1, startedAt: '2026-08-28T10:00:00Z', endedAt: period.from }),
      makeEvent({ id: 2, startedAt: '2026-08-28T10:00:00Z', endedAt: '2026-08-31T23:59:59Z' }),
      makeEvent({ id: 3, startedAt: period.to, endedAt: period.to }),
      makeEvent({ id: 4 }),
    ]));

    expect((await fetchEvents(period)).map(({ id }) => id)).toEqual([1, 4]);
  });

  it('пустой календарь — один запрос и пустой массив', async () => {
    server.use(...eventHandlers([]));

    await expect(fetchEvents(period)).resolves.toEqual([]);
  });

  it('останавливается на пустой странице, даже если счётчик обещает больше', async () => {
    // Событие удалили между запросами: вторая страница пуста, а первая
    // ещё насчитала две. Без остановки цикл не кончился бы никогда.
    let calls = 0;
    server.use(
      http.get(EVENTS, () => {
        calls++;
        const page = pageResponse(calls === 1 ? [makeEvent()] : [], calls - 1, 1);
        return HttpResponse.json({ ...page, totalPages: 5 });
      }),
    );

    await expect(fetchEvents(period)).resolves.toHaveLength(1);
    expect(calls).toBe(2);
  });
});
