import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useScrollLock } from './useScrollLock';

function Lock({ isLocked }: { isLocked: boolean }) {
  useScrollLock(isLocked);

  return null;
}

it('держит прокрутку запертой, пока открыто хоть одно окно', () => {
  const { style } = document.documentElement;
  const first = render(<Lock isLocked />);
  const second = render(<Lock isLocked />);

  expect(style.overflow).toBe('hidden');

  first.unmount();
  expect(style.overflow).toBe('hidden');

  second.rerender(<Lock isLocked={false} />);
  expect(style.overflow).toBe('');
  expect(style.paddingRight).toBe('');
});
