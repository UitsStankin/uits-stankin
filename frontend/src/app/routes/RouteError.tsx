import { useRouteError } from 'react-router';

import { isStaleChunkError } from '@app/providers/staleChunks';
import { HOME_ROUTE } from '@shared/config/routes';
import { primaryButton } from '@shared/ui/buttonClass';
import { ActionLink } from '@shared/ui/StatusAction';
import StatusBlock from '@shared/ui/StatusBlock';

/* Подробности ошибки доступны в интерфейсе только в режиме разработки. */
export default function RouteError() {
  const error = useRouteError();

  // В консоль — всегда: без этого сбой на проде не оставляет следов вовсе,
  // а Sentry в проекте нет.
  console.error('Ошибка рендера страницы:', error);

  const isStale = isStaleChunkError(error);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-gutter">
      <StatusBlock
        tone={isStale ? undefined : 'danger'}
        title={isStale ? 'Портал обновился' : 'Страница не открылась'}
        description={describe(error, isStale)}
        action={
          isStale ? (
            <button type="button" className={primaryButton} onClick={() => window.location.reload()}>
              Обновить страницу
            </button>
          ) : (
            <ActionLink to={HOME_ROUTE}>На главную</ActionLink>
          )
        }
      />
    </div>
  );
}

function describe(error: unknown, isStale: boolean): string {
  if (isStale) return 'Вышла новая версия, и эту страницу нужно загрузить заново.';
  if (import.meta.env.DEV && error instanceof Error) return error.message;

  return 'Обновите страницу или вернитесь на главную.';
}
