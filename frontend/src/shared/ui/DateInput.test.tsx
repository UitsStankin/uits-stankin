import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateInput } from './DateInput';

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
});
