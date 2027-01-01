import { authorLabel, postTypeLabel } from '@entities/news';
import { cn, formatDateTime } from '@shared/lib';
import { RichText } from '@shared/ui/RichText';
import { articleText } from '@shared/ui/richTextClass';
import type { News } from '@shared/types';
import { ArticleCard } from '@shared/ui/ArticleCard';
import { PageHeading } from '@shared/ui/PageHeading';
import { Tag } from '@shared/ui/Tag';

interface NewsArticleProps {
  news: News;
}

/**
 * Статья целиком. Чистая: получает запись и рисует её.
 *
 * `content` — HTML из rich-text-редактора, и показывает его общий
 * `shared/ui/RichText`: там же разобрано, почему границей, отсекающей
 * чужой исполняемый код, выбран бэкенд, а не браузер.
 */
export function NewsArticle({ news }: NewsArticleProps) {
  const date = formatDateTime(news.createdAt);
  const author = authorLabel(news.authorName);

  return (
    <ArticleCard>
      <header className="flex flex-col gap-3 border-b border-default pb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-muted">
          <Tag>{postTypeLabel(news.postType)}</Tag>

          {date && <time dateTime={news.createdAt}>{date}</time>}

          {author && <span>{author}</span>}
        </div>

        <PageHeading className="text-h3">{news.title}</PageHeading>

        {news.shortDescription && (
          <p className="text-xl leading-normal text-text-default">{news.shortDescription}</p>
        )}
      </header>

      {news.previewImageUrl && (
        <img
          src={news.previewImageUrl}
          alt={news.previewImageDescription ?? ''}
          // Высота ограничена: бэкенд ужимает картинку до 1600 px по стороне,
          // и квадратная обложка на всю ширину карточки заняла бы экран
          // целиком — статья начиналась бы с прокрутки, а не с текста.
          className="mt-6 max-h-[26rem] w-full rounded object-cover"
        />
      )}

      <RichText html={news.content} className={cn(articleText, 'mt-6')} />
    </ArticleCard>
  );
}
