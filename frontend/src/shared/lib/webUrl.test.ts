import { describe, expect, it } from 'vitest';

import { toWebUrl } from './webUrl';

describe('toWebUrl', () => {
  it.each([
    ['https://stankin.ru/a', 'https://stankin.ru/a'],
    [' stankin.ru/a.pdf ', 'https://stankin.ru/a.pdf'],
    ['//stankin.ru', 'https://stankin.ru'],
    ['stankin.ru:8080/a', 'https://stankin.ru:8080/a'],
    ['', ''],
    ['/media/exams/1.pdf', '/media/exams/1.pdf'],
    ['javascript:alert(1)', null],
    ['mailto:a@b.ru', null],
    ['просто текст', null],
    ['ссылка', null],
  ])('%s → %s', (typed, url) => {
    expect(toWebUrl(typed)).toBe(url);
  });
});
