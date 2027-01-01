import type { QueryClient } from '@tanstack/react-query';
import { matchPath } from 'react-router';

import { parseId } from '@shared/lib';

export type WarmScreen = (client: QueryClient, at: { search: URLSearchParams; id: number }) => void;

export function warmQueries(
  screens: Readonly<Record<string, WarmScreen>>,
  client: QueryClient,
  { pathname, searchParams }: URL,
): void {
  for (const [path, warm] of Object.entries(screens)) {
    const match = matchPath(path, pathname);
    if (!match) continue;

    const id = 'id' in match.params ? parseId(match.params.id) : 0;
    if (id !== null) warm(client, { search: searchParams, id });
  }
}
