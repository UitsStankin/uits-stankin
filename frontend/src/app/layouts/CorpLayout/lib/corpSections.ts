import { CalendarDays, ClipboardList, Link2, User, type LucideIcon } from 'lucide-react';

import { CALENDAR_ROUTE, CORP_LINKS_ROUTE, CORP_TASKS_ROUTE, PERSONAL_ROUTE } from '@shared/config/routes';

export interface CorpSection {
  key: string;
  title: string;
  path: string;
  icon: LucideIcon;
}

export function corpSections(canUseCalendar: boolean): readonly CorpSection[] {
  const sections: CorpSection[] = [
    { key: 'personal', title: 'Личный кабинет', path: PERSONAL_ROUTE, icon: User },
    { key: 'links', title: 'Полезные ссылки', path: CORP_LINKS_ROUTE, icon: Link2 },
    { key: 'tasks', title: 'Задачи кафедры', path: CORP_TASKS_ROUTE, icon: ClipboardList },
  ];
  if (canUseCalendar) {
    sections.push({ key: 'calendar', title: 'Календарь событий', path: CALENDAR_ROUTE, icon: CalendarDays });
  }
  return sections;
}
