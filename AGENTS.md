# AGENTS.md — Project Rules

Главный файл правил проекта для любого агента: Claude Code, Codex, Antigravity и других.
Читается в начале каждой сессии. Следуй этим правилам при любой задаче.

> Этот файл заменяет `AGENTS.md`, который создаёт `create-next-app`. Его главное указание сохранено ниже:
> **Next.js 16 отличается от того, что ты знаешь по обучению.** Перед кодом на Next.js читай документацию
> установленной версии в `node_modules/next/dist/docs/`, а не полагайся на память.

---

## О проекте

**< Название >** — < одна строка: что это и для кого >

Всё остальное о проекте — тип, роли, страницы, интеграции, деплой, отличия от стека — в `.docs/prd.md`. Это единственный источник: здесь не дублируем.

---

## С чего начать (определи этап по файлам)

Документация и приложение живут в одной папке: приложение разворачивается **в корне репозитория**, рядом с `.docs/`. Ничего не переносим и не копируем.
Если пользователь спрашивает «что дальше?» или начинает работу — проверь по порядку и предложи **первый невыполненный** шаг:

1. `.docs/prd.md` с заглушками `< … >` → заполнить PRD (задать вопросы пользователю).
2. В `.docs/stack.md` нет точных версий → промпт `.docs/prompts/stack-check.md`.
3. Нет `.docs/phases/phase-0.md` → промпт `.docs/prompts/phase-init.md`.
4. Нет `package.json` → приложение ещё не создано: это первый таск Phase 0, `node scripts/init-next.mjs` (версия Next.js — из `stack.md`). **Никогда** не запускай `create-next-app` в корне напрямую и не создавай приложение в подпапке.
5. Иначе — следующий таск по `.docs/phases/` и `current-pipeline.md`.

Пока нет `package.json`, npm-скрипты (`check`, `test` …) недоступны — это нормально.

---

## Обязательное чтение перед задачей

Правила по темам лежат в `.docs/rules/`. Они **не подгружаются сами**: перед планом прочитай файлы, которые относятся к задаче. В плане перечисли, какие правила прочитал.

| Если задача касается…                                      | Прочитай                         |
| ---------------------------------------------------------- | -------------------------------- |
| чего угодно (всегда)                                        | `.docs/rules/general.md`         |
| установки, обновления или выбора пакета; старта проекта или фазы | `.docs/rules/stack-versions.md`, `.docs/stack.md` |
| данных, доступа, ролей, форм, файлов, env, внешних API      | `.docs/rules/security.md`        |
| страниц, роутинга, Server Actions, Route Handlers, авторизации, Prisma, кэша | `.docs/rules/nextjs.md` |
| компонентов, форм, `error.tsx`                              | `.docs/rules/react.md`           |
| любого `.ts`/`.tsx`                                         | `.docs/rules/typescript.md`      |
| вёрстки, Tailwind, shadcn                                   | `.docs/rules/ui.md`              |
| внешнего вида экрана, темы, шрифтов                         | `.docs/rules/design.md`          |
| тестов, проверок, Phase 0 (настройка)                       | `.docs/rules/testing.md`         |
| БД, схемы, миграций, seed                                   | `.docs/database.md`              |

---

## Документация

| Тема                         | Файл                          |
| ---------------------------- | ----------------------------- |
| Продукт, роли, роадмап       | `.docs/prd.md`                |
| Утверждённые версии пакетов  | `.docs/stack.md`              |
| Схема БД                     | `.docs/database.md`           |
| Текущая фаза                 | `.docs/phases/phase-N.md`     |
| Текущий таск                 | `TASK.md`                     |
| Definition of Done           | `.docs/dod-global.md`         |
| Правила кода по темам        | `.docs/rules/*.md`            |
| Промпты для этапов работы    | `.docs/prompts/*.md`          |
| Дизайн: стиль и токены       | `.docs/design/`               |
| Образцы экранов              | `.docs/ref/prototypes/`       |

---

## Tech Stack (по умолчанию)

Отличия для конкретного проекта описываются в `.docs/prd.md` → «Отличия от стека по умолчанию» и важнее этой таблицы.
Здесь — только технологии и мажорные версии. **Точные версии — в `.docs/stack.md`**, их выбирают по `.docs/rules/stack-versions.md` перед Phase 0.

| Слой       | Технология                                        |
| ---------- | ------------------------------------------------- |
| Runtime    | Node.js — Active LTS                              |
| Framework  | Next.js 16+ (App Router), Turbopack               |
| Language   | TypeScript 5+ (`strict`)                          |
| Database   | PostgreSQL + Prisma 7                             |
| Auth       | Better Auth (Prisma-адаптер, email + пароль)      |
| Styling/UI | Tailwind CSS v4 + shadcn/ui                       |
| Validation | Zod 4                                             |
| Forms      | react-hook-form + `@hookform/resolvers/zod`       |
| Lint       | ESLint flat config + `eslint-config-next`         |
| Тесты      | Vitest + React Testing Library, Playwright (e2e)  |
| CI         | GitHub Actions (шаблон — `.docs/templates/ci.yml`)|

**Не используем:** class components, CSS-in-JS, Redux (нужен глобальный стейт — Zustand или Context), moment.js (date-fns), Auth.js/NextAuth в новых проектах (в режиме поддержки, авторы рекомендуют Better Auth), пакеты в статусе beta/rc/canary без явного согласия.

---

## Архитектура

```
app/
├── (public)/             → публичные страницы
├── (auth)/login/         → вход/регистрация
├── (app)/                → защищённая зона (кабинет и другие страницы за логином)
│   ├── layout.tsx
│   └── dashboard/page.tsx  → /dashboard (page.tsx прямо в (app)/ конфликтует с app/page.tsx)
├── api/
│   ├── auth/[...all]/route.ts → обработчик Better Auth
│   └── …                 → вебхуки внешних сервисов, API для внешних клиентов
├── error.tsx · global-error.tsx · not-found.tsx
├── layout.tsx
└── page.tsx              → /

components/  ui/ (shadcn) · forms/ · layouts/ · features/
lib/         db.ts (Prisma) · auth.ts (Better Auth, сервер) · auth-client.ts (Better Auth, браузер)
             access.ts (проверки доступа) · env.ts (Zod-схема env) · utils.ts · validations/ · data/ (чтение данных)
actions/     Server Actions (мутации)
prisma/      schema.prisma · migrations/ · seed.ts
prisma.config.ts · next.config.ts (заголовки безопасности) · instrumentation.ts
proxy.ts     → быстрые редиректы (бывший middleware.ts)
tests/e2e/   → Playwright (unit-тесты лежат рядом с кодом: *.test.ts)
scripts/     init-next.mjs — разворачивает приложение в корне (один раз, Phase 0)
.docs/ · AGENTS.md · CLAUDE.md · TASK.md → документация, живёт рядом с кодом
.nvmrc · .npmrc · .env.example · .github/workflows/ci.yml
```

Названия групп и разделов — под проект. Главное правило: route group `(name)` не добавляет сегмент в URL.

---

## Ключевые правила

- **Server Component по умолчанию**, `'use client'` — только для интерактивности и браузерных API.
- **Мутации — Server Actions**: Zod-валидация → проверка доступа → операция → `revalidatePath`/`revalidateTag`/`updateTag`. Возвращают `{ success: boolean; error?: string; data?: T }`.
- **Route Handlers (`app/api/`)** — только для внешних вызовов: вебхуки, мобильные/сторонние клиенты, обработчик Better Auth.
- **Авторизация — целиком Better Auth**: в браузере `authClient.signIn.*`/`signOut()`, на сервере `auth.api.getSession({ headers: await headers() })`. Свой логин, хеширование паролей и таблицы сессий не пишем; схему таблиц авторизации генерирует CLI Better Auth.
- **Доступ проверяется там, где данные**: в странице, Server Action и Route Handler (сессия, роль, владелец записи). `proxy.ts` только смотрит наличие cookie и делает быстрый редирект — это не защита. Проверки собраны в `lib/access.ts`.
- **Серверный код защищён**: `import 'server-only'` в модулях с БД, сессией и секретами; на клиент передаём только нужные поля (DTO).
- **БД только через Prisma**; изменения схемы — через миграцию + обновить `.docs/database.md`.
- **Секреты** — в `.env.local`, читаются через `lib/env.ts`; на клиент попадают только `NEXT_PUBLIC_*`.
- **Новый пакет** — только с проверенной версией (`.docs/rules/stack-versions.md`) и записью в `.docs/stack.md`.

---

## Environment Variables

```bash
# .env.local (не коммитить), шаблон — .env.example
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="..."   # ≥ 32 случайных символа, например: openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
```

Имена переменных сверить с докой установленной версии Better Auth. Все серверные переменные описаны Zod-схемой в `lib/env.ts`.
Prisma 7 сама не читает `.env`: в `prisma.config.ts` нужен `import 'dotenv/config'`. Next.js загружает `.env*` сам.

---

## Команды

```bash
npm run dev
npm run check        # всё сразу: type-check → lint → test → build
npm run type-check   # tsc --noEmit
npm run lint         # eslint .  (next lint в Next 16 удалён)
npm test             # vitest run
npm run test:e2e     # playwright test
npm run build
npm audit --omit=dev # уязвимости в зависимостях
npm outdated         # устаревшие пакеты (в начале фазы)
```

Таск не готов, пока `npm run check` не прошёл. Те же шаги выполняет CI. Вывод команд приводи в отчёте — не пиши «проверки прошли», если не запускал их.

---

## Как работать (для любого агента)

- **До Phase 0** — проверка стека по `.docs/prompts/stack-check.md`: актуальные стабильные версии → таблица → подтверждение пользователя → `.docs/stack.md`. Без утверждённого `stack.md` проект не создаём и пакеты не ставим.
- **В начале каждой фазы** — `npm outdated` и `npm audit`; найденное предложить пользователю, молча не обновлять.
- Перед задачей читать `TASK.md`, текущий `phase-N.md` и правила из таблицы «Обязательное чтение»; при вопросах о ролях, стеке, интеграциях — `.docs/prd.md` и `.docs/stack.md`.
- **Сначала план и список файлов → после подтверждения пользователя код.** Работать только в scope таска, файлы вне scope не трогать, попутно не рефакторить и не обновлять пакеты.
- Только TypeScript (`.ts`/`.tsx`). Исключения — конфиги, которые генерируют инструменты (`*.config.mjs`), и `scripts/init-next.mjs` (запускается до установки TypeScript).
- **API библиотек не угадывать по памяти** — смотреть документацию **для установленной версии**, в таком порядке:
  1. `node_modules/<пакет>/` (для Next.js — `node_modules/next/dist/docs/`), типы `.d.ts`;
  2. MCP-сервер документации, если он подключён в твоём окружении (например, Context7) — с версией из `stack.md`;
  3. официальный сайт / репозиторий пакета для этой версии (changelog, migration guide).
  Правило в `.docs/rules/` расходится с документацией — следуй документации и сообщи о расхождении.
- Не можешь что-то проверить (нет сети, нет инструмента) — так и скажи, не подставляй ответ из памяти.
- Для UI сначала shadcn (`npx shadcn@latest add …`), потом свой компонент.
- Вид экрана — из образца в `.docs/ref/prototypes/`, цвета — из темы по `.docs/design/tokens.json`; образца нет — не придумывать, а спросить.
- Новая логика, схема или Server Action — вместе с тестами из раздела «Тесты» в `TASK.md`.
- Нужен ответ пользователя — задай **один** конкретный вопрос и остановись; не продолжай на догадках.
- В конце таска — отчёт: что сделано, вывод проверок, чем результат отличается от образца, что осталось.
- Промпты этапов (`.docs/prompts/*.md`) пишутся без синтаксиса конкретного агента: пути к файлам — обычным текстом, их нужно открыть и прочитать.
