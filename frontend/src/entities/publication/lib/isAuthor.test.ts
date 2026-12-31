import { describe, expect, it } from 'vitest';

import { isAuthor } from './isAuthor';

const person = { lastName: 'Чеканин', firstName: 'Владислав', patronymic: 'Александрович' };

describe('isAuthor', () => {
  it.each([
    'Чеканин В.А.',
    'Чеканин В. А.',
    'В.А. Чеканин',
    'Чеканин В.',
    'Чеканин ВА',
    'Чеканин Владислав Александрович',
    'Владислав Чеканин',
    'Чеканин',
  ])('узнаёт автора: %s', (written) => {
    expect(isAuthor(written, person)).toBe(true);
  });

  it.each(['Чеканин А.В.', 'Чеканина В.А.', 'Чеканин В.И.', 'Чеканин Виктор', 'Иванов В.А.'])(
    'отличает другого человека: %s',
    (written) => {
      expect(isAuthor(written, person)).toBe(false);
    },
  );

  it('не различает «е» и «ё»', () => {
    expect(isAuthor('Семенов П.', { lastName: 'Семёнов', firstName: 'Пётр' })).toBe(true);
  });
});
