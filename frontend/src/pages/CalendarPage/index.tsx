import { Plus } from 'lucide-react';

import { EventDialog } from '@features/manage-events';
import { pluralize } from '@shared/lib';
import type { UserEvent } from '@shared/types';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import StatusBlock from '@shared/ui/StatusBlock';
import { RetryButton } from '@shared/ui/StatusAction';
import { Button } from '@shared/ui/Button';
import { PageHeading } from '@shared/ui/PageHeading';

import { useCalendarPage, type CalendarPageState } from './model/useCalendarPage';
import { CalendarToolbar } from './ui/CalendarToolbar';
import { EventCalendar } from './ui/EventCalendar';
import { EventDetails } from './ui/EventDetails';

/**
 * Календарь событий `/corp/calendar` (F-59, F-60). Сборка: состояние
 * из модели, разметка из чистых компонентов, сам календарь — ленивым куском.
 *
 * Правка (F-60): «Создать событие» в заголовке, «Изменить» и «Удалить»
 * в карточке события. Кнопки «Уведомление» с Telegram, как в оригинале,
 * не будет вовсе — напоминания сняты (ARCHITECTURE.md §8, п. 14).
 */
export default function CalendarPage() {
  const state = useCalendarPage();

  return (
    <div className="flex w-full flex-col gap-gutter">
      <div className="flex items-center justify-between gap-3">
        <PageHeading>Календарь событий</PageHeading>

        {/* Создать можно и без выдачи: форме она не нужна. */}
        <Button variant="primary" onClick={state.startCreate} className="shrink-0 max-sm:w-10 max-sm:px-0">
          <Plus aria-hidden="true" className="size-4 max-sm:size-5" />
          <span className="max-sm:sr-only">Создать событие</span>
        </Button>
      </div>

      <CalendarToolbar
        title={state.title}
        view={state.view}
        isShowingToday={state.isShowingToday}
        onViewChange={state.setView}
        onPrevious={state.showPrevious}
        onNext={state.showNext}
        onToday={state.showToday}
        status={statusText(state)}
      />

      {state.isOffline && (
        <StatusBlock
          title="Нет связи с сервером"
          description="Проверьте подключение и повторите попытку."
          action={<RetryButton onClick={state.refetch} />}
        />
      )}

      {state.isError && (
        <StatusBlock
          tone="danger"
          title="Не удалось загрузить события"
          description={state.errorMessage}
          action={<RetryButton onClick={state.refetch} />}
        />
      )}

      {!state.isOffline && !state.isError && (
        <EventCalendar
          view={state.view}
          anchor={state.anchor}
          items={state.items}
          isBusy={state.isLoading}
          onItemClick={state.select}
          onSlotClick={state.startCreateAt}
          onDayOpen={state.openDay}
        />
      )}

      {state.selected && !state.editing && !state.deleting && (
        <EventDetails
          event={state.selected}
          canModify={state.canModifySelected}
          onClose={state.closeSelected}
          onEdit={state.startEdit}
          onDelete={state.askDelete}
        />
      )}

      {/* Форма монтируется только на время правки: начальные значения
          берутся при монтировании. */}
      {state.editing && (
        <EventDialog
          event={state.editing.event}
          day={state.newEventDay}
          time={state.newEventTime}
          onClose={state.closeEditor}
        />
      )}

      {state.deleting && (
        <ConfirmDialog
          title="Удалить событие?"
          description={deleteDescription(state.deleting)}
          confirmLabel="Удалить"
          onConfirm={state.confirmDelete}
          onCancel={state.cancelDelete}
          isPending={state.isDeleting}
        />
      )}
    </div>
  );
}

/**
 * Что пропадёт. Назначенных окно называет числом: событие исчезнет
 * и из их календарей.
 */
function statusText({ isLoading, isEmpty, view }: CalendarPageState): string | null {
  if (isLoading) return 'Загружаем события…';
  return isEmpty && view !== 'list' ? 'За этот период событий нет' : null;
}

function deleteDescription(event: UserEvent): string {
  const count = event.assignedUsers.length;
  const whom =
    count === 0
      ? ''
      : ` Оно пропадёт и у ${String(count)} ${pluralize(count, ['назначенного', 'назначенных', 'назначенных'])}.`;

  return `Событие «${event.name}» будет удалено навсегда.${whom}`;
}
