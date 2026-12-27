<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/stankin-logo-white.png">
    <img src="docs/images/stankin-logo-black.png" width="440" alt="Логотип МГТУ «СТАНКИН»">
  </picture>
</p>

# Портал кафедры УИТС

[![backend CI](https://github.com/UitsStankin/uits-stankin/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/UitsStankin/uits-stankin/actions/workflows/ci.yml)
[![schedule-service CI](https://github.com/UitsStankin/uits-stankin/actions/workflows/schedule-service.yml/badge.svg?branch=dev)](https://github.com/UitsStankin/uits-stankin/actions/workflows/schedule-service.yml)
[![frontend CI](https://github.com/UitsStankin/uits-stankin/actions/workflows/frontend.yml/badge.svg?branch=dev)](https://github.com/UitsStankin/uits-stankin/actions/workflows/frontend.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=UitsStankin_uits-stankin&metric=alert_status)](https://sonarcloud.io/summary/overall?id=UitsStankin_uits-stankin)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=UitsStankin_uits-stankin&metric=coverage)](https://sonarcloud.io/component_measures?id=UitsStankin_uits-stankin&metric=coverage)

Сайт кафедры «Управление и информатика в технических системах» МГТУ «СТАНКИН»: новости
и объявления, карточки преподавателей, расписания занятий и экзаменов, научные публикации,
аспирантура, календарь и задачи кафедры. Наполняется через собственную админ-панель.

Рабочий адрес — **<https://uits.stankin.ru>**.

Проект заменяет прежний портал кафедры (Django + Angular). Что перенесено, а что снято
решением, показывает [матрица паритета](docs/MIGRATION.md#3-матрица-паритета-функционала).

---

## С чего начать

| Кто читает | Документ |
|---|---|
| Наполняет сайт: администратор, модератор, преподаватель | [Руководство по работе с порталом](docs/ADMIN_GUIDE.md) |
| Хочет понять, как всё устроено | [Устройство системы и её нюансы](docs/SYSTEM.md) |
| Отвечает за сервер | [Карта сервера](docs/SERVER.md), затем [порядок выкладки](docs/DEPLOY.md) |
| Запускает проект у себя | [Быстрый старт](#быстрый-старт) и [backend/README.md](backend/README.md) |
| Пишет код | [Онбординг](docs/ONBOARDING.md), [архитектурные решения](docs/ARCHITECTURE.md) |

---

## Из чего состоит

```mermaid
flowchart LR
    U[Браузер] -->|HTTPS| N[nginx<br/>React SPA, TLS]
    N -->|/api| B[backend<br/>Spring Boot]
    N -->|/media| M[(файлы)]
    B --> P[(PostgreSQL)]
    B --> M
    B -->|PDF, XLSX, CSV| S[schedule-service<br/>FastAPI]
    B -->|поиск публикаций| G[Serper.dev]
```

| Слой | Технологии |
|---|---|
| Backend | Java 21, Spring Boot 4.2, Spring Security (access и refresh JWT), Spring Data JPA |
| База данных | PostgreSQL 17, миграции Liquibase |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query |
| Разбор файлов | Python 3.13, FastAPI, pdfplumber, openpyxl |
| Тесты | JUnit 5 и Testcontainers, Vitest и MSW, pytest |
| Инфраструктура | Docker Compose, nginx, Let's Encrypt, GitHub Actions, GHCR |

```
backend/           API портала на Spring Boot; боевой compose-файл и скрипты сервера (ops/)
frontend/          React-приложение; Dockerfile и конфиг nginx боевого образа
schedule-service/  разбор PDF-расписаний, Excel-ведомостей и списков сотрудников
docs/              документация
.github/           проверки, сборка образов и выкладка
```

---

## Быстрый старт

Нужны Docker Desktop, JDK 21 и Node.js 24.

```bash
cd backend
cp .env.example .env       # заполнить POSTGRES_PASSWORD и JWT_SECRET_KEY
docker compose up -d --wait
./gradlew bootRun
```

Compose поднимает базу и `schedule-service`, первый запуск собирает его образ. Фронтенд
запускается во втором терминале:

```bash
cd frontend
npm ci
npm run dev
```

| Адрес | Что там |
|---|---|
| `http://localhost:5173` | сайт |
| `http://localhost:8080/api/public/news` | проверка API: две новости из тестовых данных |
| `http://localhost:8080/swagger-ui/index.html` | описание API |
| `http://localhost:8000/docs` | описание `schedule-service` |

Тестовые учётные записи, переменные окружения и разбор типовых ошибок —
в [backend/README.md](backend/README.md), команды фронтенда — в [frontend/README.md](frontend/README.md).

---

## Состояние проекта

Портал работает на сервере СТАНКИНа и наполняется данными. Все 21 модуль актуального объёма
реализованы. Два модуля прежнего портала — напоминания и Telegram-бот — сняты решением.

Сверх прежнего портала добавлены:

* разбор расписания экзаменов в данные с поиском по группе;
* импорт преподавателей из Excel и CSV с предпросмотром;
* архив карточек преподавателей;
* задачи кафедры со списком и диаграммой Ганта;
* закрытый раздел ссылок для сотрудников.

Чего пока нет:

* уведомлений: портал не отправляет ни писем, ни сообщений в мессенджеры (T-103);
* копий базы и файлов за пределами сервера;
* оповещения о неудачном ночном бэкапе.

Остальные ограничения собраны в [разделе нюансов](docs/SYSTEM.md#10-нюансы-о-которых-нужно-знать).

---

## Как меняется портал

1. Ветка создаётся от `dev`, pull request направляется в `dev`. Без зелёных проверок слияние закрыто.
2. Релиз — pull request из `dev` в `main`. Слияние запускает тесты, сборку образов и выкладку
   на сервер.
3. Если новая версия не запустилась, сервер сам возвращает предыдущую.

Изменения только в файлах `.md` выкладку не запускают. Подробности —
в [docs/DEPLOY.md](docs/DEPLOY.md).

---

## Документация

| Документ | Что внутри |
|---|---|
| [docs/SYSTEM.md](docs/SYSTEM.md) | как работает портал: компоненты, роли, данные, фоновые задачи, лимиты, нюансы |
| [docs/SERVER.md](docs/SERVER.md) | что и где лежит на сервере, расписание заданий, обслуживание, неисправности |
| [docs/DEPLOY.md](docs/DEPLOY.md) | подготовка сервера, секреты, выкладка, откат, сертификат, бэкапы |
| [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) | наполнение портала и управление учётными записями |
| [docs/API.md](docs/API.md) | контракт API для фронтенда |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | принятые решения и их обоснования |
| [docs/MIGRATION.md](docs/MIGRATION.md) | матрица паритета с прежним порталом, карта данных |
| [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) | подходы к сложным частям: расписание, файлы, ведомости |
| [docs/ONBOARDING.md](docs/ONBOARDING.md) | разбор кода для нового участника |
| [docs/BACKLOG.md](docs/BACKLOG.md), [docs/FRONTEND_BACKLOG.md](docs/FRONTEND_BACKLOG.md) | задачи бэкенда и фронтенда с историей решений |
| [docs/GIT.md](docs/GIT.md) | типы сообщений коммитов |
| [backend](backend/README.md), [frontend](frontend/README.md), [schedule-service](schedule-service/README.md) | запуск и устройство каждой части |
