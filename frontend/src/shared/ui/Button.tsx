import type { ComponentProps } from 'react';
import { LoaderCircle } from 'lucide-react';

import { cn } from '@shared/lib';

import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonClass';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isPending?: boolean;
  pendingLabel?: string;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  type = 'button',
  isPending = false,
  pendingLabel = 'Подождите…',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isPending}
      aria-busy={isPending || undefined}
      className={cn(buttonClass(variant, size), isPending && 'disabled:opacity-100', className)}
    >
      <span aria-hidden={isPending || undefined} className={cn('contents', isPending && 'invisible')}>
        {children}
      </span>
      {isPending && (
        <>
          <LoaderCircle aria-hidden className="absolute inset-0 m-auto size-5 animate-spin" />
          <span className="sr-only">{pendingLabel}</span>
        </>
      )}
    </button>
  );
}
