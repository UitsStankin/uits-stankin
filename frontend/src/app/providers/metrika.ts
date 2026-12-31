import type { createBrowserRouter } from 'react-router';

const counter = 115692264;
type Command = [number, 'init', Record<string, unknown>] | [number, 'hit', string];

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

function loadTag() {
  // Очередь стандартного загрузчика Метрики сохраняет и переходы до загрузки tag.js.
  const queue: Metrika = (...args) => {
    (queue.a ??= []).push(args);
  };
  queue.l = Date.now();
  window.ym = queue;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
  document.head.append(script);
}

export function isLocalHost(hostname: string) {
  return hostname === 'localhost' || hostname.endsWith('.localhost') ||
    hostname === '[::1]' || hostname === '0.0.0.0' || /^127(?:\.\d+){3}$/.test(hostname);
}

export function startMetrika(router: Pick<ReturnType<typeof createBrowserRouter>, 'subscribe'>) {
  if (!window.ym) loadTag();

  let previous = location.href;
  window.ym?.(counter, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: previous,
    accurateTrackBounce: true,
    trackLinks: true,
  });

  // init уже учёл начальный URL. Роутер сообщает также о загрузке данных,
  // блокировках и повторных рендерах без смены адреса.
  return router.subscribe(({ navigation }) => {
    if (navigation.state !== 'idle' || location.href === previous) return;
    previous = location.href;
    window.ym?.(counter, 'hit', previous);
  });
}
