import { ChevronDown, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@shared/lib';
import { usePopup } from '@shared/lib/usePopup';

export interface SectionMenuItem {
  key: string;
  title: string;
  path: string;
  icon: LucideIcon;
}

interface SectionMenuProps {
  sections: readonly SectionMenuItem[];
  activeKey?: string;
  placeholder: string;
  className?: string;
}

export function SectionMenu({ sections, activeKey, placeholder, className }: SectionMenuProps) {
  const { isOpen, anchorRef, popupRef, close, triggerProps, popupProps } =
    usePopup<HTMLButtonElement>({ isFieldWide: true, maxHeight: sections.length * 44 + 14 });
  const active = sections.find(({ key }) => key === activeKey);
  const ActiveIcon = active?.icon;

  return (
    <div className={className}>
      <button
        {...triggerProps}
        ref={anchorRef}
        type="button"
        className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-default bg-white px-3 py-1.5 text-left text-base leading-tight font-bold text-text-heading transition-colors duration-120 hover:bg-gray-100 aria-expanded:bg-gray-100 sm:w-88"
      >
        {ActiveIcon && <ActiveIcon aria-hidden className="size-4 shrink-0 text-primary" />}
        <span className="min-w-0 flex-1">{active?.title ?? placeholder}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-5 shrink-0 text-text-muted transition-transform duration-120', isOpen && 'rotate-180')}
        />
      </button>

      <div {...popupProps} ref={popupRef} className="popup overflow-y-auto p-1.5">
        {isOpen && (
          <ul>
            {sections.map(({ key, title, path, icon: Icon }) => (
              <li key={key}>
                <Link
                  to={path}
                  onClick={close}
                  aria-current={key === activeKey ? 'page' : undefined}
                  className={cn('popup-item min-h-11', key === activeKey && 'bg-selected font-bold text-primary')}
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
