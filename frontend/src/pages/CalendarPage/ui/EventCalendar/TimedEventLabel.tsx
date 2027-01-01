import type { CSSProperties } from 'react';

import { softHyphens } from '../../lib/softHyphens';

const HALF_HOUR = 1_800_000;

function titleLines(start: Date | null, end: Date | null): number {
  const halfHours = start && end ? (end.getTime() - start.getTime()) / HALF_HOUR : 1;
  return Math.max(Math.floor((halfHours * 29 - 18) / 16), 1);
}

function narrowTitleLines(start: Date | null, end: Date | null): number {
  const halfHours = start && end ? (end.getTime() - start.getTime()) / HALF_HOUR : 1;
  return Math.max(Math.floor((halfHours * 29 - 4) / 14), 1);
}

interface TimedEventLabelProps {
  title: string;
  timeText: string;
  start: Date | null;
  end: Date | null;
  isShort: boolean;
}

export function TimedEventLabel({ title, timeText, start, end, isShort }: TimedEventLabelProps) {
  const [from, till] = timeText.split(/\s*–\s*/);
  const hint = `${timeText} ${title}`;

  if (isShort) {
    return (
      <div className="@container w-full min-w-0" title={hint}>
        <div className="truncate text-[0.75rem] leading-tight @max-[4.25rem]:-mx-px @max-[4.25rem]:text-[0.6875rem]">
          <span className="tabular-nums @max-[5.5rem]:hidden">
            {from}
            {till && <span className="@max-[9rem]:hidden">–{till}</span>}{' '}
          </span>
          {title}
        </div>
      </div>
    );
  }

  return (
    <div className="@container w-full min-w-0" title={hint}>
      <div className="text-[0.6875rem] leading-tight whitespace-nowrap tabular-nums @max-[4.25rem]:hidden">
        {timeText}
      </div>
      <div
        className="line-clamp-(--title-lines) text-[0.8125rem] leading-4 font-medium break-words hyphens-none @max-[4.25rem]:line-clamp-(--narrow-lines) @max-[4.25rem]:text-[0.75rem] @max-[4.25rem]:leading-3.5 @max-[6rem]:hyphens-manual"
        style={{
          '--title-lines': titleLines(start, end),
          '--narrow-lines': narrowTitleLines(start, end),
        } as CSSProperties}
      >
        {softHyphens(title)}
      </div>
    </div>
  );
}
