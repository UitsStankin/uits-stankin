import type { ComponentProps } from 'react';
import { cn } from '@shared/lib';

const frame = 'min-w-0 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-text-heading focus:border-primary focus:ring-1 focus:ring-primary aria-invalid:border-danger';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input {...props} className={cn(frame, className)} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select {...props} className={cn(frame, className, 'appearance-none pr-9')} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea {...props} className={cn(frame, className)} />;
}
