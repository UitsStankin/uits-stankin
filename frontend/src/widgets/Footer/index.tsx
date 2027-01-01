import { Link } from 'react-router';
import { TELEGRAM_CHAT_URL } from '@shared/config/contacts';
import { SCHEDULE_SUMMARY_ROUTE, TEACHERS_ROUTE } from '@shared/config/routes';
import { usePortalDay } from '@shared/lib/usePortalDay';
import { cn } from '@shared/lib/cn';

const linkClass =
  'inline-flex min-h-10 items-center text-text-default underline-offset-4 hover:text-primary hover:underline';

export default function Footer({ className }: { className?: string }) {
  const year = usePortalDay().slice(0, 4);

  return (
    <footer className={cn('border-t border-default bg-white px-gutter-sm py-4 text-sm md:px-gutter', className)}>
      <div className="mx-auto flex max-w-7xl flex-col gap-x-8 gap-y-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Ссылки в подвале" className="lg:order-last">
          <ul className="grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap">
            <li><Link to={SCHEDULE_SUMMARY_ROUTE} className={linkClass}>Расписание</Link></li>
            <li><Link to={TEACHERS_ROUTE} className={linkClass}>Преподаватели</Link></li>
            <li><Link to="/about/contacts" className={linkClass}>Контакты</Link></li>
            <li><a href={TELEGRAM_CHAT_URL} target="_blank" rel="noreferrer" className={linkClass}>Чат в Telegram</a></li>
          </ul>
        </nav>
        <div className="grid gap-1 border-t border-default pt-3 text-text-muted lg:border-0 lg:pt-0">
          <p>Кафедра управления и информатики в&nbsp;технических системах</p>
          <p>
            ©&nbsp;{year}{' '}
            <a href="https://stankin.ru" target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-primary hover:underline">ФГАОУ ВО «МГТУ «СТАНКИН»</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
