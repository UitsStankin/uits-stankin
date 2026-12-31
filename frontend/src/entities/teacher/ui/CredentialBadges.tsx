import { degreeLabel, rankLabel } from '@shared/config/teacherDictionaries';
import { cn } from '@shared/lib';
import type { TeacherListItem } from '@shared/types';

export function CredentialBadges({ teacher, className }: {
  teacher: Pick<TeacherListItem, 'position' | 'degree' | 'rank'>;
  className?: string;
}) {
  return <div className={cn('flex flex-wrap justify-center gap-1.5', className)}>
    <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">{teacher.position}</span>
    {teacher.degree && <span className="rounded-full bg-secondary px-3 py-1">{degreeLabel(teacher.degree)}</span>}
    {teacher.rank && <span className="rounded-full border border-default px-3 py-1">{rankLabel(teacher.rank)}</span>}
  </div>;
}
