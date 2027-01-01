import type { CalendarDay, ScheduleDay, SummaryLesson } from "@entities/schedule";

export function shownDay(
  days: readonly ScheduleDay<SummaryLesson>[],
  today: CalendarDay,
  chosenWeekDay: string | null,
): ScheduleDay<SummaryLesson> {
  return (
    days.find((day) => String(day.weekDay) === chosenWeekDay) ??
    days.find((day) => day.day === today) ??
    days.find((day) => day.lessons.length > 0) ??
    days[0]
  );
}
