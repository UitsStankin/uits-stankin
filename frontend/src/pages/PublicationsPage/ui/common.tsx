import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { isApiError } from '@shared/api';
import { PUBLICATIONS_ROUTE } from '@shared/config/routes';
import { cn } from '@shared/lib';
import { FormError } from '@shared/ui/FormButtons';
import Loader from '@shared/ui/Loader';
import StatusBlock from '@shared/ui/StatusBlock';
import { ActionLink, RetryButton } from '@shared/ui/StatusAction';

import { mutationMessage } from '../lib/mutationMessage';

export const linkClass = 'text-primary hover:underline';
export const panelClass = 'rounded bg-white p-gutter-sm shadow-sm sm:p-gutter';

export function PublicationsLayout({ isWide = false, children }: { isWide?: boolean; children: ReactNode }) {
  return <div className={cn('flex w-full flex-col gap-gutter', !isWide && 'max-w-4xl')}>{children}</div>;
}

export function CatalogLink() {
  return (
    <Link to={PUBLICATIONS_ROUTE}
      className="inline-flex w-fit items-center gap-1 text-base text-text-muted transition-colors hover:text-primary">
      <ChevronLeft size={16} aria-hidden />
      К каталогу публикаций
    </Link>
  );
}

export function NotFound() {
  return (
    <StatusBlock
      title="Публикация не найдена"
      description="Возможно, её удалили, а ссылка осталась."
      action={<ActionLink to={PUBLICATIONS_ROUTE}>К каталогу публикаций</ActionLink>}
    />
  );
}

export function QueryStatus({ pending, error, retry }: {
  pending: boolean;
  error: Error | null;
  retry: () => void;
}) {
  if (pending) return <Loader />;
  if (!error) return null;
  if (isApiError(error) && error.status === 404) return <NotFound />;
  return (
    <StatusBlock
      tone="danger"
      title="Не удалось загрузить данные"
      description={error.message}
      action={<RetryButton onClick={retry} />}
    />
  );
}

export function MutationError({ error }: { error: Error | null }) {
  return <FormError message={mutationMessage(error)} />;
}
