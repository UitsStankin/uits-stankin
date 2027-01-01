import { act, fireEvent, screen, within } from '@testing-library/react';

export function openPopup(trigger: HTMLElement) {
  const id = trigger.getAttribute('popovertarget');
  const popup = id === null ? null : document.getElementById(id);
  if (!popup) throw new Error('У кнопки нет всплывающего блока');

  act(() => popup.showPopover());
}

export function pickOption(trigger: HTMLElement, name: string | RegExp) {
  openPopup(trigger);
  const list = screen.getByRole('listbox', { hidden: true });
  fireEvent.click(within(list).getByRole('option', { name, hidden: true }));
}

export async function clickMenuItem(name: string) {
  const subject = name.match(/«.*»/)?.[0] ?? '';
  openPopup(await screen.findByLabelText(`Ещё действия: ${subject}`));
  fireEvent.click(screen.getByLabelText(name));
}
