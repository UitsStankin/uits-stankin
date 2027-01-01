import { Suspense } from 'react';

import { preloadable } from '@shared/lib/preloadable';
import Loader from '@shared/ui/Loader';

import type { EventCalendarProps } from './props';

/**
 * FullCalendar приезжает отдельным куском — по тому же правилу, что
 * редактор (D-F6): отделять то, что публичному посетителю не нужно ни при
 * каких условиях. Календарь видят только преподаватель и администратор,
 * и только после входа.
 *
 * Отложен сам календарь, а не страница: события начинают грузиться сразу,
 * параллельно с куском, а не после него.
 */
const FullCalendarView = preloadable(() => import('./FullCalendarView'), 'staff');

export function EventCalendar(props: EventCalendarProps) {
  return (
    <div className="panel overflow-hidden">
      <Suspense fallback={<Loader />}>
        <FullCalendarView {...props} />
      </Suspense>
    </div>
  );
}
