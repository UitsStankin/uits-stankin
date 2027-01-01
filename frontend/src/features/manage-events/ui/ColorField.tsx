import type { UseFormRegisterReturn } from 'react-hook-form';

import { cn, errorId } from '@shared/lib';
import { fieldLabel } from '@shared/ui/FormFields';

import { EVENT_COLORS } from '../model/eventColors';

interface ColorFieldProps {
  registration: UseFormRegisterReturn;
  previousColor: string | null;
  hint?: string;
  error?: string;
}

export function ColorField({ registration, previousColor, hint, error }: ColorFieldProps) {
  const id = 'event-color';
  const colors = previousColor ? [{ value: previousColor, name: 'Прежний' }, ...EVENT_COLORS] : EVENT_COLORS;

  return (
    <fieldset aria-describedby={error ? errorId(id) : undefined}>
      <legend className={cn(fieldLabel, 'mb-2')}>Цвет</legend>
      <div className="flex flex-wrap gap-3 max-sm:gap-x-1.5">
        {colors.map(({ value, name }) => (
          <label key={value} title={name} className="relative size-8 cursor-pointer">
            <input
              type="radio"
              value={value}
              aria-label={name}
              className="peer absolute inset-0 cursor-pointer opacity-0"
              {...registration}
            />
            <span
              aria-hidden="true"
              className="block size-full rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-text-heading peer-focus-visible:outline-2 peer-focus-visible:outline-offset-5 peer-focus-visible:outline-primary"
              style={{ backgroundColor: value }}
            />
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-sm text-text-muted">{hint}</p>}
      {error && <p id={errorId(id)} role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
