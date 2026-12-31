import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { makeProfile } from '@shared/api/mocks';
import { renderWithProviders } from '@/test/render';
import { signInAs } from '@/test/session';

import CalendarPage from './index';
import type { EventCalendarProps } from './ui/EventCalendar/props';

/** jsdom не считает геометрию, и клик по сетке FullCalendar в нём не разобрать. */
vi.mock('./ui/EventCalendar', () => ({
  EventCalendar: ({ view, onSlotClick, onDayOpen }: EventCalendarProps) => (
    <>
      <p>Вид: {view}</p>
      <button type="button" onClick={() => onSlotClick('2026-11-19')}>День</button>
      <button type="button" onClick={() => onSlotClick('2026-11-19', '14:30')}>Час</button>
      <button type="button" onClick={() => onDayOpen(new Date('2026-11-18T21:00:00Z'))}>Ещё 3</button>
    </>
  ),
}));

function renderCalendar() {
  return renderWithProviders(<CalendarPage />, {
    route: '/corp/calendar',
    queryClient: signInAs(makeProfile({ superuser: true })),
  });
}

async function newEventForm() {
  return within(await screen.findByRole('dialog', { name: 'Новое событие' }));
}

describe('клик по сетке календаря', () => {
  it('по дню — форма с этим днём и обычными часами', async () => {
    renderCalendar();
    fireEvent.click(screen.getAllByRole('button', { name: 'День' }).at(-1)!);

    const form = await newEventForm();
    expect(form.getByLabelText('Дата начала')).toHaveValue('19.11.2026');
    expect(form.getByLabelText('Время начала')).toHaveValue('09:00');
  });

  it('по часу — форма с этим часом, следующее «Создать событие» его забывает', async () => {
    renderCalendar();
    fireEvent.click(screen.getByRole('button', { name: 'Час' }));

    const form = await newEventForm();
    expect(form.getByLabelText('Время начала')).toHaveValue('14:30');
    expect(form.getByLabelText('Время окончания')).toHaveValue('15:30');

    fireEvent.click(form.getByRole('button', { name: 'Отмена' }));
    fireEvent.click(screen.getByRole('button', { name: 'Создать событие' }));
    expect((await newEventForm()).getByLabelText('Время начала')).toHaveValue('09:00');
  });

  it('«ещё N» на телефоне открывает этот день', () => {
    renderCalendar();
    fireEvent.click(screen.getByRole('button', { name: 'Ещё 3' }));

    expect(screen.getByText('Вид: day')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Четверг, 19 ноября');
  });
});
