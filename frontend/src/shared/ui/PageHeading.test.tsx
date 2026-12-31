import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { PageHeading } from './PageHeading';

it('называет вкладку по заголовку страницы и убирает название при уходе', () => {
  const { rerender, unmount } = render(<PageHeading>Преподаватели</PageHeading>);
  expect(screen.getByRole('heading', { level: 1, name: 'Преподаватели' })).toBeInTheDocument();
  expect(document.title).toBe('Преподаватели — Кафедра УИТС');

  rerender(<PageHeading>Конференции</PageHeading>);
  expect(document.title).toBe('Конференции — Кафедра УИТС');

  unmount();
  expect(document.title).toBe('Кафедра УИТС');
});
