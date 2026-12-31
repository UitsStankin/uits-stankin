import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateInput, TimeInput } from './DateInput';

describe('Русское поле даты', () => {
  it('показывает дату по-русски и отправляет ISO только для существующей даты', () => {
    const onChange = vi.fn();
    render(<form aria-label="Фильтр"><label htmlFor="from">Начало</label>
      <DateInput id="from" name="from" defaultValue="2024-02-28" onValueChange={onChange} /></form>);
    const input = screen.getByLabelText('Начало');
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(input).toHaveValue('28.02.2024');
    fireEvent.change(input, { target: { value: '29.02.2024' } });
    expect(new FormData(form).get('from')).toBe('2024-02-29');
    expect(onChange).toHaveBeenLastCalledWith('2024-02-29');
    fireEvent.change(input, { target: { value: '29.02.2025' } });
    expect(input).toBeInvalid();
    expect(new FormData(form).get('from')).toBe('');
    fireEvent.change(input, { target: { value: '' } });
    expect(input).toBeValid();
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('ставит точки сам и дополняет нулями, когда уходят с поля', () => {
    const onChange = vi.fn();
    render(<><label htmlFor="from">Начало</label><DateInput id="from" onValueChange={onChange} /></>);
    const input = screen.getByLabelText('Начало');

    fireEvent.change(input, { target: { value: '31122026' } });
    expect(input).toHaveValue('31.12.2026');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-31');

    fireEvent.change(input, { target: { value: '1.2.2027' } });
    expect(onChange).toHaveBeenLastCalledWith('2027-02-01');
    fireEvent.blur(input);
    expect(input).toHaveValue('01.02.2027');
  });

  it('принимает время без нуля и без двоеточия', () => {
    const onChange = vi.fn();
    render(<><label htmlFor="time">Время</label><TimeInput id="time" value="" onValueChange={onChange} /></>);
    const input = screen.getByLabelText('Время');

    fireEvent.change(input, { target: { value: '9:00' } });
    expect(onChange).toHaveBeenLastCalledWith('09:00');
    fireEvent.change(input, { target: { value: '1030' } });
    expect(input).toHaveValue('10:30');
  });
});
