import { degreeLabel, rankLabel } from '@shared/config/teacherDictionaries';
import { cn } from '@shared/lib';
import type { TeacherListItem } from '@shared/types';
import { Tag } from '@shared/ui/Tag';

export function CredentialBadges({ teacher, className }: {
  teacher: Pick<TeacherListItem, 'position' | 'degree' | 'rank'>;
  className?: string;
}) {
  return <div className={cn('flex flex-wrap justify-center gap-1.5', className)}>
    <Tag tone="accent">{teacher.position}</Tag>
    {teacher.degree && <Tag>{degreeLabel(teacher.degree)}</Tag>}
    {teacher.rank && <Tag>{rankLabel(teacher.rank)}</Tag>}
  </div>;
}
