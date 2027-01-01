import { Children, isValidElement, type ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { matchRoutes } from 'react-router';

import { queuePreload, preloadInBackground, type Preloadable } from '@shared/lib/preloadable';

import { routes } from './index';
import { warmQueries } from './warmQueries';

const STAFF_PATH = /^\/(admin|corp)(\/|$)|\/edit_author$/;

const loadPublicQueries = async () => (await import('./publicQueries')).PUBLIC_QUERIES;
const loadStaffQueries = async () => (await import('./staffQueries')).STAFF_QUERIES;

queuePreload(loadPublicQueries);
queuePreload(loadStaffQueries, 'moderator');

export function prefetchScreen(client: QueryClient, href: string): void {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return;

  for (const { route } of matchRoutes(routes, url.pathname) ?? []) preloadElement(route.element);

  const load = STAFF_PATH.test(url.pathname) ? loadStaffQueries : loadPublicQueries;
  void preloadInBackground(async () => warmQueries(await load(), client, url));
}

function preloadElement(node: ReactNode): void {
  if (!isValidElement<{ children?: ReactNode }>(node)) return;

  if (typeof node.type === 'function' && 'preload' in node.type) {
    void preloadInBackground((node.type as unknown as Preloadable<object>).preload);
  }

  Children.forEach(node.props.children, preloadElement);
}
