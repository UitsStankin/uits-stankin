import type { ComponentProps } from 'react';
import { cn } from '@shared/lib';

export const fieldClass =
  'min-w-0 w-full rounded border border-field bg-white px-3.5 text-base text-text-heading transition-colors duration-120 placeholder:text-text-muted hover:border-text-heading focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-none aria-invalid:border-danger disabled:pointer-events-none disabled:bg-gray-100 disabled:text-text-muted';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input {...props} className={cn(fieldClass, 'h-10 py-0', className)} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select {...props} className={cn(fieldClass, 'select h-10 cursor-pointer py-0 pr-9', className)} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea {...props} className={cn(fieldClass, 'py-2', className)} />;
}
