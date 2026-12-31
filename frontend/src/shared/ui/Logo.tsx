import { Link } from 'react-router';
import { cn } from '@shared/lib/cn';

import { DepartmentEmblem } from './DepartmentEmblem';

interface LogoProps {
  className?: string;
  /** Высота эмблемы; ширина считается сама. */
  emblemClassName?: string;
}

/** Логотип кафедры — ссылка на главную. При скрытых изображениях остаётся слово. */
export function Logo({ className, emblemClassName = 'h-12' }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="УИТС — на главную"
      className={cn('flex items-center text-primary transition-opacity hover:opacity-80', className)}
    >
      <DepartmentEmblem className={cn('[html[data-hide-images]_&]:hidden', emblemClassName)} />
      <span className="hidden text-[18px] font-bold sm:text-2xl [html[data-hide-images]_&]:inline">УИТС</span>
    </Link>
  );
}
