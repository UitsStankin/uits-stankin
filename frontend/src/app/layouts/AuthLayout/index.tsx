import Header from '@widgets/Header';
import { Outlet } from 'react-router';
import { cn } from '@/shared/lib/cn';
import type { AuthLayoutProps, AuthLayoutInnerProps } from './AuthLayout.types';

export default function AuthLayout({ className, variant = 'centered' }: AuthLayoutProps) {
  return (
    <div className="ym-hide-content">
      <Header variant="auth" />
      {variant === 'split'
        ? <AuthLayoutSplit className={className} />
        : <AuthLayoutCentered className={className} />}
    </div>
  );
}

function AuthLayoutCentered({ className }: AuthLayoutInnerProps) {
  return (
    <div className={cn(
      'min-h-[calc(100dvh-var(--spacing-header))] w-full',
      'flex items-center justify-center',
      'p-gutter-sm',
      className
    )}>
      <div className={cn(
        'w-full max-w-md',
        'panel',
        'p-6 md:p-8'
      )}>
        <Outlet />
      </div>
    </div>
  );
}

function AuthLayoutSplit({ className }: AuthLayoutInnerProps) {
  return (
    <div className={cn(
      'min-h-[calc(100dvh-var(--spacing-header))] w-full',
      'flex flex-col md:flex-row',
      'bg-white',
      className
    )}>
      {/* Левая часть: брендинг/иллюстрация */}
      <div className="hidden md:flex md:w-1/2 bg-primary items-center justify-center p-8">
        <div className="text-white text-center">
          <h1 className="text-3xl font-bold mb-4">Welcome</h1>
          <p className="text-white/80">Your platform for success</p>
        </div>
      </div>
      
      {/* Правая часть: форма */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-8">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </div>
    </div>
  );
}