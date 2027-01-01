import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { openPopup } from '@/test/popup';

import { RowMenu } from './RowMenu';

describe('RowMenu', () => {
  function renderMenu() {
    const onRemove = vi.fn(() => document.activeElement?.getAttribute('aria-label'));
    render(
      <RowMenu
        label="Ещё действия: «Запись»"
        items={[
          { text: 'Удалить', label: 'Удалить «Запись»', icon: null, onClick: onRemove },
          { text: 'В архив', label: 'В архив «Запись»', icon: null, onClick: vi.fn(), disabled: true },
        ]}
      />,
    );

    return { trigger: screen.getByRole('button', { name: 'Ещё действия: «Запись»' }), onRemove };
  }

  it('до открытия действий в строке нет', () => {
    const { trigger } = renderMenu();

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText('Удалить «Запись»')).not.toBeInTheDocument();
  });

  it('по выбору закрывается и возвращает фокус кнопке до самого действия', () => {
    const { trigger, onRemove } = renderMenu();

    openPopup(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('В архив «Запись»')).toBeDisabled();

    fireEvent.click(screen.getByLabelText('Удалить «Запись»'));

    expect(onRemove).toHaveReturnedWith('Ещё действия: «Запись»');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText('Удалить «Запись»')).not.toBeInTheDocument();
  });
});
