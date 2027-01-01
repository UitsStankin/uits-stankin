import { Button } from '../Button';
import { Picker, type PickerOption } from './index';

interface MultiPickerProps<T> {
  id: string;
  label: string;
  placeholder: string;
  options: readonly PickerOption<T>[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  shortLabel?: (label: string) => string;
  disabled?: boolean;
  className?: string;
}

export function MultiPicker<T extends string | number>({
  id,
  label,
  placeholder,
  options,
  selected,
  onChange,
  shortLabel = (text) => text,
  disabled,
  className,
}: MultiPickerProps<T>) {
  const chosen = options.filter((option) => selected.includes(option.value));
  const text =
    chosen.length === 0
      ? placeholder
      : chosen.length < 3
        ? chosen.map((option) => shortLabel(option.label)).join(', ')
        : `Выбрано: ${String(chosen.length)}`;

  return (
    <Picker
      id={id}
      isMultiple
      listLabel={label}
      options={options}
      selected={selected}
      text={text}
      isPlaceholder={chosen.length === 0}
      disabled={disabled}
      className={className}
      onPick={(value) =>
        onChange(
          selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
        )
      }
      footer={(close) => (
        <>
          <Button variant="ghost" size="sm" disabled={selected.length === 0} onClick={() => onChange([])}>
            Сбросить
          </Button>
          <Button variant="ghost" size="sm" onClick={close}>
            Готово
          </Button>
        </>
      )}
    />
  );
}
