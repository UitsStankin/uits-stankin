import { createBrowserRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isLocalHost, startMetrika } from './metrika';

afterEach(() => {
  vi.restoreAllMocks();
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

    // Имитируем обработку команд загруженным счётчиком.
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

  it('удаляет все q из init, referrer и hit, сохраняя фильтры, якорь и адрес в браузере', async () => {
    vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://example.org/?q=Иванов&from=main');
    const page = '/scientific-activities/postgraduate';
    history.replaceState(null, '', page + '?q=Петров&page=2&%71=Сидоров#results');
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);

    expect(window.ym?.a).toEqual([[115692264, 'init', expect.objectContaining({
      url: location.origin + page + '?page=2#results',
      referrer: 'https://example.org/?from=main',
      webvisor: false,
    })]]);
    expect(new URL(location.href).searchParams.getAll('q')).toEqual(['Петров', 'Сидоров']);

    await router.navigate(page + '?page=2&q=Орлов#results');
    await router.navigate(page + '?page=2#results');
    await router.navigate(page + '?q=Котов&page=2#results');
    await router.navigate(page + '?q=Котов&page=3#results');
    expect(window.ym?.a?.slice(1)).toEqual([
      [115692264, 'hit', location.origin + page + '?page=3#results'],
    ]);
    stop();
    router.dispose();
  });

  it('останавливает запись перед поиском и учитывает переходы ровно один раз', async () => {
    const tag = vi.fn();
    window.ym = tag;
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    const home = location.href;
    const page = '/scientific-activities/postgraduate';
    await router.navigate(page);
    await router.navigate(page + '?q=Иванов');
    await router.navigate(page + '?q=Орлов&page=2');
    await router.navigate('/');
    expect(tag.mock.calls).toEqual([
      [115692264, 'init', expect.objectContaining({ url: home, webvisor: true })],
      [115692264, 'destruct'],
      [115692264, 'init', expect.objectContaining({ webvisor: false, defer: true, url: location.origin + page })],
      [115692264, 'hit', location.origin + page],
      [115692264, 'hit', location.origin + page + '?page=2'],
      [115692264, 'destruct'],
      [115692264, 'init', expect.objectContaining({
        webvisor: true, defer: true, referrer: location.origin + page + '?page=2', url: home,
      })],
      [115692264, 'hit', home],
    ]);
    stop();
    router.dispose();
  });

  it('не записывает адрес с q, появившийся до загрузки скрипта, и не дублирует просмотр', async () => {
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    const first = location.href;
    await router.navigate('/?q=Иванов');
    expect(window.ym?.a).toEqual([[115692264, 'init', expect.objectContaining({
      webvisor: false, url: first,
    })]]);
    stop();
    router.dispose();
  });

  it('отключает запись, если q есть только в document.referrer', () => {
    vi.spyOn(document, 'referrer', 'get').mockReturnValue('https://example.org/search?q=Иванов');
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    expect(window.ym?.a).toEqual([[115692264, 'init', expect.objectContaining({
      referrer: 'https://example.org/search', webvisor: false,
    })]]);
    stop();
    router.dispose();
  });

  it.each(['/admin', '/admin/users?q=Иванов', '/ADMIN/postgraduates', '/%61dmin/users', '/corp', '/corp/personal'])(
    'не загружает tag.js при входе в %s', async (path) => {
      history.replaceState(null, '', path);
      const router = createBrowserRouter([{ path: '*' }]);
      const stop = startMetrika(router);
      await router.navigate('/corp/calendar');
      expect(window.ym).toBeUndefined();
      expect(document.querySelector('script[src*="mc.yandex.ru"]')).toBeNull();

      await router.navigate('/corporate');
      await router.revalidate();
      expect(window.ym?.a).toEqual([[115692264, 'init', expect.objectContaining({ url: location.href })]]);
      stop();
      router.dispose();
    },
  );

  it.each([
    ['поиск аспирантов', '/scientific-activities/postgraduate'],
    ['отбор по автору', '/scientific-activities/publications/main-science-page?author=Петров'],
    ['вход', '/auth/login'],
  ])('без Вебвизора и карты кликов: %s', (_, path) => {
    history.replaceState(null, '', path);
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);

    expect(window.ym?.a).toEqual([[115692264, 'init', expect.objectContaining({
      webvisor: false,
      clickmap: false,
      url: location.origin + path.split('?')[0],
    })]]);
    stop();
    router.dispose();
  });

  it.each(['edit_author', 'manage_tags', 'serp-api-search?author=Петров', 'new?title=Черновик', '7/edit'])(
    'не работает на служебной странице публикаций %s', (page) => {
      history.replaceState(null, '', `/scientific-activities/publications/${page}`);
      const router = createBrowserRouter([{ path: '*' }]);
      const stop = startMetrika(router);

      expect(window.ym).toBeUndefined();
      stop();
      router.dispose();
    },
  );

  it('не считает просмотром листание недель расписания', async () => {
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    const page = '/educational-activities/schedule/schedule-summary';
    await router.navigate(page);
    await router.navigate(`${page}?week=2026-11-16`);
    await router.navigate(`${page}?week=2026-11-23&cabinet=1`);

    expect(window.ym?.a?.slice(1)).toEqual([[115692264, 'hit', location.origin + page]]);
    stop();
    router.dispose();
  });

  it('останавливает активную Метрику до выхода из закрытых разделов', async () => {
    const tag = vi.fn();
    window.ym = tag;
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    await router.navigate('/admin/users?q=Иванов');
    await router.navigate('/admin/postgraduates?q=Сидоров');
    await router.navigate('/corp/personal');
    await router.navigate('/');
    expect(tag.mock.calls).toEqual([
      [115692264, 'init', expect.objectContaining({ url: location.href })],
      [115692264, 'destruct'],
      [115692264, 'init', expect.objectContaining({ url: location.href })],
    ]);
    stop();
    router.dispose();
  });

  it('отменяет отложенный init при переходе в личный кабинет до загрузки tag.js', async () => {
    const router = createBrowserRouter([{ path: '*' }]);
    const stop = startMetrika(router);
    await router.navigate('/news');
    await router.navigate('/corp/personal');
    expect(window.ym?.a).toEqual([]);
    document.querySelector('script[src*="mc.yandex.ru"]')?.dispatchEvent(new Event('load'));
    await router.navigate('/');
    await router.navigate('/admin');
    expect(window.ym?.a).toEqual([
      [115692264, 'init', expect.objectContaining({ url: location.origin + '/' })],
      [115692264, 'destruct'],
    ]);
    expect(document.querySelectorAll('script[src*="mc.yandex.ru"]')).toHaveLength(1);
    stop();
    router.dispose();
  });
});
