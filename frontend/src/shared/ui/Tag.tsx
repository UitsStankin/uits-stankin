import type { ReactNode } from 'react';

import { cn } from '@shared/lib';

const tones = {
  neutral: 'bg-secondary text-text-default',
  accent: 'bg-selected text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-[#fbeeda] text-warning',
  danger: 'bg-danger/10 text-danger',
} as const;

export type TagTone = keyof typeof tones;

export function Tag({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: TagTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn('inline-block w-fit rounded-md px-2.5 py-0.5 text-sm', tones[tone], className)}>
      {children}
    </span>
  );
}
