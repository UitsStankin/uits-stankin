import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import type { NavItem } from '@shared/types';

interface NavAccordionProps {
  item: NavItem;
  /** 0 — раздел верхнего уровня: раскрытый ложится на серую плашку. */
  depth: number;
  isOpen: boolean;
  /** Активная страница лежит где-то внутри группы. */
  isActive: boolean;
  onToggle: () => void;
  /** Вложенные пункты. Дерево собирает index.tsx — здесь рекурсии нет. */
  children: ReactNode;
}

/**
 * Раскрывающаяся группа мобильного меню.
 *
 * В отличие от NavDropdown вложенное раскрывается ВНУТРИ списка, а не
 * вылетает вбок: на узком экране улететь некуда. Где кончается раскрытое,
 * видно по плашке у раздела и по линии слева у вложенных пунктов.
 *
 * Чистый: ничего не помнит, всё приходит пропсами.
 */
export function NavAccordion({
  item,
  depth,
  isOpen,
  isActive,
  onToggle,
  children,
}: NavAccordionProps) {
  const Icon = item.icon;
  const isTopLevel = depth === 0;
  const panelId = `mobile-nav-panel-${item.key}`;

  return (
    <li className={cn('rounded-lg', isTopLevel && isOpen && 'bg-gray-100')}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-current={isActive ? 'true' : undefined}
        className={cn(
          'flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md py-1.5 pl-3 text-left',
          isTopLevel ? 'pr-3' : 'pr-1.5',
          'text-sm font-medium transition-colors hover:bg-gray-200',
          isActive ? 'text-primary' : 'text-gray-900'
        )}
      >
        {Icon && isTopLevel && <Icon size={18} className="shrink-0" aria-hidden />}
        <span className="flex-1 wrap-break-word">{item.title}</span>
        <ChevronDown
          size={16}
          aria-hidden
          className={cn('shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      {/* Свёрнутое поддерево не рендерим вовсе, а не прячем стилями:
          меньше узлов в DOM и ничего лишнего для скринридера. */}
      {isOpen && (
        <div className={cn('pr-1.5 pb-2', isTopLevel ? 'pl-5' : 'pr-0 pb-1 pl-3')}>
          <ul
            id={panelId}
            className={cn('space-y-0.5 border-l border-gray-400', isTopLevel ? 'pl-2' : 'pl-1')}
          >
            {children}
          </ul>
        </div>
      )}
    </li>
  );
}
