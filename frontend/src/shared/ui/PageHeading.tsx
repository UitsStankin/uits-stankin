import { cn } from '@shared/lib';
import { usePageTitle } from '@shared/lib/usePageTitle';

/** Заголовок страницы; он же — название вкладки браузера. */
export function PageHeading({ children, className }: { children: string; className?: string }) {
  usePageTitle(children);

  return <h1 className={cn('text-h4 text-text-heading', className)}>{children}</h1>;
}
