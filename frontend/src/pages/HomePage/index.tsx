import { CalendarDays, GraduationCap, Library, Users } from 'lucide-react';
import { Link } from 'react-router';
import { PUBLICATIONS_ROUTE, SCHEDULE_SUMMARY_ROUTE, TEACHERS_ROUTE } from '@shared/config/routes';
import { useHomeContent } from './model/useHomeContent';
import { HomeBlock } from './ui/HomeBlock';
import { HomeFeed } from './ui/HomeFeed';

const QUICK_LINKS = [
  { to: SCHEDULE_SUMMARY_ROUTE, label: 'Расписание', icon: CalendarDays },
  { to: TEACHERS_ROUTE, label: 'Преподаватели', icon: Users },
  { to: '/educational-activities/bachelor/edu-plans', label: 'Учебные планы', icon: GraduationCap },
  { to: PUBLICATIONS_ROUTE, label: 'Публикации', icon: Library },
];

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
      <section className="@container overflow-hidden rounded-xl border border-default bg-default">
        <div className="bg-primary px-[min(1.5rem,5vw)] py-6 text-white sm:py-9">
          <h1 className="max-w-3xl text-[min(1.875rem,7vw)] leading-tight font-semibold">Кафедра управления и информатики в технических системах</h1>
          <p className="mt-3">МГТУ «СТАНКИН»</p>
        </div>
        <nav aria-label="Основные разделы" className="grid gap-px @min-[18rem]:grid-cols-2 @min-[45.5rem]:grid-cols-4">
          {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-2.5 bg-white px-[min(1.5rem,5vw)] py-3.5 font-medium text-text-heading transition-colors duration-120 hover:bg-selected hover:text-primary focus-visible:-outline-offset-2 @min-[18rem]:flex-col @min-[18rem]:items-start @min-[28rem]:flex-row @min-[28rem]:items-center"
            >
              <Icon aria-hidden className="size-5 shrink-0 text-primary" />
              {label}
            </Link>
          ))}
        </nav>
      </section>
      <HomeBlock block={before} returnTo={returnTo} />

      <HomeFeed postType="news" feed={news} hrefForItem={hrefForItem} />
      <HomeFeed postType="announcements" feed={announcements} hrefForItem={hrefForItem} />

      <HomeBlock block={after} returnTo={returnTo} />
    </div>
  );
}
