import { lazy, Suspense, useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps } from 'react';
import { CalendarDays } from 'lucide-react';

import { dateToIso, isoToDate, timeToValue, typeDate, typeTime } from '@shared/lib/typedDate';

import { Input } from './Controls';

const RussianCalendar = lazy(() => import('./RussianCalendar'));

type Props = Pick<ComponentProps<'input'>, 'id' | 'name' | 'required' | 'onBlur' | 'ref' | 'aria-invalid' | 'aria-describedby' | 'aria-required'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/**
 * Оформить набранное, только если курсор в конце: правка в середине
 * строки иначе сдвигала бы соседние цифры и уводила курсор.
 */
function typed(event: ChangeEvent<HTMLInputElement>, format: (text: string) => string) {
  const { value, selectionStart } = event.target;
  return selectionStart === value.length ? format(value) : value;
}

export function DateInput({ value, defaultValue, onValueChange, name, onBlur, ...props }: Props) {
  const [draft, setDraft] = useState(isoToDate(value ?? defaultValue ?? ''));
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pickerId = useId();
  const iso = dateToIso(draft);
  const selected = iso ? new Date(iso + 'T12:00:00') : undefined;

  useEffect(() => {
    if (!open) return;

    const place = () => {
      if (field.current && picker.current) placeNear(field.current, picker.current);
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  function update(text: string) {
    setDraft(text);
    // Пустое значение допустимо в необязательном поле, ошибочную дату проверяет схема.
    onValueChange?.(dateToIso(text) || (text ? 'invalid' : ''));
  }

  return (
    <div ref={field} className="relative">
      <Input {...props} value={draft} placeholder="ДД.ММ.ГГГГ" inputMode="numeric" autoComplete="off" className="pr-10 tabular-nums"
        onChange={(event) => {
          const text = typed(event, typeDate);
          event.target.setCustomValidity(text && !dateToIso(text) ? 'Введите дату в формате ДД.ММ.ГГГГ' : '');
          update(text);
        }}
        onBlur={(event) => {
          if (iso) setDraft(isoToDate(iso));
          onBlur?.(event);
        }} />
      <input type="hidden" name={name} value={iso} />
      <button ref={trigger} type="button" aria-label="Открыть календарь" popoverTarget={pickerId}
        className="absolute inset-y-0 right-0 px-3 text-primary"><CalendarDays size={18} /></button>
      <div ref={picker} id={pickerId} popover="auto" onToggle={(event) => setOpen(event.newState === 'open')} aria-label="Выбор даты" className="fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] w-fit overflow-y-auto rounded-xl border border-default bg-white p-3 shadow-lg">
        {open && <Suspense fallback={<p role="status">Открываем календарь…</p>}><RussianCalendar selected={selected}
          onSelect={(date) => {
            if (!date) return;
            const text = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
            field.current?.querySelector('input')?.setCustomValidity('');
            update(text);
            picker.current?.hidePopover();
            trigger.current?.focus();
          }} /></Suspense>}
      </div>
    </div>
  );
}

const PICKER_WIDTH = 336;
const PICKER_HEIGHT = 370;
const EDGE = 8;

/** Календарь — под полем; не хватает места снизу — над ним. */
function placeNear(field: HTMLElement, picker: HTMLElement) {
  const rect = field.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const left = Math.max(EDGE, Math.min(rect.left, clientWidth - PICKER_WIDTH - EDGE));
  const fitsBelow = rect.bottom + PICKER_HEIGHT <= clientHeight;
  const fitsAbove = rect.top >= PICKER_HEIGHT;

  picker.style.left = `${left}px`;
  picker.style.bottom = !fitsBelow && fitsAbove ? `${clientHeight - rect.top + 4}px` : 'auto';
  picker.style.top = fitsBelow
    ? `${rect.bottom + 4}px`
    : fitsAbove ? 'auto' : `${Math.max(EDGE, clientHeight - PICKER_HEIGHT)}px`;
}

export function TimeInput({ value, onValueChange, onBlur, ...props }: Props) {
  const [draft, setDraft] = useState(value ?? '');

  return <Input {...props} value={draft} placeholder="ЧЧ:ММ" inputMode="numeric" autoComplete="off" className="tabular-nums"
    onChange={(event) => {
      const text = typed(event, typeTime);
      setDraft(text);
      onValueChange?.(timeToValue(text));
    }}
    onBlur={(event) => {
      setDraft(timeToValue(draft));
      onBlur?.(event);
    }} />;
}
