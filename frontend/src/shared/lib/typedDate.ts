const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Готовая дата `ГГГГ-ММ-ДД`, а не пустое поле и не недописанная строка. */
export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value);
}

export function isTime(value: string): boolean {
  return TIME.test(value);
}

/** Набранное — в вид «ДД.ММ.ГГГГ»: точки встают сами, `/` и `-` тоже подходят. */
export function typeDate(text: string): string {
  if (isIsoDate(text.trim())) return text.trim().split('-').reverse().join('.');

  return groupDigits(text, [2, 2, 4], '.');
}

/** «1.2.2027» — в `2027-02-01`; недописанная или несуществующая дата — в `''`. */
export function dateToIso(text: string): string {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text);
  if (!match) return '';

  const [, day, month, year] = match;
  const iso = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
  const date = new Date(iso + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : '';
}

export function isoToDate(iso: string): string {
  return iso.split('-').reverse().join('.');
}

/** Набранное — в вид «ЧЧ:ММ»: «1030» → «10:30», «930» → «9:30». */
export function typeTime(text: string): string {
  const isShortHour = /^\d{2,3}$/.test(text) && Number(text.slice(0, 2)) > 23;

  return groupDigits(text, isShortHour ? [1, 2] : [2, 2], ':');
}

/** «9:00» — в `09:00`; недописанное остаётся как есть, его назовёт схема. */
export function timeToValue(text: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text);
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : text;
}

/** Разложить цифры по группам; лишние цифры отбрасываются. */
function groupDigits(text: string, sizes: readonly number[], separator: string): string {
  const groups = [''];

  for (const char of text) {
    const index = groups.length - 1;
    const isDigit = char >= '0' && char <= '9';
    const hasNext = index < sizes.length - 1;

    if (!isDigit) {
      if (groups[index] !== '' && hasNext) groups.push('');
    } else if (groups[index].length < sizes[index]) {
      groups[index] += char;
    } else if (hasNext) {
      groups.push(char);
    }
  }

  return groups.join(separator);
}
