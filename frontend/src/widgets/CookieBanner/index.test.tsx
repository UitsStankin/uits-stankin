import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CookieBanner from './index';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem('uits.cookie-consent.v1');
});

describe('Баннер Cookie', () => {
  it('открывает дословный текст согласия без смены адреса и без принятия', () => {
    render(<CookieBanner />);
    const initial = location.href;
    const link = screen.getByRole('link', { name: 'согласие на использование cookie-файлов' });
    expect(link.closest('p')?.textContent).toBe(
      'На нашем сайте используются файлы Cookie. Оставаясь на сайте, вы даёте своё согласие на использование cookie-файлов.',
    );
    link.focus();
    fireEvent.click(link);
    const dialog = screen.getByRole('dialog', { name: 'Согласие на использование файлов cookies' });
    expect(dialog.querySelector('p')?.textContent).toBe(
      'Продолжая использовать сайт, Вы даете согласие ФГАОУ ВО «МГТУ «СТАНКИН» на обработку файлов cookies и пользовательских данных, собираемых посредством агрегаторов статистики посетителей веб-сайтов в целях ведения статистики посещений сайта.',
    );
    expect(location.href).toBe(initial);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(link).toHaveFocus();
    expect(localStorage.getItem('uits.cookie-consent.v1')).toBeNull();
  });

  it('после согласия не появляется при повторном открытии', () => {
    const { unmount } = render(<CookieBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Соглашаюсь' }));
    expect(screen.queryByRole('region')).toBeNull();
    unmount();
    render(<CookieBanner />);
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('закрывается, когда хранилище недоступно', () => {
    const blocked = () => { throw new DOMException('Доступ запрещён', 'SecurityError'); };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    render(<CookieBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Соглашаюсь' }));
    expect(screen.queryByRole('region')).toBeNull();
  });
});
