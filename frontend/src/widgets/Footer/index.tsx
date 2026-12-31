import { Link } from 'react-router';
import { TELEGRAM_CHAT_URL } from '@shared/config/contacts';
import { SCHEDULE_SUMMARY_ROUTE, TEACHERS_ROUTE } from '@shared/config/routes';
import { usePortalDay } from '@shared/lib/usePortalDay';
import { cn } from '@shared/lib/cn';

export default function Footer({ className }: { className?: string }) {
  const year = usePortalDay().slice(0, 4);

  return <footer className={cn('border-t border-default bg-white px-gutter-sm py-6 text-base md:px-gutter', className)}>
    <div className="@container mx-auto max-w-7xl">
      <div className="grid gap-4 @min-[36rem]:grid-cols-[2fr_1fr_1fr]">
        <div className="grid max-w-md justify-items-start gap-2">
          <p className="font-semibold text-text-heading">Кафедра управления и информатики в&nbsp;технических системах</p>
          <p>
            ©&nbsp;{year}{' '}
            <a href="https://stankin.ru" target="_blank" rel="noreferrer" className="text-primary hover:underline">ФГАОУ ВО «МГТУ «СТАНКИН»</a>
          </p>
        </div>
        <div className="grid content-start justify-items-start gap-2">
          <Link to="/about/contacts" className="font-semibold text-primary hover:underline">Контакты кафедры</Link>
          <a href={TELEGRAM_CHAT_URL} target="_blank" rel="noreferrer" className="text-primary hover:underline">Чат кафедры в Telegram</a>
        </div>
        <nav aria-label="Ссылки в подвале" className="grid content-start justify-items-start gap-2 text-primary">
          <Link to={SCHEDULE_SUMMARY_ROUTE} className="hover:underline">Расписание</Link>
          <Link to={TEACHERS_ROUTE} className="hover:underline">Преподаватели</Link>
        </nav>
      </div>
    </div>
  </footer>;
}
