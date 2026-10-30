@AGENTS.md

# CLAUDE.md — Project Rules

Этот файл читается при каждой сессии. Следуй этим правилам при любой задаче.

> Первая строка `@AGENTS.md` подключает файл, который создаёт `create-next-app` (Next 16.2+):
> он отправляет агента в актуальную доку Next.js в `node_modules/next/dist/docs/`.
> Если `AGENTS.md` в проекте нет — удали строку или запусти `npx @next/codemod@latest agents-md`.

---

## О проекте

**< Название >** — < одна строка: что это и для кого >

Всё остальное о проекте — тип, роли, страницы, интеграции, деплой, отличия от стека — в `.docs/prd.md`. Это единственный источник: здесь не дублируем.

---

## Документация

| Тема                    | Файл                      |
| ----------------------- | ------------------------- |
| Продукт, роли, роадмап  | `.docs/prd.md`            |
| Схема БД                | `.docs/database.md`       |
| Текущая фаза            | `.docs/phases/phase-N.md` |
| Текущий таск            | `TASK.md`                 |
| Definition of Done      | `.docs/dod-global.md`     |
| Правила кода по темам   | `.claude/rules/*.md`      |
| Дизайн: стиль и токены  | `.docs/design/`           |
| Образцы экранов         | `.docs/ref/prototypes/`   |
| Как использовать дизайн | `.claude/rules/design.md` |

---

## Tech Stack (по умолчанию)

Отличия для конкретного проекта описываются в `.docs/prd.md` → «Отличия от стека по умолчанию» и важнее этой таблицы.

| Слой       | Технология                                      |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16+ (App Router), Turbopack             |
| Language   | TypeScript 5+ (`strict`)                        |
| Database   | PostgreSQL + Prisma 7                           |
| Auth       | Auth.js (NextAuth v5), сессия JWT               |
| Styling/UI | Tailwind CSS v4 + shadcn/ui                     |
| Validation | Zod 4                                           |
| Forms      | react-hook-form + `@hookform/resolvers/zod`     |
| Lint       | ESLint flat config + `eslint-config-next`       |
| Тесты      | Vitest + React Testing Library, Playwright (e2e)|

**Не используем:** class components, CSS-in-JS, Redux (нужен глобальный стейт — Zustand или Context), moment.js (date-fns).

---

## Архитектура

```
app/
├── (public)/             → публичные страницы (главная и другие открытые страницы)
├── (auth)/login/         → вход/регистрация
├── (app)/                → защищённая зона (кабинет и другие страницы за логином)
│   ├── layout.tsx
│   └── dashboard/page.tsx  → /dashboard (page.tsx прямо в (app)/ конфликтует с app/page.tsx)
├── api/
│   ├── auth/[...nextauth]/route.ts → Auth.js
│   └── …                 → вебхуки внешних сервисов, API для внешних клиентов
├── layout.tsx
└── page.tsx              → /

components/  ui/ (shadcn) · forms/ · layouts/ · features/
lib/         db.ts (Prisma) · auth.ts (Auth.js) · access.ts (проверки доступа) · utils.ts · validations/
actions/     Server Actions (мутации)
prisma/      schema.prisma · migrations/ · seed.ts
prisma.config.ts
proxy.ts     → быстрые редиректы (бывший middleware.ts)
tests/e2e/   → Playwright (unit-тесты лежат рядом с кодом: *.test.ts)
```

Названия групп и разделов — под проект. Главное правило: route group `(name)` не добавляет сегмент в URL.

---

## Ключевые правила

- **Server Component по умолчанию**, `'use client'` — только для интерактивности и браузерных API.
- **Мутации — Server Actions**: Zod-валидация → проверка доступа → операция → `revalidatePath`/`revalidateTag`. Возвращают `{ success: boolean; error?: string; data?: T }`.
- **Route Handlers (`app/api/`)** — только для внешних вызовов: вебхуки, мобильные/сторонние клиенты, Auth.js.
- **Авторизация — целиком Auth.js**: `signIn()`/`signOut()`, на сервере `auth()`. Свой Server Action или API-роут для логина и своя таблица сессий не создаются.
- **Доступ проверяется там, где данные**: в странице, Server Action и Route Handler (сессия, роль, владелец записи). `proxy.ts` — только быстрый редирект, не защита. Проверки собраны в `lib/access.ts`, чтобы роли не размазывались по коду.
- **БД только через Prisma**; изменения схемы — через миграцию + обновить `.docs/database.md`.
- **Секреты** — в `.env.local`, на клиент попадают только `NEXT_PUBLIC_*`.

Подробности по темам — в `.claude/rules/`.

---

## Environment Variables

```bash
# .env.local (не коммитить), шаблон — .env.example
DATABASE_URL="postgresql://..."
AUTH_SECRET="..."   # Auth.js v5: префикс AUTH_, генерация — npx auth secret
```

Prisma 7 сама не читает `.env`: в `prisma.config.ts` нужен `import 'dotenv/config'`. Next.js загружает `.env*` сам.

---

## Команды

```bash
npm run dev
npm run type-check   # tsc --noEmit
npm run lint         # eslint .  (next lint в Next 16 удалён)
npm test             # vitest run
npm run test:e2e     # playwright test
npm run build
```

Порядок проверки таска: `type-check` → `lint` → `test` → `build` → DoD.

---

## AI Rules

- Перед задачей читать `TASK.md` и текущий `phase-N.md`; при планировании и вопросах о ролях, стеке, интеграциях — `.docs/prd.md`
- Работать только в scope таска, файлы вне scope не трогать, попутно не рефакторить
- Сначала план и список файлов → после подтверждения код
- Только TypeScript (`.ts`/`.tsx`)
- API Next.js, Prisma, Auth.js, shadcn не угадывать по памяти — смотреть доку (`node_modules/next/dist/docs/`, Context7)
- Для UI сначала shadcn (`npx shadcn@latest add …`), потом свой компонент
- Вид и расположение экрана берём из образца в `.docs/ref/prototypes/`, цвета — из темы, настроенной по `.docs/design/tokens.json` (правила — `.claude/rules/design.md`); образца нет — не придумывать, а спросить
- Новая логика, схема или Server Action — вместе с тестами из раздела «Тесты» в `TASK.md`
