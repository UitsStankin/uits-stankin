const LETTER = '[а-яё]';
const VOWEL = '[аеёиоуыэюя]';
const CONSONANT = '[бвгджзклмнпрстфхцчшщ]';
const FIRST_VOWEL = '[АЕЁИОУЫЭЮЯаеёиоуыэюя]';
const FIRST_CONSONANT = '[БВГДЖЗКЛМНПРСТФХЦЧШЩбвгджзклмнпрстфхцчшщ]';

const SYLLABLE_END = new RegExp(
  [
    `(?<=${LETTER})[йъь](?=${LETTER}{2})`,
    `(?<=${LETTER})${VOWEL}(?=${VOWEL}${LETTER})`,
    `${FIRST_VOWEL}${CONSONANT}(?=${CONSONANT}{1,2}${VOWEL})`,
    `${FIRST_CONSONANT}${VOWEL}(?=${CONSONANT}${VOWEL})`,
    `${VOWEL}${CONSONANT}{2}(?=${CONSONANT}{2}${VOWEL})`,
  ].join('|'),
  'g',
);

/** Мягкие переносы в русских словах: Chrome сам их по слогам не переносит. */
export function softHyphens(text: string): string {
  return text.replace(SYLLABLE_END, '$&\u00AD');
}
