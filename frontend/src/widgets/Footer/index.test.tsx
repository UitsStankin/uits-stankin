import { act, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import Footer from './index';

afterEach(() => {
  vi.useRealTimers();
});

it('меняет год в открытой вкладке', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-31T20:59:30Z'));
  renderWithProviders(<Footer />);
  expect(screen.getByText(/©/)).toHaveTextContent('2026');

  act(() => {
    vi.advanceTimersByTime(60_000);
  });
  expect(screen.getByText(/©/)).toHaveTextContent('2027');
});
