import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import {
  type ScheduleDay,
  type ScheduleWeekState,
  type SummaryLesson,
  type SummaryTeacher,
  scheduleSummaryQuery,
  summaryLessons,
  summaryTeachers,
  WEEK_PARAM,
  useScheduleWeek,
} from "@entities/schedule";
import { teacherRoute } from "@shared/config/routes";

import { shownDay } from "../lib/shownDay";

/** Имя query-параметра — контрактное, как у самой ручки. */
export const TEACHER_PARAM = "teacherId";

/** Отбор «Только с аудиторией». */
export const CABINET_PARAM = "cabinet";

export const VIEW_PARAM = "view";

export const DAY_PARAM = "day";

export type SummaryView = "day" | "week";

/** Что странице сводного расписания нужно знать о запросе, адресе и неделе. */
export type ScheduleSummaryState = {
  week: ScheduleWeekState<SummaryLesson>;
  view: SummaryView;
  setView: (view: SummaryView) => void;
  day: ScheduleDay<SummaryLesson>;
  setDay: (weekDay: number) => void;
  /** Все, у кого есть пары, — для выбора. */
  teachers: readonly SummaryTeacher[];
  /** Выбранные и известные по ответу, в порядке выбора. */
  selected: readonly SummaryTeacher[];
  setTeachers: (ids: readonly number[]) => void;
  clearTeachers: () => void;
  onlyWithCabinet: boolean;
  setOnlyWithCabinet: (value: boolean) => void;
  teacherHref: (teacherId: number) => string;
  isLoading: boolean;
  isOffline: boolean;
  isError: boolean;
  errorMessage: string | null;
  refetch: () => void;
  /** Расписание не загружено ни у кого. */
  isEmpty: boolean;
  /** В адресе преподаватели, но ни одного из них в сводной нет. */
  isSelectionUnknown: boolean;
  /** Пары есть, но после отбора не осталось ни одной ни в одну неделю. */
  isFilteredEmpty: boolean;
};

/**
 * `?teacherId=3&teacherId=7` — положительные целые без повторов,
 * в порядке адреса. Мусор отбрасывается молча: ссылка с опечаткой
 * в одном из `id` должна показать остальных, а не сломаться целиком.
 */
function parseTeacherIds(values: readonly string[]): number[] {
  const ids = values.map((value) => Number(value.trim()));
  return [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))];
}

/**
 * Сводное расписание пар (F-57): все преподаватели кафедры в одной неделе.
 *
 * **Отбор по преподавателям — в адресе** (`?teacherId=`, имя параметра
 * контрактное): «расписание Чеканина и Ступивцева» — ссылка, которой
 * делятся. Но отбирает клиент, а не бэкенд —
 * разбор в `entities/schedule/api/scheduleApi.ts`. Переключение выбора
 * поэтому мгновенное и запросов не порождает.
 *
 * **«Только с аудиторией»** — галочка оригинала «Только очные занятия»,
 * переименованная под данные: контракт говорит лишь, что аудитория
 * «не указана», а очное это занятие или нет — не говорит. Галочка лежит
 * в адресе рядом с неделей и отбором, чтобы пережить «назад»
 * и перезагрузку.
 *
 * Год, неделя, листание и подсказка под пустой неделей — общие
 * с карточкой преподавателя (`useScheduleWeek`).
 */
export function useScheduleSummary(): ScheduleSummaryState {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedIds = parseTeacherIds(searchParams.getAll(TEACHER_PARAM));

  const onlyWithCabinet = searchParams.get(CABINET_PARAM) === "1";

  const query = useQuery(scheduleSummaryQuery());
  const schedules = query.data ?? [];

  const teachers = summaryTeachers(schedules);
  const byId = new Map(teachers.map((teacher) => [teacher.id, teacher]));
  const selected = selectedIds.flatMap((id) => byId.get(id) ?? []);

  const lessons = summaryLessons(schedules, selectedIds).filter(
    (lesson) => !onlyWithCabinet || lesson.cabinet !== null,
  );
  const week = useScheduleWeek(lessons);

  const defaultView: SummaryView = selected.length > 0 ? "week" : "day";
  const chosenView = searchParams.get(VIEW_PARAM);
  const view =
    chosenView === "day" || chosenView === "week" ? chosenView : defaultView;

  const setParam = (name: string, value: string | null) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === null) next.delete(name);
        else next.set(name, value);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  const shownWeek = searchParams.get(WEEK_PARAM);
  const teacherHref = (teacherId: number) =>
    shownWeek === null
      ? teacherRoute(teacherId)
      : `${teacherRoute(teacherId)}?${WEEK_PARAM}=${encodeURIComponent(shownWeek)}`;

  const setTeacherIds = (ids: readonly number[]) => {
    // Прочие параметры адреса сохраняются: страница ими не пользуется,
    // но выкидывать чужое из адреса незачем.
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete(TEACHER_PARAM);
      for (const id of ids) next.append(TEACHER_PARAM, String(id));
      return next;
    });
  };

  const isLoaded = query.data !== undefined;
  const isSelectionUnknown =
    isLoaded && selectedIds.length > 0 && selected.length === 0;

  return {
    week,
    view,
    setView: (next) => setParam(VIEW_PARAM, next === defaultView ? null : next),
    day: shownDay(week.days, week.today, searchParams.get(DAY_PARAM)),
    setDay: (weekDay) => setParam(DAY_PARAM, String(weekDay)),
    teachers,
    selected,
    // Выбор строится от известных: неизвестный `id` из адреса пропадает
    // при первой же правке выбора, а не тянется за ним вечно.
    setTeachers: setTeacherIds,
    clearTeachers: () => {
      setTeacherIds([]);
    },
    onlyWithCabinet,
    setOnlyWithCabinet: (value) => setParam(CABINET_PARAM, value ? "1" : null),
    teacherHref,
    isLoading: query.isLoading,
    /** Запрос приостановлен: нет сети либо вкладка в фоне, показать нечего. */
    isOffline: query.isPaused && query.data === undefined,
    isError: query.isError,
    errorMessage: query.error?.message ?? null,
    refetch: () => void query.refetch(),
    isEmpty: isLoaded && teachers.length === 0,
    isSelectionUnknown,
    isFilteredEmpty:
      isLoaded &&
      teachers.length > 0 &&
      !isSelectionUnknown &&
      !week.hasLessons,
  };
}
