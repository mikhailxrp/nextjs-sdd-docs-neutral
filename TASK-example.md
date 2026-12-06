# TASK — Вход по email + паролю, защита кабинета

> Пример заполненного таска. Рабочий таск пишется в `TASK.md`.

**Фаза:** Phase 0 · **Статус:** 🔄 В работе

---

## Scope

Страница входа (email + пароль) на Better Auth, сессия с ролью (плагин `admin`).
Гость, открывший `/dashboard`, уходит на `/login`; страница `/dashboard` сама проверяет сессию.

## Out of scope

- Регистрация — следующий таск
- OAuth, сброс пароля, подтверждение email — Phase 1
- Админ-раздел — Phase 1 (роль в сессии уже есть)

---

## Файлы

- [ ] `lib/env.ts` — Zod-схема `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
- [ ] `lib/validations/auth.ts` — Zod-схема `loginSchema`
- [ ] `lib/auth.ts` — Better Auth (`server-only`): Prisma-адаптер, `emailAndPassword`, плагин `admin`, `nextCookies()`, rate limit на вход
- [ ] `lib/auth-client.ts` — `createAuthClient()` для браузера
- [ ] `prisma/schema.prisma` + миграция — модели авторизации, сгенерированные CLI Better Auth
- [ ] `app/api/auth/[...all]/route.ts` — `toNextJsHandler(auth)` (своего API или Server Action для логина нет)
- [ ] `lib/access.ts` — `getSession()`, `requireUser()`: нет сессии → `redirect('/login')`
- [ ] `proxy.ts` — `getSessionCookie`, быстрый редирект гостей с `/dashboard`
- [ ] `app/(auth)/login/page.tsx` — Server Component
- [ ] `components/forms/LoginForm.tsx` — Client Component, react-hook-form + shadcn `field`, вызывает `authClient.signIn.email()`
- [ ] `app/(app)/dashboard/page.tsx` — Server Component, вызывает `requireUser()`
- [ ] `prisma/seed.ts` — тестовые пользователи по ролям через `auth.api.signUpEmail`
- [ ] `lib/validations/auth.test.ts`, `tests/e2e/auth.spec.ts` — тесты
- [ ] `.env.example` — `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` без значений
- [ ] `.docs/database.md` — модели авторизации

shadcn: `npx shadcn@latest add button input field card`
Пакеты: `better-auth` — версия из `.docs/stack.md`.

## Доступ

`/dashboard` — любой залогиненный. Проверка: `proxy.ts` (редирект по наличию cookie) + `requireUser()` в странице (настоящая проверка сессии).

## Тесты

- Unit (Vitest): `loginSchema` — пустой email, невалидный email, короткий пароль, валидные данные; `lib/env.ts` — падает без `BETTER_AUTH_SECRET`
- E2E (Playwright, данные из seed): гость на `/dashboard` → `/login`; верный пароль → `/dashboard`; неверный → ошибка

---

## Definition of Done

- [ ] `/login` показывает форму, пустые поля подсвечиваются ошибкой
- [ ] Верные данные → `/dashboard`, неверные → «Неверный email или пароль»
- [ ] Гость не может открыть `/dashboard`, в том числе с поддельной cookie
- [ ] Ошибка входа не раскрывает, существует ли email; частые попытки упираются в rate limit
- [ ] Общие пункты из `.docs/dod-global.md`
