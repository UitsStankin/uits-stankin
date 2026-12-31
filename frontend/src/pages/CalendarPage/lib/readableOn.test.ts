import { expect, it } from 'vitest';

import { readableOn } from './readableOn';

it.each([
  ['#11a1fd', '#0f2a56'],
  ['#ffc833', '#0f2a56'],
  ['#163a70', '#ffffff'],
  ['#9E1B32', '#ffffff'],
])('на %s пишет цветом %s', (background, text) => {
  expect(readableOn(background)).toBe(text);
});
