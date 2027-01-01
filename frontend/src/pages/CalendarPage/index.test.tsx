import { fireEvent, screen, within } from '@testing-library/react';
import { http } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearSession } from '@shared/api';
import { eventHandlers, makeEvent, makeProfile, problemResponse } from '@shared/api/mocks';
import { server } from '@shared/api/mocks/server';
import { useToastStore } from '@shared/store';
import type { UserEventRequest } from '@shared/types';
import ToastViewport from '@shared/ui/Toast';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import CalendarPage from './index';

/*
 * Ленивый кусок календаря — статическим импортом, по той же причине,
 * что у редактора в тестах личного кабинета: первый `findBy` иначе ждёт
 * не рендера, а разбора FullCalendar, и на раннере CI это дольше секунды.
 * `lazy()` при этом остаётся на месте.
 */
import './ui/EventCalendar/FullCalendarView';

const EVENTS = '*/api/events';

/** Московское время → ISO. В 2026 году смещение Москвы равно +03:00. */
const at = (month: number, day: number, hour = 0, minute = 0) =>
  new Date(Date.UTC(2026, month - 1, day, hour - 3, minute)).toISOString();

/** Узкие пробелы ICU — в обычные: проверяется текст, а не вид пробела. */
const text = (element: HTMLElement) => element.textContent.replace(/\s/g, ' ');

beforeEach(() => {
  // «Сегодня» — понедельник 16 ноября 2026: события мока строятся
  // вокруг него, а заголовок месяца известен заранее.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-15T21:30:00Z'));
});

const fullWidth = window.innerWidth;

afterEach(() => {
  vi.useRealTimers();
  window.innerWidth = fullWidth;
});

function renderCalendar() {
  return renderWithProviders(<CalendarPage />, { route: '/corp/calendar' });
}

describe('CalendarPage', () => {
  it('открывается на текущем месяце с событиями из выдачи', async () => {
    renderCalendar();

    expect(await screen.findByText('Заседание кафедры')).toBeInTheDocument();
    expect(screen.getByText('10:00')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Ноябрь 2026' })).toBeInTheDocument();
    expect(screen.getByText('Методическая неделя')).toBeInTheDocument();
    // Текущий месяц на экране — возвращаться к нему незачем.
    expect(screen.queryByRole('button', { name: 'Сегодня' })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /^(Пн|понедельник)$/ })).toHaveTextContent('Пн');
    expect(screen.getByRole('button', { name: 'Месяц' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('листает месяцы и возвращается к текущему', async () => {
    renderCalendar();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Предыдущий месяц' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Октябрь 2026' })).toBeInTheDocument();
    // Событие прошлого месяца мока — 27 октября.
    expect(await screen.findByText('Отчёт по НИР за полугодие')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Сегодня' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Ноябрь 2026' })).toBeInTheDocument();
  });

  it('запрашивает события отдельно для каждой видимой недели', async () => {
    const periods: { from: string | null; to: string | null }[] = [];
    server.use(http.get(EVENTS, ({ request }) => {
      const { searchParams } = new URL(request.url);
      periods.push({ from: searchParams.get('from'), to: searchParams.get('to') });
    }));
    renderCalendar();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Неделя' }));

    expect(text(screen.getByRole('heading', { level: 2 }))).toBe('16–22 ноября 2026 г.');
    expect(screen.getByRole('button', { name: 'Неделя' })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findAllByTitle(/Ночная проверка сервера кафедры/)).not.toHaveLength(0);
    expect(screen.queryByTitle(/Заседание кафедры/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Следующая неделя' }));

    expect(text(screen.getByRole('heading', { level: 2 }))).toBe('23–29 ноября 2026 г.');
    expect(await screen.findByTitle(/Сдача ведомостей/)).toBeInTheDocument();
    expect(screen.queryAllByTitle(/Ночная проверка сервера кафедры/)).toHaveLength(0);
    expect(periods).toEqual([
      { from: at(10, 26), to: at(12, 7) },
      { from: at(11, 16), to: at(11, 23) },
      { from: at(11, 23), to: at(11, 30) },
    ]);
  });

  it('по клику открывает событие целиком', async () => {
    renderCalendar();
    fireEvent.click(await screen.findByText('Заседание кафедры'));

    const panel = await screen.findByRole('dialog', { name: 'Заседание кафедры' });

    expect(text(within(panel).getByText(/10:00/))).toBe('3 ноября 2026 г., 10:00–11:30');
    expect(within(panel).getByText('Не начато')).toBeInTheDocument();
    expect(within(panel).getByText('Обсуждение нагрузки на весенний семестр')).toBeInTheDocument();
    expect(within(panel).getByText('Абрамов Никита')).toBeInTheDocument();
    expect(within(panel).getByText('Андреева Ольга')).toBeInTheDocument();
    expect(within(panel).getByText('Баранов Илья')).toBeInTheDocument();

    fireEvent.click(within(panel).getByRole('button', { name: 'Закрыть' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('событие без описания и назначенных — «Никому», без пустого описания', async () => {
    server.use(
      ...eventHandlers([
        makeEvent({
          id: 9,
          name: 'Личное дело',
          description: null,
          startedAt: at(11, 18, 9),
          endedAt: at(11, 18, 10),
          assignedUsers: [],
        }),
      ]),
    );
    renderCalendar();
    fireEvent.click(await screen.findByText('Личное дело'));

    const panel = await screen.findByRole('dialog', { name: 'Личное дело' });

    expect(within(panel).getByText('Никому')).toBeInTheDocument();
    expect(within(panel).queryByText('Описание')).not.toBeInTheDocument();
  });

  /**
   * Пустой календарь сетку не прячет: в ней будут создавать события
   * (F-60). Подсказка — над ней.
   */
  it('пустой календарь — подсказка и сетка', async () => {
    server.use(...eventHandlers([]));
    renderCalendar();

    expect(await screen.findByText('За этот период событий нет')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Ноябрь 2026' })).toBeInTheDocument();
  });

  it('в неделе ставит рядом не больше двух событий, третье прячет под «ещё»', async () => {
    server.use(...eventHandlers(['Первое', 'Второе', 'Третье'].map((name, index) => makeEvent({
      id: index + 1, name, allDay: false, startedAt: at(11, 18, 10), endedAt: at(11, 18, 12),
    }))));
    renderCalendar();
    fireEvent.click(screen.getByRole('button', { name: 'Неделя' }));

    expect(await screen.findByTitle('+ ещё 1')).toBeInTheDocument();
    expect(screen.getAllByTitle(/^10:00–12:00 (Первое|Второе|Третье)$/)).toHaveLength(2);
  });

  it('на телефоне открывается списком, а неделя — тоже списком с полными названиями', async () => {
    window.innerWidth = 375;
    renderCalendar();

    expect(await screen.findByText('Заседание кафедры')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Список' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('вторник, 3 ноября')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Неделя' }));

    expect(text(screen.getByRole('heading', { level: 2 }))).toBe('16–22 ноября 2026 г.');
    expect(await screen.findAllByText('Ночная проверка сервера кафедры')).not.toHaveLength(0);
    expect(document.querySelector('[data-time]')).not.toBeInTheDocument();
  });

  it('месяц на телефоне показывает число событий дня и открывает этот день', async () => {
    window.innerWidth = 375;
    renderCalendar();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Месяц' }));
    fireEvent.click(await screen.findByTitle('+ ещё 2'));

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Вторник, 3 ноября');
  });

  it('день на телефоне показывает события на весь день названиями, а не числом', async () => {
    window.innerWidth = 375;
    server.use(...eventHandlers(['Методическая неделя', 'День открытых дверей'].map((name, index) => makeEvent({
      id: index + 1, name, allDay: true, startedAt: at(11, 16), endedAt: at(11, 16),
    }))));
    renderCalendar();
    await screen.findByText('Методическая неделя');

    fireEvent.click(screen.getByRole('button', { name: 'День' }));

    expect(await screen.findByText('Весь день')).toBeInTheDocument();
    expect(screen.getByText('Методическая неделя')).toBeInTheDocument();
    expect(screen.getByText('День открытых дверей')).toBeInTheDocument();
    expect(screen.queryByTitle(/ещё/)).not.toBeInTheDocument();
  });

  it('сбой сервера — отказ и повтор', async () => {
    let fail = true;
    server.use(
      http.get(EVENTS, () =>
        fail
          ? problemResponse(500, {
              title: 'Internal Server Error',
              detail: 'Внутренняя ошибка сервера.',
              instance: '/api/events',
            })
          : undefined,
      ),
    );
    renderCalendar();

    expect(await screen.findByText('Не удалось загрузить события')).toBeInTheDocument();
    // У 5xx слова портала, а не сервера — `shared/api/problem.ts`.
    expect(screen.getByText('Ошибка на сервере. Попробуйте позже.')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Вид календаря' })).toBeInTheDocument();

    fail = false;
    fireEvent.click(screen.getByRole('button', { name: /Повторить/ }));

    expect(await screen.findByText('Заседание кафедры')).toBeInTheDocument();
  });
});

/**
 * Правка (F-60). Мок помнит созданное и удалённое, а стандартный набор
 * один на файл — поэтому свой набор на каждый тест. Уголок тостов
 * монтируется рядом: исход сохранения и удаления сообщается им.
 */
describe('CalendarPage, правка', () => {
  const EVENT_ITEM = '*/api/events/:id';

  beforeEach(() => {
    server.use(...eventHandlers());
  });

  afterEach(() => {
    clearSession();
    useToastStore.setState({ toasts: [] });
  });

  function renderEditable(profile = makeProfile({ id: 101, superuser: true })) {
    return renderWithProviders(
      <>
        <CalendarPage />
        <ToastViewport />
      </>,
      { route: '/corp/calendar', queryClient: signInAs(profile) },
    );
  }

  /** Тела запросов `method` — пропускают запрос дальше, к моку. */
  function captureBodies(method: 'post' | 'put', path: string) {
    const bodies: UserEventRequest[] = [];
    server.use(
      http[method](path, async ({ request }) => {
        bodies.push((await request.clone().json()) as UserEventRequest);
      }),
    );

    return bodies;
  }

  async function openDetails(name: string) {
    fireEvent.click(await screen.findByText(name));

    return within(await screen.findByRole('dialog', { name }));
  }

  async function openEditor(name: string) {
    const details = await openDetails(name);
    fireEvent.click(details.getByRole('button', { name: 'Изменить' }));

    return within(await screen.findByRole('dialog', { name: 'Правка события' }));
  }

  it('назначенный преподаватель открывает карточку без кнопок изменения', async () => {
    renderEditable(makeProfile({ id: 102, teacher: true, superuser: false }));
    const details = await openDetails('Заседание кафедры');

    expect(details.queryByRole('button', { name: 'Изменить' })).not.toBeInTheDocument();
    expect(details.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
  });

  it('преподаватель может изменить созданное им событие', async () => {
    renderEditable(makeProfile({ id: 101, teacher: true }));
    const details = await openDetails('Заседание кафедры');

    expect(details.getByRole('button', { name: 'Изменить' })).toBeInTheDocument();
    expect(details.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
  });

  it('администратор может изменить и удалить назначенное ему событие', async () => {
    renderEditable(makeProfile({ id: 102, superuser: true }));
    const details = await openDetails('Заседание кафедры');

    expect(details.getByRole('button', { name: 'Изменить' })).toBeInTheDocument();
    expect(details.getByRole('button', { name: 'Удалить' })).toBeInTheDocument();
  });

  it('создаёт событие на сегодня и показывает его в сетке', async () => {
    const bodies = captureBodies('post', EVENTS);
    renderEditable();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    const form = within(await screen.findByRole('dialog', { name: 'Новое событие' }));

    expect(form.getByLabelText('Дата начала')).toHaveValue('16.11.2026');
    expect(form.getByLabelText('Время начала')).toHaveValue('09:00');
    expect(form.getByLabelText('Статус')).toHaveValue('NOT_STARTED');

    expect(form.getByRole('radio', { name: 'Голубой' })).toBeChecked();
    expect(form.queryByRole('radio', { name: 'Прежний' })).not.toBeInTheDocument();

    fireEvent.change(form.getByLabelText('Название'), { target: { value: 'Защита практики' } });
    fireEvent.click(form.getByRole('radio', { name: 'Зелёный' }));
    // Справочник едет своим запросом — до него в списке никого нет.
    fireEvent.click(await form.findByLabelText('Андреева Ольга'));
    fireEvent.click(form.getByRole('button', { name: 'Создать' }));

    expect(await screen.findByText('Событие «Защита практики» создано')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Защита практики')).toBeInTheDocument();

    expect(bodies).toEqual([
      {
        name: 'Защита практики',
        description: null,
        startedAt: at(11, 16, 9),
        endedAt: at(11, 16, 10),
        allDay: false,
        color: '#12b76a',
        status: 'NOT_STARTED',
        // Напоминаний нет — новое событие их не обещает.
        notificationFrequency: 'NONE',
        assignedUserIds: [102],
      },
    ]);
  });

  it('новое событие на листнутом месяце — в его первое число, а не сегодня', async () => {
    renderEditable();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Следующий месяц' }));
    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    const form = within(await screen.findByRole('dialog', { name: 'Новое событие' }));

    expect(form.getByLabelText('Дата начала')).toHaveValue('01.12.2026');
  });

  it('оставляет сетку на экране, пока едет соседний месяц', async () => {
    renderEditable();
    await screen.findByText('Заседание кафедры');
    fireEvent.click(screen.getByRole('button', { name: 'Следующий месяц' }));

    expect(screen.getByText('Загружаем события…')).toBeInTheDocument();
    expect(document.querySelector('[data-date="2026-12-10"]')).toBeInTheDocument();
  });

  it('называет только неверную дату, без ложного «раньше начала»', async () => {
    renderEditable();
    await screen.findByText('Заседание кафедры');
    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    const form = within(await screen.findByRole('dialog', { name: 'Новое событие' }));
    fireEvent.change(form.getByLabelText('Название'), { target: { value: 'Совет' } });
    fireEvent.change(form.getByLabelText('Дата начала'), { target: { value: '31.02.2027' } });
    fireEvent.click(form.getByRole('button', { name: 'Создать' }));

    expect(await form.findByText('Введите дату в формате ДД.ММ.ГГГГ')).toBeInTheDocument();
    expect(form.queryByText('Дата окончания раньше даты начала')).not.toBeInTheDocument();
  });

  it('«весь день» прячет время и уходит двумя полуночами, конец включительно', async () => {
    const bodies = captureBodies('post', EVENTS);
    renderEditable();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    const form = within(await screen.findByRole('dialog', { name: 'Новое событие' }));

    fireEvent.change(form.getByLabelText('Название'), { target: { value: 'Сессия' } });
    fireEvent.click(form.getByLabelText('Весь день'));

    expect(form.queryByLabelText('Время начала')).not.toBeInTheDocument();
    expect(form.queryByLabelText('Время окончания')).not.toBeInTheDocument();

    fireEvent.change(form.getByLabelText('Дата окончания'), { target: { value: '18.11.2026' } });
    fireEvent.click(form.getByRole('button', { name: 'Создать' }));

    await screen.findByText('Событие «Сессия» создано');

    expect(bodies[0]).toMatchObject({
      allDay: true,
      startedAt: at(11, 16),
      endedAt: at(11, 18),
    });
  });

  it('проверяет поля до запроса: конец раньше начала', async () => {
    const bodies = captureBodies('post', EVENTS);
    renderEditable();
    await screen.findByText('Заседание кафедры');

    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    const form = within(await screen.findByRole('dialog', { name: 'Новое событие' }));

    fireEvent.change(form.getByLabelText('Время окончания'), { target: { value: '08:00' } });
    fireEvent.click(form.getByRole('button', { name: 'Создать' }));

    expect(await form.findByText('Укажите название')).toBeInTheDocument();
    expect(form.getByText('Время окончания раньше времени начала')).toBeInTheDocument();
    expect(bodies).toHaveLength(0);
  });

  it('открывает правку со значениями события и сохраняет её полной заменой', async () => {
    const bodies = captureBodies('put', EVENT_ITEM);
    renderEditable();

    const form = await openEditor('Методическая неделя');

    expect(form.getByLabelText('Название')).toHaveValue('Методическая неделя');
    expect(form.getByLabelText('Весь день')).toBeChecked();
    expect(form.getByLabelText('Дата начала')).toHaveValue('10.11.2026');
    expect(form.getByLabelText('Дата окончания')).toHaveValue('12.11.2026');
    expect(form.getByLabelText('Андреева Ольга')).toBeChecked();
    expect(form.getByLabelText('Учётная запись № 112')).toBeChecked();
    expect(await form.findByLabelText('Абрамов Никита')).not.toBeChecked();

    expect(form.getByRole('radio', { name: 'Прежний' })).toBeChecked();

    fireEvent.change(form.getByLabelText('Название'), { target: { value: 'Методическая декада' } });
    fireEvent.change(form.getByLabelText('Статус'), { target: { value: 'IN_PROGRESS' } });
    fireEvent.click(form.getByLabelText('Баранов Илья'));
    fireEvent.click(form.getByRole('button', { name: 'Сохранить' }));

    expect(await screen.findByText('Событие «Методическая декада» сохранено')).toBeInTheDocument();
    expect(await screen.findByText('Методическая декада')).toBeInTheDocument();
    expect(screen.queryByText('Методическая неделя')).not.toBeInTheDocument();

    expect(bodies).toEqual([
      {
        name: 'Методическая декада',
        description: 'Открытые занятия и взаимопосещения',
        startedAt: at(11, 10),
        endedAt: at(11, 12),
        allDay: true,
        color: '#009688',
        status: 'IN_PROGRESS',
        // Формой не показывается, но `PUT` — полная замена: уходит пришедшее.
        notificationFrequency: 'DAILY',
        // Баранов снят, остальные — как были.
        assignedUserIds: [102, 104, 112],
      },
    ]);
  });

  it('назначенного вне справочника показывает с пометкой и сохраняет', async () => {
    server.use(
      ...eventHandlers([
        makeEvent({
          id: 9,
          name: 'Аттестация',
          startedAt: at(11, 18, 9),
          endedAt: at(11, 18, 10),
          assignedUsers: [{ id: 999, lastName: 'Сидоров', firstName: 'Сергей' }],
        }),
      ]),
    );
    const bodies = captureBodies('put', EVENT_ITEM);
    renderEditable();

    const form = await openEditor('Аттестация');
    const outside = await form.findByLabelText(/Сидоров Сергей.*\(нет в списке\)/);

    expect(outside).toBeChecked();

    fireEvent.click(form.getByRole('button', { name: 'Сохранить' }));
    await screen.findByText('Событие «Аттестация» сохранено');

    expect(bodies[0].assignedUserIds).toEqual([999]);
  });

  it('без справочника назначенные остаются, а новых взять неоткуда', async () => {
    server.use(
      http.get('*/api/users/directory', () =>
        problemResponse(500, {
          title: 'Internal Server Error',
          detail: 'Внутренняя ошибка сервера.',
          instance: '/api/users/directory',
        }),
      ),
    );
    renderEditable();

    const form = await openEditor('Заседание кафедры');

    expect(await form.findByText(/Не удалось загрузить список преподавателей/)).toBeInTheDocument();
    expect(form.getByLabelText('Андреева Ольга')).toBeChecked();
    expect(form.queryByLabelText('Абрамов Никита')).not.toBeInTheDocument();
  });

  it('кладёт отказ сервера по полю под поле, а без словаря — в баннер', async () => {
    let withErrors = true;
    server.use(
      http.put(EVENT_ITEM, () =>
        withErrors
          ? problemResponse(400, {
              title: 'Bad Request',
              detail: 'Название не длиннее 200 символов',
              instance: '/api/events/2',
              errors: { name: ['Название не длиннее 200 символов'] },
            })
          : problemResponse(400, {
              title: 'Bad Request',
              detail: 'Среди назначенных есть несуществующие пользователи',
              instance: '/api/events/2',
            }),
      ),
    );
    renderEditable();

    const form = await openEditor('Заседание кафедры');
    fireEvent.click(form.getByRole('button', { name: 'Сохранить' }));

    expect(await form.findByText('Название не длиннее 200 символов')).toBeInTheDocument();
    expect(form.queryByRole('alert')).not.toBeInTheDocument();

    withErrors = false;
    fireEvent.click(form.getByRole('button', { name: 'Сохранить' }));

    expect(await form.findByRole('alert')).toHaveTextContent(
      'Среди назначенных есть несуществующие пользователи',
    );
  });

  it('спрашивает подтверждение, называет назначенных и удаляет', async () => {
    renderEditable();

    const details = await openDetails('Заседание кафедры');
    fireEvent.click(details.getByRole('button', { name: 'Удалить' }));

    const confirm = within(await screen.findByRole('dialog', { name: 'Удалить событие?' }));
    expect(
      confirm.getByText(
        'Событие «Заседание кафедры» будет удалено навсегда. Оно пропадёт и у 2 назначенных.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(confirm.getByRole('button', { name: 'Удалить' }));

    expect(await screen.findByText('Событие «Заседание кафедры» удалено')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // Соседнее событие того же дня на месте, удалённого нет.
    expect(await screen.findByText('Приём курсовых работ')).toBeInTheDocument();
    expect(screen.queryByText('Заседание кафедры')).not.toBeInTheDocument();
  });

  it('«Отмена» удаления возвращает к карточке', async () => {
    renderEditable();

    const details = await openDetails('Сдача ведомостей');
    fireEvent.click(details.getByRole('button', { name: 'Удалить' }));

    const confirm = within(await screen.findByRole('dialog', { name: 'Удалить событие?' }));
    // Без назначенных хвоста про них нет.
    expect(confirm.getByText(/будет удалено навсегда\.$/)).toBeInTheDocument();

    fireEvent.click(confirm.getByRole('button', { name: 'Отмена' }));

    expect(await screen.findByRole('dialog', { name: 'Сдача ведомостей' })).toBeInTheDocument();
  });

  it('удаление уже удалённого — отказ тостом, событие пропадает после перечитывания', async () => {
    renderEditable();
    const details = await openDetails('Приём курсовых работ');

    // Кто-то из назначенных успел раньше: мок его уже не знает.
    server.use(
      http.delete(EVENT_ITEM, () =>
        problemResponse(404, {
          title: 'Not Found',
          detail: 'Событие id=3 не найдено',
          instance: '/api/events/3',
        }),
      ),
      ...eventHandlers([]),
    );

    fireEvent.click(details.getByRole('button', { name: 'Удалить' }));
    fireEvent.click(
      within(await screen.findByRole('dialog', { name: 'Удалить событие?' })).getByRole('button', {
        name: 'Удалить',
      }),
    );

    expect(await screen.findByText('Событие id=3 не найдено')).toBeInTheDocument();
    expect(await screen.findByText('За этот период событий нет')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
