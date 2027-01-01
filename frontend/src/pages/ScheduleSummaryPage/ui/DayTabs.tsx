import {
  type CalendarDay,
  type ScheduleDay,
  type SummaryLesson,
  formatDayMonth,
  formatScheduleDay,
  formatScheduleDayShort,
} from "@entities/schedule";
import { cn, pluralize } from "@shared/lib";

interface DayTabsProps {
  days: readonly ScheduleDay<SummaryLesson>[];
  current: CalendarDay;
  today: CalendarDay;
  onChange: (weekDay: number) => void;
}

function lessonCount(count: number): string {
  if (count === 0) return "нет пар";
  return `${String(count)} ${pluralize(count, ["занятие", "занятия", "занятий"])}`;
}

export function DayTabs({ days, current, today, onChange }: DayTabsProps) {
  return (
    <div
      role="group"
      aria-label="День недели"
      className="grid grid-cols-6 rounded-lg bg-track p-[3px]"
    >
      {days.map((day) => {
        const isShown = day.day === current;
        const isToday = day.day === today;
        const isFree = day.lessons.length === 0;
        const count = lessonCount(day.lessons.length);
        const shortTitle = formatScheduleDayShort(day);

        return (
          <button
            key={day.day}
            type="button"
            aria-pressed={isShown}
            aria-current={isToday ? "date" : undefined}
            aria-label={`${formatScheduleDay(day)}, ${count}`}
            onClick={() => onChange(day.weekDay)}
            className={cn(
              "flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center rounded-[7px] px-1 py-1.5 transition-colors duration-120",
              isShown && "bg-white text-primary shadow-sm",
              !isShown && isFree && "text-text-muted hover:text-text-heading",
              !isShown && !isFree && "text-text-heading hover:text-primary",
            )}
          >
            <span className="hidden text-base font-medium whitespace-nowrap lg:block">
              {isToday ? `Сегодня, ${formatDayMonth(day.day)}` : shortTitle}
            </span>
            <span className="text-sm lg:hidden">{shortTitle.split(",")[0]}</span>
            <span
              className={cn(
                "text-base font-medium lg:hidden",
                isToday && "underline underline-offset-4",
              )}
            >
              {formatDayMonth(day.day).split(" ")[0]}
            </span>
            <span className="hidden text-sm text-text-muted lg:block">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
