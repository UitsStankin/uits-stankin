import { useEffect, useRef, useState } from 'react';

import { Select } from '@shared/ui/Controls';
import type { TaskStatus } from '@shared/types/departmentTask.types';

import { statusLabels } from '../lib/tasks';

const KEYBOARD_DELAY = 800;

interface StatusSelectProps<T extends TaskStatus> {
  label: string;
  value: T;
  options: readonly T[];
  isBusy: boolean;
  /** Завершается вместе с запросом, чем бы тот ни кончился. */
  onCommit: (status: T) => Promise<void>;
}

/**
 * Статус, который сохраняется сразу после выбора.
 *
 * Закрытый список браузер переключает стрелками, и каждое нажатие — уже
 * выбранное значение. Поэтому выбор с клавиатуры уходит, когда на нём
 * остановились: по Enter, при уходе с поля или через паузу. Поле не
 * блокируется на время запроса — заблокированное теряет фокус.
 */
export function StatusSelect<T extends TaskStatus>({ label, value, options, isBusy, onCommit }: StatusSelectProps<T>) {
  const [draft, setDraft] = useState<T | null>(null);
  const isByKeyboard = useRef(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function commit(status: T | null) {
    window.clearTimeout(timer.current);
    if (status === null || status === value || isBusy) return;

    void onCommit(status).finally(() => setDraft(null));
  }

  return (
    <label className="grid gap-1 text-sm text-text-muted">
      <span className="@min-[56rem]:sr-only">{label}</span>
      <Select
        value={draft ?? value}
        aria-busy={isBusy}
        onPointerDown={() => { isByKeyboard.current = false; }}
        onKeyDown={(event) => {
          isByKeyboard.current = true;
          if (event.key === 'Enter') commit(draft);
        }}
        onBlur={() => commit(draft)}
        onChange={(event) => {
          if (isBusy) return;
          const next = event.target.value as T;
          setDraft(next);
          window.clearTimeout(timer.current);
          if (isByKeyboard.current) timer.current = window.setTimeout(() => commit(next), KEYBOARD_DELAY);
          else commit(next);
        }}
      >
        {options.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
      </Select>
    </label>
  );
}
