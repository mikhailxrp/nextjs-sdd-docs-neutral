# TASK — Вход по email + паролю, защита кабинета

> Пример заполненного таска. Рабочий таск пишется в `TASK.md`.

**Фаза:** Phase 0 · **Статус:** 🔄 В работе

---

## Scope

Страница входа (email + пароль) на Auth.js Credentials, JWT-сессия с ролью.
Гость, открывший `/dashboard`, уходит на `/login`; страница `/dashboard` сама проверяет сессию.

## Out of scope

- Регистрация — следующий таск
- OAuth, сброс пароля, подтверждение email — Phase 1
- Админ-раздел — Phase 1 (роль в сессии уже есть)

---

## Файлы

- [ ] `lib/validations/auth.ts` — Zod-схема `loginSchema`
- [ ] `lib/auth.ts` — Auth.js: Credentials, `authorize()` проверяет `loginSchema` и `bcrypt.compare` с `passwordHash`; `role` в JWT и сессии
- [ ] `app/api/auth/[...nextauth]/route.ts` — handlers Auth.js (своего API или Server Action для логина нет)
- [ ] `lib/access.ts` — `requireUser()`: нет сессии → `redirect('/login')`
- [ ] `proxy.ts` — `export { auth as proxy }`, быстрый редирект гостей
- [ ] `app/(auth)/login/page.tsx` — Server Component
- [ ] `components/forms/LoginForm.tsx` — Client Component, react-hook-form + shadcn `field`, вызывает `signIn('credentials')`
- [ ] `app/(app)/dashboard/page.tsx` — Server Component, вызывает `requireUser()`
- [ ] `prisma/seed.ts` — тестовые пользователи по ролям
- [ ] `lib/validations/auth.test.ts`, `tests/e2e/auth.spec.ts` — тесты
- [ ] `.env.example` — `AUTH_SECRET`

shadcn: `npx shadcn@latest add button input field card`

## Доступ

`/dashboard` — любой залогиненный. Проверка: `proxy.ts` (редирект) + `requireUser()` в странице.

## Тесты

- Unit (Vitest): `loginSchema` — пустой email, невалидный email, короткий пароль, валидные данные
- E2E (Playwright, данные из seed): гость на `/dashboard` → `/login`; верный пароль → `/dashboard`; неверный → ошибка

---

## Definition of Done

- [ ] `/login` показывает форму, пустые поля подсвечиваются ошибкой
- [ ] Верные данные → `/dashboard`, неверные → «Неверный email или пароль»
- [ ] Гость не может открыть `/dashboard`
- [ ] Общие пункты из `.docs/dod-global.md`
