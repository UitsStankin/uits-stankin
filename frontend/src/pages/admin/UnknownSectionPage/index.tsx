import { ADMIN_ROUTE } from '@shared/config/routes';
import { ActionLink } from '@shared/ui/StatusAction';
import StatusBlock from '@shared/ui/StatusBlock';
import { PageHeading } from '@shared/ui/PageHeading';

export default function UnknownSectionPage() {
  return (
    <div className="flex flex-col gap-gutter">
      <PageHeading>Раздел не найден</PageHeading>

      <StatusBlock
        title="Такого раздела нет"
        description="Проверьте адрес: возможно, ссылка устарела или в ней опечатка."
        action={<ActionLink to={ADMIN_ROUTE}>Ко всем разделам</ActionLink>}
      />
    </div>
  );
}
