import { fireEvent, screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { clearSession } from '@shared/api';
import { makeProfile } from '@shared/api/mocks';
import { ADMIN_NEWS_ROUTE, ADMIN_ROUTE, ADMIN_TEACHERS_ROUTE, publicationRoute } from '@shared/config/routes';
import { openPopup } from '@/test/popup';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import AdminLayout from './index';

function renderAdmin(route: string, superuser = true) {
  return renderWithProviders(
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="*" element={<p>Экран раздела</p>} />
      </Route>
    </Routes>,
    { route, queryClient: signInAs(makeProfile(superuser ? { superuser } : { moderator: true })) },
  );
}

function sectionMenu(name: string) {
  const nav = screen.getByRole('navigation', { name: 'Разделы админки' });
  const trigger = within(nav).getByRole('button', { name });
  const popup = () => document.getElementById(trigger.getAttribute('popovertarget') ?? '')!;
  return { nav, trigger, popup };
}

afterEach(() => {
  clearSession();
});

describe('AdminLayout', () => {
  it('на кнопке меню стоит открытый раздел, а в списке — все десять', () => {
    renderAdmin(`${ADMIN_TEACHERS_ROUTE}/5`);
    const { trigger, popup } = sectionMenu('Преподаватели');

    expect(within(popup()).queryAllByRole('link', { hidden: true })).toHaveLength(0);
    openPopup(trigger);

    expect(within(popup()).getAllByRole('link', { hidden: true })).toHaveLength(10);
    expect(within(popup()).getByRole('link', { current: 'page', hidden: true })).toHaveTextContent('Преподаватели');
  });

  it('по выбору раздела закрывает список и меняет надпись на кнопке', () => {
    renderAdmin(ADMIN_TEACHERS_ROUTE);
    const { trigger, popup } = sectionMenu('Преподаватели');
    openPopup(trigger);

    const link = within(popup()).getByRole('link', { name: 'Новости и объявления', hidden: true });
    expect(link).toHaveAttribute('href', ADMIN_NEWS_ROUTE);
    fireEvent.click(link);

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Новости и объявления');
  });

  it('публикации правятся вне /admin, но раздел в меню отмечен', () => {
    renderAdmin(publicationRoute(7));

    expect(sectionMenu('Научные публикации').trigger).toBeInTheDocument();
  });

  it('на главной админки меню остаётся только широкому экрану', () => {
    renderAdmin(ADMIN_ROUTE);

    expect(sectionMenu('Разделы админки').nav).toHaveClass('hidden', 'lg:block');
  });

  it('модератору учётные записи не показывает', () => {
    renderAdmin(ADMIN_TEACHERS_ROUTE, false);
    const { trigger, popup } = sectionMenu('Преподаватели');
    openPopup(trigger);

    expect(within(popup()).getAllByRole('link', { hidden: true })).toHaveLength(9);
    expect(screen.queryByRole('link', { name: 'Учётные записи', hidden: true })).not.toBeInTheDocument();
  });
});
