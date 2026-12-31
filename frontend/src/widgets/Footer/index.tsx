import { Link } from 'react-router';
import { TELEGRAM_CHAT_URL } from '@shared/config/contacts';
import { SCHEDULE_SUMMARY_ROUTE, TEACHERS_ROUTE } from '@shared/config/routes';
import { portalYear } from '@shared/lib/portalDate';
import { cn } from '@shared/lib/cn';

export default function Footer({ className }: { className?: string }) {
  return <footer className={cn('@container border-t border-default bg-white px-gutter py-6 text-base', className)}>
    <div className="mx-auto grid max-w-7xl gap-4 @min-[36rem]:grid-cols-[2fr_1fr_1fr]">
      <p className="max-w-sm font-semibold text-text-heading">
        Кафедра управления и информатики в технических системах. {portalYear()}
      </p>
      <div className="grid justify-items-start gap-2">
        <Link to="/about/contacts" className="font-semibold text-primary hover:underline">Контакты кафедры</Link>
        <a href={TELEGRAM_CHAT_URL} target="_blank" rel="noreferrer" className="text-primary hover:underline">Чат кафедры в Telegram</a>
      </div>
      <nav aria-label="Ссылки в подвале" className="grid justify-items-start gap-2 text-primary">
        <Link to={SCHEDULE_SUMMARY_ROUTE} className="hover:underline">Расписание</Link>
        <Link to={TEACHERS_ROUTE} className="hover:underline">Преподаватели</Link>
      </nav>
    </div>
  </footer>;
}
