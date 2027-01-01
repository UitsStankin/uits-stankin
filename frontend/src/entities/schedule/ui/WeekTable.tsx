import type { ReactNode } from 'react';

import { cn } from '@shared/lib';
import type { ScheduleLesson } from '@shared/types';

import type { CalendarDay } from '../lib/calendarDay';
import { classTimeRange, lessonTimeRange } from '../lib/classTimes';
import {
  formatScheduleDay,
  formatScheduleDayShort,
  type ScheduleDay,
  weekRows,
} from '../lib/scheduleWeek';

interface WeekTableProps<L extends ScheduleLesson> {
  label: string;
  days: readonly ScheduleDay<L>[];
  today: CalendarDay;
  renderTeacher?: (lesson: L) => ReactNode;
}

const HEAD =
  'sticky top-header z-10 border-b border-default bg-white px-2.5 py-3 text-left font-medium text-text-heading [html[data-font-size]_&]:static';

export function WeekTable<L extends ScheduleLesson>({
  label,
  days,
  today,
  renderTeacher,
}: WeekTableProps<L>) {
  return (
    <div className="[html[data-font-size]_&]:overflow-x-auto">
      <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0 text-base">
        <caption className="sr-only">{label}</caption>
        <colgroup>
          <col className="w-29" />
          {days.map((day) => (
            <col key={day.day} />
          ))}
        </colgroup>

        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, 'pl-5')}>
              Пара
            </th>
            {days.map((day) => {
              const isToday = day.day === today;
              return (
                <th
                  key={day.day}
                  scope="col"
                  aria-label={formatScheduleDay(day)}
                  aria-current={isToday ? 'date' : undefined}
                  className={cn(HEAD, 'border-l', isToday && 'bg-selected text-primary')}
                >
                  {formatScheduleDayShort(day)}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {weekRows(days).map(({ classTime, cells }) => (
            <tr key={classTime} className="group">
              <th
                scope="row"
                className="border-b border-default py-3.5 pr-3 pl-5 text-left align-top font-normal group-last:border-b-0"
              >
                <span className="block font-medium text-text-heading">{classTime} пара</span>
                <span className="text-sm whitespace-nowrap text-text-muted">
                  {classTimeRange(classTime)}
                </span>
              </th>
              {cells.map((lessons, index) => (
                <td
                  key={days[index].day}
                  className={cn(
                    'h-18 border-b border-l border-default px-2.5 py-3.5 align-top group-last:border-b-0',
                    days[index].day === today && 'bg-selected/35',
                  )}
                >
                  {lessons.length > 0 && (
                    <ul className="flex flex-col gap-3">
                      {lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="border-t border-dashed border-gray-400 pt-3 first:border-t-0 first:pt-0"
                        >
                          <LessonCell lesson={lesson} teacher={renderTeacher?.(lesson)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LessonCell({ lesson, teacher }: { lesson: ScheduleLesson; teacher: ReactNode }) {
  const time = lessonTimeRange(lesson);
  const group = lesson.subgroup ? `${lesson.group}, подгруппа ${lesson.subgroup}` : lesson.group;

  return (
    <article className="flex flex-col gap-0.5 text-sm break-words hyphens-auto text-text-muted [hyphenate-limit-chars:14_5_5]">
      <p className="text-base leading-snug font-medium text-text-heading">{lesson.name}</p>
      {teacher}
      {time !== classTimeRange(lesson.classTime) && <p className="text-text-default">{time}</p>}
      <p>{lesson.type}</p>
      <p>
        {group}
        {lesson.cabinet && <>, ауд.&nbsp;{lesson.cabinet}</>}
      </p>
    </article>
  );
}
