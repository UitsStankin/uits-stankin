import { portalYear } from '@shared/lib/portalDate';
import { toWebUrl } from '@shared/lib/webUrl';
import type { PublicationInput } from '@shared/types/publication.types';

export type PublicationField = 'name' | 'authors' | 'description' | 'source' | 'year' | 'url' | 'pdf';
export type PublicationErrors = Partial<Record<PublicationField, string>>;

const MIN_YEAR = 1900;
const MAX_PDF_SIZE = 15 * 1024 * 1024;

/** Поля формы — в тело запроса; рядом — что в них не так. */
export function readPublication(data: FormData, pdf: File | undefined) {
  const value = (key: string) => String(data.get(key) ?? '').trim();
  const authors = value('authors').split('\n').map((name) => name.trim()).filter(Boolean);
  const year = Number(value('year'));
  const url = toWebUrl(value('url'));
  const maxYear = portalYear() + 1;

  const errors: PublicationErrors = {};
  if (!value('name')) errors.name = 'Укажите название';
  if (!authors.length) errors.authors = 'Укажите хотя бы одного автора';
  else if (authors.some((author) => author.length > 200)) errors.authors = 'Имя автора — не длиннее 200 символов';
  if (!value('description')) errors.description = 'Добавьте описание';
  if (!value('source')) errors.source = 'Укажите источник';
  if (!value('year')) errors.year = 'Укажите год';
  else if (!Number.isInteger(year) || year < MIN_YEAR || year > maxYear) {
    errors.year = `Год — от ${MIN_YEAR} до ${maxYear}`;
  }
  if (url === null) errors.url = 'Нужна ссылка вида https://example.ru';
  else if (url.length > 200) errors.url = 'Ссылка не длиннее 200 символов';
  if (pdf && pdf.size > MAX_PDF_SIZE) errors.pdf = 'Размер PDF не должен превышать 15\u00a0МБ';

  const body: Omit<PublicationInput, 'file'> = {
    name: value('name'),
    authors,
    description: value('description'),
    source: value('source'),
    year,
    url: url || null,
    pages: value('pages') || null,
    volN: value('volN') || null,
    isbn: value('isbn') || null,
    tagIds: data.getAll('tagIds').map(Number),
  };

  return { body, errors };
}
