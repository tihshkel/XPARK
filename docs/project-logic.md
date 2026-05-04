# Пошаговая логика проекта XPARK

Актуальное описание того, как устроен репозиторий и как в нём течёт пользовательский поток. См. также [README.md](../README.md).

## 1. Назначение и состав репозитория

**XPARK** — монорепозиторий для продукта «умная парковка»: веб-клиент на **Next.js 15** (App Router) и **ASP.NET Core Web API**.

| Часть | Путь | Состояние |
| ------ | ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Веб | [apps/web](../apps/web) | UI + BFF (`/api/auth/*`, `/api/backend/*`), middleware JWT |
| API | [services/api/Xpark.Api](../services/api/Xpark.Api) | Auth (JWT), парковки, брони, SignalR `ParkingHub`, in-memory данные |
| Shared | [packages/shared](../packages/shared) | NPM-пакет `@xpark/shared` — TypeScript-типы контрактов API |

Связь фронт ↔ API: браузер вызывает только Next Route Handlers; они проксируют запросы на ASP.NET с заголовком `Authorization: Bearer` из httpOnly-куки `xpark_access_token`. База URL задаётся `XPARK_API_URL`, секрет JWT на вебе — `JWT_SECRET` (должен совпадать с `Jwt:Key` в API).

---

## 2. Точка входа и маршрутизация (веб)

### 2.1 Корневой layout

- [apps/web/app/layout.tsx](../apps/web/app/layout.tsx): шрифты Geist, `lang="ru"`, глобальные метаданные, подключение `globals.css`.
- [apps/web/middleware.ts](../apps/web/middleware.ts): для путей `/app/*` проверяется JWT из куки (`jose`), при отсутствии/невалидности — редирект на `/auth/login?returnUrl=…`.

### 2.2 Редиректы ([apps/web/next.config.ts](../apps/web/next.config.ts))

Короткие URL перенаправляются на канонические:

- `/app` → `/app/dashboard`
- `/dashboard` → `/app/dashboard`
- `/find` → `/app/find`
- `/login` → `/auth/login`
- `/register` → `/auth/register`

### 2.3 Дерево маршрутов App Router

```mermaid
flowchart TB
  subgraph marketing [Marketing route group]
    Home["/  (marketing)"]
  end
  subgraph auth [Auth]
    Login["/auth/login"]
    Register["/auth/register"]
  end
  subgraph appArea [App shell]
    Dash["/app/dashboard"]
    Find["/app/find"]
    AppIndex["/app -> redirect dashboard"]
  end
  Home --> Login
  Home --> Register
  Home --> Dash
```

| URL | Файл | Layout |
| ------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| `/` | [app/(marketing)/page.tsx](../apps/web/app/(marketing)/page.tsx) | [MarketingShell](../apps/web/components/blocks/marketing-shell.tsx) |
| `/auth/login`, `/auth/register` | `auth/*/page.tsx` | [auth/layout.tsx](../apps/web/app/auth/layout.tsx) |
| `/app/dashboard`, `/app/find` | `app/*/page.tsx` | [app/layout.tsx](../apps/web/app/app/layout.tsx) — сайдбар + контент |

---

## 3. Маркетинг (`/`)

**Логика:** статичная лендинговая страница без состояния сервера.

1. Рендер последовательности секций: Hero, блок доверия (стек технологий), «Как это работает» (Stepper), видео, глобальная карта (COBE), фичи, новости, CTA, FAQ.
2. CTA ведут на `/auth/login`, `/auth/register`, `/app/dashboard` (последний при отсутствии сессии уводит middleware на логин с `returnUrl`).
3. Данные (логотипы стека, маркеры глобуса) заданы **в коде** ([cobe-globe-live.tsx](../apps/web/components/ui/cobe-globe-live.tsx) и т.п.).

---

## 4. Авторизация

**Файлы:** [auth/login/page.tsx](../apps/web/app/auth/login/page.tsx), [auth/register/page.tsx](../apps/web/app/auth/register/page.tsx).

**Пошагово:**

1. Пользователь вводит email/пароль (регистрация — ещё имя и чекбокс согласия).
2. `POST /api/auth/login` или `POST /api/auth/register` (Next) проксирует тело на `api/Auth/*` ASP.NET, получает `accessToken`, выставляет httpOnly-куку.
3. Успех: редирект на `returnUrl` (логин) или `/app/dashboard` (регистрация).
4. Google-кнопка на логине **disabled**.
5. Выход: `POST /api/auth/logout` + полный переход на `/auth/login` (сайдбар).

---

## 5. Оболочка приложения (`/app/*`)

### 5.1 Layout

[app/app/layout.tsx](../apps/web/app/app/layout.tsx): flex-контейнер с [AppSidebar](../apps/web/components/blocks/app-sidebar.tsx) и `<main>` с `max-w-6xl` и отступами.

### 5.2 Сайдбар

[app-sidebar.tsx](../apps/web/components/blocks/app-sidebar.tsx) → [sidebar-component.tsx](../apps/web/components/ui/sidebar-component.tsx):

- Рельса и детальное меню; подсветка через `usePathname` / `useSearchParams`.
- Профиль внизу: `GET /api/backend/auth/me` для имени/email.
- **Выйти** — очистка куки и переход на логин.

Навигация: Next `Link` / `router.push`.

---

## 6. Дашборд (`/app/dashboard`)

**Файл:** [app/app/dashboard/page.tsx](../apps/web/app/app/dashboard/page.tsx).

### 6.1 URL как состояние интерфейса

| Query | Назначение |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `tab` | Вкладка: `booking` \| `active` \| `points` \| `payments` \| `history` |
| `section` | Подрежим баллов: `balance` \| `accruals` \| `debits` |
| `lot` | **id парковки** для вкладки бронирования и синхронизации с поиском (по умолчанию логика использует `1`, если невалидно) |
| `panel=settings` | Панель настроек |
| `settingsTab` | `profile` \| `notifications` \| `security` |

При смене вкладки параметр `lot` **сохраняется** (где применимо).

### 6.2 Вкладка «Бронирование» (`tab=booking`)

1. `GET /api/backend/parking-lots/{lot}` и `.../spots` — схема мест и метаданные лота.
2. Выбор только **free**-мест; периодический опрос списка мест (~25 с).
3. **Забронировать** → `POST /api/backend/bookings` → редирект на `tab=active&lot=…`.

### 6.3 Вкладка «Моя бронь» (`tab=active`)

1. `GET /api/backend/bookings/active`.
2. QR: [ParkingEntryQr](../apps/web/components/ui/parking-entry-qr.tsx) с `bookingId` с API.
3. Отмена: `POST /api/backend/bookings/cancel`.

### 6.4–6.7 Остальные вкладки

Баллы (мок-лента), платежи, история, настройки — по-прежнему преимущественно UI с локальным state; **карточки статистики сверху** подтягивают `pointsBalance`, `bookingsCount`, `savedByn` из `GET /api/backend/auth/me`.

---

## 7. Поиск парковки (`/app/find`)

**Файл:** [app/app/find/page.tsx](../apps/web/app/app/find/page.tsx).

1. `GET /api/backend/parking-lots` — список (типы из `@xpark/shared`).
2. Фильтры и карта Leaflet без изменений по UX.
3. **Забронировать** ведёт на `/app/dashboard?tab=booking&lot={id}`.

---

## 8. Вспомогательные библиотеки (веб)

- [lib/currency.ts](../apps/web/lib/currency.ts), [lib/utils.ts](../apps/web/lib/utils.ts).
- [lib/xpark-server.ts](../apps/web/lib/xpark-server.ts) — базовый URL API и имя куки (сервер).
- UI: `components/ui/*`, `components/blocks/`.

---

## 9. Backend

- [Program.cs](../services/api/Xpark.Api/Program.cs): CORS (`localhost:3000`), JWT Bearer, Swagger, SignalR `/hubs/parking`.
- **Контроллеры:** `Auth` (register/login/me), `ParkingLots`, `Bookings`, `WeatherForecast`.
- **Данные:** in-memory в [XparkDataStore](../services/api/Xpark.Api/Infrastructure/XparkDataStore.cs) (парковки, места, пользователи, одна активная бронь на пользователя).

---

## 10. Документация vs код

- Требования: [xpark-promt.md](./xpark-promt.md), [xpark-components-mapping.md](./xpark-components-mapping.md), [components.md](./components.md).
- Реализованы сквозные сценарии: регистрация/вход, список парковок, схема мест, создание/отмена брони, профиль в шапке дашборда. Нет реальных платежей, БД и push в SignalR на клиент (хаб на сервере готов).

---

## Краткая цепочка пользовательского сценария

1. `/` → при желании `/app/dashboard` → middleware → `/auth/login?returnUrl=…`.
2. Регистрация или вход → кука JWT → `/app/*`.
3. `/app/find` → данные с API → «Забронировать» с `lot` в URL.
4. `/app/dashboard?tab=booking&lot=…` → места с API → бронь → `tab=active`, QR и отмена через API.
5. API должно быть запущено; иначе фронт покажет ошибки загрузки.
