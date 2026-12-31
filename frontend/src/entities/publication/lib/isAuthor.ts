type Person = { lastName: string; firstName: string; patronymic?: string | null };

function words(value: string): string[] {
  return value
    .split(/[\s.,]+/)
    // «ВА» — два инициала без точек, а не имя.
    .flatMap((word) => (/^[А-ЯЁA-Z]{2,3}$/.test(word) ? [...word] : [word]))
    .map((word) => word.toLowerCase().replaceAll('ё', 'е'))
    .filter(Boolean);
}

/** Имя из записи против имени из карточки: целиком или по первой букве. */
function matches(written: string | undefined, name: string | null | undefined): boolean {
  if (!written || !name) return true;
  const known = name.trim().toLowerCase().replaceAll('ё', 'е');
  return written.length === 1 ? known.startsWith(written) : known === written;
}

/**
 * Этот ли человек записан автором: «Чеканин В.А.», «В. А. Чеканин»,
 * «Чеканин Владислав Александрович». Однофамильцев с одинаковыми
 * инициалами так не различить — связи публикации с карточкой в API нет.
 */
export function isAuthor(written: string, person: Person): boolean {
  const surname = person.lastName.trim().toLowerCase().replaceAll('ё', 'е');
  const rest = words(written);
  const index = rest.indexOf(surname);
  if (index === -1) return false;

  rest.splice(index, 1);
  return matches(rest[0], person.firstName) && matches(rest[1], person.patronymic);
}
