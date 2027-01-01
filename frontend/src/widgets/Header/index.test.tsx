import { fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';
import { clearSession } from '@shared/api';
import { makeProfile } from '@shared/api/mocks';
import Header from './index';

const root = document.documentElement;
const key = 'uits.reading-settings.v1';

afterEach(() => {
  localStorage.removeItem(key);
  clearSession();
});

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('Шапка сайта', () => {
  it('разделяет переходы в университет и на главную кафедры', () => {
    renderWithProviders(<Header />);
    const official = screen.getByRole('link', { name: /СТАНКИН/ });
    expect(official).toHaveAttribute('href', 'https://stankin.ru');
    expect(official).toHaveAttribute('target', '_blank');
    expect(official).toHaveAttribute('rel', 'noopener noreferrer');
    const home = screen.getByRole('link', { name: 'УИТС — на главную' });
    expect(home).toHaveAttribute('href', '/');
    expect(home.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('link')[0]).toBe(home);
  });

  it('маскирует имя, аватар и раскрытое меню профиля', () => {
    renderWithProviders(<Header />, { queryClient: signInAs(makeProfile({ firstName: 'Иван' })) });
    const button = screen.getByRole('button', { name: /Иван/ });
    expect(button.closest('.ym-hide-content')).not.toBeNull();
    fireEvent.click(button);
    expect(document.getElementById('profile-menu')?.closest('.ym-hide-content')).toBe(button.parentElement);
  });

  it('восстанавливает параметры на входе и возвращает обычную версию', () => {
    const first = renderWithProviders(<Header />);
    click('Версия для слабовидящих');
    for (const [label, size] of [['110%', '110'], ['125%', '125'], ['150%', '150']]) {
      click(label);
      expect(root).toHaveAttribute('data-font-size', size);
    }
    click('Белый на чёрном');
    fireEvent.click(screen.getByLabelText('Скрыть изображения'));
    click('Готово');
    first.unmount();
    renderWithProviders(<Header variant="auth" />);
    expect(root).toHaveAttribute('data-contrast', 'dark');
    expect(root).toHaveAttribute('data-hide-images');
    expect(root).toHaveAttribute('data-font-size', '150');
    click('Версия для слабовидящих');
    click('Чёрный на белом');
    expect(root).toHaveAttribute('data-contrast', 'light');
    click('Обычная версия');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(root).not.toHaveAttribute('data-contrast');
    expect(root).not.toHaveAttribute('data-font-size');
    expect(root).not.toHaveAttribute('data-hide-images');
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('игнорирует повреждённые настройки', () => {
    localStorage.setItem(key, '{"size":-1,"contrast":"dark","hideImages":true}');
    renderWithProviders(<Header />);
    expect(root).not.toHaveAttribute('data-contrast');
  });
});
