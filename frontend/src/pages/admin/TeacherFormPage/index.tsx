import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

import { ScheduleImport } from '@features/import-schedule';
import {
  AccountField,
  SubjectsField,
  archiveDescription,
  TeacherCardForm,
  useTeacherAdminForm,
} from '@features/manage-teachers';
import { ADMIN_TEACHERS_ROUTE } from '@shared/config/routes';
import type { Teacher } from '@shared/types';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import Loader from '@shared/ui/Loader';
import StatusBlock from '@shared/ui/StatusBlock';
import { ActionLink, RetryButton } from '@shared/ui/StatusAction';
import { PageHeading } from '@shared/ui/PageHeading';

import { useTeacherFormPage } from './model/useTeacherFormPage';
import { ArchiveBar } from './ui/ArchiveBar';

/**
 * Форма карточки ППС у модератора — своей страницей, а не окном-панелью.
 *
 * Причина в данных: списочная ручка отдаёт короткую карточку, и форме
 * всё равно нужен свой запрос. У запроса, который может не дойти, должен
 * быть адрес — перезагрузка возвращает на ту же карточку, а не на пустой
 * список; разбор в `shared/config/routes.ts`, у `adminTeacherRoute`.
 *
 * Ссылка «к списку» ведёт на первую страницу раздела, а не «назад»
 * по истории: на форму попадают и по присланному адресу, и после
 * перезагрузки.
 */
export default function TeacherFormPage() {
  const {
    isNew,
    card,
    isLoading,
    isOffline,
    isNotFound,
    isError,
    errorMessage,
    refetch,
    goToList,
    isConfirmingArchive,
    askArchive,
    cancelArchive,
    confirmArchive,
    unarchive,
    isArchiving,
  } = useTeacherFormPage();

  return (
    <div className="flex flex-col gap-gutter-sm">
      <Link
        to={ADMIN_TEACHERS_ROUTE}
        className="inline-flex w-fit items-center gap-1 text-base text-text-muted transition-colors hover:text-primary"
      >
        <ChevronLeft size={16} aria-hidden />К списку преподавателей
      </Link>

      <PageHeading>{isNew ? 'Новая карточка преподавателя' : 'Правка карточки преподавателя'}</PageHeading>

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
          title="Карточка не найдена"
          description="Возможно, её удалили, а ссылка осталась."
          action={<ActionLink to={ADMIN_TEACHERS_ROUTE}>К списку преподавателей</ActionLink>}
        />
      )}

      {isError && (
        <StatusBlock
          tone="danger"
          title="Не удалось загрузить карточку"
          description={errorMessage}
          action={<RetryButton onClick={refetch} />}
        />
      )}

      {card && (
        <ArchiveBar
          archived={card.archived}
          onArchive={askArchive}
          onUnarchive={unarchive}
          isPending={isArchiving}
        />
      )}

      {/* Импорт — рядом с архивом, над формой: срабатывает сразу, мимо
          «Сохранить». У новой карточки его нет — расписание вешается на `id`.
          `key` — чтобы переход к другой карточке не унёс итог чужого импорта. */}
      {card && <ScheduleImport key={card.id} teacherId={card.id} />}

      {(isNew || card) && <TeacherEditor card={card} onDone={goToList} />}

      {/* Здесь, в отличие от строки таблицы, связь с учёткой известна:
          полная карточка несёт `userId`, и окно говорит определённо. */}
      {card && isConfirmingArchive && (
        <ConfirmDialog
          title="Отправить карточку в архив?"
          description={archiveDescription(`${card.lastName} ${card.firstName}`, card.userId)}
          confirmLabel="В архив"
          onConfirm={confirmArchive}
          onCancel={cancelArchive}
        />
      )}
    </div>
  );
}

/**
 * Обёртка ради правила хуков: `useTeacherAdminForm` берёт карточку
 * начальными значениями, а хук нельзя позвать условно. Монтируется, когда
 * карточка уже на руках, — с размонтированием умирают и начальные
 * значения, и брошенные правки.
 */
function TeacherEditor({ card, onDone }: { card: Teacher | null; onDone: () => void }) {
  const form = useTeacherAdminForm(card, onDone);

  return (
    <section className="rounded bg-white p-6 shadow-sm">
      <TeacherCardForm
        register={form.register}
        control={form.control}
        onSubmit={form.onSubmit}
        onCancel={onDone}
        fieldErrors={form.fieldErrors}
        formError={form.formError}
        isPending={form.isPending}
        avatarPreviewUrl={form.avatarPreviewUrl}
        avatarError={form.avatarError}
        isUploadingAvatar={form.isUploadingAvatar}
        onAvatarSelect={form.onAvatarSelect}
        onAvatarRemove={form.onAvatarRemove}
        submitLabel={card ? 'Сохранить' : 'Создать'}
        // Картинки в «Образовании» и «Повышении квалификации» — раздел
        // `staff`; в кабинете этого пропса нет, потому что преподавателю
        // раздел закрыт (docs/API.md, «Загрузка файлов»).
        imageCategory="staff"
        beforeActions={
          <>
            <SubjectsField
              subjects={form.subjects}
              value={form.subjectIds}
              onToggle={form.onSubjectToggle}
              isLoading={form.isLoadingSubjects}
              error={form.subjectsError}
            />

            <AccountField
              accounts={form.accounts}
              value={form.userId}
              onChange={form.onUserIdChange}
              isLoading={form.isLoadingAccounts}
              error={form.accountsError}
              hasFailed={form.hasAccountsFailed}
            />
          </>
        }
      />
    </section>
  );
}
