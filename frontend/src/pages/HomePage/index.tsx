import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { PUBLICATIONS_ROUTE, SCHEDULE_SUMMARY_ROUTE, TEACHERS_ROUTE } from '@shared/config/routes';
import { useHomeContent } from './model/useHomeContent';
import { HomeBlock } from './ui/HomeBlock';
import { HomeFeed } from './ui/HomeFeed';

/**
 * Титульная страница портала. Сборка: состояние из модели, разметка
 * из чистых компонентов, страница только соединяет одно с другим.
 *
 * Четыре куска, как в оригинале: редактируемый блок над лентой, последние
 * новости, последние объявления, редактируемый блок под ними. Оба блока —
 * те же редактируемые разделы, что в F-23, только собственного адреса
 * у них нет.
 *
 * Секции две, а не одна смешанная. До F-28 была одна: главная делалась под
 * «фильтра по типу у ручки нет», а фильтр к тому моменту существовал уже
 * сутки — разбор в D-F7.
 *
 * **На чистой базе оба блока пусты**, и главная состоит из двух секций.
 * Это дырка в данных, а не в вёрстке: ченджсет `008-seed-editable-pages`
 * заводит все тринадцать разделов с пустым текстом, а в старом портале
 * `home-before` и `home-after` были объявлены в `DEFAULT_EDITABLE_PAGES`
 * и не использовались нигде — главная там была свёрстана руками.
 * Содержимое старой главной, переложенное в Markdown, лежит в
 * FRONTEND_BACKLOG рядом с F-17 и ждёт форму правки из F-45.
 *
 * Запасного текста «на случай пустоты» здесь нет намеренно: он стал бы
 * вторым источником правды — модератор открыл бы форму правки, увидел
 * пустое поле и текст на экране, которого в форме нет.
 */
export default function HomePage() {
  const { before, after, returnTo, news, announcements, hrefForItem } = useHomeContent();

  return (
    <div className="flex w-full flex-col gap-gutter">
      <section className="@container rounded-xl bg-primary px-[min(1.5rem,5vw)] py-7 text-white sm:p-9">
        <h1 className="max-w-3xl text-[min(1.875rem,8.5vw)] leading-tight font-semibold">Кафедра управления и информатики в технических системах</h1>
        <p className="mt-3">Учебные материалы, расписание и научные работы кафедры МГТУ «СТАНКИН».</p>
        <nav aria-label="Основные разделы" className="mt-5 grid grid-cols-1 gap-2 @min-[22.5rem]:grid-cols-2 @min-[45.5rem]:grid-cols-4">
          {[[SCHEDULE_SUMMARY_ROUTE, 'Расписание'], [TEACHERS_ROUTE, 'Преподаватели'],
            ['/educational-activities/bachelor/edu-plans', 'Учебные планы'], [PUBLICATIONS_ROUTE, 'Публикации']].map(([to, label]) => (
            <Link key={to} to={to} className="group flex items-center justify-between gap-2 rounded-lg bg-white px-[min(0.75rem,3vw)] py-2.5 font-semibold text-primary transition-colors hover:bg-secondary">
              {label}
              <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </nav>
      </section>
      <HomeBlock block={before} name="Блок над лентой" returnTo={returnTo} />

      <HomeFeed postType="news" feed={news} hrefForItem={hrefForItem} />
      <HomeFeed postType="announcements" feed={announcements} hrefForItem={hrefForItem} />

      <HomeBlock block={after} name="Блок под лентой" returnTo={returnTo} />
    </div>
  );
}
