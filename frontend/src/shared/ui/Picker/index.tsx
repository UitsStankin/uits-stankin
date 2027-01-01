import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

import { cn } from '@shared/lib';
import { usePopup } from '@shared/lib/usePopup';

import { fieldClass, Input } from '../Controls';

export interface PickerOption<T> {
  value: T;
  label: string;
}

export interface PickerProps<T> {
  id: string;
  options: readonly PickerOption<T>[];
  selected: readonly T[];
  onPick: (value: T) => void;
  text: string;
  isPlaceholder?: boolean;
  isMultiple?: boolean;
  listLabel: string;
  disabled?: boolean;
  footer?: (close: () => void) => ReactNode;
  className?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

const normalize = (text: string) => text.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');

export function Picker<T extends string | number | null>({
  id,
  options,
  selected,
  onPick,
  text,
  isPlaceholder = false,
  isMultiple = false,
  listLabel,
  disabled,
  footer,
  className,
  ...aria
}: PickerProps<T>) {
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const { isOpen, anchorRef, popupRef, close, triggerProps, popupProps } =
    usePopup<HTMLButtonElement>({
      isFieldWide: true,
      maxHeight: 360,
      onOpen: () => {
        searchRef.current?.focus();
        document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
      },
      onClose: () => {
        setQuery('');
        setActiveIndex(0);
      },
    });

  const found = options.filter((option) => normalize(option.label).includes(normalize(query)));
  const optionId = (index: number) => `${listId}-${String(index)}`;

  function activate(index: number) {
    setActiveIndex(index);
    document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' });
  }

  function pick(option: PickerOption<T>) {
    onPick(option.value);
    if (!isMultiple) close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Tab') {
      close();
      return;
    }
    if (found.length === 0) {
      if (event.key === 'Enter') event.preventDefault();
      return;
    }
    const last = found.length - 1;
    if (event.key === 'ArrowDown') activate(activeIndex >= last ? 0 : activeIndex + 1);
    else if (event.key === 'ArrowUp') activate(activeIndex <= 0 ? last : activeIndex - 1);
    else if (event.key === 'Enter') pick(found[Math.min(activeIndex, last)]);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <button
        {...aria}
        {...triggerProps}
        ref={anchorRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls={listId}
        disabled={disabled}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          popupRef.current?.showPopover();
        }}
        className={cn(
          fieldClass,
          'flex h-10 cursor-pointer items-center justify-between gap-2 text-left aria-expanded:border-text-heading',
          className,
        )}
      >
        <span className={cn('truncate', isPlaceholder && 'text-text-muted')}>{text}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-4 shrink-0 text-text-muted transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      <div {...popupProps} ref={popupRef} className="popup flex-col overflow-hidden open:flex">
        {isOpen && (
          <>
            <div className="relative shrink-0 p-1.5">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4.5 size-4 -translate-y-1/2 text-text-muted"
              />
              <Input
                ref={searchRef}
                type="text"
                role="searchbox"
                autoComplete="off"
                placeholder="Найти"
                aria-label={`Найти: ${listLabel}`}
                aria-controls={listId}
                aria-activedescendant={found.length > 0 ? optionId(activeIndex) : undefined}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onKeyDown}
                className="pl-9"
              />
            </div>
            <ul
              id={listId}
              role="listbox"
              aria-label={listLabel}
              aria-multiselectable={isMultiple || undefined}
              className="min-h-0 overflow-y-auto overscroll-contain px-1.5 pb-1.5"
            >
              {found.map((option, index) => {
                const isSelected = selected.includes(option.value);
                return (
                  <li
                    key={option.value ?? 'none'}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    data-active={index === activeIndex || undefined}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setActiveIndex(index);
                      pick(option);
                    }}
                    className={cn(
                      'popup-item cursor-pointer',
                      index === activeIndex && 'bg-gray-100',
                    )}
                  >
                    {isMultiple ? (
                      <span
                        aria-hidden
                        className={cn(
                          'grid size-5 shrink-0 place-items-center rounded-sm border',
                          isSelected ? 'border-primary bg-primary text-white' : 'border-field bg-white',
                        )}
                      >
                        {isSelected && <Check className="size-3.5" strokeWidth={3} />}
                      </span>
                    ) : (
                      <Check
                        aria-hidden
                        className={cn('size-4 shrink-0 text-primary', !isSelected && 'invisible')}
                      />
                    )}
                    <span className="min-w-0">{option.label}</span>
                  </li>
                );
              })}
            </ul>
            {found.length === 0 && (
              <p role="status" className="px-4.5 pt-1 pb-4 text-base text-text-muted">
                Ничего не нашлось
              </p>
            )}
            {footer && (
              <div className="flex shrink-0 justify-between border-t border-default p-1.5">
                {footer(close)}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
