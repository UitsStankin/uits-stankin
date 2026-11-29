import { api } from '@shared/api';
import type { Page, UserEvent } from '@shared/types';

const EVENTS_PATH = '/api/events';

/**
 * Страница — максимум контракта: больший `size` бэкенд молча урезает
 * до сотни (docs/API.md, «Пагинация списков»).
 */
const PAGE_SIZE = 100;

/**
 * Все страницы событий пользователя за запрошенный период,
 * по возрастанию начала.
 *
 * Страницы — последовательно: `totalPages` известен только после первой.
 * Пустая страница останавливает обход, даже если счётчик обещает больше:
 * событие, удалённое между запросами, иначе сдвинуло бы счёт, и цикл
 * не закончился бы на странице за пределами данных.
 */
export async function fetchEvents(
  period: { from: string; to: string },
  signal?: AbortSignal,
): Promise<UserEvent[]> {
  const events: UserEvent[] = [];

  for (let page = 0; ; page++) {
    const { data } = await api.get<Page<UserEvent>>(EVENTS_PATH, {
      params: { ...period, page, size: PAGE_SIZE },
      signal,
    });

    events.push(...data.content);

    if (data.content.length === 0 || page + 1 >= data.totalPages) return events;
  }
}
