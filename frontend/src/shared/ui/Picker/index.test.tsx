import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { openPopup } from '@/test/popup';

import { Picker } from './index';
import { MultiPicker } from './MultiPicker';

const OPTIONS = [
  { value: 1, label: 'Алёхин Пётр' },
  { value: 2, label: 'Белова Ирина' },
  { value: 3, label: 'Волков Артём' },
];

function Single() {
  const [value, setValue] = useState(2);

  return (
    <Picker
      id="single"
      listLabel="Преподаватель"
      options={OPTIONS}
      selected={[value]}
      onPick={setValue}
      text={OPTIONS[value - 1].label}
    />
  );
}

function Multiple() {
  const [values, setValues] = useState<number[]>([]);

  return (
    <MultiPicker
      id="multiple"
      label="Преподаватели"
      placeholder="Все преподаватели"
      options={OPTIONS}
      selected={values}
      onChange={setValues}
      shortLabel={(label) => label.split(' ')[0]}
    />
  );
}

const search = () => screen.getByRole('searchbox', { hidden: true });
const options = () =>
  screen.queryAllByRole('option', { hidden: true }).map((option) => option.textContent);

describe('Picker', () => {
  it('открывается с фокусом в поиске и отмечает выбранное', () => {
    render(<Single />);
    openPopup(screen.getByRole('combobox'));

    expect(search()).toHaveFocus();
    expect(screen.getByRole('option', { selected: true, hidden: true })).toHaveTextContent(
      'Белова Ирина',
    );
  });

  it('ищет без учёта регистра и буквы «ё»', () => {
    render(<Single />);
    openPopup(screen.getByRole('combobox'));

    fireEvent.change(search(), { target: { value: 'АЛЕХ' } });
    expect(options()).toEqual(['Алёхин Пётр']);

    fireEvent.change(search(), { target: { value: 'нет такого' } });
    expect(options()).toEqual([]);
    expect(screen.getByText('Ничего не нашлось')).toBeInTheDocument();
  });

  it('выбирает стрелками и Enter, после выбора закрывается', () => {
    render(<Single />);
    const trigger = screen.getByRole('combobox');
    openPopup(trigger);

    fireEvent.keyDown(search(), { key: 'ArrowUp' });
    expect(search()).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'Волков Артём', hidden: true }).id,
    );
    fireEvent.keyDown(search(), { key: 'Enter' });

    expect(trigger).toHaveTextContent('Волков Артём');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('MultiPicker', () => {
  it('остаётся открытым при выборе, сворачивает подпись и сбрасывается', () => {
    render(<Multiple />);
    const trigger = screen.getByRole('combobox');
    openPopup(trigger);
    const pick = (name: string) =>
      fireEvent.click(screen.getByRole('option', { name, hidden: true }));

    pick('Алёхин Пётр');
    pick('Волков Артём');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveTextContent('Алёхин, Волков');

    pick('Белова Ирина');
    expect(trigger).toHaveTextContent('Выбрано: 3');

    pick('Белова Ирина');
    expect(trigger).toHaveTextContent('Алёхин, Волков');

    fireEvent.click(screen.getByRole('button', { name: 'Сбросить', hidden: true }));
    expect(trigger).toHaveTextContent('Все преподаватели');

    fireEvent.click(screen.getByRole('button', { name: 'Готово', hidden: true }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
