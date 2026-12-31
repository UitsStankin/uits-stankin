import { HOME_ROUTE } from '@shared/config/routes';
import { ActionLink } from '@shared/ui/StatusAction';
import StatusBlock from '@shared/ui/StatusBlock';
import { PageHeading } from '@shared/ui/PageHeading';

export default function NotFoundPage() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-gutter">
      <PageHeading>Страница не найдена</PageHeading>
      <StatusBlock
        title="Такой страницы нет"
        description="Проверьте адрес. Возможно, ссылка устарела или в ней опечатка."
        action={<ActionLink to={HOME_ROUTE}>На главную</ActionLink>}
      />
    </div>
  );
}
