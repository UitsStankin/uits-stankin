import { screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { clearSession } from '@shared/api';
import { makeProfile } from '@shared/api/mocks';
import { CALENDAR_ROUTE, PERSONAL_ROUTE } from '@shared/config/routes';
import type { Profile } from '@shared/types';
import { openPopup } from '@/test/popup';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import CorpLayout from './index';

function renderCorp(profile: Profile) {
  return renderWithProviders(
    <Routes>
      <Route path="/corp" element={<CorpLayout />}>
        <Route path={PERSONAL_ROUTE} element={<p>Профиль</p>} />
      </Route>
    </Routes>,
    { route: PERSONAL_ROUTE, queryClient: signInAs(profile) },
  );
}

afterEach(() => {
  clearSession();
});

describe('CorpLayout', () => {
  it('преподавателю — вкладки кабинета и календаря', () => {
    renderCorp(makeProfile({ teacher: true }));

    const nav = screen.getByRole('navigation', { name: 'Разделы личного кабинета' });

    expect(nav.closest('.ym-hide-content')).not.toBeNull();
    expect(screen.getByText('Профиль').closest('.ym-hide-content')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Календарь событий' })).toHaveAttribute(
      'href',
      CALENDAR_ROUTE,
    );
    expect(screen.getByRole('link', { name: 'Личный кабинет' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('админу — тоже: календарь открыт суперпользователю', () => {
    renderCorp(makeProfile({ superuser: true }));

    expect(screen.getByRole('link', { name: 'Календарь событий' })).toBeInTheDocument();
  });

  it('обычному сотруднику показывает ссылки и задачи без календаря', () => {
    renderCorp(makeProfile());

    expect(screen.getByRole('navigation', { name: 'Разделы личного кабинета' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Полезные ссылки' })).toHaveAttribute('href', '/corp/links');
    expect(screen.getByRole('link', { name: 'Задачи кафедры' })).toHaveAttribute('href', '/corp/tasks');
    expect(screen.queryByRole('link', { name: 'Календарь событий' })).not.toBeInTheDocument();
  });

  it('на узком экране те же разделы стоят в раскрывающемся списке', () => {
    renderCorp(makeProfile({ teacher: true }));
    const trigger = screen.getByRole('button', { name: 'Личный кабинет' });
    openPopup(trigger);

    const popup = document.getElementById(trigger.getAttribute('popovertarget') ?? '')!;
    expect(within(popup).getAllByRole('link', { hidden: true }).map((link) => link.textContent)).toEqual([
      'Личный кабинет',
      'Полезные ссылки',
      'Задачи кафедры',
      'Календарь событий',
    ]);
  });
});
