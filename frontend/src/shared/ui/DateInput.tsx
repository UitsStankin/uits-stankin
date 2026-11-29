import { lazy, Suspense, useId, useRef, useState, type ComponentProps } from 'react';
import { CalendarDays } from 'lucide-react';
import { Input } from './Controls';

const RussianCalendar = lazy(() => import('./RussianCalendar'));

type Props = Pick<ComponentProps<'input'>, 'id' | 'name' | 'required' | 'onBlur' | 'ref' | 'aria-invalid' | 'aria-describedby'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

function isoDate(text: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text);
  if (!match) return '';
  const [, day, month, year] = match;
  const iso = [year, month, day].join('-');
  const date = new Date(iso + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : '';
}

export function DateInput({ value, defaultValue, onValueChange, name, ...props }: Props) {
  const [draft, setDraft] = useState((value ?? defaultValue ?? '').split('-').reverse().join('.'));
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pickerId = useId();
  const iso = isoDate(draft);
  const selected = iso ? new Date(iso + 'T12:00:00') : undefined;

  function update(text: string) {
    setDraft(text);
    // Пустое значение допустимо в необязательном поле, ошибочную дату проверяет схема.
    onValueChange?.(isoDate(text) || (text ? 'invalid' : ''));
  }

  return (
    <div className="relative">
      <Input {...props} value={draft} placeholder="ДД.ММ.ГГГГ" maxLength={10} className="pr-10 tabular-nums"
        onChange={(event) => {
          const text = event.target.value;
          event.target.setCustomValidity(text && !isoDate(text) ? 'Введите дату в формате ДД.ММ.ГГГГ' : '');
          update(text);
        }} />
      <input type="hidden" name={name} value={iso} />
      <button ref={trigger} type="button" aria-label="Открыть календарь" popoverTarget={pickerId}
        className="absolute inset-y-0 right-0 px-3 text-primary"><CalendarDays size={18} /></button>
      <div ref={picker} id={pickerId} popover="auto" onToggle={(event) => setOpen(event.newState === 'open')} aria-label="Выбор даты" className="fixed inset-0 m-auto w-fit rounded-xl border border-default bg-white p-3 shadow-lg">
        {open && <Suspense fallback={<p role="status">Открываем календарь…</p>}><RussianCalendar selected={selected}
          onSelect={(date) => {
            if (!date) return;
            const text = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
            trigger.current?.parentElement?.querySelector('input')?.setCustomValidity('');
            update(text);
            picker.current?.hidePopover();
            trigger.current?.focus();
          }} /></Suspense>}
      </div>
    </div>
  );
}

export function TimeInput({ value, onValueChange, ...props }: Props) {
  return <Input {...props} value={value} placeholder="ЧЧ:ММ" pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
    maxLength={5} className="tabular-nums" onChange={(event) => onValueChange?.(event.target.value)} />;
}
