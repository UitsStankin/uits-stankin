import type { QueryClient } from '@tanstack/react-query';

import { authKeys } from '@features/auth';
import { getAccessToken, isSessionSuspended, subscribeSession } from '@shared/api';

/**
 * Не даёт ответам одного пользователя дожить до другого: вход и выход,
 * в том числе в соседней вкладке, выбрасывают из кэша всё, что сейчас
 * не на экране. Открытая страница перечитает своё сама, когда её закроют
 * и откроют снова.
 *
 * Удержанный экран (`isSessionSuspended`) кэш сохраняет: без него форма
 * с несохранённым размонтировалась бы. Профиль там лишь помечается
 * устаревшим — войти заново мог и другой человек.
 */
export function bindSessionToCache(queryClient: QueryClient): () => void {
  let hadToken = getAccessToken() !== null;

  return subscribeSession(() => {
    const hasToken = getAccessToken() !== null;
    if (hasToken === hadToken) return;
    hadToken = hasToken;

    if (isSessionSuspended()) {
      void queryClient.invalidateQueries({ queryKey: authKeys.profile, refetchType: 'none' });
      return;
    }

    // Не `type: 'inactive'`: под него попал бы и профиль, чей запрос
    // без токена выключен, хотя экран его ещё показывает.
    queryClient.removeQueries({ predicate: (query) => query.getObserversCount() === 0 });
    if (!hasToken) queryClient.removeQueries({ queryKey: authKeys.profile });
  });
}
