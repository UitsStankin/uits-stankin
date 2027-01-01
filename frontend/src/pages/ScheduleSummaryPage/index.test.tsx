import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { http } from "msw";
import { useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  makeLesson,
  problemResponse,
  scheduleHandlers,
} from "@shared/api/mocks";
import { server } from "@shared/api/mocks/server";
import { openPopup } from "@/test/popup";
import { renderWithProviders } from "@/test/render";

import ScheduleSummaryPage from "./index";

const ROUTE = "/educational-activities/schedule/schedule-summary";

/** Адрес, видимый роутеру: выбор преподавателей обязан оказаться в нём. */
function LocationProbe() {
  const { search } = useLocation();
  return <span data-testid="location-search">{search}</span>;
}

function renderPage(route: string = ROUTE) {
  return renderWithProviders(
    <>
      <ScheduleSummaryPage />
      <LocationProbe />
    </>,
    { route },
  );
}

function locationSearch(): string {
  return screen.getByTestId("location-search").textContent ?? "";
}

/**
 * Сегодняшний день подменяется только у `Date`: таймеры остаются
 * настоящими, иначе встали бы и ретраи запросов, и `findBy`.
 */
function setToday(year: number, month: number, day: number) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(year, month - 1, day, 12, 0));
}

/** Таблица одного дня: строки без шапки, ячейка «Пара» — только у первой строки пары. */
function dayRows(table: HTMLElement): string[][] {
  return within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => [...row.children].map((cell) => cell.textContent));
}

/** Названия пар в контейнере — в порядке показа. */
function lessonNames(container: HTMLElement): string[] {
  return within(container)
    .queryAllByRole("article")
    .map((item) => item.querySelector("p")?.textContent ?? "");
}

const SPRING = [
  { id: 1, startDate: "16.03", endDate: "27.04", alternativelyPeriod: false },
];

/**
 * Три первых преподавателя фикстуры, весна 2026 (16 марта — понедельник).
 * В ответе они идут по фамилии: Абрамов, Андреева, Баранов. В понедельник
 * первой парой — все трое, второй — один Абрамов: так видно, что внутри
 * дня пары собраны по номерам, а внутри номера — по преподавателю.
 * У Андреевой понедельничная пара без аудитории.
 */
const LESSONS = {
  1: [
    makeLesson({
      id: 11,
      weekNumber: 1,
      classTime: 1,
      name: "Базы данных",
      dates: SPRING,
    }),
    makeLesson({
      id: 12,
      weekNumber: 1,
      classTime: 2,
      name: "Архитектура ЭВМ",
      dates: SPRING,
    }),
  ],
  2: [
    makeLesson({
      id: 21,
      weekNumber: 1,
      classTime: 1,
      name: "Операционные системы",
      cabinet: null,
      dates: SPRING,
    }),
    makeLesson({
      id: 22,
      weekNumber: 3,
      classTime: 3,
      name: "Компьютерные сети",
      subgroup: "А",
      cabinet: "302",
      dates: [
        {
          id: 2,
          startDate: "18.03",
          endDate: "29.04",
          alternativelyPeriod: false,
        },
      ],
    }),
  ],
  3: [
    makeLesson({
      id: 31,
      weekNumber: 1,
      classTime: 1,
      name: "Методы оптимизации",
      timeStart: "08:50",
      timeEnd: "10:25",
      dates: SPRING,
    }),
  ],
};

afterEach(() => {
  vi.useRealTimers();
});

describe("ScheduleSummaryPage (F-57)", () => {
  beforeEach(() => {
    server.use(...scheduleHandlers(LESSONS));
  });

  it("всех преподавателей открывает одним днём: сегодня, строка на занятие", async () => {
    setToday(2026, 3, 16);
    renderPage();

    const table = await screen.findByRole("table", { name: "Понедельник, 16 марта" });
    expect(dayRows(table)).toEqual([
      ["1 пара08:30–10:05", "Абрамов\u00a0Н.\u00a0С.", "Базы данных", "Лабораторная", "ИДБ-23-01", "216"],
      ["Андреева\u00a0О.\u00a0В.", "Операционные системы", "Лабораторная", "ИДБ-23-01", "не указана"],
      ["Баранов\u00a0И.\u00a0М.", "Методы оптимизации", "Лабораторная08:50–10:25", "ИДБ-23-01", "216"],
      ["2 пара10:15–11:50", "Абрамов\u00a0Н.\u00a0С.", "Архитектура ЭВМ", "Лабораторная", "ИДБ-23-01", "216"],
    ]);
    expect(within(table).getByRole("link", { name: /Баранов/ })).toHaveAttribute(
      "href",
      "/about/employee/teachers/3",
    );
    expect(screen.queryByText("Компьютерные сети")).toBeNull();
    expect(screen.getByRole("button", { name: "По дням" })).toHaveAttribute("aria-pressed", "true");
  });

  it("переключает день вкладкой, считает занятия и хранит день в адресе", async () => {
    setToday(2026, 3, 16);
    renderPage();

    const days = await screen.findByRole("group", { name: "День недели" });
    expect(
      within(days)
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual([
      "Понедельник, 16 марта, 4 занятия",
      "Вторник, 17 марта, нет пар",
      "Среда, 18 марта, 1 занятие",
      "Четверг, 19 марта, нет пар",
      "Пятница, 20 марта, нет пар",
      "Суббота, 21 марта, нет пар",
    ]);
    const monday = within(days).getByRole("button", { name: /Понедельник/ });
    expect(monday).toHaveAttribute("aria-pressed", "true");
    expect(monday).toHaveAttribute("aria-current", "date");

    fireEvent.click(within(days).getByRole("button", { name: /Среда/ }));
    expect(locationSearch()).toBe("?day=3");
    expect(dayRows(screen.getByRole("table", { name: "Среда, 18 марта" }))).toEqual([
      ["3 пара12:20–13:55", "Андреева\u00a0О.\u00a0В.", "Компьютерные сети", "Лабораторная", "ИДБ-23-01, подгруппа\u00a0А", "302"],
    ]);

    fireEvent.click(within(days).getByRole("button", { name: /Вторник/ }));
    expect(screen.queryByRole("table")).toBeNull();
    expect(
      within(screen.getByRole("region", { name: "Вторник, 17 марта" })).getByText("Пар нет"),
    ).toBeInTheDocument();
  });

  it("на другой неделе открывает первый день с занятиями", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?week=2026-03-23`);

    expect(
      await screen.findByRole("table", { name: "Понедельник, 23 марта" }),
    ).toBeInTheDocument();
  });

  it("выбранного преподавателя открывает неделей, но вид можно сменить", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?teacherId=2`);

    const week = await screen.findByRole("button", { name: "Вся неделя" });
    expect(week).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("group", { name: "День недели" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "По дням" }));
    expect(locationSearch()).toBe("?teacherId=2&view=day");
    expect(screen.getByRole("table", { name: "Среда, 18 марта" })).toBeInTheDocument();

    fireEvent.click(week);
    expect(locationSearch()).toBe("?teacherId=2");
  });

  it("показывает неделю по дням, внутри дня — по номерам пар, с преподавателем ссылкой", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?view=week`);

    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "Сводное расписание преподавателей",
    );
    expect(await screen.findByText("16–21 марта 2026 г.")).toBeInTheDocument();

    const monday = screen.getByRole("region", {
      name: "Понедельник, 16 марта",
    });
    expect(
      lessonNames(within(monday).getByRole("region", { name: "1 пара" })),
    ).toEqual(["Базы данных", "Операционные системы", "Методы оптимизации"]);
    expect(
      lessonNames(within(monday).getByRole("region", { name: "2 пара" })),
    ).toEqual(["Архитектура ЭВМ"]);
    const lessons = within(within(monday).getByRole("region", { name: "1 пара" }))
      .getAllByRole("article");
    expect(within(lessons[0]).getByText("08:30–10:05")).toBeInTheDocument();
    expect(within(lessons[2]).getByText("08:50–10:25")).toBeInTheDocument();
    expect(
      within(monday).getAllByRole("link", {
        name: "Баранов Илья Матвеевич",
      })[0],
    ).toHaveAttribute("href", "/about/employee/teachers/3");

    // Сегодняшний день отмечен, день без пар остаётся с надписью.
    const wednesday = screen.getByRole("region", { name: "Среда, 18 марта" });
    expect(wednesday).toHaveAttribute("aria-current", "date");
    expect(
      within(wednesday).getByText(/ИДБ-23-01, подгруппа А · ауд\. 302/),
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole("region", { name: "Вторник, 17 марта" }),
      ).getByText("Пар нет"),
    ).toBeInTheDocument();
  });

  it("отбирает преподавателей в адрес без новых запросов и возвращает всех", async () => {
    setToday(2026, 3, 18);
    let requests = 0;
    server.events.on("request:start", ({ request }) => {
      if (request.url.includes("/api/public/schedule")) requests += 1;
    });

    renderPage();

    const picker = await screen.findByRole("combobox", {
      name: "Преподаватели",
    });
    expect(picker).toHaveTextContent("Все преподаватели");
    openPopup(picker);

    const list = screen.getByRole("listbox", { name: "Преподаватели", hidden: true });
    expect(
      within(list)
        .getAllByRole("option", { hidden: true })
        .map((option) => option.textContent),
    ).toEqual([
      "Абрамов Никита Сергеевич",
      "Андреева Ольга Викторовна",
      "Баранов Илья Матвеевич",
    ]);

    const option = (name: string) =>
      within(list).getByRole("option", { name, hidden: true });
    fireEvent.click(option("Баранов Илья Матвеевич"));
    fireEvent.click(option("Абрамов Никита Сергеевич"));

    expect(locationSearch()).toBe("?teacherId=3&teacherId=1");
    expect(picker).toHaveTextContent("Абрамов, Баранов");
    expect(option("Баранов Илья Матвеевич")).toHaveAttribute("aria-selected", "true");

    const monday = screen.getByRole("region", {
      name: "Понедельник, 16 марта",
    });
    expect(lessonNames(monday)).toEqual([
      "Базы данных",
      "Методы оптимизации",
      "Архитектура ЭВМ",
    ]);

    fireEvent.click(option("Абрамов Никита Сергеевич"));
    expect(locationSearch()).toBe("?teacherId=3");
    expect(
      lessonNames(
        screen.getByRole("region", { name: "Понедельник, 16 марта" }),
      ),
    ).toEqual(["Методы оптимизации"]);

    fireEvent.click(screen.getByRole("button", { name: "Сбросить", hidden: true }));
    expect(locationSearch()).toBe("");
    fireEvent.click(screen.getByRole("button", { name: /^Понедельник/ }));
    expect(
      dayRows(screen.getByRole("table", { name: "Понедельник, 16 марта" })),
    ).toHaveLength(4);

    expect(requests).toBe(1);
  });

  it("ищет преподавателя по фамилии и выбирает его клавишей Enter", async () => {
    setToday(2026, 3, 18);
    renderPage();

    openPopup(await screen.findByRole("combobox", { name: "Преподаватели" }));
    const search = screen.getByRole("searchbox", { hidden: true });
    fireEvent.change(search, { target: { value: "андр" } });

    expect(screen.getAllByRole("option", { hidden: true })).toHaveLength(1);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(locationSearch()).toBe("?teacherId=2");

    fireEvent.change(search, { target: { value: "яяя" } });
    expect(screen.getByText("Ничего не нашлось")).toBeInTheDocument();
  });

  describe("на широком экране", () => {
    beforeEach(() => {
      vi.stubGlobal("innerWidth", 1440);
    });
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("показывает неделю таблицей: дни — колонки, номера пар — строки", async () => {
      setToday(2026, 3, 18);
      renderPage(`${ROUTE}?view=week`);

      const table = await screen.findByRole("table", { name: "Расписание на неделю" });
      expect(
        within(table)
          .getAllByRole("columnheader")
          .map((cell) => cell.textContent),
      ).toEqual([
        "Пара",
        "Пн, 16 марта",
        "Вт, 17 марта",
        "Ср, 18 марта",
        "Чт, 19 марта",
        "Пт, 20 марта",
        "Сб, 21 марта",
      ]);
      expect(
        within(table).getByRole("columnheader", { name: "Среда, 18 марта" }),
      ).toHaveAttribute("aria-current", "date");

      const first = within(table).getByRole("row", { name: /^1 пара/ });
      expect(within(first).getByRole("rowheader")).toHaveTextContent("08:30–10:05");
      const monday = within(first).getAllByRole("cell")[0];
      expect(lessonNames(monday)).toEqual([
        "Базы данных",
        "Операционные системы",
        "Методы оптимизации",
      ]);
      expect(within(monday).getByText("08:50–10:25")).toBeInTheDocument();
      expect(within(monday).getByRole("link", { name: /Баранов/ })).toHaveAttribute(
        "href",
        "/about/employee/teachers/3",
      );

      const third = within(table).getByRole("row", { name: /^3 пара/ });
      expect(lessonNames(within(third).getAllByRole("cell")[2])).toEqual([
        "Компьютерные сети",
      ]);
      expect(screen.queryByRole("region", { name: /Понедельник/ })).toBeNull();
    });
  });

  it("берёт выбор из адреса; неизвестный id молча пропускает", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?teacherId=2&teacherId=999&teacherId=abc`);

    expect(
      await screen.findByRole("combobox", { name: "Преподаватели" }),
    ).toHaveTextContent("Андреева");
    expect(
      lessonNames(
        screen.getByRole("region", { name: "Понедельник, 16 марта" }),
      ),
    ).toEqual(["Операционные системы"]);
  });

  it("на ссылке только с неизвестными преподавателями говорит об этом и предлагает всех", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?teacherId=999`);

    expect(
      await screen.findByText("Расписание выбранных преподавателей не найдено"),
    ).toBeInTheDocument();
    expect(screen.queryByText("16–21 марта 2026 г.")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Показать всех" }));

    expect(locationSearch()).toBe("");
    expect(await screen.findByText("16–21 марта 2026 г.")).toBeInTheDocument();
  });

  it("«только с аудиторией» прячет пары без аудитории", async () => {
    setToday(2026, 3, 18);
    renderPage(`${ROUTE}?teacherId=2`);

    const monday = await screen.findByRole("region", {
      name: "Понедельник, 16 марта",
    });
    expect(lessonNames(monday)).toEqual(["Операционные системы"]);

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Только с аудиторией" }),
    );

    expect(
      within(
        screen.getByRole("region", { name: "Понедельник, 16 марта" }),
      ).getByText("Пар нет"),
    ).toBeInTheDocument();
    expect(
      lessonNames(screen.getByRole("region", { name: "Среда, 18 марта" })),
    ).toEqual(["Компьютерные сети"]);
  });

  it("без аудитории ни у одной пары показывает «Пар не найдено»", async () => {
    setToday(2026, 3, 18);
    server.use(
      ...scheduleHandlers({
        2: [makeLesson({ id: 21, cabinet: null, dates: SPRING })],
      }),
    );
    renderPage();

    fireEvent.click(
      await screen.findByRole("checkbox", { name: "Только с аудиторией" }),
    );

    expect(screen.getByText("Пар не найдено")).toBeInTheDocument();
    expect(screen.queryByText("16–21 марта 2026 г.")).not.toBeInTheDocument();
  });

  it("на пустой неделе называет ближайшую неделю с парами", async () => {
    setToday(2026, 11, 12);
    renderPage();

    expect(
      await screen.findByText(
        /На этой неделе пар нет\. Последние были — 27 апреля – 2 мая 2026 г\./,
      ),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Перейти к 27 апреля – 2 мая 2026" }),
    );

    expect(screen.getByText("27 апреля – 2 мая 2026 г.")).toBeInTheDocument();
    expect(
      screen.getByRole("table", { name: "Понедельник, 27 апреля" }),
    ).toBeInTheDocument();
  });

  it("держит неделю и галочку в адресе и передаёт неделю карточке", async () => {
    setToday(2026, 3, 18);
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Следующая" }));
    fireEvent.click(screen.getByRole("button", { name: "Следующая" }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Только с аудиторией" }),
    );

    expect(screen.getByText("30 марта – 4 апреля 2026 г.")).toBeInTheDocument();
    expect(locationSearch()).toBe("?week=2026-03-30&cabinet=1");
    expect(
      screen.getAllByRole("link", { name: /Абрамов/ })[0],
    ).toHaveAttribute("href", "/about/employee/teachers/1?week=2026-03-30");

    fireEvent.click(screen.getByRole("button", { name: "Текущая неделя" }));
    expect(locationSearch()).toBe("?cabinet=1");
  });

  it("открывает неделю из адреса, а мусор в нём считает текущей", async () => {
    setToday(2026, 3, 18);
    const { unmount } = renderPage(`${ROUTE}?week=2026-04-01`);
    expect(
      await screen.findByText("30 марта – 4 апреля 2026 г."),
    ).toBeInTheDocument();
    unmount();

    renderPage(`${ROUTE}?week=апрель`);
    expect(await screen.findByText("16–21 марта 2026 г.")).toBeInTheDocument();
  });

  it("без загруженных расписаний говорит об этом и не рисует выбор", async () => {
    server.use(...scheduleHandlers({}));
    renderPage();

    expect(
      await screen.findByText("Сводное расписание пока не загружено"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("на 500 показывает сбой и повторяет запрос", async () => {
    let calls = 0;
    server.use(
      http.get("*/api/public/schedule", () => {
        calls += 1;
        return problemResponse(500, {
          title: "Internal Server Error",
          detail: "Что-то пошло не так на сервере",
          instance: "/api/public/schedule",
        });
      }),
    );
    renderPage();

    expect(
      await screen.findByText("Не удалось загрузить сводное расписание"),
    ).toBeInTheDocument();
    const before = calls;
    fireEvent.click(screen.getByRole("button", { name: /Повторить/ }));
    await waitFor(() => {
      expect(calls).toBeGreaterThan(before);
    });
  });
});
