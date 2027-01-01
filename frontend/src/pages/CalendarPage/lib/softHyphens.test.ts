import { describe, expect, it } from 'vitest';

import { softHyphens } from './softHyphens';

const visible = (text: string) => softHyphens(text).replaceAll('\u00AD', '-');

describe('softHyphens', () => {
  it.each([
    ['Консультация аспирантов', 'Кон-суль-та-ция ас-пи-ран-тов'],
    ['выпускным работам', 'вы-пус-кным ра-бо-там'],
    ['Экзамен, группа', 'Эк-за-мен, груп-па'],
    ['Приём задолженностей', 'При-ём за-дол-жен-нос-тей'],
  ])('делит «%s» по слогам', (text, expected) => {
    expect(visible(text)).toBe(expected);
  });

  it('не отрывает одну букву и не трогает сокращения, числа и латиницу', () => {
    for (const text of ['Каталог', 'аудитория']) {
      expect(visible(text)).not.toMatch(/(^|-)[а-яё](-|$)/i);
    }
    for (const text of ['ИДБ-23-01', 'ФГАОУ', 'Spring Boot', '415', 'и в на']) {
      expect(softHyphens(text)).toBe(text);
    }
  });
});
