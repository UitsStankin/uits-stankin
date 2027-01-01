import type { KeyboardEvent } from 'react';

import { segmentItem, segmentTrack } from '@shared/ui/segmentClass';

import { panelId, tabId, type EditorTab } from '../lib/tabIds';

interface EditorTabsProps {
  /** Идентификатор поля: от него считаются `id` вкладок и панелей. */
  fieldId: string;
  /** Подпись поля — входит в имя списка вкладок: полей на форме бывает несколько. */
  fieldLabel: string;
  tab: EditorTab;
  onSelect: (tab: EditorTab) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

const TABS: readonly { value: EditorTab; label: string }[] = [
  { value: 'source', label: 'Текст' },
  { value: 'preview', label: 'Предпросмотр' },
];

/** Вкладки «Текст» и «Предпросмотр». Чистые: выбранная и клавиши приходят пропсами. */
export function EditorTabs({ fieldId, fieldLabel, tab, onSelect, onKeyDown }: EditorTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={`Вид: ${fieldLabel}`}
      onKeyDown={onKeyDown}
      className={segmentTrack}
    >
      {TABS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          role="tab"
          id={tabId(fieldId, value)}
          data-tab={value}
          aria-selected={tab === value}
          aria-controls={panelId(fieldId, value)}
          tabIndex={tab === value ? 0 : -1}
          onClick={() => onSelect(value)}
          data-text={label}
          className={segmentItem(tab === value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
