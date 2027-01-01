import { cn } from '@shared/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'confirm-danger' | 'ghost';
export type ButtonSize = 'md' | 'sm';

const base =
  'relative inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded border text-center font-medium leading-tight transition-colors duration-120 disabled:pointer-events-none disabled:opacity-45 sm:whitespace-nowrap';

const sizes: Record<ButtonSize, string> = {
  md: 'min-h-10 px-4 py-1.5 text-base',
  sm: 'min-h-8 px-3 py-1 text-sm',
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active',
  secondary:
    'border-field bg-white text-text-heading hover:border-text-heading hover:bg-gray-100 active:bg-gray-300',
  danger:
    'border-field bg-white text-danger hover:border-danger hover:bg-danger/5 active:bg-danger/10',
  'confirm-danger':
    'border-danger bg-danger text-white hover:border-danger-hover hover:bg-danger-hover',
  ghost:
    'border-transparent text-text-heading hover:bg-gray-200 active:bg-gray-300',
};

export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md') {
  return cn(base, sizes[size], variants[variant]);
}

export const primaryButton = buttonClass('primary');
export const secondaryButton = buttonClass('secondary');
export const dangerButton = buttonClass('danger');
export const iconButton =
  'inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded text-text-muted transition-colors duration-120 hover:bg-gray-200 hover:text-text-heading active:bg-gray-300 disabled:pointer-events-none disabled:opacity-45';
export const textButton =
  'w-fit cursor-pointer text-base font-medium text-primary underline-offset-4 hover:underline';
