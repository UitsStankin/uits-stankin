import type { createBrowserRouter } from 'react-router';
import {
  LOGIN_ROUTE,
  POSTGRADUATE_ROUTE,
  PUBLICATION_MANAGE_ROUTE,
  PUBLICATION_NEW_ROUTE,
  PUBLICATION_SCHOLAR_ROUTE,
  PUBLICATION_TAGS_ROUTE,
  publicationEditRoute,
} from '@shared/config/routes';

const counter = 115692264;

/** Введённое человеком: в отчёты не попадает. */
const personalParams = ['q', 'author', 'title'];
/** Состояние просмотра: без вычёркивания каждое листание стало бы просмотром. */
const viewParams = ['week', 'cabinet'];

const staffPages = new RegExp(
  `^(/admin|/corp|${[
    PUBLICATION_MANAGE_ROUTE,
    PUBLICATION_NEW_ROUTE,
    PUBLICATION_TAGS_ROUTE,
    PUBLICATION_SCHOLAR_ROUTE,
    publicationEditRoute(':id').replace(':id', '[^/]+'),
  ].join('|')})(/|$)`,
);
type Command = [number, 'init', Record<string, unknown>] | [number, 'hit', string] | [number, 'destruct'];

interface Metrika {
  (...args: Command): void;
  a?: Command[];
  l?: number;
}

declare global {
  interface Window {
    ym?: Metrika;
  }
}

function loadTag(onLoad: () => void) {
  // Очередь стандартного загрузчика Метрики сохраняет и переходы до загрузки tag.js.
  const queue: Metrika = (...args) => {
    (queue.a ??= []).push(args);
  };
  queue.l = Date.now();
  window.ym = queue;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
  script.onload = onLoad;
  document.head.append(script);
  return queue;
}

export function isLocalHost(hostname: string) {
  return hostname === 'localhost' || hostname.endsWith('.localhost') ||
    hostname === '[::1]' || hostname === '0.0.0.0' || /^127(?:\.\d+){3}$/.test(hostname);
}

function hasPersonalParams(url: URL) {
  return personalParams.some((name) => url.searchParams.has(name));
}

function reportedUrl(url: URL) {
  for (const name of [...personalParams, ...viewParams]) url.searchParams.delete(name);
  return url.href;
}

export function startMetrika(router: Pick<ReturnType<typeof createBrowserRouter>, 'subscribe'>) {
  const source = URL.canParse(document.referrer) ? new URL(document.referrer) : null;
  const sensitiveReferrer = source !== null && hasPersonalParams(source);
  const referrer = source ? reportedUrl(source) : '';
  let pending: Metrika | undefined;
  let previous: string | undefined;
  let recording = false;

  function stopCounter() {
    if (!previous) return;
    // Пока tag.js в пути, нельзя оставлять init, который выполнится уже в админке.
    if (pending && window.ym === pending) pending.a?.splice(0);
    else window.ym?.(counter, 'destruct');
    previous = undefined;
  }

  function trackPage() {
    const current = new URL(location.href);
    let path: string;
    try {
      path = decodeURI(current.pathname).toLowerCase().replace(/\/+$/, '');
    } catch {
      stopCounter();
      return;
    }
    if (staffPages.test(path)) {
      stopCounter();
      return;
    }

    // Вебвизор и карта кликов читают location и document.referrer сами,
    // мимо переданного url. Там, где вводят фамилию или пароль, остаются
    // только просмотры.
    const recordable = !sensitiveReferrer && !hasPersonalParams(current) &&
      path !== POSTGRADUATE_ROUTE && path !== LOGIN_ROUTE;
    const url = reportedUrl(current);
    const switching = previous !== undefined && recording !== recordable;
    if (switching && pending && window.ym === pending) {
      // До загрузки скрипта можно изменить настройки, сохранив очередь просмотров.
      const init = pending.a?.[0];
      if (init?.[1] === 'init') Object.assign(init[2], { webvisor: recordable, clickmap: recordable });
    } else if (!previous || switching) {
      // При смене режима просмотр отправит hit, иначе его учтёт сам init.
      if (switching) window.ym?.(counter, 'destruct');
      if (!window.ym) pending = loadTag(() => { pending = undefined; });
      window.ym?.(counter, 'init', {
        ssr: true,
        webvisor: recordable,
        clickmap: recordable,
        ecommerce: 'dataLayer',
        ...(switching && { defer: true }),
        referrer: previous ?? referrer,
        url,
        accurateTrackBounce: true,
        trackLinks: true,
      });
    }
    if (previous && url !== previous) window.ym?.(counter, 'hit', url);
    recording = recordable;
    previous = url;
  }

  trackPage();
  return router.subscribe(({ navigation }) => {
    if (navigation.state === 'idle') trackPage();
  });
}
