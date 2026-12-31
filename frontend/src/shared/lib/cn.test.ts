import { expect, it } from 'vitest';

import { cn } from './cn';

it('размер заголовка и цвет текста живут вместе, а другой размер его заменяет', () => {
  expect(cn('text-h4 text-text-heading')).toBe('text-h4 text-text-heading');
  expect(cn('text-h4 text-text-heading', 'text-h3')).toBe('text-text-heading text-h3');
  expect(cn('text-h5', 'text-danger')).toBe('text-h5 text-danger');
});
