import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import Pagination from './index';

const fullWidth = window.innerWidth;

afterEach(() => {
  window.innerWidth = fullWidth;
});

function renderPagination(page: number, totalPages: number) {
  return renderWithProviders(
    <Pagination page={page} totalPages={totalPages} buildHref={(target) => `/news?page=${target}`} />,
  );
}

const pages = () => screen.getAllByRole('link', { name: /^Страница/ }).map(({ textContent }) => textContent);

describe('Pagination', () => {
  it('ставит стрелки по краям, а номера между ними', () => {
    renderPagination(2, 3);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual([
      'Предыдущая страница',
      'Страница 1',
      'Страница 3',
      'Следующая страница',
    ]);
    expect(screen.getByText('2')).toHaveAttribute('aria-current', 'page');
  });

  it('на первой странице не даёт листать назад', () => {
    renderPagination(1, 2);

    expect(screen.queryByRole('link', { name: 'Предыдущая страница' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Следующая страница' })).toHaveAttribute('href', '/news?page=2');
  });

  it('на широком экране показывает соседние номера', () => {
    renderPagination(6, 12);
    expect(pages()).toEqual(['1', '5', '7', '12']);
  });

  it('на узком экране оставляет только края и текущую', () => {
    window.innerWidth = 375;
    renderPagination(6, 12);

    expect(pages()).toEqual(['1', '12']);
  });

  it('из одной страницы переключателя не делает', () => {
    renderPagination(1, 1);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
