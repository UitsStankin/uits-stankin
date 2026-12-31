import { createBrowserRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isLocalHost, startMetrika } from './metrika';

afterEach(() => {
  delete window.ym;
  document.querySelectorAll('script[src*="mc.yandex.ru"]').forEach((tag) => tag.remove());
  history.replaceState(null, '', '/');
});

describe('Яндекс.Метрика', () => {
  it('исключает локальные адреса даже для предпросмотра production-сборки', () => {
    for (const host of ['localhost', 'portal.localhost', '127.0.0.1', '[::1]', '0.0.0.0']) {
      expect(isLocalHost(host)).toBe(true);
    }
    expect(isLocalHost('uits.stankin.ru')).toBe(false);
  });

  it('первый просмотр отправляет только init, далее по одному hit на новый адрес', async () => {
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    const script = document.querySelector<HTMLScriptElement>('script[src*="mc.yandex.ru"]');
    expect(script?.src).toBe('https://mc.yandex.ru/metrika/tag.js?id=115692264');
    expect(script?.async).toBe(true);
    const first = location.href;
    await router.navigate('/', { replace: true });
    await router.revalidate();
    expect(window.ym?.a).toEqual([[115692264, 'init', {
      ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer',
      referrer: document.referrer, url: first, accurateTrackBounce: true, trackLinks: true,
    }]]);
    await router.navigate('/news');
    expect(window.ym?.a?.slice(1)).toEqual([[115692264, 'hit', location.href]]);

    // Загрузившийся tag.js заменяет очередь собственной функцией.
    const tag = vi.fn();
    window.ym = tag;
    await router.navigate('/news?page=2');
    await router.navigate('/news?page=2#item');
    await router.navigate('/news?page=2#item', { replace: true });
    await router.navigate('/');
    expect(tag.mock.calls).toEqual([
      [115692264, 'hit', first + 'news?page=2'],
      [115692264, 'hit', first + 'news?page=2#item'],
      [115692264, 'hit', first],
    ]);
    stop();
    router.dispose();
  });
});
