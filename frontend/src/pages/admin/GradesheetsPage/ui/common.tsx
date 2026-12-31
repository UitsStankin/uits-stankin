import Loader from '@shared/ui/Loader';
import StatusBlock from '@shared/ui/StatusBlock';
import { RetryButton } from '@shared/ui/StatusAction';

export const linkClass = 'text-primary hover:underline';

export function LoadStatus({ pending, error, retry }: {
  pending: boolean;
  error: Error | null;
  retry: () => void;
}) {
  if (pending) return <Loader />;
  if (!error) return null;
  return <StatusBlock tone="danger" title="Не удалось загрузить ведомости"
    description={error.message} action={<RetryButton onClick={retry} />} />;
}
