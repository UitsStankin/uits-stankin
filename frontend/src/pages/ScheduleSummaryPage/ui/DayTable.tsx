import { Link } from "react-router";

import {
  type ScheduleDay,
  type SummaryLesson,
  classTimeRange,
  formatScheduleDay,
  lessonSlots,
  lessonTimeRange,
  shortTeacherName,
} from "@entities/schedule";
import { cn } from "@shared/lib";

interface DayTableProps {
  day: ScheduleDay<SummaryLesson>;
  teacherHref: (teacherId: number) => string;
}

const HEAD =
  "sticky top-header z-10 border-b border-default bg-white px-3 py-3 text-left font-medium text-text-heading [html[data-font-size]_&]:static";

export function DayTable({ day, teacherHref }: DayTableProps) {
  return (
    <div className="[html[data-font-size]_&]:overflow-x-auto">
      <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0 text-base">
        <caption className="sr-only">{formatScheduleDay(day)}</caption>
        <colgroup>
          <col className="w-32" />
          <col className="w-36 xl:[html:not([data-font-size])_&]:w-40" />
          <col />
          <col className="w-32" />
          <col className="w-44 xl:[html:not([data-font-size])_&]:w-60" />
          <col className="w-28 xl:[html:not([data-font-size])_&]:w-34" />
        </colgroup>

        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, "pl-5")}>
              Пара
            </th>
            <th scope="col" className={HEAD}>
              Преподаватель
            </th>
            <th scope="col" className={HEAD}>
              Дисциплина
            </th>
            <th scope="col" className={HEAD}>
              Занятие
            </th>
            <th scope="col" className={HEAD}>
              Группа
            </th>
            <th scope="col" className={cn(HEAD, "pr-5")}>
              Аудитория
            </th>
          </tr>
        </thead>

        {lessonSlots(day.lessons).map(({ classTime, lessons }) => (
          <tbody key={classTime} className="group/slot">
            {lessons.map((lesson, index) => {
              const time = lessonTimeRange(lesson);
              const cell = cn(
                "border-b border-gray-200 px-3 py-2.5 align-top",
                index === lessons.length - 1 &&
                  "border-gray-400 group-last/slot:border-b-0",
              );

              return (
                <tr key={lesson.id}>
                  {index === 0 && (
                    <th
                      scope="rowgroup"
                      rowSpan={lessons.length}
                      className="border-b border-gray-400 py-2.5 pr-3 pl-5 text-left align-top font-normal group-last/slot:border-b-0"
                    >
                      <span className="block font-medium text-text-heading">
                        {classTime} пара
                      </span>
                      <span className="text-sm whitespace-nowrap text-text-muted">
                        {classTimeRange(classTime)}
                      </span>
                    </th>
                  )}
                  <td className={cell}>
                    <Link
                      to={teacherHref(lesson.teacherId)}
                      title={lesson.teacherName}
                      className="text-primary hover:underline"
                    >
                      {shortTeacherName(lesson.teacherName)}
                    </Link>
                  </td>
                  <td className={cn(cell, "font-medium break-words text-text-heading")}>
                    {lesson.name}
                  </td>
                  <td className={cell}>
                    {lesson.type}
                    {time !== classTimeRange(classTime) && (
                      <span className="block text-sm text-text-muted">{time}</span>
                    )}
                  </td>
                  <td className={cell}>
                    {lesson.group}
                    {lesson.subgroup && <>, подгруппа&nbsp;{lesson.subgroup}</>}
                  </td>
                  <td className={cn(cell, "pr-5")}>
                    {lesson.cabinet ?? (
                      <span className="text-text-muted">не указана</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
