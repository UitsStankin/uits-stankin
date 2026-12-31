import type { createBrowserRouter } from 'react-router';
import { POSTGRADUATE_ROUTE } from '@shared/config/routes';

const counter = 115692264;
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

function withoutSearchTerm(url: URL) {
  url.searchParams.delete('q');
  return url.href;
}

export function startMetrika(router: Pick<ReturnType<typeof createBrowserRouter>, 'subscribe'>) {
  const source = URL.canParse(document.referrer) ? new URL(document.referrer) : null;
  const sensitiveReferrer = source?.searchParams.has('q');
  const referrer = source ? withoutSearchTerm(source) : '';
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
    if (/^\/(admin|corp)(\/|$)/.test(path)) {
      stopCounter();
      return;
    }

    // Вебвизор читает location и document.referrer сам. На странице поиска
    // отключаем запись ещё до ввода фамилии, сохраняя обычные просмотры.
    const webvisor = !sensitiveReferrer && path !== POSTGRADUATE_ROUTE && !current.searchParams.has('q');
    const url = withoutSearchTerm(current);
    const switching = previous !== undefined && recording !== webvisor;
    if (switching && pending && window.ym === pending) {
      // До загрузки скрипта можно изменить настройки, сохранив очередь просмотров.
      const init = pending.a?.[0];
      if (init?.[1] === 'init') init[2].webvisor = webvisor;
    } else if (!previous || switching) {
      // При смене режима просмотр отправит hit, иначе его учтёт сам init.
      if (switching) window.ym?.(counter, 'destruct');
      if (!window.ym) pending = loadTag(() => { pending = undefined; });
      window.ym?.(counter, 'init', {
        ssr: true,
        webvisor,
        clickmap: true,
        ecommerce: 'dataLayer',
        ...(switching && { defer: true }),
        referrer: previous ?? referrer,
        url,
        accurateTrackBounce: true,
        trackLinks: true,
      });
    }
    if (previous && url !== previous) window.ym?.(counter, 'hit', url);
    recording = webvisor;
    previous = url;
  }

  trackPage();
  return router.subscribe(({ navigation }) => {
    if (navigation.state === 'idle') trackPage();
  });
}
