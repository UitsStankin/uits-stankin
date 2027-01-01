import { Link } from 'react-router';

import { cn, formatDate } from '@shared/lib';
import { Tag } from '@shared/ui/Tag';
import type { News } from '@shared/types';
import { feedText, feedTitle } from '@shared/ui/feedCard';

import { coverSources } from '../lib/coverSources';
import { authorLabel, postTypeLabel } from '../lib/newsPresenters';

interface NewsCardProps {
  news: News;
  /** Адрес детальной страницы. Собирает вызывающий: карточка не знает роутов. */
  href: string;
  /** Крупный текст — для страницы со списком. */
  large?: boolean;
  className?: string;
}

/**
 * Карточка записи в ленте. Чистая: ни состояния, ни запросов —
 * только `news` и адрес.
 *
 * Форматирование даты и подписи типа считаются прямо здесь, и это не нарушает
 * правила «логика в model»: `formatDate` и `postTypeLabel` — чистые функции
 * от пропсов, а не состояние и не поход в сеть. Вынести их в модель значило бы
 * протаскивать через пропсы три готовые строки вместо одной сущности.
 */
export function NewsCard({ news, href, large = false, className }: NewsCardProps) {
  const date = formatDate(news.createdAt);
  const author = authorLabel(news.authorName);
  const cover = coverSources(news);

  return (
    // relative + растянутая ссылка ниже: кликается вся карточка, но ссылка
    // в разметке одна. Обёртка всего в <a> утащила бы в имя ссылки
    // и дату, и анонс — диктор читал бы абзац вместо заголовка.
    <article
      className={cn(
        'panel relative flex flex-col overflow-hidden transition-colors',
        'hover:border-field focus-within:border-field sm:flex-row',
        className,
      )}
    >
      {cover && (
        <img
          // Миниатюра — для обычного монитора, полный файл — для плотного
          // экрана и телефона; выбирает браузер (`coverSources`, D-F14).
          src={cover.src}
          srcSet={cover.srcSet}
          sizes={cover.sizes}
          // Описание обложки заполняется не всегда. Когда его нет, картинка
          // декоративна: всё, что она могла бы сообщить, стоит рядом
          // заголовком — пустой alt честнее выдуманного.
          alt={news.previewImageDescription ?? ''}
          // Двадцать карточек — двадцать картинок; без lazy они уезжают
          // в сеть все разом и забивают канал ещё до первого экрана.
          loading="lazy"
          className="aspect-[16/10] w-full shrink-0 self-start object-cover sm:w-56"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
          <Tag>{postTypeLabel(news.postType)}</Tag>

          {/* dateTime — машиночитаемая форма: пользователь видит «24 июля
              2026 г.», а поисковик и диктор получают исходный ISO. */}
          {date && <time dateTime={news.createdAt}>{date}</time>}

          {author && <span className="truncate">{author}</span>}
        </div>

        <h3 className={cn('text-h5 text-text-heading', large && feedTitle)}>
          <Link
            to={href}
            className="after:absolute after:inset-0 hover:text-primary focus-visible:text-primary"
          >
            {news.title}
          </Link>
        </h3>

        {news.shortDescription && (
          // Анонс обрезается тремя строками: в базе поле до 255 символов,
          // и запись, где его заполнили целиком, растянула бы карточку
          // вдвое против соседних.
          <p className={cn('line-clamp-3 text-base', large && feedText)}>{news.shortDescription}</p>
        )}
      </div>
    </article>
  );
}
