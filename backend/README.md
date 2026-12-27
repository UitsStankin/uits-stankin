# UITS Backend

Бэкенд портала УИТС: Spring Boot 4, Java 21, PostgreSQL 17.
Схема базы — миграции Liquibase, аутентификация — JWT.

Фронтенд лежит в соседней папке `frontend/` и поднимается отдельно.

---

## Требования

* **Docker Desktop** — запущенный, в нём поднимается PostgreSQL;
* **JDK 21** — любая сборка (Temurin, Corretto, Liberica);
* Gradle ставить не нужно, в репозитории лежит wrapper (`gradlew`).

Все команды ниже выполняются **из папки `backend`**.

---

## Запуск

### 1. Переменные окружения

Скопировать шаблон:

```powershell
Copy-Item .env.example .env
```

Файл `.env` в git не попадает (он в `.gitignore`) — он локальный для каждого рабочего окружения.

В нём нужно заполнить два значения.

**`POSTGRES_PASSWORD`** — любой пароль, только латиница и цифры: символы `#`, `\`, `$` и кавычки ломают разбор файла (почему — см. раздел «Переменные»).

**`JWT_SECRET_KEY`** — этим ключом подписываются токены. Требования жёсткие: **строка в Base64, дающая не меньше 32 байт**. Короче или не Base64 — приложение стартует нормально, но упадёт при первом логине.

Сгенерировать в PowerShell:

```powershell
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

Или в Git Bash:

```bash
openssl rand -base64 32
```

Остальные переменные можно оставить как есть.

### 2. База данных и микросервис расписаний

```powershell
docker compose up -d --wait
```

`--wait` не отдаёт управление, пока healthcheck контейнера не подтвердит, что база принимает подключения по TCP. Без него можно попасть в момент, когда PostgreSQL ещё инициализируется, и получить `connection refused` на ровном месте.

Кроме базы поднимается `schedule-service` — Python-микросервис, который разбирает PDF-расписания, Excel-ведомости и списки сотрудников (`../schedule-service`, документация — в его README). Первый запуск собирает его образ, дальше берётся готовый. Порт на хост-машине задаёт `SCHEDULE_SERVICE_HOST_PORT` (по умолчанию 8000): бэкенд из IDE ходит в него через localhost. Поднять только базу, без микросервиса: `docker compose up -d --wait postgres`.

### 3. Приложение

```powershell
.\gradlew.bat bootRun
```

Готово, когда в логе появится `Started UitsPortalApplication`.

### 4. Проверка

```powershell
Invoke-RestMethod http://localhost:8080/api/public/news
```

Эндпоинт открыт без авторизации. В ответе должны быть **две новости** — их создаёт
сидер тестовых данных, см. следующий раздел. Пустой список означает, что сидер
не сработал (например, задан профиль, отличный от `dev`).

---

## Тестовые данные (профиль dev)

Локальный запуск идёт в профиле `dev` — он включён по умолчанию через
`spring.profiles.default` в `application.yaml`. В этом профиле `DevDataSeeder`
при старте наполняет **пустую** базу: четыре пользователя, три преподавателя,
один сотрудник УВП, три новости, три объявления о конференциях и три достижения
кафедры. В новостях, конференциях и достижениях одна запись скрыта флагом
`display=false` — публичные списки отдают по две, и это способ проверить,
что фильтр видимости работает.

Обложка достижения обязательна, поэтому сидер кладёт в хранилище картинку-заглушку
и ссылается на неё: в отличие от остальных данных, эта часть сидинга пишет файл
на диск (`media/achievements/…`), а не только строки в базу. Одно достижение
привязано к преподавателю, второе — кафедральное, с `teacherId: null`.

| Логин | Пароль | Кто это |
|---|---|---|
| `admin` | `admin123` | суперпользователь и модератор — может создавать новости |
| `student` | `student123` | обычный пользователь без ролей |
| `teacher1` | `teacher123` | преподаватель (есть карточка в `/api/public/teachers`) |
| `teacher2` | `teacher123` | преподаватель (есть карточка в `/api/public/teachers`) |

Если в базе уже есть хотя бы один пользователь, сидер ничего не делает —
повторный запуск приложения данные не дублирует. Получить свежие данные заново:
`docker compose down -v`, затем поднять базу и приложение как обычно.

⚠️ Для прода переменная окружения `SPRING_PROFILES_ACTIVE=prod` **обязательна**:
без неё активируется профиль по умолчанию `dev`, и сидер зальёт тестовые учётки
в боевую базу.

---

## Что зависит от профиля

Общие настройки лежат в `application.yaml`, различия — в `application-dev.yaml`
и `application-prod.yaml`. Профильный файл содержит только отличия; всё, что
одинаково везде, не дублируется.

| | dev | prod |
|---|---|---|
| SQL-запросы в логах (`show-sql`) | да | нет |
| Swagger UI и `/v3/api-docs` | доступны | отключены, дают `404` |
| `DevDataSeeder` | наполняет пустую базу | не запускается |
| `/actuator/health` и `/health/readiness` | доступны без токена | доступны без токена |
| Раздача `/media` приложением (`serve-media`) | включена: nginx в разработке нет | выключена, файлы отдаёт nginx |
| Флаг `Secure` у refresh-cookie | снят: иначе cookie не приедет по http | стоит |

Swagger в проде отключён свойствами springdoc, а не правилом в `SecurityConfig`:
при выключенной библиотеке этих обработчиков в приложении просто нет, поэтому
наружу не уходит ни схема API, ни сам факт её наличия. Код `404` виден только при прямом
обращении к приложению. На боевом адресе nginx отвечает на `/swagger-ui` и `/actuator` кодом `200`
и главной страницей сайта: так он отдаёт любой незнакомый путь, до бэкенда запрос не доходит.

Для первого старта prod без суперпользователя задаётся `BOOTSTRAP_ADMIN_HASH`, см.
[порядок подготовки администратора](../docs/DEPLOY.md#11-первый-администратор).
Проверить прод-конфигурацию локально:

```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"; .\gradlew.bat bootRun
```

После проверки переменную нужно сбросить (`Remove-Item Env:\SPRING_PROFILES_ACTIVE`),
иначе следующий запуск молча уйдёт в прод-профиль без тестовых данных.

---

## Прод-контур локально

`docker-compose.prod.yml` описывает боевой стек из четырёх сервисов: postgres, backend,
schedule-service и nginx с запечённым фронтендом (пятый сервис, `certbot`, лежит под
профилем `tools` и сам не стартует). Образы `uits-backend`, `uits-schedule-service`
и `uits-frontend` из `ghcr.io/uitsstankin` собирает CI под общим тегом. Наружу опубликованы
только порты nginx — 80 (редирект на https) и 443; база, приложение и микросервис живут
во внутренней сети. Тот же файл работает на боевом стенде; порядок выкатки, секреты, TLS
и бэкапы — в [`docs/DEPLOY.md`](../docs/DEPLOY.md). Секреты и тег образа заданы через `${VAR:?...}` — без переменной
compose не стартует и пишет, чего не хватает; `BOOTSTRAP_ADMIN_HASH` нужен только при первом старте без суперпользователя.
У `SERPER_API_KEY` мягкий дефолт:
без ключа не работает один поиск публикаций, а не весь портал.

Собрать все три образа локально и проверить, что рантайм бэкенда работает не под root
(имена с тем же префиксом, тег произвольный — на стенде он равен sha коммита):

```powershell
docker build -t ghcr.io/uitsstankin/uits-backend:local .
docker build -t ghcr.io/uitsstankin/uits-schedule-service:local ../schedule-service
docker build -t ghcr.io/uitsstankin/uits-frontend:local ../frontend
docker run --rm --entrypoint id ghcr.io/uitsstankin/uits-backend:local
```

Нужны все три: образ, которого нет локально, compose пойдёт тянуть из GHCR, а тега
`local` там нет.

nginx прод-образа слушает https и без файла сертификата не стартует, поэтому до подъёма
стека в том `uits_letsencrypt` нужно положить самоподписанный сертификат — по пути
`live/uits/`, который ждёт `nginx.conf`:

```powershell
docker run --rm -v uits_letsencrypt:/etc/letsencrypt alpine:3.20 sh -c "apk add --no-cache openssl >/dev/null && mkdir -p /etc/letsencrypt/live/uits && openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj /CN=localhost -keyout /etc/letsencrypt/live/uits/privkey.pem -out /etc/letsencrypt/live/uits/fullchain.pem && chmod -R a+rX /etc/letsencrypt"
```

Права `a+rX` обязательны: nginx в контейнере работает не под root и закрытый ключ,
созданный root, иначе не прочитает.

Поднять стек целиком (у прод- и локального compose одинаковые имена контейнера
и тома, поэтому локальную базу нужно сначала остановить):

```powershell
docker stop uits_postgres
$env:IMAGE_TAG = "local"
$env:CORS_ALLOWED_ORIGINS = "https://localhost"
docker compose --env-file .env -f docker-compose.prod.yml up -d
```

Приложение стартует только после того, как база пройдёт healthcheck
(`depends_on.condition: service_healthy`), иначе Liquibase упрётся в неподнятый
кластер. Проверка: `docker compose -f docker-compose.prod.yml ps` показывает четыре
сервиса `healthy`; `http://localhost/` отвечает `301` на `https://localhost/`, который
открывает фронтенд (браузер предупредит о самоподписанном сертификате);
`https://localhost/api/public/news` отвечает JSON через прокси. `curl` самоподписанному
сертификату не доверяет, поэтому нужен ключ `-k`:

```powershell
curl.exe -k https://localhost/api/public/news
```

Порт бэкенда наружу не опубликован, поэтому сам он проверяется изнутри контейнера:

```powershell
docker exec uits_backend curl -s localhost:8080/actuator/health
docker exec uits_backend curl -s -o /dev/null -w "%{http_code}" localhost:8080/swagger-ui/index.html
```

Первая команда отдаёт `UP`, вторая — `404`.

Вернуть локальное окружение — в той же сессии PowerShell: без `IMAGE_TAG`
и `CORS_ALLOWED_ORIGINS` compose не разберёт файл даже для `down`:

```powershell
docker compose -f docker-compose.prod.yml down
docker volume rm uits_letsencrypt
docker compose up -d
```

Без `-v` том с данными сохраняется. Том `uits_letsencrypt` в нём лежит только самоподписанный
сертификат, поэтому его удаляют отдельной командой.

---

## Переменные

Боевой контейнер получает только те переменные, которые перечислены в блоке `environment` файла
`docker-compose.prod.yml`. Остальные работают при локальном запуске, а на сервере строка
в `.env` сама по себе ничего не изменит: переменную сначала нужно добавить в compose-файл.
Не проброшены `REFRESH_MAX_SESSION`, все `*_CRON`, `STORAGE_PUBLIC_BASE_URL`, тайм-ауты
`SCHEDULE_SERVICE_*` и все `SERPER_*`, кроме `SERPER_API_KEY`.

| Переменная | Что это | Обязательна | Пример |
|---|---|---|---|
| `POSTGRES_DB` | имя базы | нет, по умолчанию `uits_db` | `uits_db` |
| `POSTGRES_USER` | пользователь базы | да | `uits_stankin_db` |
| `POSTGRES_PASSWORD` | его пароль | да | `localdevpass123` |
| `POSTGRES_HOST_PORT` | порт на хост-машине | нет, по умолчанию `5433` | `5433` |
| `SCHEDULE_SERVICE_HOST_PORT` | порт микросервиса расписаний на хост-машине | нет, по умолчанию `8000` | `8000` |
| `SCHEDULE_SERVICE_URL` | адрес микросервиса расписаний для бэкенда | нет, по умолчанию `http://localhost:8000`; в докере — `http://schedule-service:8000` | `http://localhost:8000` |
| `JWT_SECRET_KEY` | ключ подписи access-токенов, Base64 ≥ 32 байт | да | `nZ8s...=` |
| `JWT_EXPIRATION` | время жизни access-токена в миллисекундах | нет, по умолчанию 15 минут | `900000` |
| `CORS_ALLOWED_ORIGINS` | origin'ы фронтенда через запятую | локально нет, по умолчанию `http://localhost:5173`; в `docker-compose.prod.yml` да | `https://uits.example` |
| `SERPER_API_KEY` | ключ Serper.dev для поиска публикаций в Google Scholar | нет; без него `GET /api/publications/scholar` отвечает `503`, остальной портал работает | — |

Внешние сервисы:

| Переменная | Что это | По умолчанию |
|---|---|---|
| `SCHEDULE_SERVICE_CONNECT_TIMEOUT` | ожидание соединения с `schedule-service` | `3s` |
| `SCHEDULE_SERVICE_READ_TIMEOUT` | ожидание ответа с разобранным файлом | `30s` |
| `SERPER_URL` | адрес поставщика поиска публикаций | `https://google.serper.dev` |
| `SERPER_CONNECT_TIMEOUT`, `SERPER_READ_TIMEOUT` | ожидание соединения и ответа | `3s`, `30s` |
| `SERPER_CACHE_TTL` | сколько хранить найденное в `scholar_search_cache` | `30d` |
| `SERPER_EMPTY_CACHE_TTL` | сколько хранить пустой результат | `1d` |
| `SERPER_RATE_LIMIT_ATTEMPTS`, `SERPER_RATE_LIMIT_PERIOD` | предел платных запросов на всё приложение | `10` за `1m` |

Внутри контейнера PostgreSQL всегда слушает порт 5432. `POSTGRES_HOST_PORT` — это порт снаружи, на хост-машине. Значение 5433 выбрано, чтобы не конфликтовать с PostgreSQL, установленным в систему напрямую.

Refresh-сессии (T-30):

| Переменная | Что это | Обязательна | Пример |
|---|---|---|---|
| `REFRESH_EXPIRATION` | время жизни refresh-токена | нет, по умолчанию 14 дней | `1209600000` |
| `REFRESH_GRACE_PERIOD` | окно, в котором повторный обмен одним токеном считается гонкой вкладок, а не кражей | нет, по умолчанию минута | `60000` |
| `REFRESH_COOKIE_SECURE` | флаг `Secure` на cookie | нет, по умолчанию `true`; профиль `dev` ставит `false`, иначе cookie не приедет по http | `true` |
| `REFRESH_MAX_SESSION` | потолок жизни сессии целиком: цепочка перевыпущенных refresh-токенов не продлевается дольше этого срока | нет, по умолчанию 60 дней | `5184000000` |
| `REFRESH_CLEANUP_CRON` | когда удалять просроченные строки `refresh_token` | нет, по умолчанию 03:15 | `0 15 3 * * *` |

Ограничение попыток входа:

| Переменная | Что это | Обязательна | Пример |
|---|---|---|---|
| `LOGIN_RATE_LIMIT_ATTEMPTS` | попыток входа с одного адреса за период | нет, по умолчанию 5 | `5` |
| `LOGIN_RATE_LIMIT_USERNAME_ATTEMPTS` | попыток входа в одну учётную запись за период — второе ведро, не зависящее от адреса | нет, по умолчанию 10 | `10` |
| `LOGIN_RATE_LIMIT_PERIOD` | длина периода в миллисекундах | нет, по умолчанию минута | `60000` |
| `LOGIN_RATE_LIMIT_EVICTION_CRON` | когда выбрасывать счётчики простаивающих адресов | нет, по умолчанию каждые 10 минут | `0 */10 * * * *` |

Ограничение загрузки файлов и смены пароля:

| Переменная | Что это | Обязательна | Пример |
|---|---|---|---|
| `UPLOAD_RATE_LIMIT_ATTEMPTS` | загрузок от одного пользователя за период: общий счётчик на `POST /api/files` и импорт расписаний, экзаменов, ведомостей и преподавателей | нет, по умолчанию 30 | `30` |
| `UPLOAD_RATE_LIMIT_PERIOD` | длина периода в миллисекундах | нет, по умолчанию минута | `60000` |
| `UPLOAD_RATE_LIMIT_EVICTION_CRON` | когда выбрасывать счётчики простаивающих пользователей | нет, по умолчанию каждые 10 минут | `0 */10 * * * *` |
| `PASSWORD_CHANGE_RATE_LIMIT_ATTEMPTS` | попыток смены пароля от одного пользователя за период | нет, по умолчанию 5 | `5` |
| `PASSWORD_CHANGE_RATE_LIMIT_PERIOD` | длина периода в миллисекундах | нет, по умолчанию минута | `60000` |
| `PASSWORD_CHANGE_RATE_LIMIT_EVICTION_CRON` | когда выбрасывать счётчики простаивающих пользователей | нет, по умолчанию каждые 10 минут | `0 */10 * * * *` |

Файловое хранилище и уборка сирот:

| Переменная | Что это | Обязательна | Пример |
|---|---|---|---|
| `STORAGE_ROOT` | корень хранилища файлов | нет, по умолчанию `./media` | `/app/media` |
| `STORAGE_PUBLIC_BASE_URL` | префикс публичных адресов файлов | нет, по умолчанию `/media` | `/media` |
| `ORPHAN_CLEANUP_CRON` | когда искать файлы без ссылок | нет, по умолчанию 03:45 | `0 45 3 * * *` |
| `ORPHAN_CLEANUP_MIN_AGE` | возраст, начиная с которого файл без ссылок считается сиротой | нет, по умолчанию сутки | `86400000` |
| `ORPHAN_CLEANUP_CATEGORIES` | разделы хранилища, которые подметает уборка | нет, по умолчанию `news,avatars,achievements,publications,staff,pages` | `news,avatars` |

Раздел, которого нет в `ORPHAN_CLEANUP_CATEGORIES`, уборка не трогает вовсе.
Список закрыт намеренно: занятость файла спрашивается у модулей (реализации
`FileUsageProbe`), и раздел без такой пробы добавлять в список нельзя — его
файлы удалять не у кого спросить. Сейчас пробы есть у всех шести разделов
загрузки: картинки внутри `education` и `qualification` карточки ППС (`staff`)
ищет проба модуля `staff`, ссылки из текста редактируемых разделов (`pages`) —
проба модуля `pages` (T-58, T-79).

### Кто читает `.env`

Файл читают **два разных потребителя**, и это важно учитывать:

1. **Docker Compose** — подставляет значения в `docker-compose.yml` при создании контейнера;
2. **Spring** — потому что в `application.yaml` прописано `spring.config.import: optional:file:.env[.properties]`.

Отсюда два следствия:

* путь `file:.env` относительный, поэтому **`gradlew` нужно запускать из папки `backend`** — иначе Spring файл не найдёт;
* Spring разбирает `.env` по правилам `.properties`. Значит `#` начинает комментарий, `\` экранирует следующий символ, `${...}` разворачивается как подстановка, а кавычки не снимаются и попадают внутрь значения. Поэтому пароль — простой, без спецсимволов.

Префикс `optional:` означает «файла может не быть». Это обязательно: в CI и внутри прод-контейнера `.env` нет (на сервере его читает только compose), настройки приходят туда переменными окружения (`SPRING_DATASOURCE_URL` и прочие), которые у Spring приоритетнее любых файлов.

---

## Полный сброс базы

```powershell
docker compose down -v
```

⚠️ **Флаг `-v` удаляет том вместе со всеми данными** — пользователями, новостями, всем. Если что-то нужно сохранить, сначала нужно сделать дамп.

Когда это требуется: **пока том существует, переменные `POSTGRES_USER` и `POSTGRES_PASSWORD` на базу не влияют.** Образ PostgreSQL применяет их только один раз — при создании пустого кластера. Если креды в `.env` изменены, контейнер перезапущен, а вход по-прежнему работает по старым — нужен именно сброс тома, а не `restart`.

После сброса:

```powershell
docker compose up -d --wait
```

---

## Если не запускается

| Сообщение | Причина и что делать |
|---|---|
| `Could not resolve placeholder 'POSTGRES_...'` | Spring не нашёл `.env`. Проверить, что файл существует и что команда запущена из папки `backend`. |
| `variable is not set. Defaulting to a blank string` | Compose не нашёл `.env` рядом с `docker-compose.yml`. Скопировать `.env.example`. |
| `FATAL: role "..." does not exist` | Том создан со старыми кредами. Нужен `docker compose down -v`. |
| `password authentication failed` | То же самое, вид сбоку: том старый, `.env` новый. |
| `port is already allocated` | Порт 5433 занят. Изменить `POSTGRES_HOST_PORT` в `.env` и пересоздать контейнер. |
| `DecodingException` или `WeakKeyException` при логине | `JWT_SECRET_KEY` не является Base64 или короче 32 байт. Сгенерировать заново. |
| `Cannot connect to the Docker daemon` | Docker Desktop не запущен. |
| `cannot load certificate "/etc/letsencrypt/live/uits/fullchain.pem"` в логе nginx | Прод-стек поднят без сертификата. Создать самоподписанный по инструкции в разделе «Прод-контур локально». |

Посмотреть, что происходит с базой:

```powershell
docker compose logs postgres
```

Посмотреть результат последних проверок healthcheck:

```powershell
docker inspect --format "{{json .State.Health}}" uits_postgres
```

---

## Тесты

```powershell
.\gradlew.bat test
```

Интеграционные тесты поднимают **собственный** контейнер PostgreSQL через Testcontainers и подставляют свои настройки. Локальная база и `.env` им не нужны — но Docker должен быть запущен. Тесты работают в профиле `test`, поэтому сидер dev-данных в них не участвует.

В наборе больше 1400 тестов: юнит-тесты, интеграционные на живой базе, матрица
доступа «роль × ручка» и архитектурные правила ArchUnit, проверяющие границы слоёв
и модулей. Прогон занимает несколько минут и поднимает контейнер один раз на всю
иерархию интеграционных тестов. Если прогон падает с `Could not find a valid Docker
environment` — дело не в коде: Docker не запущен либо его движок отвалился.

---

## Полезные адреса

| Адрес | Что это |
|---|---|
| `http://localhost:8080` | приложение |
| `http://localhost:8080/api/public/news` | публичный эндпоинт, годится для проверки живости |
| `http://localhost:8080/api/users/auth/login` | вход, `POST`. В ответе access-токен в теле и refresh в httpOnly-cookie |
| `http://localhost:8080/api/users/auth/refresh` | обмен refresh-cookie на новую пару, `POST` без тела |
| `http://localhost:8080/api/users/auth/logout` | выход с отзывом сессии на сервере, `POST`, ответ `204` |
| `http://localhost:8080/swagger-ui/index.html` | Swagger UI — интерактивная документация API. Кнопка **Authorize** принимает access-токен из `/api/users/auth/login`; он живёт 15 минут, после чего нужен новый вход или `/refresh`. Только вне профиля `prod`, см. «Что зависит от профиля» |
| `http://localhost:8080/actuator/health` | статус приложения, `{"status":"UP"}`, без токена |
| `http://localhost:8080/actuator/health/readiness` | готовность обслуживать запросы — этот адрес проверяет деплой |

---

## Документация проекта

Устройство портала целиком и его нюансы — в [docs/SYSTEM.md](../docs/SYSTEM.md), сервер —
в [docs/SERVER.md](../docs/SERVER.md), контракт API — в [docs/API.md](../docs/API.md), разбор кода —
в [docs/ONBOARDING.md](../docs/ONBOARDING.md). Полный список документов — в [корневом README](../README.md#документация).
