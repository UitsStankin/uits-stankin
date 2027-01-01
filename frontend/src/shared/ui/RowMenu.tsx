import type { ReactNode } from 'react';
import { Ellipsis } from 'lucide-react';

import { cn } from '@shared/lib';
import { usePopup } from '@shared/lib/usePopup';

import { iconButton } from './buttonClass';

export interface RowMenuItem {
  text: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

export function RowMenu({ label, items }: { label: string; items: readonly RowMenuItem[] }) {
  const { isOpen, anchorRef, popupRef, close, triggerProps, popupProps } =
    usePopup<HTMLButtonElement>({ align: 'end', maxHeight: items.length * 40 + 14 });

  return (
    <>
      <button
        {...triggerProps}
        ref={anchorRef}
        type="button"
        aria-label={label}
        title={label}
        className={cn(iconButton, 'pointer-coarse:size-10 aria-expanded:bg-gray-200 aria-expanded:text-text-heading')}
      >
        <Ellipsis aria-hidden className="size-5" />
      </button>

      <div {...popupProps} ref={popupRef} className="popup min-w-52 overflow-y-auto p-1.5">
        {isOpen &&
          items.map((item) => (
            <button
              key={item.text}
              type="button"
              aria-label={item.label}
              disabled={item.disabled}
              onClick={() => {
                close();
                anchorRef.current?.focus();
                item.onClick();
              }}
              className={cn(
                'popup-item disabled:pointer-events-none disabled:opacity-45',
                item.tone === 'danger' && 'text-danger',
              )}
            >
              {item.icon}
              {item.text}
            </button>
          ))}
      </div>
    </>
  );
}
