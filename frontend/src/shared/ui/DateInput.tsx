import { Suspense, useState, type ChangeEvent, type ComponentProps } from 'react';
import { CalendarDays } from 'lucide-react';

import { cn } from '@shared/lib';
import { preloadable } from '@shared/lib/preloadable';
import { dateToIso, isoToDate, timeToValue, typeDate, typeTime } from '@shared/lib/typedDate';
import { usePopup } from '@shared/lib/usePopup';

import { iconButton } from './buttonClass';
import { Input } from './Controls';

const RussianCalendar = preloadable(() => import('./RussianCalendar'));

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
  const { isOpen, anchorRef, popupRef, close, triggerProps, popupProps } = usePopup<HTMLDivElement>({ maxHeight: 400 });
  const iso = dateToIso(draft);
  const selected = iso ? new Date(iso + 'T12:00:00') : undefined;

  function update(text: string) {
    setDraft(text);
    // Пустое значение допустимо в необязательном поле, ошибочную дату проверяет схема.
    onValueChange?.(dateToIso(text) || (text ? 'invalid' : ''));
  }

  return (
    <div ref={anchorRef} className="relative">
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
      <button {...triggerProps} type="button" aria-label="Открыть календарь"
        className={cn(iconButton, 'absolute top-1 right-1')}><CalendarDays size={18} /></button>
      <div {...popupProps} ref={popupRef} aria-label="Выбор даты" className="popup w-fit overflow-y-auto p-3">
        {isOpen && <Suspense fallback={<p role="status">Открываем календарь…</p>}><RussianCalendar selected={selected}
          onSelect={(date) => {
            if (!date) return;
            const text = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
            anchorRef.current?.querySelector('input')?.setCustomValidity('');
            update(text);
            close();
            anchorRef.current?.querySelector('button')?.focus();
          }} /></Suspense>}
      </div>
    </div>
  );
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
