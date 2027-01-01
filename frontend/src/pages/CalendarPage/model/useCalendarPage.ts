import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { eventsQuery } from '@entities/event';
import { useAuth } from '@features/auth';
import { useDeleteEvent } from '@features/manage-events';
import { portalMoment } from '@shared/lib/calendarTime';
import { usePortalDay } from '@shared/lib/usePortalDay';
import type { UserEvent } from '@shared/types';

import { calendarItems, type CalendarItem } from '../lib/calendarItems';
import {
  type CalendarViewKind,
  calendarTitle,
  containsDay,
  eventRange,
  initialView,
  shiftAnchor,
  startOfDay,
} from '../lib/calendarNavigation';

export type CalendarPageState = {
  view: CalendarViewKind;
  /** Любой день видимого промежутка; календарь показывает тот, где он лежит. */
  anchor: Date;
  title: string;
  isShowingToday: boolean;
  setView: (view: CalendarViewKind) => void;
  showPrevious: () => void;
  showNext: () => void;
  showToday: () => void;
  items: readonly CalendarItem[];
  /** Событие, открытое по клику; `null` — окно закрыто. */
  selected: UserEvent | null;
  canModifySelected: boolean;
  select: (id: number) => void;
  closeSelected: () => void;
  /** Окно формы: правка открытого события или новое. `null` — закрыто. */
  editing: { event: UserEvent | null } | null;
  /**
   * День нового события: сегодня, если оно на экране, иначе — первый
   * день видимого месяца, недели или дня (туда листание ставит дату).
   */
  newEventDay: Date;
  /** Час, по которому кликнули в сетке. */
  newEventTime: string | undefined;
  startCreate: () => void;
  /** Клик по дню или часу сетки. */
  startCreateAt: (date: string, time?: string) => void;
  /** Открыть вид «День» на этой дате. */
  openDay: (date: Date) => void;
  startEdit: () => void;
  closeEditor: () => void;
  /** Событие, удаление которого ждёт подтверждения. */
  deleting: UserEvent | null;
  askDelete: () => void;
  cancelDelete: () => void;
  confirmDelete: () => void;
  isDeleting: boolean;
  isLoading: boolean;
  isOffline: boolean;
  isError: boolean;
  errorMessage: string | null;
  refetch: () => void;
  /** В запрошенном периоде нет событий. */
  isEmpty: boolean;
};

/**
 * Состояние страницы календаря: какой вид, какая дата, какое событие
 * открыто — и выдача событий.
 *
 * Вид и дата живут в состоянии компонента, а не в адресе. В оригинале
 * их там тоже не было: каждый пользователь просматривает персональный
 * календарь, и прямая ссылка на чужую неделю не несёт контекста.
 *
 * Пустой календарь — не повод прятать сетку: созданное событие появится
 * в ней, поэтому `isEmpty` даёт подсказку над ней, а не вместо неё.
 *
 * **Одно окно за раз** (F-60), выбор — `mode`: карточка открытого события,
 * его правка, подтверждение удаления или новое событие. Правка и удаление
 * открываются из карточки, а не прямо по клику, как в оригинале: там клик
 * вёл сразу в форму, и посмотреть событие можно было только в ней, а
 * назначенный видит карточку. Править и удалять могут владелец и администратор.
 *
 * После сохранения и удаления окно закрывается совсем, как формы админки:
 * карточка, открытая сразу, показала бы старые данные до прихода свежей
 * выдачи.
 */
export function useCalendarPage(): CalendarPageState {
  const [view, setView] = useState<CalendarViewKind>(initialView);
  const [anchor, setAnchor] = useState(() => startOfDay(new Date()));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mode, setMode] = useState<'view' | 'edit' | 'create' | 'delete'>('view');

  const { isAdmin, profile } = useAuth();
  const query = useQuery({
    ...eventsQuery(eventRange(view, anchor)),
    // Сетка остаётся на экране, пока едут события соседнего периода.
    placeholderData: keepPreviousData,
  });
  const [slot, setSlot] = useState<{ day: Date; time?: string } | null>(null);
  const events = query.data ?? [];

  // Открытое событие ищется в свежей выдаче, а не хранится копией:
  // пропавшее после перезапроса закроет окно само.
  const selected = events.find(({ id }) => id === selectedId) ?? null;

  const close = () => {
    setSelectedId(null);
    setMode('view');
  };

  const deletion = useDeleteEvent({
    onDeleted: close,
    // Отказ возвращает к карточке: тост сказал, почему не вышло.
    onSettled: () => setMode((current) => (current === 'delete' ? 'view' : current)),
  });

  const today = new Date(portalMoment(usePortalDay()));
  const isShowingToday = containsDay(view, anchor, today);

  return {
    view,
    anchor,
    title: calendarTitle(view, anchor),
    isShowingToday,
    setView,
    showPrevious: () => setAnchor(shiftAnchor(view, anchor, -1)),
    showNext: () => setAnchor(shiftAnchor(view, anchor, 1)),
    showToday: () => setAnchor(startOfDay(new Date())),
    items: calendarItems(events),
    selected,
    canModifySelected: selected !== null && (isAdmin || profile?.id === selected.owner.id),
    select: (id) => {
      setSelectedId(id);
      setMode('view');
    },
    closeSelected: close,
    editing:
      mode === 'create' ? { event: null } : mode === 'edit' && selected ? { event: selected } : null,
    newEventDay: slot?.day ?? (isShowingToday ? today : anchor),
    newEventTime: slot?.time,
    startCreate: () => {
      setSelectedId(null);
      setSlot(null);
      setMode('create');
    },
    startCreateAt: (date, time) => {
      setSelectedId(null);
      setSlot({ day: new Date(portalMoment(date)), time });
      setMode('create');
    },
    openDay: (date) => {
      setAnchor(startOfDay(date));
      setView('day');
    },
    startEdit: () => setMode('edit'),
    closeEditor: close,
    deleting: mode === 'delete' ? selected : null,
    askDelete: () => setMode('delete'),
    cancelDelete: () => setMode('view'),
    confirmDelete: () => {
      if (selected) deletion.remove(selected);
    },
    isDeleting: deletion.isPending,
    isLoading: query.isLoading || query.isPlaceholderData,
    isOffline: query.isPaused && query.data === undefined,
    isError: query.isError,
    errorMessage: query.error?.message ?? null,
    refetch: () => void query.refetch(),
    isEmpty: query.isSuccess && !query.isPlaceholderData && query.data.length === 0,
  };
}
