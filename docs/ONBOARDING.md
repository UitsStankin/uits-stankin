# Онбординг: как устроен этот проект

> Документ для того, чтобы **понять собственный код** — каждый файл и каждую строку.
> Написан 2026-07-21 после четырёхмесячного перерыва. Читается сверху вниз за один заход.
>
> ⚠️ Схемы цепочки фильтров в §5–§6 и фрагменты `SecurityConfig` в §6.5 — снимок кода
> **до Фазы 0**: обработки JWT-ошибок в фильтре и CORS по белому списку в них нет, как
> и появившихся позже `LoginRateLimitFilter` и `UploadRateLimitFilter` в цепочке,
> `exceptionHandling` с JSON-ответами 401/403 и открытых без токена `/actuator/health/**`
> и `GET /media/**` (второй — только при `application.storage.serve-media: true`).
> Сценарий логина в §6.3 приведён к текущему коду вместе с refresh-cookie (T-30),
> `DjangoAwarePasswordEncoder` (T-55c) разобран в конце §6.5.
> §7 сверен с кодом 2026-08-30, счётчики обновлены 2026-09-11: разобрано 145 файлов
> из 236, включая модули расписания, аспирантуры, публикаций и календаря; что осталось
> за рамками, перечислено в его шапке. §9 переписан 2026-08-26: прежняя редакция описывала
> фронт до Фазы 0. Актуальные статусы дефектов — в таблице §10, находки аудитов
> перенесённого кода — в бэклоге, разделы T-54 и T-58…T-65.
>
> Связанные документы: [ARCHITECTURE.md](ARCHITECTURE.md) — принятые решения и почему;
> [MIGRATION.md](MIGRATION.md) — матрица паритета со старым порталом;
> [IMPLEMENTATION.md](IMPLEMENTATION.md) — как делать конкретные сложные куски;
> [BACKLOG.md](BACKLOG.md) — что делать прямо сейчас, разложенное на тикеты.

---

## 0. Как пользоваться этим документом

Главное правило проекта: **не мержим то, что нельзя объяснить построчно.**

Проверочный вопрос на каждую незнакомую аннотацию или зависимость:
**«что сломается, если это убрать?»** Если ответа нет — значит, она не понята, а скопирована.
Именно этим сеньор отличается от джуна: не объёмом знаний, а привычкой не пропускать непонятное.

---

## 1. Что это за проект

Переписывание портала кафедры УИТС. Старый работающий портал на **Django 4.2 + Angular 14**
(`stankinUits/uits_portal`, проект из ВКР Маловой Я.И.) переносится на **Spring Boot 4 + React 19**
с паритетом функционала: не переносится только то, что снято решениями
([ARCHITECTURE.md §8](ARCHITECTURE.md)).

### Целевая картинка — что должно получиться

**Публичная часть сайта:** новости и объявления, преподаватели с карточками, расписание занятий
и экзаменов, 13 редактируемых markdown-страниц, конференции, достижения, научные публикации,
аспирантура.

**Личный кабинет:** профиль и календарь событий. Привязка Telegram и напоминания о событиях
из старого портала сняты решением (модули 19–20, [ARCHITECTURE.md §8](ARCHITECTURE.md), пункт 14).

**Админка:** не отдельное приложение, а CRUD-экраны в том же React под ролями ADMIN/MODERATOR.
Это замена Django Admin, которого в новом стеке нет вообще — самый большой недооценённый кусок работы.

**Технически:** модульный монолит на Spring Boot (12 модулей) + один Python-микросервис,
который разбирает PDF расписаний, Excel-ведомости и списки сотрудников. Один сервер,
docker compose, CI в GitHub Actions. Обзор системы без погружения в код — [SYSTEM.md](SYSTEM.md).

### Где мы сейчас

Реализован паритет **21 модуля из 21** в актуальном объёме ([MIGRATION.md §3](MIGRATION.md)).
Модули 19–20, напоминания и Telegram-бот, сняты решением. В объём вошли админ-панель,
аутентификация (JWT), профиль со сменой пароля
и правкой имени, фамилии и аватара (T-33), роли (права проверены по всем ручкам),
новости (CRUD, санитизация rich-text, превью-картинка и миниатюра), конференции (T-28),
достижения кафедры (T-29), преподаватели и дисциплины (T-26), УВП (T-27), редактируемые
Markdown-страницы (13 разделов, T-25), загрузка файлов с ресайзом (T-22, T-23),
расписание преподавателя, сводное и расписание экзаменов (T-39…T-42b, T-47),
аспирантура (T-49), научные публикации с тегами и PDF (T-50), поиск в Google Scholar (T-73),
календарь событий с назначением участников (T-53), ведомости Excel (T-66, T-68).

Перенесённый код прошёл **сплошной аудит из шести проходов** (T-54): XSS вне
rich-text, владение объектом против роли, состав ответов, стоимость одного запроса,
транзакции против внешних эффектов, версии зависимостей. Пять проходов дали находки,
разбор каждой — в бэклоге; два вывода вынесены в правила ArchUnit, чтобы те же
ошибки не вернулись в новых модулях. Второй аудит (T-58…T-65, 2026-09-02) прошёл
по восьми направлениям — от мутационного анализа тестов до Python-микросервиса —
дал 20 подтверждённых находок, и все закрыты одним заходом; разбор — в бэклоге.

Фронтенд ходит на этот API; что из публичных страниц и админки уже перенесено —
в [FRONTEND_BACKLOG.md](FRONTEND_BACKLOG.md), устройство фронта — §9.
С 2026-12-21 портал работает на сервере СТАНКИНа по адресу `https://uits.stankin.ru`: деплой
из `main`, TLS, ночные бэкапы. Как сервер устроен и чего на нём не хватает —
[SERVER.md](SERVER.md), порядок работ с ним — [DEPLOY.md](DEPLOY.md).

---

## 2. Карта репозитория

```
uits-stankin/
├── backend/           Spring Boot, Java 21, Gradle (Kotlin DSL) — основной модульный монолит
├── schedule-service/  Python 3.13 + FastAPI + pdfplumber и openpyxl: разбор PDF расписаний
│                      и таблиц, POST /parse, /parse-exams, /parse-gradesheet и /parse-staff
├── frontend/          React 19 + Vite 8 + Tailwind 4, раскладка FSD, см. §9
├── docs/              этот файл + SYSTEM / SERVER / DEPLOY / ADMIN_GUIDE / ARCHITECTURE /
│                      MIGRATION / IMPLEMENTATION / BACKLOG / API
└── .github/           workflows: тесты бэкенда, микросервиса и фронтенда, сборка
                       образа, деплой, отправка дерева зависимостей в граф GitHub;
                       dependabot.yml — еженедельные обновления и алерты (T-54f)
```

Backend внутри:

```
backend/src/main/java/ru/stankin/uits/
├── UitsPortalApplication.java      точка входа (main)
├── config/                         сидер dev-данных, Jackson, OpenAPI, включение @Scheduled
├── security/                       вся Spring Security, 11 файлов — cross-cutting
├── common/                         общее для модулей: хранилище файлов, клиент
│                                   к schedule-service, обработчик ошибок,
│                                   санитайзер и прочие валидаторы
└── module/                         бизнес-модули, каждый по одной схеме
    ├── auth/          логин, обмен refresh-токена, выход
    ├── user/          профиль + смена пароля, учётки для админки
    ├── news/          новости и конференции
    ├── staff/         преподаватели, УВП, дисциплины
    ├── achievements/  достижения кафедры
    ├── pages/         тринадцать markdown-разделов
    ├── schedule/      расписание пар и экзаменов, импорт из PDF
    ├── students/      аспирантура (и Student как справочник)
    ├── publications/  научные публикации, теги, поиск в Google Scholar
    ├── events/        календарь событий: владелец, назначенные
    ├── tasks/         задачи кафедры: исполнители, личные и общий статусы
    └── gradesheets/   ведомости: импорт Excel-книги, чтение для админки
```

### Почему пакеты нарезаны по фичам, а не по слоям

Это осознанное решение, зафиксированное в [ARCHITECTURE.md §4.1](ARCHITECTURE.md). Все туториалы
по Spring показывают нарезку по слоям (`controller/`, `service/`, `entity/`), поэтому она кажется
«правильной». На 3 сущностях разницы нет, на одиннадцати модулях — есть.

**Ключевая мысль: слой ≠ пакет.**

* **Слой** — правило о **направлении зависимостей**: Controller → Service → Repository, и никогда наоборот.
* **Пакет** — правило о том, **что лежит рядом** и что удаляется одним куском.

Это независимые оси. Раскладка по фичам не отменяет слои — они внутри каждого модуля.

Четыре аргумента за нарезку по фичам:

1. **Инкапсуляция.** При нарезке по слоям `NewsService` *обязан* быть `public` — он в другом пакете,
   чем контроллер. Значит и репозиторий public, и маппер public: любой класс проекта может дёрнуть
   любой репозиторий в обход сервиса. При нарезке по фичам можно сделать репозиторий и маппер
   package-private, оставив наружу только сервис. У модуля появляется настоящий публичный API.
2. **Масштаб.** Одиннадцать модулей по слоям = `entity/` на 24 файла и дальше только больше. Структура должна кричать
   «портал кафедры: новости, расписание, преподаватели», а не «это Spring MVC».
3. **Локальность изменений.** Новый модуль = одна новая папка, существующие файлы не тронуты.
   По слоям — правки в шести папках и конфликты слияния с напарником.
4. **Удаляемость.** Фича выпилена = папка удалена. И если модуль когда-то придётся отрезать
   в отдельный сервис — это единственная структура, из которой это режется по живому.

Папки соблюдение слоёв **не гарантируют**: ничто не мешает контроллеру дёрнуть репозиторий напрямую.
Гарантирует это ArchUnit — тесты вида «controller не имеет права зависеть от repository». См. BACKLOG T-13.

### Схема одного модуля

Внутри модуля — одни и те же 6 папок (у `auth` нет `dto` и `mapper`), а где нужно, рядом лежат
`client/` — клиент внешнего сервиса (schedule, gradesheets, publications) и `enums/`:

| Папка | Что это |
|---|---|
| `entity` | Java-класс = строка в таблице БД |
| `repository` | интерфейс доступа к БД, реализацию генерит Spring |
| `service` | бизнес-логика |
| `controller` | HTTP-эндпоинты |
| `dto` | что летит по HTTP — **отдельно от entity** |
| `mapper` | entity ↔ dto, код генерит MapStruct |

**Зачем DTO отдельно от Entity.** Чтобы наружу не уехало лишнее. `User` содержит `password`,
а `UserResponseDto` — нет. Маппер гарантирует, что поле физически не может просочиться в JSON.

---

## 3. Как запустить

```powershell
cd backend
docker compose up -d          # PostgreSQL на порту 5433
./gradlew bootRun
```

Swagger UI после старта: `http://localhost:8080/swagger-ui.html`

### Три грабли на старте

**1. Падение на старте: `Could not resolve placeholder 'JWT_SECRET_KEY'`.**
Значит, нет файла `backend/.env`. Сам по себе Spring Boot `.env` не читает, но
в `application.yaml` стоит `spring.config.import: optional:file:.env[.properties]`
(T-02) — при запуске из каталога `backend` значения подхватываются оттуда. Файл
создаётся копией `.env.example` с заполнением секретов; руками переменные
окружения задавать не нужно.

**2. Расхождение кредов к БД — историческая грабля (D-10, закрыта в T-02).**
Теперь `application.yaml` и `docker-compose.yml` читают одни и те же
`POSTGRES_USER` / `POSTGRES_PASSWORD` из `backend/.env` — расходиться нечему,
пока значения меняются в одном месте.

**3. Нет эндпоинта регистрации.** В `AuthController` — `/login`, `/refresh` и `/logout`,
регистрации **не будет** — по [ARCHITECTURE.md §4.5](ARCHITECTURE.md) аккаунты создаёт админ.
Локально учётки заводит `DevDataSeeder` (`@Profile("dev")`, логины и пароли — в `backend/README.md`,
раздел «Тестовые данные»). Первого администратора на чистой прод-базе создаёт миграция 035.
До первого запуска задайте bcrypt-хеш временного пароля ([DEPLOY.md §1.1](DEPLOY.md#11-первый-администратор)).

Для `./gradlew test` нужен **запущенный Docker Desktop** — тесты поднимают настоящий PostgreSQL (§8).

---

## 4. Три понятия, которые надо развести

Аналогия — проходная в здании:

| | Вопрос | На проходной | В коде проекта |
|---|---|---|---|
| **Идентификация** | «Кто ты?» | Назвал фамилию | `username` в запросе; `subject` в JWT; `loadUserByUsername()` |
| **Аутентификация** | «Докажи» | Показал паспорт | `passwordEncoder.matches()`; проверка подписи `verifyWith(key)` |
| **Авторизация** | «Что тебе можно?» | Охранник смотрит, пускать ли на 5 этаж | `hasAnyRole('ADMIN','MODERATOR')`; `anyRequest().authenticated()` |

Идентификация — это **заявка** («я Иван»), она ничем не подкреплена и сама по себе ничего не стоит.
Аутентификация — **проверка доказательства** этой заявки. Авторизация — вообще про другое:
она про уже опознанного пользователя, и она про **права доступа**.

Зачем это знать практически: в Spring Security эти три вещи разнесены по разным местам цепочки:

```
JwtAuthenticationFilter   → идентификация + аутентификация → кладёт Authentication в контекст
        ...
AuthorizationFilter       → авторизация → читает Authentication и решает, пускать ли
```

Именно поэтому JWT-фильтр при плохом токене **ничего не запрещает**, а просто пропускает запрос
дальше — запрещать не его работа, он только опознаёт. Запрещает другой фильтр, в конце цепочки.
Одна эта мысль объясняет весь дизайн.

(Четвёртая буква из связки AAA — **аудит**: кто что сделал. Его нет нигде, для админки понадобится.)

---

## 5. Путь одного HTTP-запроса

`POST /api/news` проходит через всё:

```
Браузер
  │  POST /api/news + заголовок "Authorization: Bearer eyJhbG..."
  ▼
┌──────────────────────────────────────────────────┐
│ ЦЕПОЧКА ФИЛЬТРОВ Spring Security  (§6)           │
│  … → JwtAuthenticationFilter → … → Authorization │
│      (кто ты?)                     (можно тебе?) │
└──────────────────────────────────────────────────┘
  ▼
NewsController.createNews()
  ├─ @PreAuthorize("hasAnyRole('ADMIN','MODERATOR')")  ← проверка роли
  ├─ @Valid @RequestBody NewsRequestDto  ← JSON → объект + валидация (@NotBlank, @Size)
  ▼
NewsService.createNews()
  ├─ getCurrentUser()  ← достаёт юзера из SecurityContextHolder
  ├─ newsMapper.toEntity(dto)  ← DTO → Entity
  ▼
NewsRepository.save(entity)
  ▼
Hibernate генерит INSERT INTO news_post ...
  ▼
PostgreSQL
```

---

## 6. Spring Security с нуля

### 6.1. Что такое фильтр — здесь нет магии

До Spring, в голой Java EE, есть **сервлет-фильтр**: объект, который перехватывает HTTP-запрос
**до** того, как его увидит код приложения, что-то делает и решает — пропустить дальше или оборвать.

```java
void doFilter(request, response, chain) {
    // ...что-то до...
    chain.doFilter(request, response);  // ← "пропустить дальше по цепочке"
    // ...что-то после...
}
```

Не вызвал `chain.doFilter(...)` — запрос умер здесь, до контроллера не дойдёт.

**Spring Security — это ровно одна вещь: длинная цепочка таких фильтров, воткнутая перед всеми
контроллерами.** Всё остальное — обвес вокруг этой идеи. Больше никакой магии нет.

Порядок фильтров (упрощённо, наш помечен):

```
CorsFilter                      → разрешить кросс-доменные запросы
CsrfFilter                      → отключен у нас (.csrf(disable))
JwtAuthenticationFilter    ★НАШ → достать токен, опознать юзера
UsernamePasswordAuthFilter      → форма логина (не нужна, но мы к ней привязываемся по порядку)
ExceptionTranslationFilter      → ловит ошибки доступа → 401/403
AuthorizationFilter             → проверяет правила из authorizeHttpRequests()
──────────────────────────────
DispatcherServlet → наш @RestController
```

### 6.2. Пять понятий

| Понятие | Человеческим языком | Где у нас |
|---|---|---|
| **`Authentication`** | «пропуск» текущего запроса: кто пришёл + роли + аутентифицирован ли | создаётся в `JwtAuthenticationFilter` |
| **`Principal`** | собственно «кто пришёл» — объект пользователя внутри пропуска | наш `SecurityUser` |
| **`GrantedAuthority`** | одна строка-право, напр. `"ROLE_ADMIN"` | `SecurityUser.getAuthorities()` |
| **`SecurityContextHolder`** | глобальная переменная (`ThreadLocal`) с `Authentication` — доступна из любой точки кода в рамках запроса | `SecurityContextHolder.getContext().getAuthentication()` |
| **`UserDetails`** | интерфейс, который Security требует от «пользователя»: `getUsername()`, `getPassword()`, `getAuthorities()`, `isEnabled()` | `SecurityUser implements UserDetails` |

**Почему `SecurityUser`, а не сам `User`?** `User` — JPA-сущность, отображение таблицы. Заставлять её
реализовывать интерфейс фреймворка безопасности — смешивать слои. Поэтому `SecurityUser` — обёртка:
внутри настоящий `User`, наружу торчит то, что хочет Spring Security. Там же происходит перевод
булевых флагов из Django-схемы в роли:

```java
if (user.isSuperuser())  authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
if (user.isModerator())  authorities.add(new SimpleGrantedAuthority("ROLE_MODERATOR"));
if (user.isTeacher())    authorities.add(new SimpleGrantedAuthority("ROLE_TEACHER"));
authorities.add(new SimpleGrantedAuthority("ROLE_USER"));  // всем
```

> **Про префикс `ROLE_`.** Тупая, но важная конвенция. `hasRole('ADMIN')` внутри дописывает `ROLE_`
> и ищет authority `ROLE_ADMIN`. А `hasAuthority('ADMIN')` ищет ровно `ADMIN`. Правило:
> **в коде и БД хранится `ROLE_ADMIN`, в аннотациях пишется `hasRole('ADMIN')`.** У нас так и сделано.

### 6.3. Сценарий А: логин (пароль → токен)

```
POST /api/users/auth/login   {"username":"ivan","password":"secret"}
  │  путь разрешён всем: .requestMatchers("/api/users/auth/**").permitAll()
  ▼
AuthController.login()
  │
  ├─(1) authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(user, pass))
  │       ▼  делегирует в DaoAuthenticationProvider
  │       ├─ CustomUserDetailsService.loadUserByUsername("ivan")
  │       │     └─ userRepository.findByUsername → SecurityUser(user)
  │       │        нет юзера → UsernameNotFoundException
  │       ├─ passwordEncoder.matches("secret", "$2a$10$хеш_из_БД")
  │       │     └─ BCrypt хеширует введённый пароль той же солью и сравнивает
  │       │        не совпало → BadCredentialsException
  │       └─ проверяет isEnabled() / isAccountNonLocked() и т.д.
  │
  ├─(2) (SecurityUser) authentication.getPrincipal()  ← пользователь из результата, второго похода в БД нет (D-04)
  ├─(3) userService.updateLastLogin(id)                ← точечный UPDATE last_login (D-05)
  ├─(4) refreshTokenService.issue(user)                ← в refresh_token ложится SHA-256 хеш, наружу — сам токен
  │
  └─(5) jwtService.generateToken(user)
          Jwts.builder()
            .subject("ivan")               ← кто
            .issuedAt(сейчас)
            .expiration(сейчас + 15 минут) ← application.security.jwt.expiration
            .signWith(секретный_ключ)      ← ПОДПИСЬ, HMAC-SHA256
            .compact()
  ▼
200 {"accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJpdmFuIiwi....подпись"}
Set-Cookie: refreshToken=…; Path=/api/users/auth; HttpOnly; SameSite=Lax; Secure
```

Access-токен живёт 15 минут, refresh — 14 дней (T-30). Продлевает сессию `POST /api/users/auth/refresh`:
браузер сам прикладывает cookie — её путь совпадает с префиксом ручек входа, — сервер помечает
предъявленный токен использованным и выдаёт новую пару; повторное предъявление уже обменянного
токена вне короткого grace-окна гасит всю цепочку сессии. `POST /api/users/auth/logout` гасит
цепочку и стирает cookie. Флаг `Secure` снимается только в профиле dev (`application-dev.yaml`).

**Что такое JWT физически.** Три части через точку, Base64:

```
header.payload.signature
{"alg":"HS256"} . {"sub":"ivan","iat":...,"exp":...} . HMAC_SHA256(header.payload, SECRET)
```

Payload **не зашифрован** — кто угодно его прочитает: достаточно вставить токен на jwt.io.
Смысл не в секретности, а в **неподделываемости**: подпись можно проверить, только зная `SECRET`.
Если поменять `"sub":"ivan"` на `"sub":"admin"` — подпись перестанет сходиться, сервер отвергнет.

Отсюда правило: **в JWT не кладётся ничего секретного.**

### 6.4. Сценарий Б: обычный запрос (токен → доступ)

```
GET /api/users/profile   Authorization: Bearer eyJhbG...
  ▼
JwtAuthenticationFilter.doFilterInternal()
  │
  ├─ нет заголовка / не начинается с "Bearer "?
  │     → просто пропускаем дальше БЕЗ аутентификации
  │       (фильтр НЕ отвергает запрос сам — он либо опознаёт, либо молчит)
  │
  ├─ jwt = заголовок.substring(7)                   ← отрезаем "Bearer "
  ├─ username = jwtService.extractUsername(jwt)     ← здесь же проверяется подпись
  │     парсер .verifyWith(ключ) кинет исключение, если подпись левая  ← дефект D-01
  │
  ├─ userDetails = userDetailsService.loadUserByUsername(username)   ← поход в БД
  ├─ jwtService.isTokenValid(...)                   ← имя совпало И не истёк
  │
  └─ SecurityContextHolder.getContext().setAuthentication(authToken)
        ↑ ВОТ ЭТО и есть «пользователь залогинен» для остального кода
  ▼
AuthorizationFilter: правило .anyRequest().authenticated()
  ├─ в SecurityContext пусто? → ExceptionTranslationFilter → 403, контроллер не вызван
  └─ есть? → пропускаем
  ▼
UserController.getMyProfile(@AuthenticationPrincipal SecurityUser securityUser)
       ↑ аннотация просто достаёт principal из SecurityContextHolder
```

Три способа получить текущего юзера, все встречаются в проекте:

```java
// 1. Красиво — параметр метода контроллера (UserController)
@GetMapping("/profile")
public ... getMyProfile(@AuthenticationPrincipal SecurityUser securityUser)

// 2. Руками из любого места (NewsService.getCurrentUser())
SecurityContextHolder.getContext().getAuthentication().getPrincipal()

// 3. Просто Principal в контроллере (в проекте не используется)
```

### 6.5. Разбор `SecurityConfig` построчно

```java
.csrf(disable)
```
CSRF-атака возможна, когда браузер **автоматически** прикладывает креды (cookie-сессию) к запросу
с чужого сайта. У нас токен кладётся в заголовок **вручную** из JavaScript — автоматически он никуда
не уедет, значит CSRF неприменим. Отключено корректно.
Refresh-токен в httpOnly cookie появился в T-30, и CSRF остаётся неприменим: cookie помечена
`SameSite=Lax`, поэтому браузер не приложит её к cross-site POST — а `refresh` и `logout`
отвечают только на POST. Отдельный CSRF-токен осознанно не заводился (ARCHITECTURE §4.5).

```java
.cors(... setAllowedOriginPatterns("*") ...)
```
Браузер запрещает JS с `localhost:5173` дёргать `localhost:8080`, если сервер явно не разрешил.
Здесь разрешено всё. Для прода надо сузить до реальных доменов и добавить `setAllowCredentials(true)`,
когда появятся cookie. См. BACKLOG T-08.

```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/users/auth/**").permitAll()   // логин
    .requestMatchers("/error").permitAll()
    .requestMatchers("/v3/api-docs/**", "/swagger-ui/**").permitAll()
    .requestMatchers("/api/public/**").permitAll()       // ← конвенция
    .anyRequest().authenticated()
)
```
Правила проверяются **сверху вниз, первое совпавшее выигрывает**. `anyRequest().authenticated()`
в конце = «всё остальное закрыто по умолчанию» — правильный дефолт.

Здесь работает конвенция **`/api/public/**`**: вместо перечисления каждого открытого эндпоинта
публичные вещи просто живут под этим префиксом. Поэтому в контроллерах:

```java
@GetMapping("/public/news")   // открыто всем
@PostMapping("/news")         // требует логина + роли
```

```java
.sessionManagement(STATELESS)
```
«Не создавай HTTP-сессию, не выдавай `JSESSIONID`, не помни ничего между запросами». Каждый запрос
опознаётся с нуля по токену. Это и есть смысл JWT — сервер не хранит состояние сессий, можно
масштабировать горизонтально. Обратная сторона: **выданный токен нельзя отозвать**, он валиден
до истечения срока. Отсюда требование короткого TTL + refresh-токенов в БД (ARCHITECTURE §4.5).

```java
.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
```
Втыкаем наш фильтр в цепочку на место, где обычно стоит обработчик формы логина.

```java
@EnableMethodSecurity
```
Включает `@PreAuthorize` на методах. **Без неё `@PreAuthorize` в `NewsController` молча ничего
бы не делал** — классическая дыра. Работает через AOP-прокси: Spring подменяет бин прокси-объектом,
который перед вызовом метода вычисляет SpEL-выражение.

**Две независимые линии обороны:** по URL в `SecurityConfig` (грубая) и по методу через
`@PreAuthorize` (точная).

```java
new DjangoAwarePasswordEncoder()
```
Под капотом BCrypt — намеренно медленный хеш с солью внутри: одинаковые пароли дают разные
хеши, проверка только через `passwordEncoder.matches(raw, hash)`. Обёртка нужна миграции
(T-55c): в старой БД пароли в формате **Django pbkdf2**, `matches` различает форматы
по префиксу хеша, а при первом успешном входе `PasswordUpgradeService` молча перехеширует
строку в BCrypt — старые пользователи входят прежними паролями. С 2026-11-09 перенос данных
снят (`ARCHITECTURE` §8, пункт 16), поэтому обёртка остаётся в коде без применения.

---

## 7. Разбор файлов бэкенда по модулям

> Разобрано 145 файлов из 236 в `src/main/java` и 4 из 62 в `src/test/java`. Число
> в заголовке раздела — сколько файлов в нём описано; где описано не всё, стоит «X из Y».
> Вне разбора остались:
> * `common`: `PageResponseDto`, `FullName`, `SearchText`, `SortFields`, все десять классов
>   `common/exception`, все семь файлов `common/validation` (`SafeUrl`, `SafeHtmlNotBlank`,
>   `BcryptCompatible` с их валидаторами и `HtmlSanitizer`), часть `common/storage`
>   (`PdfValidator`, `OrphanFileCleanupTask`, `StoredFile`);
> * `config/` целиком: `DevDataSeeder`, `OpenApiConfig`, `JacksonConfig`, `SchedulingConfig`;
> * шесть файлов `security/`: `JwtAuthenticationEntryPoint`, `RestAccessDeniedHandler`,
>   `DjangoAwarePasswordEncoder`, `PasswordUpgradeService`, `LoginRateLimitFilter`,
>   `UploadRateLimitFilter`;
> * пять файлов refresh-токенов в `auth`: `RefreshToken`, `RefreshTokenRepository`,
>   `RefreshTokenService`, `RefreshTokenCleanupTask`, `RefreshCookieFactory`;
> * в `user` — `UserAdmin*` (контроллер, сервис, два DTO), `UserDirectory*` (контроллер
>   и DTO), `UserCreateRequestDto`, `PasswordResetRequestDto`, `UserUpdateRequestDto`,
>   `UserFileUsageProbe` и `TeacherCardLookup`;
> * в `news` — `PostType`, `NewsFileUsageProbe` и девять файлов конференций (T-28);
> * в `staff` — `StaffFileUsageProbe`, `StaffGradeSheetLookup`, `StaffTeacherCardLookup`
>   (реализация `TeacherCardLookup` из `user`) и `enums/ExamScheduleType` (упомянут
>   в разделе расписания);
> * `achievements/AchievementFileUsageProbe`, `pages/EditablePageFileUsageProbe`,
>   `publications/ScholarSearchCacheRepository`;
> * модуль `gradesheets` целиком — 23 файла ведомостей (T-66, T-68);
> * все тесты, кроме четырёх ниже.

### Корень и security (6 из 12 файлов)

| Файл | Что делает |
|---|---|
| `UitsPortalApplication.java` | Точка входа. `@SpringBootApplication` = автоконфигурация + сканирование бинов в этом пакете и ниже. Убрать — приложение не соберёт контекст. |
| `security/SecurityConfig.java` | Вся конфигурация Security: цепочка фильтров, правила URL, провайдер аутентификации, `PasswordEncoder`. Разобран в §6.5. |
| `security/JwtService.java` | Генерация и разбор JWT. Секрет и TTL приходят из `application.yaml` через `@Value`. `getSignInKey()` декодирует Base64-секрет в `SecretKey` для HMAC-SHA256. |
| `security/JwtAuthenticationFilter.java` | `OncePerRequestFilter` — гарантия, что отработает ровно один раз за запрос (без него при forward/include мог бы сработать дважды). Логика в §6.4. |
| `security/SecurityUser.java` | Адаптер `User` (JPA) → `UserDetails` (Security). Здесь булевы флаги превращаются в роли. `isEnabled()` возвращает `user.isActive()` — забаненный юзер не войдёт. |
| `security/CustomUserDetailsService.java` | Единственная реализация `UserDetailsService`: достаёт `User` из БД по username и оборачивает в `SecurityUser`. Точка входа Security в БД проекта. |

### common/storage (9 из 12 файлов)

Загрузка и раздача картинок, T-22. Контракт ручек — [API.md](API.md), решение «диск сейчас,
S3 потом» — [ARCHITECTURE.md §3](ARCHITECTURE.md).

| Файл | Что делает |
|---|---|
| `FileStorage.java` | Интерфейс хранилища: `store` / `delete` / `url` / `exists` / `existsInCategory`, плюс `storeVariant` / `variantKey` под миниатюры (T-52c) и `listFiles` для уборки сирот (T-31). Реализация одна, абстракция введена заранее — MinIO отложен, но переезд на него не закрыт. Ключевое решение: в БД лежит **ключ** (`news/2026/08/a3f9.jpg`), а не URL и не абсолютный путь. Путь зависит от машины, URL — от домена; сохранить в базу любой из них значит получить битые ссылки после первого же переезда. |
| `LocalFileStorage.java` | Единственная реализация — файлы на диске. Корень и публичный префикс приходят из `application.storage.root` и `application.storage.public-base-url` через `@Value`: локально это `./media`, в проде — том `media_data`, смонтированный в `/app/media` (`docker-compose.prod.yml`). Каталог создаётся в конструкторе, и неудача роняет приложение — иначе сервис поднялся бы «здоровым» и падал на каждой загрузке. Имя файла — `UUID` плюс раскладка `категория/yyyy/MM`, потому что имя из запроса — недоверенные данные. `resolveAndVerify` нормализует ключ и проверяет `startsWith(root)`. При `store` ключ собирает само хранилище, но `delete` получает его снаружи — из БД или из чужого кода, — и без проверки ключ вида `../../application.yaml` увёл бы удаление за пределы каталога. `delete` использует `deleteIfExists` — повторное удаление не ошибка, цель вызова уже достигнута. `existsInCategory` появился в T-33 и отвечает на другой вопрос: лежит ли файл именно в этом разделе. Сверяются два **разобранных** пути (`Path.startsWith`, посегментно), а не строки: проверка по началу строки пропускала ключ `avatars/../news/a3f9.jpg`, который затем нормализовался в раздел `news`, — и правка профиля удаляла обложку чужой новости. Пока проверка и удаление смотрят на разные представления ключа, между ними пролезает `..`. |
| `ImageProcessor.java` | Проверка и нормализация картинки: не больше 15 МБ и 25 мегапикселей на входе, не больше 1600×1600 на выходе, только JPEG и PNG. Мегапиксели проверяются отдельно от мегабайт и до `ImageIO.read`: PNG со сплошной заливкой сжимается тысячекратно, и файл в пределах лимита разворачивался бы в полтора гигабайта кучи — заливать такой мог любой авторизованный, категория `avatars` открыта всем (T-54d). Размеры берутся у `ImageReader` из заголовка, пиксели при этом не декодируются. Формат определяется **по содержимому** (`ImageIO.getImageReaders`), а не по расширению и не по `Content-Type` — и то и другое присылает клиент, и подделать их ничего не стоит. Thumbnailator декодирует картинку и кодирует заново, поэтому всё, что прицеплено к файлу помимо изображения (EXIF, дописанный в хвост архив), до диска не доезжает. Ошибки — `InvalidFileException`, её `@ExceptionHandler` в `GlobalExceptionHandler` превращает в `400` с ProblemDetail. |
| `ProcessedImage.java` | Record из двух полей — байты и расширение. Нужен, чтобы `process()` вернул и то и другое разом: расширение выбирает процессор по распознанному формату, а имя файла из него собирает хранилище. |
| `FileCleanup.java` | Удаление файла, оставшегося без сущности (T-35). Отвечает на два вопроса сразу: **когда** удалять — после коммита, через `TransactionSynchronization`, потому что диск транзакцию не откатывает, а исключение из `afterCommit` превратило бы удавшийся запрос в 500 при сохранённых данных (поэтому сбой уборки логируется, а не пробрасывается); и **можно ли** удалять — один файл может стоять обложкой у двух записей, и тогда правка одной сносила бы картинку у другой. Раньше у каждого сервиса была своя копия отложенного удаления без второй проверки. Обход `FileCleanup` закрыт правилом 8 `ArchitectureTest`: `FileStorage.delete` разрешён только внутри `common.storage`, иначе удаление уехало бы вперёд коммита в любом новом модуле с файлами (T-54e). |
| `FileUsageProbe.java` | «Ссылается ли модуль на этот ключ». Интерфейс объявлен рядом с хранилищем, реализации (`NewsFileUsageProbe`, `StaffFileUsageProbe`, `AchievementFileUsageProbe`, `PublicationFileUsageProbe`, `UserFileUsageProbe`, `EditablePageFileUsageProbe`) живут в модулях: спросить чужие репозитории напрямую `FileCleanup` не может — `ArchitectureTest` запрещает модулям зависеть друг от друга, а хранилищу — знать о них. Зависимость перевёрнута: модули знают об интерфейсе, Spring собирает реализации в список. |
| `FileController.java` | `POST /api/files`, `multipart/form-data`, под `@PreAuthorize("#category == 'avatars' or hasAnyRole('ADMIN', 'MODERATOR')")` — аноним картинки не заливает, а с T-33 свой аватар грузит любой авторизованный: контент портала наполняют редакторы, но аватар учётной записи меняет её владелец. Аноним при этом отсекается раньше, в `SecurityConfig` (`anyRequest().authenticated()`), до вычисления SpEL. Категория берётся из белого списка `news` / `avatars` / `publications` / `achievements` / `staff` / `pages`: она попадает в путь на диске, и произвольной строке снаружи там делать нечего. Порядок шагов принципиален: сначала проверка — `ImageProcessor` (валидация и перекодирование) для картинок, `PdfValidator` (сигнатура `%PDF-` и потолок 15 МБ) для раздела `publications`, — только потом `FileStorage.store`: на диск уезжает уже проверенный файл. Для `news` рядом с картинкой пишется миниатюра с суффиксом `_thumb` (`storeVariant`). Ответ — `201` с `key` и `url`. |
| `FileUploadResponseDto.java` | Ответ загрузки: `key` — чтобы сохранить в сущность, `url` — чтобы показать превью сразу, не собирая адрес на фронте руками. |
| `MediaResourceConfig.java` | Обратная сторона загрузки — раздача. `WebMvcConfigurer` вешает `ResourceHandler` с `/media/**` на каталог хранилища, то есть отдаёт файлы мимо контроллеров, как статику. Парная строка — `.requestMatchers(HttpMethod.GET, mediaBaseUrl + "/**").permitAll()` в `SecurityConfig`: без неё картинка требовала бы токен, а `<img src>` его не отправляет. Обе половины включаются только свойством `application.storage.serve-media`, выставленным в `application-dev.yaml`: в проде файлы отдаёт nginx и запросы за ними до приложения не доходят, а в разработке nginx нет и Vite проксирует `/media` на бэкенд (T-86, T-88). |

⚠️ Файл целиком читается в память (`in.readAllBytes()`) и там же перекодируется. При лимите
в 15 МБ и редких одиночных загрузках это приемлемо, но потоковой обработки здесь нет:
десяток параллельных загрузок — десяток буферов в heap. Сам лимит продублирован:
`spring.servlet.multipart.max-file-size` отбивает запрос ещё до контроллера,
проверка в `ImageProcessor` — вторая линия на случай вызова не из HTTP.

### module/auth (описан 1 из 6 файлов)

**`AuthController`** — `POST /api/users/auth/login`, `/refresh` и `/logout`. `record LoginRequest/LoginResponse`
объявлены прямо в классе-контроллере (при росте — вынести в `dto/`).
Пользователь берётся из результата `authenticate()`, а не читается из БД повторно: один SELECT
на логин вместо двух (D-04). Перед выдачей токена вызывается `updateLastLogin` — колонка
`last_login` перестала быть мёртвой (D-05). Поле ответа — `accessToken` в camelCase;
snake_case `access_token` из старого Angular-контракта больше не отдаётся.
Вход и `refresh` вдобавок ставят refresh-токен в httpOnly-cookie через `RefreshCookieFactory`,
`logout` гасит цепочку сессии и стирает cookie (T-30, сценарий — в §6.3).

### module/user (описано 7 из 18 файлов)

| Файл | Что делает |
|---|---|
| `entity/User.java` | Таблица `users_user` — **имя из Django**, чтобы данные переехали без переименований. Роли — булевы колонки (`is_superuser`, `is_moderator`, `is_teacher`), тоже наследие Django. `@PrePersist onCreate()` проставляет `dateJoined`, если не задан. `OffsetDateTime`, т.к. в Postgres колонка `timestamp with time zone`. |
| `repository/UserRepository.java` | `findByUsername` — Spring Data **генерит SQL из имени метода**. Убрать метод — сломается логин. Метод `updateLastLogin` написан руками: `@Modifying` + `@Query` пишут одну колонку точечным UPDATE, не поднимая сущность в память. |
| `service/UserService.java` | `updateProfile` (T-33) принимает **id**, а не сущность из токена, и перечитывает пользователя внутри транзакции — по той же причине, что и `changePassword` ниже. Порядок внутри метода принципиален: сначала проверка ключа аватара (`existsInCategory` — иначе в колонку уедет чужой файл), затем запоминание старого ключа, только потом `updateEntity`; после маппера старого ключа уже не узнать. Старый файл убирает общий `FileCleanup` (T-35). `changePassword` перечитывает пользователя по id: `@AuthenticationPrincipal` отдаёт объект, собранный при разборе токена, и он не managed — правки на нём в БД не уедут. Дальше сверка старого пароля через `matches()` и `setPassword` без `save()` — работает dirty checking внутри `@Transactional`. Неверный старый пароль — `InvalidOldPasswordException`, advice отдаёт `400` с ProblemDetail. `updateLastLogin` вызывается из `AuthController` при успешном логине. |
| `controller/UserController.java` | `GET /api/users/profile`, `PUT /api/users/profile`, `POST /api/users/change-password`. Показательный пример `@AuthenticationPrincipal`. `PUT` — семантика полной замены: не присланное поле очищается, поэтому форма правки обязана слать все три поля. |
| `mapper/UserMapper.java` | С T-33 — абстрактный класс, а не интерфейс: понадобился `FileStorage`, чтобы собрать `avatarUrl` из ключа, а в интерфейс зависимость не внедрить (тот же приём, что в `NewsMapper`). `toDto` не пускает `password` в JSON. `updateEntity` пишет ровно `firstName`, `lastName`, `avatar`; логин, почта, telegram-код, флаги ролей и даты перечислены явными `@Mapping(ignore = true)` — список гасит предупреждения о незамапленных полях и заставляет добавлять новое поле в форму осознанно. Ровно на этом обжёгся старый портал: `update_profile` писал всё, чего не было в `read_only_fields`, включая `is_staff` (MIGRATION §7 п.8). |
| `dto/UserResponseDto.java` | Что отдаём наружу. Пароля здесь нет — и это не случайность. |
| `dto/ChangePasswordRequest.java` | `@NotBlank` на оба поля, `@Size(min = 8)` и `@BcryptCompatible` (потолок BCrypt в 72 байта, D-16) на новый пароль — работают только благодаря `@Valid` в контроллере. Убрать `@Valid` — аннотации станут декорацией. Сообщения написаны по-русски. |

### module/news (описано 7 из 18 файлов)

| Файл | Что делает |
|---|---|
| `entity/NewsPost.java` | Таблица `news_post`. `@ManyToOne(fetch = LAZY)` на `author` = внешний ключ `author_id`, юзер подгружается при первом обращении к полю — списки поэтому читаются через `@EntityGraph` (см. репозиторий). `postType` — строка `"news"`/`"announcements"`; по-хорошему enum (задача паритета). `previewImage` хранит **ключ** файла из `common/storage`, а не URL. `display` по умолчанию `true`, `createdAt` проставляет `@PrePersist`. |
| `repository/NewsRepository.java` | `findAllByDisplayTrue(Pageable)` — фильтр закодирован в **имени метода**, сортировка и размер страницы приходят из `Pageable`, SQL пишет Spring Data. Все шесть методов, отдающих новости, помечены `@EntityGraph(attributePaths = {"author"})`, включая переопределённые `findAll` и `findById` из `JpaRepository`: без этого каждый список новостей давал бы N+1 запрос за авторами. Три `exists…`-метода сущностей не поднимают — их зовёт `NewsFileUsageProbe`. |
| `service/NewsService.java` | Полный CRUD плюс три вещи, которых не видно снаружи. Автор берётся из `SecurityContextHolder` через `getCurrentUser()` с развёрнутыми проверками. `content` прогоняется через `HtmlSanitizer` — поле уходит в браузер как разметка, и без чистки модератор (или тот, кто угнал его учётку) положил бы туда скрипт (T-21); пустоту после чистки ловит `@SafeHtmlNotBlank` на DTO (T-35). Ключ превью проверяется через `fileStorage.existsInCategory`, иначе в базу уедет ссылка на несуществующий или чужой файл (T-23, T-35). Уборка файла — через общий `FileCleanup`. |
| `controller/NewsController.java` | Семь ручек. Публичные — `GET /api/public/news` (постранично, `sort = createdAt DESC` по умолчанию) и `GET /api/public/news/{id}`, обе отдают только `display = true`. Остальные — список, чтение, `POST`, `PUT`, `DELETE` — под `@PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")` и видят скрытые новости. `POST` отвечает `201` с заголовком `Location` на созданную новость. |
| `mapper/NewsMapper.java` | Не интерфейс, а **абстрактный класс**: ему нужен `FileStorage`, чтобы собрать `previewImageUrl` из ключа. Инъекция в поле через `@Autowired` вынужденная: MapStruct генерит наследника с конструктором без аргументов. Тот же приём — у всех мапперов, которым нужны бины: конференций, достижений, публикаций, УВП, преподавателей и учёток. `authorName` собирается `@Named`-методом с фильтрацией null и пустых строк (D-09), `toEntity` и `updateEntity` игнорируют `id`, `createdAt`, `author` — их нельзя задать снаружи. |
| `dto/NewsRequestDto.java` | `@Pattern(regexp = "news\|announcements")` на `postType` — единственная защита от произвольной строки в этом поле, enum'а по-прежнему нет. `display` объявлен `Boolean` с `@NotNull`, а не `boolean`: примитив молча получил бы `false` при отсутствии поля в запросе, а так клиент обязан решить явно. `@Size(max = 100)` на `previewImage` совпадает с длиной колонки под ключ. |
| `dto/NewsResponseDto.java` | Наружу отдаётся `authorName` строкой, а не вложенный объект юзера. Превью приезжает двумя полями: `previewImage` — ключ для последующего `PUT`, `previewImageUrl` — готовый адрес для `<img>`, собранный маппером. |

### module/staff (описано 24 из 28 файлов)

Модули 7 и 9 паритета, T-26. Ключевое решение: **карточка живёт отдельно
от учётной записи** — ФИО, отчество и аватар хранятся в `employee_teacher`,
`user_id` необязателен, карточка заводится без логина (как в Django-оригинале).
Роль `teacher` впервые получила собственные ручки — `GET`/`PUT /api/teachers/me`.
Контракт — [API.md](API.md), раздел «Преподаватели».

| Файл | Что делает |
|---|---|
| `entity/Teacher.java` | Таблица `employee_teacher`. ФИО и аватар — собственные колонки, `@OneToOne` на `User` стал необязательным. `degree`/`rank` — enum'ы с `@Enumerated(EnumType.STRING)`: без `STRING` Hibernate писал бы порядковый номер, и вставка константы в середину списка молча перенумеровала бы всю таблицу. `subjects` — однонаправленная `@ManyToMany` через `employee_teacher_subjects`, **без каскадов**: удаление преподавателя чистит связку, но не сами дисциплины. `@OrderBy("name")` сортирует коллекцию при загрузке. |
| `entity/Subject.java` | Таблица `subject_subject`: `name` (уникален: `uq_subject_name` из changeset 011 и регистронезависимый индекс `uq_subject_name_lower` по `lower(name)` из 032) и `description`. Обратной ссылки на преподавателей нет — вопрос «кто ведёт дисциплину» пока никому не нужен. |
| `enums/TeacherDegree.java`, `enums/TeacherRank.java` | Коды степеней и званий **буква в букву со старым порталом** (включая неудачный `READER` вместо `DOCENT`): совпадение кодов делает перенос данных копированием колонки. Подписей нет — их рисует фронт. Пакет `enums`, а не `entity`: enum'ы нужны и в DTO, а `ArchitectureTest` запрещает DTO зависеть от `..entity..`. |
| `repository/TeacherRepository.java` | `@EntityGraph` на `findAll` больше нет: карточка списка не читает `user`, N+1 исчезла by design, JOIN стал лишним. `findByUserUsername` — поиск своей карточки по username из токена. |
| `repository/SubjectRepository.java` | Три метода без учёта регистра: `existsByNameIgnoreCase` и `existsByNameIgnoreCaseAndIdNot` — проверки дубля для `SubjectService`, `findByNameIgnoreCase` — сопоставление дисциплины из ведомости (`StaffGradeSheetLookup`). |
| `service/TeacherService.java` | Список, детальная, CRUD и `/me`. Аватар — по схеме обложки новости (T-23): ключ проверяется через `fileStorage.existsInCategory`, старый файл убирает `FileCleanup`. Неизвестные `subjectIds`, негодная учётная запись и ключ несуществующего фото → `FieldValidationException` → 400 со словарём `errors` по своему полю (T-81). Текущий пользователь определяется по `authentication.getName()` (username строкой), а не через объект `User` — иначе пришлось бы расширять закрытый список допущенных к `User` в `ArchitectureTest` (правило 4а). В `updateMyCard` состав дисциплин не трогается — по контракту преподаватель их не правит. `education` и `qualification` прогоняются через `HtmlSanitizer`: на старом портале оба поля выводились через `[innerHTML]`, то есть уходят в браузер как разметка (T-54a). Чистка стоит в `prepare()` — общей точке `createTeacher` и `applyUpdate`, потому что путей записи три, а `applyUpdate` собирает два из них; `bio` не чистится сознательно, это плоский текст. `deleteTeacher` уносит с собой расписания занятий и экзаменов (`ON DELETE CASCADE`), а достижения, записи аспирантуры и ведомости остаются с обнулённым `teacher_id` (`ON DELETE SET NULL`); разница описана таблицей в `API.md` и прибита `TeacherDeletionIntegrationTest` (T-82). |
| `service/SubjectService.java` | Список и CRUD (правка и удаление — T-57; удаление назначенной дисциплины — `409`). Название обрезается по краям и проверяется на дубль без учёта регистра (`existsByNameIgnoreCase`, на правке — `existsByNameIgnoreCaseAndIdNot`, чтобы запись не конфликтовала сама с собой); дубль — `FieldValidationException` → 400 со словарём `errors` по полю `name`. Гонку двух одновременных запросов ловит индекс `uq_subject_name_lower` (changeset 032): его `DataIntegrityViolationException` `GlobalExceptionHandler` превращает в 409. |
| `controller/TeacherController.java` | Семь ручек: две публичные (список — сортировка `lastName`, `firstName`, `id`; детальная с дисциплинами), CRUD под `ADMIN`/`MODERATOR` (`POST` — `201` + `Location`), `GET`/`PUT /api/teachers/me` под `hasRole('TEACHER')`. Литерал `me` в пути выигрывает у шаблона `{id}` — это штатное поведение Spring MVC. |
| `controller/SubjectController.java` | `GET`/`POST /api/subjects` и `PUT`/`DELETE /api/subjects/{id}` (T-57) под `ADMIN`/`MODERATOR` — словарь для формы карточки. |
| `mapper/TeacherMapper.java` | Абстрактный класс, как `NewsMapper`: `FileStorage` собирает `avatarUrl` из ключа. Дисциплины в детальный DTO сортируются `@Named`-методом по имени — на `@OrderBy` сущности полагаться нельзя: после `PUT` в той же транзакции коллекция в памяти ещё не отсортирована базой. `toEntity`/`updateEntity` игнорируют `id`, `user`, `subjects`. |
| `mapper/SubjectMapper.java` | Один метод `toDto`. |
| `dto/TeacherResponseDto.java` | Короткая карточка списка: ФИО, должность, коды `degree`/`rank`, `avatarUrl`. Полей учётной записи больше нет. |
| `dto/TeacherDetailsResponseDto.java` | Полная карточка: контакты, стажи, тексты, ссылки на расписания экзаменов, `subjects`, `userId` привязанной учётки (T-56b). |
| `dto/TeacherRequestDto.java` | Общее тело `POST`/`PUT`/`PUT me`. `degree`/`rank` типизированы enum'ами — неизвестный код валит разбор JSON в 400 до контроллера. `subjectIds` и `userId` (привязка карточки к учётке, T-56b) — только для модераторских ручек, в `/me` игнорируются сервисом. |
| `dto/SubjectDto.java`, `dto/SubjectRequestDto.java` | `{id, name}` наружу и `{name}` на создание. |
| `HelpersEmployee*` (7 файлов, T-27) | УВП, модуль 8: сущность (`employee_helpersemployee`), репозиторий, два DTO, маппер, сервис, контроллер. Дословная копия шаблона преподавателей без учёток, enum'ов и дисциплин: публичные `GET /api/public/helpers` и `GET /api/public/helpers/{id}` (T-57) и CRUD под `ADMIN`/`MODERATOR`; аватар — по той же схеме проверки ключа и удаления после коммита. Построчного разбора не требуют — всё описано выше на преподавателях. |

### module/achievements (описано 7 из 8 файлов)

Достижения кафедры, T-29: награды, гранты и победы в конкурсах. Модуль повторяет шаблон
новостей и конференций, но у него есть то, чего нет ни у одного другого контент-модуля, —
ссылка на сущность из чужого модуля (`Teacher`). Контракт — [API.md](API.md).

| Файл | Что делает |
|---|---|
| `entity/Achievement.java` | Таблица `achievements_achievement` — имя из Django (приложение `achievements`, модель `Achievement`). Колонки при этом названы `preview_image` и `display`, хотя в Django они `image` и `is_published`: у трёх контент-таблиц проекта одно имя на один смысл, а перенос данных всё равно пишется скриптом с явным перечислением колонок. `display` по умолчанию `false` — в старом портале достижение тоже создавалось снятым с публикации. Обязательны `title` (100 символов, как в Django), `description`, `content` и `preview_image`. `@ManyToOne(fetch = LAZY)` на `Teacher` — межмодульная связь помимо ссылок на `User`; на карточку ППС тоже ссылаются `Schedule`, `ExamSchedule`, `Postgraduate` и `GradeSheet`. |
| `repository/AchievementRepository.java` | Пять методов, и все помечены `@EntityGraph(attributePaths = {"teacher"})`, включая переопределённые `findAll` и `findById`: без этого страница из двадцати достижений давала бы двадцать лишних запросов за преподавателями. `findAllByTeacherIdAndDisplayTrue` обслуживает блок достижений в карточке ППС — фильтр по ссылке и по видимости закодирован в имени метода. |
| `service/AchievementService.java` | Чтение, запись и уборка файлов. `prepare()` вызывается на обоих путях записи — `update` пишет dirty checking'ом, без `save()`, и зацепиться за «перед сохранением» там не за что (урок T-21). Содержание чистится `HtmlSanitizer`, и пустота после чистки ловится дважды: `@SafeHtmlNotBlank` на DTO отдаёт `400` со словарём `errors` по полю `content` (общий путь с новостями, T-35), а проверка в `prepare()` остаётся последней линией на случай вызова сервиса в обход `@Valid`. Преподаватель ищется через `TeacherService.getTeacherEntity`, а не через чужой репозиторий: публичная граница модуля — сервис. Файл обложки убирает `FileCleanup`, ключи перед удалением сравниваются. |
| `controller/AchievementController.java` | Восемь ручек. Публичных три: список, детальная и `GET /api/public/teachers/{teacherId}/achievements` — последняя живёт здесь, а не в `TeacherController`, потому что отдаёт достижения, а не карточку. Остальные пять — CRUD под `hasAnyRole('ADMIN', 'MODERATOR')`. Сортировка по умолчанию — `createdAt`, `id` по убыванию: без второго ключа порядок строк с одинаковой датой Postgres не гарантирует. |
| `mapper/AchievementMapper.java` | Абстрактный класс с `FileStorage` в поле, как `NewsMapper`. Наружу отдаётся не вложенный объект преподавателя, а пара `teacherId` / `teacherName`: ссылка на карточку плюс готовая подпись. ФИО собирает `@Named`-метод с фильтрацией null и пустых строк; `@Mapping(source = "teacher.id")` MapStruct раскрывает с проверкой на null, поэтому кафедральное достижение без преподавателя не падает. |
| `dto/AchievementRequestDto.java` | Тело `POST` и `PUT`. `display` — `Boolean` с `@NotNull`: примитив молча получил бы `false` при отсутствии поля. `teacherId` необязателен, ссылка на несуществующую карточку превращается в `400` в сервисе. |
| `dto/AchievementResponseDto.java` | Ответ: поля сущности плюс `previewImageUrl` и `teacherName`, собранные маппером. Отдельного DTO для списка нет — как у новостей, список и детальная используют одну схему. |

**Межмодульная связь и `ArchitectureTest`.** Правило 5 запрещает модулям зависеть друг
от друга, и достижения его нарушают дважды: сущность ссылается на `Teacher`, сервис зовёт
`TeacherService`. Оба исключения внесены в правила явно, с обоснованием: FK-связь — того же
рода, что «у новости есть автор» (правило 4а), а из двух способов достать преподавателя —
чужой репозиторий или чужой сервис — выбран сервис, потому что он и есть публичная граница
модуля. Прямой доступ к `TeacherRepository` из достижений так и остаётся запрещённым.

**Что будет при удалении преподавателя.** Внешний ключ объявлен `ON DELETE SET NULL`:
карточка удаляется, достижение остаётся, `teacher_id` обнуляется силами базы. Вариант
по умолчанию (`RESTRICT`) означал бы, что `DELETE /api/teachers/{id}` начинает падать
на преподавателях с достижениями, а `CASCADE` — что вместе с карточкой из истории кафедры
исчезают её награды. Проверено тестом `deleteTeacher_KeepsAchievementAndClearsLink`.

### module/pages (7 из 8 файлов)

Тринадцать текстовых разделов сайта, T-25: контакты, направления подготовки, нормативные
документы кафедры и университета, учебные планы, практики и защиты ВКР бакалавриата
и магистратуры, аспирантура и два блока главной страницы. Создания и удаления нет —
все тринадцать строк заведены сидом (changeset 008) с пустым текстом, наружу открыта
только правка содержимого. Контракт — [API.md](API.md).

| Файл | Что делает |
|---|---|
| `entity/EditablePage.java` | Таблица `editable_pages_editablepage` и колонка `page` — **имена из Django**, как и в остальных модулях. Поле при этом названо `slug`: внутри класса `EditablePage` имя `page` не значит ничего, а связь поля с колонкой держит `@Column(name = "page")`. `slug` и `createdAt` помечены `updatable = false` — Hibernate не включит их в `UPDATE`, поэтому правка текста не может увести раздел на чужой адрес или переписать дату создания. `@PrePersist` и `@PreUpdate` ведут `createdAt` и `updatedAt` силами приложения: триггеров в схеме нет. |
| `repository/EditablePageRepository.java` | Собственных методов два: `findBySlug` и `existsByTextContaining` — второй зовёт `EditablePageFileUsageProbe`, чтобы уборка сирот не удалила картинку из текста раздела. `Optional` здесь честный, а не «на всякий случай»: уникальность слага держит БД (`uq_editable_page_page` в changeset 007), двух строк с одним адресом не будет. |
| `service/EditablePageService.java` | `getBySlug` кидает `NotFoundException` — advice превращает её в `404` с ProblemDetail. `getAll` отдаёт постраничный список в общей обёртке `PageResponseDto`. `update` — самое поучительное место модуля. Сущность, прочитанная внутри `@Transactional`, остаётся managed, и на коммите Hibernate сам сравнивает её с исходным снимком и выпускает `UPDATE` (dirty checking) — **ради самого сохранения `save()` здесь не нужен**. `saveAndFlush` стоит ради второй половины имени: flush выполняется **до** сборки DTO, поэтому `@PreUpdate` успевает проставить `updatedAt`, и в ответ уходит та же дата, что легла в БД (T-32). Заменить его на `save()` — flush снова уедет на коммит, и дефект D-11 вернётся. Убрать `@Transactional` теперь не значит потерять правку — `saveAndFlush` сохранит и detached-сущность, — но чтение и запись разъедутся на две транзакции, а `merge` внутри потянет лишний SELECT: в `application.yaml` стоит `open-in-view: false`, поэтому вне транзакции сущность становится detached сразу после запроса в репозиторий. |
| `controller/EditablePageController.java` | `GET /api/public/pages/{slug}` открыт всем — под общее правило `/api/public/**` → `permitAll` в `SecurityConfig`. `GET /api/pages` и `PUT /api/pages/{slug}` закрыты `hasAnyRole('ADMIN', 'MODERATOR')`. `@PageableDefault(size = 20, sort = "id")` здесь важен сортировкой, а не размером: 20 — это и есть дефолт Spring, а вот сортировки по умолчанию нет вовсе, и порядок строк определял бы Postgres. |
| `mapper/EditablePageMapper.java` | Один `toDto`. Ни одной `@Mapping` — имена полей DTO совпадают с полями сущности, и MapStruct раскладывает всё сам. Поле `id` в DTO просто не объявлено, поэтому наружу не уезжает. |
| `dto/EditablePageRequestDto.java` | Принимаются ровно два поля — `title` и `text`. Слага в теле нет: он приходит в пути и в сущности неизменяем. `@NotBlank` и `@NotNull` работают только в паре с `@Valid` в контроллере, без неё это декорация. На `text` стоит `@NotNull`, а не `@NotBlank`: пустой текст допустим — именно с ним разделы и заводятся сидом. |
| `dto/EditablePageResponseDto.java` | Слаг, заголовок, текст и обе даты. Адресация разделов идёт по слагу, поэтому `id` наружу не нужен. |

До T-32 `update` собирал ответ **до** flush: `@PreUpdate` проставлял `updatedAt` уже
на коммите, поэтому в теле возвращалась прежняя дата, а в БД оказывалась новая
(дефект D-11). Теперь `EditablePageIntegrationTest` сверяет дату из ответа с датой
из БД с точностью до миллисекунды — точнее сравнивать нельзя, `timestamptz` в Postgres
хранит микросекунды, а `OffsetDateTime.now()` в JVM может дать наносекунды.

### Ресурсы

| Файл | Что делает |
|---|---|
| `application.yaml` | Настройки. Ключевое — `ddl-auto: validate` (§8) и `open-in-view: false`: вне транзакции сущность становится detached сразу после запроса в репозиторий, ленивые поля за пределами сервиса молча не подгружаются. `profiles.default: dev` — локальный запуск получает `DevDataSeeder`, прод обязан явно задать `prod`. Здесь же лимиты `multipart` (15 МБ) и корень файлового хранилища. `application.storage.serve-media: false` — загруженные файлы в проде отдаёт nginx, а не приложение; раздачу включает `application-dev.yaml` (T-88). `server.forward-headers-strategy: native` с `server.tomcat.remoteip.internal-proxies` берут IP клиента из `X-Forwarded-For` только от доверенного прокси — диапазона docker-сетей, откуда приходит nginx (T-86): иначе лимит входа по IP видел бы один адрес на всех, а заголовок, подставленный самим клиентом, открывал бы новое ведро на каждую попытку. В `application-dev.yaml` закомментирован `logging.level.org.springframework.security: DEBUG` — **его стоит включать при разборе проблем с Security**, он печатает всю цепочку фильтров. |
| `db/changelog/db.changelog-master.yaml` | Оглавление: подключает 32 changeset-файла (001–032) по порядку; таблица ниже разбирает первые восемь, остальные описаны в бэклоге по тикетам. Liquibase идёт строго по этому списку и запоминает выполненное в служебной таблице `databasechangelog` — уже применённый файл нельзя переименовать или поправить задним числом, изменение оформляется новым changeset-файлом. |
| `changesets/001-create-users-table.yml` | Таблица `users_user`. |
| `changesets/002-create-news-table.yml` | Таблица `news_post` + FK `fk_news_author` на `users_user(id)`. |
| `changesets/003-create-teacher-table.yml` | Таблица `employee_teacher` + FK `fk_teacher_user`, `user_id` уникален (это и есть OneToOne на уровне БД). |
| `changesets/004-widen-news-post-type.yml` | `post_type` расширен с `VARCHAR(12)` до `VARCHAR(20)`: строка `announcements` — 13 символов, и любая попытка создать анонс падала на уровне БД. |
| `changesets/005-add-news-index.yml` | Индекс `idx_news_display_created_at` под запрос главной: `WHERE display = true ORDER BY created_at DESC`. |
| `changesets/006-add-news-author-fk-index.yml` | Индекс `idx_news_author_id`. Postgres создаёт индекс под уникальные ограничения, но **не под внешние ключи** — без него JOIN за автором и удаление пользователя сканировали бы всю таблицу новостей. |
| `changesets/007-create-editable-page.yml` | Таблица `editable_pages_editablepage`; `page` уникален (`uq_editable_page_page`), `title` намеренно nullable — в строках, перенесённых со старого портала, он пуст. |
| `changesets/008-seed-editable-pages.yml` | Сид тринадцати разделов. Данные справочные, а не тестовые, поэтому едут changeset-файлом, а не `DevDataSeeder`: тот работает только в профиле dev, и на проде публичные ручки страниц отвечали бы `404`. |

⚠️ `rollback` прописан руками там, где Liquibase не выводит его сам: для `createTable`
и `createIndex` откат генерируется автоматически, а для `modifyDataType` (004)
и произвольного `sql` (008) — нет, и без явного блока шаг стал бы необратимым.

### Тесты (4 из 62 файлов)

| Файл | Что делает |
|---|---|
| `AbstractIntegrationTest.java` | База для всех интеграционных тестов. Поднимает **настоящий PostgreSQL в Docker** (Testcontainers), `@DynamicPropertySource` подсовывает Spring его координаты, тестовый JWT-секрет и временный каталог хранилища. Каталог — одна константа на всю иерархию: путь входит в ключ кэша контекста Spring, и свой путь в каждом классе поднимал бы контекст заново. `@ActiveProfiles("test")` не даёт сработать `DevDataSeeder`. `@BeforeEach` одним `TRUNCATE … RESTART IDENTITY CASCADE` чистит таблицы, которые наполняют тесты, — от `users_user` и `refresh_token` до публикаций, кэша Scholar и календаря (полный список — в `cleanDatabase`); это изоляция тестов друг от друга; `editable_pages_editablepage` в списке нет намеренно, её наполняет Liquibase-сид, и TRUNCATE снёс бы справочные данные на весь прогон. Хелперы `createUser` и `login` дают пользователя с нужными ролями и токен через настоящий `POST /login`. |
| `AuthIntegrationTest.java` | Четыре случая логина: верный пароль → `200` и непустой токен; неверный → `401` с ProblemDetail; пустые поля → `400` (это `@Valid` на `LoginRequest`, до аутентификации); заблокированный пользователь (`is_active = false`) → `401`. Последний проверяет, что `SecurityUser.isEnabled()` действительно читается Security. |
| `NewsIntegrationTest.java` | Самый большой тест проекта, около тысячи строк. Матрица доступа: админ и модератор создают новость → запись в БД с правильным автором, обычный юзер → **403 и в БД пусто**, аноним → `401`. Контракт: `201` с заголовком `Location`, форма страницы, срез по `page` и `size`, `400` на неизвестное поле сортировки. Публичные ручки отдают только `display = true`, скрытая новость по id — `404`. Отдельный блок — санитизация: `<script>` и `onerror` вырезаются, форматирование и относительные картинки остаются. |
| `UserIntegrationTest.java` | Профиль по валидному токену, пять случаев смены пароля: успех, неверный старый → `400`, пустой новый → `400` со списком полей, слишком короткий → `400`, длиннее 72 байт → `400` (D-16) — и правка профиля (T-33). Токен собирается напрямую через `jwtService`, а не через `POST /login`: тест намеренно **обходит логин** и проверяет фильтр и сам эндпоинт. Пароль в базу кладётся хешем — `matches()` на сырой строке всегда даст false. |

Остальные файлы `src/test` не разобраны — полный список даст сам каталог
(`TestRole` — не тест, а общий для тестов enum ролей); ориентиры по свежим
классам — в бэклоге, в записях соответствующих тикетов.

---

### module/schedule (27 файлов и общий клиент из `common/client`)

Расписание преподавателя, T-39…T-42 и T-47, плюс расписание экзаменов, T-48.
В модуле живут две независимые ветки: пары и экзамены. Документы у них разные, PDF разные,
таблицы разные; общего — преподаватель, микросервис разбора и правило «импорт заменяет
целиком». PDF кафедры разбирает не Java, а отдельный
Python-микросервис `schedule-service/` — решение зафиксировано в ARCHITECTURE §8: готовый
парсер на `pdfplumber` уже существовал, переписывать его на Java значило бы переписывать
и его отладку на реальных файлах. Java-сторона отвечает за приём файла, пересылку,
проверку ответа и хранение.

| Файл | Что делает |
|---|---|
| `entity/Schedule.java` | Одно расписание на преподавателя, таблица `schedule_schedule` — имя из Django, иначе перенос данных `pg_dump`-ом невозможен. Коллекция пар — `LinkedHashSet` с `@OrderBy`, а не `List`: два `List` в одном join-запросе дают `MultipleBagFetchException`. |
| `entity/ScheduleLesson.java` | Пара: день недели, номер пары, группа, дисциплина, вид занятия, аудитория, подгруппа. Колонка `group` экранирована кавычками — слово зарезервировано, и без них падает первая же вставка, а `ddl-auto: validate` этого не ловит. |
| `entity/ScheduleLessonDate.java` | Даты проведения в формате `ДД.ММ` без года — как в оригинале. Одиночная дата пишется с `end_date = null`, флаг `alternatively_period` означает «через неделю». |
| `repository/ScheduleRepository.java` | `findByTeacherId` и `findAllBy` с `@EntityGraph` на преподавателя, пары и даты — иначе сводная выборка даёт запрос на каждое расписание. `findWithLockByTeacherId` берёт `PESSIMISTIC_WRITE`: без него два одновременных импорта одному преподавателю падали с `StaleStateException`. |
| `client/ScheduleServiceClient.java` | Тонкая обёртка над общим `ParsingServiceClient`, два метода: `/parse` для пар и `/parse-exams` для экзаменов. Различаются они только путём и типом ответа. |
| `common/client/ParsingServiceClient.java` | Общая половина клиентов к микросервису: у ведомостей своя обёртка `GradeSheetParseClient` поверх того же класса, поэтому обработка ошибок у всех трёх ручек одна по построению. `parse` шлёт multipart и разводит ошибки по тому, кто чинит: `422` от сервиса становится `400` с его текстом, `413` — `400` со своим текстом «файл слишком велик», обрыв связи и всё прочее — `503`. |
| `common/client/ScheduleServiceClientConfig.java` | Транспорт вынесен в бин `RestClient`, общий для обеих обёрток, чтобы его можно было подменить в тестах. Версия HTTP закреплена на 1.1: JDK-клиент по умолчанию просит переход на HTTP/2, а uvicorn его не понимает и рвёт запрос. |
| `service/ScheduleImportService.java` | Оркестрация обоих импортов: файл уходит в микросервис **вне** транзакции — иначе соединение с базой занято весь HTTP-вызов, до 30 секунд. Проверка файла общая (`requireUsable`), чтобы предел в 5 МБ не разъехался между двумя ручками. |
| `service/ScheduleService.java` | Замена расписания целиком, чтение одного и сводное, список ссылок на экзамены. Пустой разбор отклоняется `400`: восстановить стёртое нечем, ручки удаления в API нет. |
| `controller/ScheduleController.java` | Семь ручек: два импорта для модератора (пары и экзамены) и пять публичных чтений — расписание одного преподавателя, сводное с повторяемым `?teacherId=`, экзамены одного, сводные экзамены с `?teacherId=` и `?group=`, ссылки на PDF экзаменов с `?type=`. |
| `mapper/ScheduleMapper.java` | Три перегрузки `toDto` — по `Schedule`, `ExamSchedule` и `Exam`, — плюс `toExamFilesDto` для строки со ссылками на PDF. ФИО собирает `common/FullName`, общий на три модуля. |
| `dto/ParsedScheduleDto.java`, `ParsedLessonDto.java`, `ParsedLessonDateDto.java` | Контракт ответа микросервиса — отдельные DTO, не сущности: чужая схема не должна протекать в модель. |
| `dto/ScheduleResponseDto.java`, `ScheduleLessonResponseDto.java`, `ScheduleLessonDateResponseDto.java` | Одна схема ответа на импорт, чтение одного и сводную выборку. `teacherName` лежит в корне, чтобы фронт не ходил за списком ППС ради подписи. Имени импортированного файла в схеме нет: колонка в базе есть, но две из трёх ручек публичные, и имя файла с машины модератора уходило бы анониму — в оригинале его тоже не отдавали (T-54c). |
| `entity/ExamSchedule.java` | Одно расписание экзаменов на преподавателя, таблица `schedule_examschedule`. Устроено как `Schedule`: `teacher_id` уникален, коллекция с `orphanRemoval` — импорт заменяет целиком. Django-схемы здесь нет, экзамены в оригинале были только файлом. |
| `entity/Exam.java` | Экзамен: дата, время начала и конца, группа, дисциплина, аудитория. Дата и время — `LocalDate` и `LocalTime`, а не строки: год в документе экзаменов есть, в отличие от расписания пар. Дня недели нет — он выводится из даты, хранимая копия могла бы с ней разойтись. Колонка `group` экранирована так же, как у пары. |
| `entity/Consultation.java` | `@Embeddable`: три колонки консультации лежат в строке экзамена. Отдельная таблица не нужна — консультация ровно 0..1 на экзамен и отдельно не запрашивается. Hibernate отдаёт `null` вместо объекта, когда все три колонки пусты, — это ровно `"consultation": null` из ответа парсера. Целостность держит CHECK `ck_exam_consultation_all_or_none`. |
| `repository/ExamScheduleRepository.java` | То же, что у пар: `@EntityGraph` на преподавателя и экзамены, `findWithLockByTeacherId` с `PESSIMISTIC_WRITE` против одновременных импортов. |
| `service/ExamScheduleService.java` | Замена расписания экзаменов целиком, чтение одного и сводное с фильтром по группе. Разбирает ответ микросервиса: `"2025-05-14"` и `"08:30"` превращаются в типы, непонятное даёт `503`, а не 500. Фильтр по группе режет строку по запятой и сравнивает коды по отдельности — у экзамена может стоять несколько групп. Фильтруется DTO, а не коллекция сущности: правка `getExams()` в транзакции чтения означала бы `DELETE` от dirty checking. |
| `dto/ParsedExamsDto.java`, `ParsedExamDto.java`, `ParsedConsultationDto.java` | Контракт ответа `/parse-exams`. `weekDay` в контракте есть, но никуда не сохраняется — поле оставлено, чтобы DTO повторял ответ сервиса один в один. |
| `dto/ExamScheduleResponseDto.java`, `ExamResponseDto.java`, `ConsultationResponseDto.java` | Одна схема на импорт и оба публичных чтения. `consultation` может быть `null`; дня недели в схеме нет. |
| `dto/ExamScheduleFilesResponseDto.java` | Не разобранные экзамены, а строка со ссылками на PDF из карточки ППС (T-47). Имя с `Files` появилось в разборе именований после T-48e: до него оно называлось `ExamScheduleResponseDto` и путалось с разобранными экзаменами. |
| `enums/…` | Тип экзаменов (`GRADUATION` / `NON_GRADUATION`) лежит в `module/staff/enums` — он описывает поля карточки ППС, и обратная зависимость сломала бы границы модулей. |

### module/students (13 файлов)

Аспирантура, T-49. Модуль закрывает сразу два пункта матрицы паритета: 14 (аспирантура)
и 13 (студенты). Отдельной страницы студентов в старом портале нет — приложение `guidance`
там без единой вьюхи и без роутов, — поэтому `Student` живёт здесь как справочник,
своей ручки у него нет, и заводится он вложенно вместе с записью аспирантуры.

| Файл | Что делает |
|---|---|
| `entity/Student.java` | ФИО, группа, уровень образования, научная специальность, тема ВКР, год поступления. Таблица `guidance_student` — имя из Django. Колонка `group` снова экранирована, как в расписании. `educationLevel` — `EnumType.STRING`: порядковый номер привязал бы данные к порядку констант в файле. |
| `entity/Postgraduate.java` | Связка «аспирант ↔ руководитель», обе ссылки необязательные и с `ON DELETE SET NULL`: удаление карточки ППС обнуляет руководителя, а не роняет запись. Собственных полей у сущности нет — это наследство схемы оригинала, и меняем мы его не по вкусу, а по необходимости переноса данных. |
| `enums/EducationLevel.java` | Четыре кода закрытого словаря. В базе Django на этих местах лежат русские строки, поэтому перенос данных потребует явного маппинга. |
| `repository/PostgraduateRepository.java` | Два метода, оба с `@EntityGraph` на студента и руководителя: `findWithDetailsById` для одной записи и JPQL-запрос `search(q, teacherId, speciality)`. Необязательные фильтры записаны как `:param is null or …`, а `q` ищет подстроку сразу по полям студента и ФИО руководителя (T-78). Без графа список из сорока записей даёт восемьдесят один запрос. |
| `repository/StudentRepository.java` | Пустой `JpaRepository`: студент сохраняется явно, а не каскадом от записи — каскад на `@ManyToOne` тянет `MERGE` и начинает молча переписывать чужую строку. |
| `service/PostgraduateService.java` | Выборка одним запросом `search` со строкой поиска, экранированной под `like`, чтение одной записи, создание и правка одной транзакцией, удаление записи вместе со студентом. Проверка «состоять в аспирантуре может только аспирант» стоит и на создании, и на правке — в оригинале её на правке не было, и сменой уровня запись портилась молча. |
| `controller/PostgraduateController.java` | Публичный список с поиском `?q=` (T-78) и фильтрами `?teacherId=` и `?speciality=`; для модератора — `GET /api/postgraduates/{id}` и CRUD. |
| `mapper/PostgraduateMapper.java` | Плоский ответ вместо вложенных объектов оригинала: там незаполненный руководитель подменялся строкой «Не назначено», а год поступления становился строкой «Не назначен» — тип поля плавал в зависимости от данных. |
| `dto/PostgraduateResponseDto.java`, `PostgraduateRequestDto.java`, `StudentRequestDto.java` | Одна схема на список и на запись; данные студента вложены в тело запроса, руководитель — идентификатором. |
| `dto/PostgraduateDetailsResponseDto.java`, `StudentResponseDto.java` | Ответ `GET /api/postgraduates/{id}` в той же раскладке, что и тело запроса: студент — вложенным `StudentResponseDto`, руководитель — `teacherId`. |

### module/publications (описано 25 из 26 файлов)

Научные публикации с тегами, T-50. Теги — рубрикатор для фильтра: отдельная таблица
нужна, чтобы набор тем оставался конечным и одинаково написанным, иначе фильтр
разъезжается на «Машинное обучение» и «машинное обучение».

| Файл | Что делает |
|---|---|
| `entity/ScientificPublication.java` | Название, авторы, описание, ссылка, PDF, год, источник, страницы, том и ISBN. Авторы — `jsonb`-массив (`@JdbcTypeCode(SqlTypes.JSON)`), как в Django: своя таблица авторов сделала бы перенос данных невозможным. Поле `file` — ключ в хранилище, а не base64: хранение PDF строкой в колонке значится в списке «не переносить» MIGRATION §7. |
| `entity/Tag.java` | Имя с уникальным ограничением в схеме — параллельные запросы обходят проверку `exists`, и тогда срабатывает база, а advice превращает это в `409`. С T-63 уникальность в схеме регистронезависимая: индекс `uq_tag_name_lower` по `lower(name)`. |
| `repository/PublicationRepository.java` | Нативный запрос с тремя необязательными фильтрами: восемь derived-методов на три независимых фильтра писать не стоит. Фильтр по автору — `p.author::text ilike`, повторяет `author__icontains` оригинала. `findDistinctAuthors` разворачивает `jsonb` через `lateral jsonb_array_elements_text`. |
| `repository/TagRepository.java` | Поиск и проверка имени без учёта регистра, список с сортировкой. |
| `service/PublicationService.java` | Выборка, CRUD, проверка ключа файла по разделу и уборка старого PDF после коммита. Теги догружаются вторым запросом по списку id: `@EntityGraph` к нативному запросу не применяется, а Hibernate отдаёт те же объекты из контекста, и обращение к `getTags()` в базу уже не идёт. |
| `service/TagService.java` | Список, создание с обрезкой пробелов и проверкой дубля, переименование (T-57), удаление. |
| `service/PublicationFileUsageProbe.java` | Отвечает ночной зачистке, занят ли PDF: без него раздел `publications` в списке подметаемых удалял бы привязанные файлы. |
| `controller/PublicationController.java` | Публичный список с `?tagId=`, `?author=`, `?year=`, одиночная карточка, список авторов для фильтра и CRUD для модератора. |
| `controller/TagController.java` | Справочник наружу, создание, переименование (T-57) и удаление модератору. |
| `mapper/PublicationMapper.java`, `TagMapper.java` | Адрес файла собирает `FileStorage`, теги превращаются в список DTO. |
| `dto/PublicationRequestDto.java` | Ссылка проверяется тем же `@SafeUrl`, что и расписание экзаменов: поле уезжает в `href` на публичной странице. |
| `dto/PublicationResponseDto.java`, `TagDto.java`, `TagRequestDto.java` | Ключ файла отдаётся рядом с адресом — форма правки возвращает его обратно. |
| `client/SerperScholarClient.java` | Единственный поход во внешний мир в этом модуле, T-73. `POST /scholar` в Serper.dev, ключ в заголовке `X-API-KEY`, тело — record `SerperScholarRequest`. Номер страницы сдвигается на единицу: у поставщика счёт с единицы, у всех наших списков с нуля. Тело ошибки не разбирается вовсе — на таймаут приходит обычный текст, на плохой ключ JSON, — наружу летит одно исключение `ScholarUnavailableException`, которое обработчик превращает в `503`. Пустой ключ отсекается до сети: приложение обязано стартовать без него. |
| `client/SerperScholarItem.java`, `SerperScholarResponse.java`, `SerperScholarRequest.java` | Формат чужого сервиса. `year` и `citedBy` объявлены `Integer`, а не `int`: этих ключей у части записей нет, и примитив не принял бы пустоту. Незнакомые поля ответа игнорируются — поставщик добавляет их без предупреждения. |
| `client/SerperClientConfig.java` | Отдельный бин `RestClient` с базовым адресом и таймаутами. Read-timeout в 30 с не с потолка: живые замеры давали ответы до 22 с. Метод бина публичный, иначе транспортный тест из соседнего пакета его не видит. |
| `entity/ScholarSearchCache.java` | Строка кэша: нормализованный запрос, страница, ответ в `jsonb` и время получения. Уникальная пара «запрос и страница» в схеме закрывает гонку двух одинаковых поисков — второй получит ошибку ограничения, а не положит вторую строку. |
| `service/ScholarSearchService.java` | Нормализация запроса, проверки на входе, решение «база или сеть», запись свежего ответа. Не помечен `@Transactional` намеренно: внутри сетевой вызов, и держать транзакцию все 30 с ожидания нельзя — тот же приём, что в `ScheduleImportService`. Без приведения к нижнему регистру «Чеканин» и «чеканин» стали бы двумя строками и двумя потраченными кредитами. |
| `controller/ScholarSearchController.java` | `GET /api/publications/scholar` администратору и модератору. Отдельный контроллер, а не метод в `PublicationController`: тот про CRUD своей базы, этот про поиск во внешнем сервисе. |
| `dto/ScholarSearchItemDto.java`, `mapper/ScholarSearchMapper.java` | Наружу уезжает свой DTO, а не класс из `client`: формат поставщика может смениться вместе с поставщиком, контракт с фронтом от этого меняться не должен. |

### module/events (10 файлов)

Календарь событий, T-53. Событие принадлежит владельцу и назначено участникам — две
связи с `User`, и обе нужны выборке «моё или мне назначено». Модуль закрыт ролью:
наружу, в публичную зону, из него не выходит ничего.

| Файл | Что делает |
|---|---|
| `entity/UserEvent.java` | Название, описание, начало и конец, флаг «весь день», цвет, статус и частота напоминаний. Владелец — `@ManyToOne` на `users_user`, назначенные — `@ManyToMany` через `events_userevent_assigned_users`. `nextNotificationAt` и `startNotified` — колонки планировщика напоминаний, снятого решением T-71 (ARCHITECTURE §8, пункт 14), код модуля их не трогает; в оригинале первая объявлена `auto_now=True` и затиралась при каждом сохранении, из-за чего напоминание не срабатывало никогда. |
| `enums/EventStatus.java`, `enums/NotificationFrequency.java` | `@Enumerated(EnumType.STRING)`: в базе лежит имя константы, а не порядковый номер — вставка новой константы в середину перечисления иначе переименовала бы задним числом уже сохранённые строки. |
| `repository/UserEventRepository.java` | `findVisibleTo` — `left join` по таблице связи с `distinct` и отдельным `countQuery`: без `distinct` лимит страницы съедают дубли одного события, и соседние на страницу не помещаются. `findWithDetailsById` и `findWithDetailsByIdIn` с `@EntityGraph` догружают владельца и назначенных — второй прогревает контекст под список, как теги у публикаций. |
| `service/UserEventService.java` | Выборка, CRUD, проверка видимости и дат. Владелец берётся из `SecurityContext`, а не из тела запроса. Назначенные разрешаются через `UserService` — публичную границу чужого модуля, репозиторий пользователей модулю недоступен. Чужое событие даёт `404`, а не `403`. |
| `controller/UserEventController.java` | Пять ручек под `@PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")`. Фильтр `?status=` объявлен параметром-enum'ом, поэтому значение вне словаря Spring отбивает `400` до входа в метод, а пустое считает отсутствием фильтра. |
| `mapper/UserEventMapper.java` | Владелец и назначенные превращаются в `EventUserDto`. При записи владелец, назначенные и обе колонки планировщика помечены `ignore` — их выставляет сервис, а не тело запроса. |
| `dto/UserEventRequestDto.java` | Цвет проверяется `@Pattern("^#[0-9a-fA-F]{6}$")`. `status`, `allDay` и `notificationFrequency` — объекты с `@NotNull`, а не примитивы: тело без поля должно давать `400`, а не тихо выставлять дефолт. |
| `dto/UserEventResponseDto.java`, `dto/EventUserDto.java` | Владелец и назначенные отдаются объектами с ФИО, а не голыми id, как в старом портале: иначе календарю нужен отдельный запрос за списком учёток. Логина в них нет: раздел открыт любому преподавателю, а список учёток закрыт админом, и `username` в ответе означал бы, что перебор `assignedUserIds` выгружает логины в обход этой проверки (T-54b). |

## 8. «Магия» фреймворков

**Lombok.** Генерация boilerplate при компиляции. Важнейшая аннотация —
**`@RequiredArgsConstructor`**: генерит конструктор из всех `final` полей, а Spring, видя
единственный конструктор, внедряет в него зависимости. Поэтому сервисы выглядят так:

```java
@Service
@RequiredArgsConstructor
public class NewsService {
    private final NewsRepository newsRepository;   // ← Spring подставит сам
    private final NewsMapper newsMapper;
}
```

**JPA / Hibernate.** `@Entity` + `@Table(name="news_post")` — класс ↔ таблица.
`fetch = LAZY` — связанный объект грузится не сразу, а при первом обращении к полю.
Отсюда растут N+1 и `LazyInitializationException` — две главные боли JPA.

**Liquibase — кто хозяин схемы.** В `application.yaml` стоит `ddl-auto: validate`: Hibernate
**не создаёт и не меняет таблицы**, только сверяет их с сущностями при старте и падает при
расхождении. Схему создаёт Liquibase. Практически: **новое поле в Entity требует нового
changeset**, иначе приложение не стартует. Liquibase помнит применённое в служебной таблице
`databasechangelog`. Правило: применённый changeset **не редактируют** — добавляют новый.

**MapStruct.** Интерфейс с `@Mapper(componentModel="spring")` — реализацию (`NewsMapperImpl`)
генерит annotation processor при компиляции в `build/generated/`. Если IDE ругается
«не найден бин NewsMapper» — достаточно пересобрать проект.

**Testcontainers.** Не H2 и не моки — настоящая БД в контейнере на время тестов. Поэтому тесты
ловят реальные ошибки схемы, FK и SQL-диалекта, но требуют запущенного Docker.

---

## 9. Фронтенд — честная картина

> Раздел переписан 2026-08-26, дополнен 2026-08-27 (F-13, F-14), сверен 2026-09-11,
> пересмотрен целиком 2026-11-17 (D-F13): до этого «что сделано» стояло
> на F-14/F-15, а админка значилась недостроенной.
>
> Здесь описано устройство фронта и решения, на которых он стоит, и где он
> находится в целом. Потикетный учёт — страницы, разделы админки, тесты,
> долги — раздел не ведёт: это меняется быстрее документа, и источник правды —
> [FRONTEND_BACKLOG.md](FRONTEND_BACKLOG.md). Числа ниже — на день правки.

Публичные разделы, личный кабинет и админка реализованы по матрице паритета.
Неизвестный публичный адрес открывает страницу 404 внутри общего лейаута.
Разделы админки открываются по роли, их код подгружается при входе в раздел.

### Что уже сделано

| Кусок | Состояние |
|---|---|
| Каркас | Горизонтальный лейаут действующего портала: шапка, меню с выпадающими разделами, мобильная панель ниже 992px, подвал. Вертикальный сайдбар из шаблона Espire выброшен — портал работает на `layoutType: 'horizontal'`, и вертикальное меню в нём не используется. |
| API-клиент | Один экземпляр axios: `baseURL` из `.env`, `Authorization: Bearer`, `withCredentials` ради refresh-cookie, разбор `application/problem+json` в единый `ApiError` (включая словарь `errors` и `Retry-After` у `429`). На 401 — один обмен refresh-cookie на новый токен и повтор запроса; на форму входа уводит только 401 от самого `refresh` (F-15). Обмен идёт по одному на все запросы сразу: пять параллельных 401 делают один `refresh`, а не пять — второй предъявил бы уже обменянный токен, и бэкенд счёл бы это кражей. Ответ намеренно **не** разворачивается до `data`: из него нужен заголовок `Location` при создании новости. |
| Типы контракта | Доменные модели перенесены из Angular-оригинала и приведены к Spring: `Page<T>` со счётом страниц с нуля, профиль с `id` и `superuser` вместо джанговских `pk` и `isSuperuser`. Классы превращены в `type` — инстансы классов ломают structural sharing в TanStack Query. |
| Аутентификация | Вход на `POST /api/users/auth/login`, профиль из `GET /api/users/profile` через `useQuery(['profile'])`, форма на react-hook-form + zod. Access-токен живёт **в памяти вкладки** — в `localStorage` его видит любой скрипт страницы, а XSS уносит сессию целиком; после перезагрузки токен возвращается обменом httpOnly-cookie (F-15). В хранилище остаётся один признак сессии: без него пришлось бы дёргать `refresh` на каждой загрузке публичной страницы. Сессия реактивна (`useSyncExternalStore`): вход и выход видны шапке сразу, а выход в одной вкладке разлогинивает соседние. Превышение лимита попыток входа показывает на форме обратный отсчёт из `Retry-After`. |
| Выход | `POST /api/users/auth/logout` гасит цепочку refresh-токенов на сервере и стирает cookie, локально забывается токен и чистится кэш. Ответа не ждём: обрыв связи не должен оставлять пользователя в интерфейсе, из которого запрошен выход. До T-30 отзыва не существовало вовсе (D-03), и выход был только локальным. |
| Роли | `moderator` и `superuser` из профиля включают в меню профиля пункт «Админ-панель». Раздел `/admin` закрыт `RoleRoute` на уровне модератора, а разделы строже (учётные записи) — вторым `RoleRoute` на уровне администратора. |
| Новости | Лента `/about/news` с постраничной навигацией и статья `/about/news/:id` (F-14). Сущность `entities/news` — чтение, ключи кэша, карточка; в `shared/ui` — пагинатор и блок состояний, потому что тем же списком приходят преподаватели, конференции и достижения. Номер страницы живёт в адресе (`?page=3`), счёт в адресе с единицы, а в запросе с нуля — Spring считает страницы с нуля, и пересчёт сделан ровно в одном месте. Переход из ленты в статью не делает запроса: списочная и детальная ручки отдают один DTO, и запись подсаживается из кэша списка. `content` рисуется через `dangerouslySetInnerHTML` — границей санитизации выбран бэкенд (T-21), разбор решения в шапке `NewsArticle.tsx`. |
| Научные публикации | Каталог с фильтрами в адресе, детальная карточка с PDF и раздел на карточке ППС. Модератор и администратор управляют публикациями и тегами и ищут заготовки через Google Scholar. Результат поиска открывает форму новой публикации. Фаза 4, F-61…F-63. |
| Тесты | **Vitest** + Testing Library + jsdom; конфиг общий с Vite, поэтому алиасы FSD и React Compiler описаны один раз, а не дважды. Запросы в тестах перехватывает **MSW** — тем же набором хендлеров, что и браузер под флагом `VITE_ENABLE_MOCKS`. Проверки лежат рядом с кодом (`*.test.ts(x)`) — у страниц, общих компонентов `shared/ui` и API-клиента; покрытие и его пробелы ведёт D-F9 бэклога фронта. Моки нужны прежде всего для состояний, до которых на живом бэкенде не добраться: пустой список, `500`, страница за пределами данных. Линт, тесты и сборку гоняет CI на каждый PR — `.github/workflows/frontend.yml`. |
| Публичные разделы | Новости и объявления, преподаватели и УВП с полной карточкой ППС, конференции, достижения, аспирантура, история кафедры, контакты, благодарности, редактируемые разделы (направления, документы, учебные планы, ВКР, практики) и главная из двух редактируемых блоков вокруг ленты. Списки — постранично, номер страницы и поиск в адресе. |
| Rich-text и Markdown | Две разные ветки, и их не путают. `content` новостей, конференций, достижений и образование/квалификация ППС — **HTML**: чистит бэкенд (`Jsoup.clean` по `Safelist.relaxed()`), фронт показывает через `RichText` и правит редактором на TipTap, схема которого подогнана под тот же белый список. Текст редактируемого раздела — **исходник Markdown**, бэкенд его не санитизирует, рендер `react-markdown` без `rehype-raw`. |
| Админка | Девять разделов: новости, конференции, достижения, преподаватели (с архивом и импортом PDF расписаний), УВП, аспирантура, дисциплины, разделы сайта, учётные записи. Короткие формы — панелью поверх таблицы, длинные (карточка ППС, раздел сайта, запись аспирантуры) — своей страницей с адресом. Отказы сервера раскладываются по полям из словаря `errors`, остальное — баннером. Картинки (обложки, фото, картинки внутри текста) уходят в `POST /api/files` своим разделом хранилища и возвращают ключ. |
| Расписания | Расписание преподавателя на его карточке, сводное расписание и расписание экзаменов (фаза 2); загрузка PDF — в админке у карточки. |
| Личный кабинет и календарь | `/corp/personal` — профиль и своя карточка ППС с правкой на месте, смена пароля; `/corp/calendar` — календарь событий на FullCalendar для суперпользователя и преподавателя: месяц, неделя, день, список, создание, правка и удаление с назначенными из справочника (фаза 3). |
| Бандл | Основной кусок — 1 219 КБ (367 КБ gzip). Отдельными кусками грузятся только два: редактор TipTap (133 КБ gzip) и календарь (74 КБ gzip) — публичному посетителю они не нужны ни при каких условиях. Остальное — долг D-F6. |

Фронтенд-изменения проверяем на локальном стенде с живым бэкендом и
`VITE_ENABLE_MOCKS=false`. В записи тикета указываем пройденные сценарии и
конкретные препятствия, если часть проверки осталась открытой. Для проверки
закрытых разделов вход выполняет владелец сессии.

После каждого пуша фронтенд-ветки агент оставляет в чате заголовок PR
в `dev` и готовый к вставке Markdown, даже если пользователь попросил только
запушить. Заголовок пишется по-русски, с типом из `docs/GIT.md` и номером
тикета. Перед составлением описания сверяемся с предыдущими фронтенд-PR
(например, #340, #341, #344) и шаблоном `.github/pull_request_template.md`.
Сохраняем три заголовка и их порядок:

- **Что сделано** — краткий абзац об изменении и его цели. Если ветка
  отведена от другой рабочей ветки, указываем от какой.
- **Как проверить** — воспроизводимые шаги в интерфейсе, команды и
  фактические результаты, включая проверку на живом стенде.
- **Перед мержем** — четыре пункта чеклиста шаблона. Для фронтенда
  состояние тикета отражаем в `docs/FRONTEND_BACKLOG.md`. Отмечаем
  выполненное и поясняем пункты, которые не применимы.

Проверено на живом бэкенде: вход тремя тестовыми учётками (админ, обычный
пользователь, преподаватель), неверный пароль, битый токен, перезагрузка
страницы, возврат на страницу, с которой увели.

Дальше — как проверялись первые куски, F-13…F-15. Проверка следующих записана
в их тикетах бэклога строкой «Проверено».

Отдельно проверена работа с двумя токенами (F-15, 2026-08-28). Главное:
access-токен, истёкший по своему пятнадцатиминутному сроку, меняется
незаметно — `401`, обмен, повтор запроса, и страница открывается, как будто
ничего не было. Остальное: перезагрузка страницы восстанавливает сессию
обменом cookie; пять параллельных запросов
с негодным токеном делают **один** `refresh` и повторяются все пять; погашенная
на сервере сессия уводит на форму входа и после входа возвращает на ту же
страницу; выход отвечает `204` и стирает cookie; выход в одной вкладке
разлогинивает соседнюю без перезагрузки; шестая попытка входа за минуту
показывает отсчёт из `Retry-After` и блокирует кнопку. Гость при этом
не делает ни одного запроса к API.

Новости проверены дважды. На **заглушке контракта** — то, для чего нужен объём
данных: скелет, лента из 137 записей, многоточия пагинатора по краям и в середине,
перелистывание с прошлой страницей на экране, пустой список, обрыв связи и повтор,
обложка и картинка внутри текста, мобильная раскладка. На **живом Spring** — то,
что важно сверить с настоящим контрактом: лента, статья, переход из ленты без
единого запроса, `404`, нечисловой `id`, страница за пределами данных.
Расхождений не найдено.

Отдельно код сверен с контрактом из `origin/dev` — тот ушёл на 72 коммита
вперёд запущенного стенда. Нашлось одно расхождение, зато ломающее: `authorName`
приходит `null`, если у автора не заполнены ни имя, ни фамилия (раньше была
пустая строка). Тип объявлял `string`, и запись такого автора роняла рендер
`TypeError`, унося с экрана весь портал. Починено; заодно у страниц новостей
появился `errorElement` — до него границы ошибок в приложении не было ни одной.

Чего на живой базе не видно: в ней две записи, обе без обложки и с простым
текстом вместо HTML, поэтому пагинатор, превью и форматирование rich-text
подтверждены только на заглушке. Хранилище локального контейнера вдобавок
смотрит в `/tmp/media` без тома — картинки в нём не переживают пересоздание;
`docker-compose.prod.yml` монтирует `media_data` в `/app/media` как надо.

### Стек

Отметки даты и времени выводятся по Москве. Календарь использует московский
день при отрисовке, запросе диапазона и сохранении формы. Расписание определяет
сегодняшний день по Москве, а часы занятий, экзаменов и конференций берёт
из данных без пересчёта.

React 19 и TypeScript 6, сборка Vite 8, роутер React Router 8 в режиме
data router (`createBrowserRouter`). Серверное состояние — TanStack Query 5
поверх axios; состояние интерфейса — zustand (`appStore` и `toastStore`
в `shared/store`). Формы — react-hook-form с zod, стили — Tailwind 4, иконки —
lucide вместо двух иконочных шрифтов оригинала. Rich-text — TipTap 3, Markdown —
react-markdown, календарь — FullCalendar 7 вместо `angular-calendar`.

Включён **React Compiler**: ручные `memo`, `useMemo` и `useCallback` в проекте
не пишутся. Он мемоизирует сам, а при расхождении с ручной обёрткой **полностью
пропускает** компонент — то есть такая обёртка его не дополняет, а отключает.

Тема Tailwind задана в `frontend/src/index.css` через `@theme`. Директивы
`@plugin` подключают стили форм и типографику. Брейкпоинт `lg` равен 992 px.

Тесты — **Vitest** (не Jest: конфиг сборки один на всё, и второго списка
алиасов FSD у тест-раннера нет), разметка — Testing Library в jsdom, запросы
перехватывает **MSW**. Браузерный воркер MSW включается флагом
`VITE_ENABLE_MOCKS=true` и показывает те же выдуманные данные, на которых
идут тесты.

### Структура — FSD

```
frontend/src/
├── app/        роутер, провайдеры, лейауты — единственный слой, которому можно знать про всё
├── pages/      страницы роутера
├── widgets/    самостоятельные куски интерфейса: шапка, меню, подвал, лента записей
├── features/   действия пользователя: вход, смена пароля, формы админки (manage-*)
├── entities/   предметные сущности — новости, преподаватели, конференции и др. (чтение, карточка, ключи кэша)
└── shared/     api-клиент, типы контракта, конфиг, примитивы ui
```

Внутри виджета и фичи раскладка одна и та же: логика — в `model/` (хуки),
чистые функции — в `lib/`, в `ui/` **только** компоненты на пропсах, сборка —
в `index.tsx`. Компонент с собственным состоянием в `ui/` не кладётся: его
нельзя отрендерить в нужном виде для проверки.

Слои снизу вверх не импортируются, и это видно на реакции на 401: интерцептор
лежит в `shared` и не знает ни про роутер, ни про кэш запросов — что делать
с протухшей сессией, ему сообщает `app/providers/setupApi.ts`.

### Оставшиеся проверки

Для главной два Markdown-блока наполняет владелец контента через админку.
Проверки выдачи PDF через продакшен-nginx, ответа Scholar с настроенным ключом
и открытые заявки по API перечислены в [бэклоге фронтенда](FRONTEND_BACKLOG.md).

---

## 10. Известные дефекты бэкенда

Статусы обновлены 2026-08-27: D-01…D-10 закрыты в T-01…T-12, D-11 — в T-32,
D-12 — в T-34, D-13 — в T-35, D-03 — в T-30, D-14…D-16 — при сверке контракта
с кодом после T-31. Открытых дефектов не осталось.

Таблица ниже — дефекты **первичного разбора** июля. Находки сплошного аудита
2026-08-30 (T-54) в неё не заводились: они закрыты тем же коммитом, которым
найдены, и разобраны в бэклоге по проходам. Коротко, чтобы знать, что искали
и чем это кончилось: чистка rich-text распространена на `education`
и `qualification` карточки ППС, логин учётной записи убран из карточек календаря,
имя импортированного PDF — из публичного расписания, у загружаемых картинок
появился потолок в мегапикселях, а у страниц списков — в сто записей; версии
зависимостей подняты обновлением Spring Boot, закрывшим 17 уязвимых артефактов.
Второй аудит (T-58…T-65, 2026-09-02) разобран там же: родословная refresh-токенов
и потолок сессии, ведро логина по учётке и лимит загрузок, пробы занятости
для Markdown и rich-text, белые списки `sort`, регистронезависимая уникальность
тегов, ReDoS и ранний 413 в schedule-service — всё закрыто тем же заходом.

| ID | Дефект | Последствие | Статус |
|---|---|---|---|
| **D-01** | В `JwtAuthenticationFilter` вызов `extractUsername(jwt)` **без `try/catch`**. jjwt кидает `ExpiredJwtException` / `MalformedJwtException`, это не `AuthenticationException`, поэтому `ExceptionTranslationFilter` его не ловит. | Протухший токен → **HTTP 500** вместо 401. | ✅ исправлен (T-04): фильтр ловит `JwtException` и отдаёт 401 через `AuthenticationEntryPoint` |
| **D-02** | Нет ни одного `@RestControllerAdvice`. | Неверный пароль → голый **403 без тела**. | ✅ исправлен (T-03): `GlobalExceptionHandler` + `ProblemDetail` |
| **D-03** | Токен на 24 часа, refresh-токена нет, отзыва нет. | Смена пароля не инвалидирует старые токены. Противоречит ARCHITECTURE §4.5. | ✅ исправлен (T-30): access живёт 15 минут, refresh — 14 дней в httpOnly-cookie и строкой в таблице `refresh_token`; выход и повторное использование обменянного токена гасят всю цепочку сессии, смена пароля двигает `users_user.tokens_not_before` и обрывает уже выданные access-токены |
| **D-04** | `AuthController` грузит юзера из БД дважды: `authenticate()` уже вернул `Authentication` с principal внутри. | Лишний запрос к БД на каждый логин. | ✅ исправлен (T-12): principal берётся из результата `authenticate()`, один SELECT на логин |
| **D-05** | `last_login` никогда не обновляется. | Колонка есть, писать в неё некому. | ✅ исправлен (T-12): точечный `@Modifying`-UPDATE в транзакции при успешном логине |
| **D-06** | `@Transactional` не стоит нигде. | `changePassword` и `createNews` читают+пишут без транзакции. | ✅ исправлен (T-05) |
| **D-07** | Нет пагинации ни на одном списочном эндпоинте. | `/api/public/news` со временем начнёт отдавать всю таблицу. | ✅ исправлен (T-06): `Pageable` + `PageResponseDto` |
| **D-08** | Нет индексов и `rollback`-блоков в changeset'ах. | Полное сканирование таблиц; откат миграции невозможен. | ✅ исправлен (T-07): индекс под запрос новостей; явный rollback там, где Liquibase не генерирует его сам (004) |
| **D-09** | `NewsMapper.authorName` собирается без null-защиты. Уточнение: реальный симптом — строка «null Иванов» при пустом `firstName`; NPE только если `author` вовсе отсутствует. | Мусор в поле `authorName` на публичном эндпоинте. | ✅ исправлен (T-12): default-метод с фильтрацией null/blank вместо строкового `expression` |
| **D-10** | Расхождение кредов `application.yaml` ↔ `.env` ↔ `docker-compose.yml`. | Проект не стартует на чистой машине. | ✅ исправлен (T-02) |
| **D-11** | `EditablePageService.update` собирает ответ до коммита, а `updatedAt` проставляется `@PreUpdate` в момент flush. | `PUT /api/pages/{slug}` возвращает прежнюю дату правки, в БД при этом новая; клиент видит верное время только после перезапроса. | ✅ исправлен (T-32): `saveAndFlush` перед сборкой DTO — flush внутри транзакции, `@PreUpdate` отрабатывает до ответа |
| **D-12** | Пустая строка из формы сохраняется как есть: у необязательных строковых полей (`patronymic`, `phoneNumber`, `shortDescription` и т. п.) защиты от `""` нет, а `@Email` у Hibernate Validator считает `""` валидным адресом. | Ответы API отдают `""` там, где `API.md` обещает `null`; фронту нужны двойные проверки `null \|\| ""`. | ✅ исправлен (T-34): пустая и пробельная строка становится `null` в Jackson, до Bean Validation; исключение — `text` раздела, где `""` означает очистку |
| **D-13** | Ключ файла проверяется через `fileStorage.exists`, который не смотрит на раздел хранилища: `NewsService`, `ConferenceService`, `AchievementService` и `HelpersEmployeeService` примут ключ любого раздела. Правка или удаление сущности затем удаляет чужой файл. Найден на ревью T-33; для аватаров закрыт там же методом `existsInCategory`. | Модератор, вставив в обложку ключ из другого раздела, сносит картинку соседней сущности; строка в БД продолжает на неё ссылаться. | ✅ исправлен (T-35): раздел сверяется через `existsInCategory` во всех сервисах, тесты на ключ из чужого раздела есть у каждой сущности |
| **D-14** | Ответ на создание записи несёт заголовок `Location`, а ответ `429` — `Retry-After`, но `CorsConfiguration.setExposedHeaders` не вызывался. Браузер отдаёт JS только безопасный набор заголовков ответа, остальные скрывает, даже когда они пришли по сети. Вдобавок `Location` собирался через `ServletUriComponentsBuilder.fromCurrentRequest()` — абсолютным, из адреса, которым запрос вошёл в приложение. Найден при сверке `API.md` с кодом. | `API.md` обещает фронту оба заголовка, а прочитать их с другого origin нельзя: `Location` вернулся бы `null`. Абсолютный адрес за nginx указывал бы на внутренний хост контейнера. | ✅ исправлен: `Location` и `Retry-After` открыты через `setExposedHeaders`, `Location` строится относительным путём `/api/news/{id}`; оба факта закрыты тестами в `CorsIntegrationTest`, проверенными на способность падать |
| **D-15** | Фоновая уборка сирот (T-31) считает занятым только файл, на который ссылается колонка обложки или аватара. Картинка, вставленная модератором в текст новости, живёт единственной ссылкой — внутри HTML в `content`, и ни одна `FileUsageProbe` туда не смотрит. Вдобавок задача обходила и раздел `publications`, у которого владельца нет вовсе. Найден при сверке `API.md` с кодом, подтверждён тестом до правки. | Через сутки после публикации картинки в тексте новости исчезают с диска навсегда, а всё загруженное в `publications` удаляется гарантированно. Потеря данных без возможности восстановления. | ✅ исправлен: пробы новостей, конференций и достижений ищут ключ и внутри `content`; уборка ограничена разделами из `ORPHAN_CLEANUP_CATEGORIES`, раздел без владельца не подметается |
| **D-16** | `newPassword` при смене пароля ограничен только снизу (`@Size(min = 8)`). BCrypt отказывается хешировать пароль длиннее 72 байт и бросает `IllegalArgumentException`, обработчика которого нет — запрос падает в `handleUnexpected`. | Пароль из менеджера паролей или парольная фраза от 37 кириллических букв (72 байта) дают `500` вместо `400`: пароль не меняется, пользователь видит «ошибка сервера», клиентской валидацией это не предотвратить. | ✅ исправлен: констрейнт `@BcryptCompatible` считает длину в байтах UTF-8 и даёт `400` со словарём `errors`; ограничение описано в `API.md` вместе с формулой подсчёта на клиенте |

Открытые дефекты и новые находки ревью 2026-07-27 разложены на тикеты в [BACKLOG.md](BACKLOG.md).

---

## 11. Вопросы для самопроверки

Если ответа на вопрос нет — стоит вернуться к соответствующему разделу.

1. Что произойдёт, если убрать `@EnableMethodSecurity` из `SecurityConfig`?
2. Почему при невалидном токене 401 отдаёт `AuthenticationEntryPoint`, вызванный прямо из фильтра, а `GlobalExceptionHandler` для этого не годится?
3. Где физически хранится «пользователь залогинен» между фильтром и контроллером?
4. Почему `SecurityUser` — отдельный класс, а не интерфейс на `User`?
5. Что вернёт `hasRole('ROLE_ADMIN')` для админа — и почему это ловушка?
6. Зачем `ddl-auto: validate`, если есть `update`?
7. Что сделает Hibernate при `findAll()` в `NewsRepository`, если убрать `@EntityGraph`?
8. Почему `@Valid` обязателен, хотя аннотации стоят на полях DTO?
9. Почему в JWT нельзя класть пароль, если он подписан?
10. Что сломается, если у `NewsPost.author` поменять `LAZY` на `EAGER`?
