import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@shared/lib';

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  children: ReactNode;
}

export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        'flex min-h-8 w-fit cursor-pointer items-center gap-2.5 text-base text-text-heading has-disabled:cursor-default has-disabled:opacity-60',
        className,
      )}
    >
      <input {...props} type="checkbox" />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
