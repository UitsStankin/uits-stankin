import { act, fireEvent, screen } from '@testing-library/react';
import { Home, User } from 'lucide-react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAppStore } from '@shared/store';
import type { NavItem } from '@shared/types';
import { renderWithProviders } from '@/test/render';

import Navbar from './index';

const ITEMS: NavItem[] = [
  { key: 'home', title: 'Главная', path: '/', icon: Home },
  {
    key: 'about',
    title: 'О кафедре',
    children: [
      {
        key: 'staff',
        title: 'Сотрудники',
        children: [{ key: 'teachers', title: 'Преподаватели', path: '/teachers', icon: User }],
      },
      { key: 'contacts', title: 'Контакты', path: '/contacts' },
    ],
  },
];

const width = window.innerWidth;

function resizeTo(value: number) {
  Object.defineProperty(window, 'innerWidth', { value, configurable: true, writable: true });
}

afterEach(() => {
  resizeTo(width);
  vi.useRealTimers();
  act(() => useAppStore.getState().closeMobileNav());
});

describe('меню на компьютере', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resizeTo(1440);
  });

  function hover(name: string) {
    fireEvent.mouseEnter(screen.getByRole('button', { name }).closest('li')!);
    act(() => void vi.advanceTimersByTime(200));
  }

  it('клик закрепляет раздел, открытый наведением, и закрывает вторым нажатием', () => {
    renderWithProviders(<Navbar items={ITEMS} />, { route: '/' });
    const about = screen.getByRole('button', { name: 'О кафедре' });
    hover('О кафедре');
    expect(about).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(about);
    expect(about).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(about);
    expect(about).toHaveAttribute('aria-expanded', 'false');
  });

  it('Escape закрывает один уровень и возвращает фокус на его кнопку', () => {
    renderWithProviders(<Navbar items={ITEMS} />, { route: '/' });
    fireEvent.click(screen.getByRole('button', { name: 'О кафедре' }));
    fireEvent.click(screen.getByRole('button', { name: 'Сотрудники' }));
    const link = screen.getByRole('link', { name: 'Преподаватели' });
    link.focus();
    fireEvent.keyDown(link, { key: 'Escape' });

    expect(screen.queryByRole('link', { name: 'Преподаватели' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Контакты' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Сотрудники' })).toHaveFocus();
  });
});

describe('меню на телефоне', () => {
  beforeEach(() => resizeTo(375));

  it('забирает фокус в панель и возвращает его на кнопку', () => {
    renderWithProviders(
      <>
        <button type="button">Бургер</button>
        <Navbar items={ITEMS} />
      </>,
      { route: '/' },
    );
    screen.getByRole('button', { name: 'Бургер' }).focus();
    act(() => useAppStore.getState().openMobileNav());
    expect(screen.getByRole('button', { name: 'Закрыть меню' })).toHaveFocus();

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Бургер' })).toHaveFocus();
  });

  it('вкладывает страницы в раскрытый раздел и не показывает у них значков', () => {
    renderWithProviders(<Navbar items={ITEMS} />, { route: '/teachers' });
    act(() => useAppStore.getState().openMobileNav());

    const staff = screen.getByRole('button', { name: 'Сотрудники' });
    expect(staff).toHaveAttribute('aria-expanded', 'true');
    const nested = document.getElementById(staff.getAttribute('aria-controls')!)!;
    const teachers = screen.getByRole('link', { name: 'Преподаватели' });
    expect(nested).toContainElement(teachers);
    expect(nested).not.toContainElement(screen.getByRole('link', { name: 'Контакты' }));
    expect(teachers.querySelector('svg')).toBeNull();
    expect(screen.getByRole('link', { name: 'Главная' }).querySelector('svg')).not.toBeNull();
  });

  it('при новом открытии раскрывает только ветку текущей страницы', () => {
    renderWithProviders(<Navbar items={ITEMS} />, { route: '/contacts' });
    act(() => useAppStore.getState().openMobileNav());
    const expanded = (name: string) =>
      screen.getByRole('button', { name }).getAttribute('aria-expanded');
    expect(expanded('О кафедре')).toBe('true');
    expect(expanded('Сотрудники')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Сотрудники' }));
    expect(expanded('Сотрудники')).toBe('true');

    act(() => useAppStore.getState().closeMobileNav());
    act(() => useAppStore.getState().openMobileNav());
    expect(expanded('О кафедре')).toBe('true');
    expect(expanded('Сотрудники')).toBe('false');
  });
});
