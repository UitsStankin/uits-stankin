import { newsListQuery } from '@entities/news';

/**
 * Сколько записей показывать в каждой секции.
 *
 * Пять и четыре — как в оригинале, где `home.service.ts` просил ровно эти
 * `limit`. Разные числа не оговорка: секции стоят одна под другой, и равная
 * длина превратила бы их в один список, разделённый заголовком.
 */
export const homeFeedQueries = {
  news: newsListQuery({ size: 5, postType: 'news' }),
  announcements: newsListQuery({ size: 4, postType: 'announcements' }),
};
