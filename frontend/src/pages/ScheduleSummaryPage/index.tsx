import { PageHeading } from '@shared/ui/PageHeading';
import { Link } from "react-router";

import {
  NearestWeekNotice,
  shortTeacherName,
  WEEK_TABLE_QUERY,
  WeekNavigation,
  WeekTable,
} from "@entities/schedule";
import { useMediaQuery } from "@shared/lib/useMediaQuery";
import { Button } from "@shared/ui/Button";
import StatusBlock from "@shared/ui/StatusBlock";
import { RetryButton } from "@shared/ui/StatusAction";
import { Segmented } from "@shared/ui/Segmented";

import { useScheduleSummary } from "./model/useScheduleSummary";
import { DayTable } from "./ui/DayTable";
import { DayTabs } from "./ui/DayTabs";
import { SummaryDay } from "./ui/SummaryDay";
import { SummarySkeleton } from "./ui/SummarySkeleton";
import { TeacherFilter } from "./ui/TeacherFilter";

const DAY_TABLE_QUERY = "(min-width: 1024px)";

const VIEWS = [
  { value: "day", label: "По дням" },
  { value: "week", label: "Вся неделя" },
] as const;

/**
 * Сводное расписание преподавателей (F-57). Сборка: состояние из модели,
 * разметка из чистых компонентов.
 *
 * В оригинале это была недельная сетка `angular-calendar` по часам с
 * цветом на преподавателя и переключателем «неделя / день». Переключатель
 * остался, но пары собраны по номерам: в расписании пара привязана
 * к номеру, а не к минуте. Расписание всех преподавателей открывается
 * одним днём — за неделю набирается полторы сотни занятий, и в общей
 * таблице не найти своё. Выбранные преподаватели открываются неделей.
 */
export default function ScheduleSummaryPage() {
  const state = useScheduleSummary();
  const isTable = useMediaQuery(WEEK_TABLE_QUERY);
  const isDayTable = useMediaQuery(DAY_TABLE_QUERY);
  const {
    week,
    view,
    setView,
    day,
    setDay,
    teachers,
    selected,
    setTeachers,
    clearTeachers,
    onlyWithCabinet,
    setOnlyWithCabinet,
    teacherHref,
    isLoading,
    isOffline,
    isError,
    errorMessage,
    refetch,
    isEmpty,
    isSelectionUnknown,
    isFilteredEmpty,
  } = state;

  return (
    <div className="flex w-full flex-col gap-gutter">
      <PageHeading>Сводное расписание преподавателей</PageHeading>

      {teachers.length > 0 && (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <TeacherFilter
            teachers={teachers}
            selected={selected}
            onChange={setTeachers}
            onlyWithCabinet={onlyWithCabinet}
            onOnlyWithCabinetChange={setOnlyWithCabinet}
          />
          <Segmented
            label="Показать расписание"
            options={VIEWS}
            current={view}
            onChange={setView}
          />
        </div>
      )}

      {isLoading && <SummarySkeleton />}

      {isOffline && (
        <StatusBlock
          title="Нет связи с сервером"
          description="Проверьте подключение и повторите попытку."
          action={<RetryButton onClick={refetch} />}
        />
      )}

      {isError && (
        <StatusBlock
          tone="danger"
          title="Не удалось загрузить сводное расписание"
          description={errorMessage}
          action={<RetryButton onClick={refetch} />}
        />
      )}

      {isEmpty && (
        <StatusBlock
          title="Сводное расписание пока не загружено"
          description="Оно появится здесь, как только расписания преподавателей загрузят."
        />
      )}

      {/* Ссылка с преподавателем, которого нет: опечатка, архив или
          расписание сняли. Отличить нечем — поэтому «не найдено». */}
      {isSelectionUnknown && (
        <StatusBlock
          title="Расписание выбранных преподавателей не найдено"
          description="Возможно, оно ещё не загружено. Можно посмотреть расписание всех."
          action={
            <Button onClick={clearTeachers}>Показать всех</Button>
          }
        />
      )}

      {isFilteredEmpty && (
        <StatusBlock
          title="Пар не найдено"
          description={
            onlyWithCabinet
              ? "Ни у одной пары выбранных преподавателей не указана аудитория."
              : "В расписании выбранных преподавателей нет ни одной пары."
          }
        />
      )}

      {week.hasLessons && (
        <>
          <WeekNavigation
            weekLabel={week.weekLabel}
            isCurrentWeek={week.isCurrentWeek}
            onPrevious={week.showPreviousWeek}
            onNext={week.showNextWeek}
            onCurrent={week.showCurrentWeek}
          />

          {week.nearestWeek ? (
            <NearestWeekNotice
              hint={week.nearestWeek}
              onShow={week.showNearestWeek}
            />
          ) : view === "day" ? (
            <div className="flex flex-col gap-gutter-sm">
              <DayTabs
                days={week.days}
                current={day.day}
                today={week.today}
                onChange={setDay}
              />
              {isDayTable && day.lessons.length > 0 ? (
                <div className="panel overflow-clip">
                  <DayTable day={day} teacherHref={teacherHref} />
                </div>
              ) : (
                <SummaryDay
                  day={day}
                  isToday={day.day === week.today}
                  teacherHref={teacherHref}
                />
              )}
            </div>
          ) : isTable ? (
            <div className="panel overflow-clip">
              <WeekTable
                label="Расписание на неделю"
                days={week.days}
                today={week.today}
                renderTeacher={(lesson) => (
                  <Link
                    to={teacherHref(lesson.teacherId)}
                    title={lesson.teacherName}
                    className="w-fit text-primary hover:underline"
                  >
                    {shortTeacherName(lesson.teacherName)}
                  </Link>
                )}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {week.days.map((day) => (
                <SummaryDay
                  key={day.day}
                  day={day}
                  isToday={day.day === week.today}
                  teacherHref={teacherHref}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
