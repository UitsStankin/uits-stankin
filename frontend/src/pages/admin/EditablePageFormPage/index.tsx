import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { EditablePageForm, useEditablePageForm } from '@features/manage-editable-pages';
import { ADMIN_PAGES_ROUTE } from '@shared/config/routes';
import type { EditablePage } from '@shared/types';
import Loader from '@shared/ui/Loader';
import StatusBlock from '@shared/ui/StatusBlock';
import { ActionLink, RetryButton } from '@shared/ui/StatusAction';
import { PageHeading } from '@shared/ui/PageHeading';

import { useEditablePageFormPage } from './model/useEditablePageFormPage';

/**
 * Правка редактируемого раздела — своей страницей, а не окном-панелью:
 * разбор в `shared/config/routes.ts`, у `adminEditablePageRoute`.
 *
 * Ссылка «к списку» ведёт на список, а не «назад» по истории: на форму
 * попадают и по присланному адресу, и после перезагрузки. Пришедшего
 * с сайта ссылкой «Править» (F-52) она и сохранение возвращают на ту
 * страницу сайта — правят оттуда опечатку и хотят увидеть исправленное.
 */
export default function EditablePageFormPage() {
  const {
    section,
    isLoading,
    isOffline,
    isNotFound,
    isError,
    errorMessage,
    refetch,
    returnTo,
    goBack,
  } = useEditablePageFormPage();

  return (
    <div className="flex flex-col gap-gutter-sm">
      <Link
        to={returnTo ?? ADMIN_PAGES_ROUTE}
        className="inline-flex w-fit items-center gap-1 text-base text-text-muted transition-colors hover:text-primary"
      >
        <ChevronLeft size={16} aria-hidden />
        {returnTo ? 'Вернуться на страницу' : 'К списку разделов'}
      </Link>

      <PageHeading>{section?.title ? `Правка раздела «${section.title}»` : 'Правка раздела'}</PageHeading>

      {isLoading && <Loader />}

      {isOffline && (
        <StatusBlock
          title="Нет связи с сервером"
          description="Проверьте подключение и повторите попытку."
          action={<RetryButton onClick={refetch} />}
        />
      )}

      {isNotFound && (
        <StatusBlock
          title="Такого раздела нет"
          description="Проверьте адрес или выберите раздел из списка."
          action={<ActionLink to={ADMIN_PAGES_ROUTE}>К списку разделов</ActionLink>}
        />
      )}

      {isError && (
        <StatusBlock
          tone="danger"
          title="Не удалось загрузить раздел"
          description={errorMessage}
          action={<RetryButton onClick={refetch} />}
        />
      )}

      {section && <SectionEditor section={section} onDone={goBack} />}
    </div>
  );
}

/**
 * Обёртка ради правила хуков: `useEditablePageForm` берёт раздел начальными
 * значениями, а хук нельзя позвать условно. Монтируется, когда раздел уже
 * на руках, — с размонтированием умирают и начальные значения, и брошенные
 * правки.
 */
function SectionEditor({ section, onDone }: { section: EditablePage; onDone: () => void }) {
  const form = useEditablePageForm(section, onDone);

  return (
    <section className="panel w-full p-6">
      <EditablePageForm
        register={form.register}
        control={form.control}
        onSubmit={form.onSubmit}
        onCancel={onDone}
        fieldErrors={form.fieldErrors}
        formError={form.formError}
        isPending={form.isPending}
      />
    </section>
  );
}
