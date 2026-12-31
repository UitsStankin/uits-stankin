import { LogIn } from 'lucide-react';
import { Link } from 'react-router';

import { LOGIN_ROUTE } from '@shared/config/routes';

/**
 * Ссылка входа для неавторизованных. Текст и адрес — как в оригинале
 * (nav-profile, шаблон #login).
 */
export function LoginLink() {
  return (
    <Link
      to={LOGIN_ROUTE}
      aria-label="Вход для персонала"
      className="flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded text-sm text-gray-900 hover:text-primary"
    >
      <LogIn size={22} aria-hidden className="sm:hidden" />
      <span className="hidden sm:inline">Вход для персонала</span>
    </Link>
  );
}
