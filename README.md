# Next.js SDD Documentation Template

Структура документации для разработки Next.js-проектов с Claude Code по SDD (Spec-Driven Development).
Подходит для любого Next.js-проекта: сайт, веб-приложение, сервис — с ролями или без.

Контроль — за тобой: агент планирует и пишет код, ты подтверждаешь план и проверяешь результат.

---

## Что внутри

| Файл                                   | Зачем                                                   |
| -------------------------------------- | ------------------------------------------------------- |
| `CLAUDE.md`                            | Конституция проекта: стек, архитектура, правила         |
| `.claude/rules/*.md`                   | Правила кода: Next.js, React, TypeScript, UI, тесты     |
| `.claude/rules/design.md`              | Как использовать готовый дизайн: образцы, тема shadcn   |
| `.docs/design/`, `.docs/ref/`          | Дизайн проекта (кладёшь сам из `design-template`)       |
| `.docs/prd.md`                         | Что строим: роли, страницы, требования, роадмап         |
| `.docs/database.md`                    | Схема БД (источник правды)                              |
| `.docs/dod-global.md`                  | Общие критерии готовности таска                         |
| `.docs/phases/_status.md`              | Статус фаз                                              |
| `.docs/phases/phase-example.md`        | Формат файла фазы                                       |
| `.docs/phases/phase-report-example.md` | Формат отчёта по фазе                                   |
| `.docs/prompts/`                       | Ручные промпты: `phase-init`, `task-init`, `dod-check`  |
| `.docs/dev-log.md`                     | Журнал сессий                                           |
| `TASK.md` / `TASK-example.md`          | Текущий таск / пример заполненного                      |
| `current-pipeline.md`                  | Цикл работы — шпаргалка                                 |

---

## Быстрый старт

### 1. Создать проект и скопировать шаблон

```bash
npx create-next-app@latest my-app   # TypeScript, ESLint, Tailwind, App Router
cd nextjs-sdd-docs
cp -r .claude .docs CLAUDE.md TASK.md TASK-example.md current-pipeline.md ../my-app/
```

- Копируем по именам: `*` не захватывает скрытые `.claude` и `.docs`.
- `README.md` и `.gitignore` шаблона не копируем.
- `CLAUDE.md` от create-next-app заменяется нашим — он подключает тот же `AGENTS.md` первой строкой.

### 2. Заполнить `.docs/prd.md`

Это основной файл, который описывает проект: тип проекта, роли, страницы, требования, интеграции, роадмап, отличия от стека по умолчанию.
Проще всего заполнить его командой `/prd-init` (берётся из `prd-template`): Claude задаст вопросы и запишет файл сам. Можно и вручную.
В `CLAUDE.md` впиши только название и одну строку описания — остальное агент берёт из prd.

### 2б. Положить дизайн (если он есть)

Дизайн делается заранее в `design-template` (см. `00-КАРТА.md`, шаг 3). Скопируй результат в проект:

| Откуда (`design-template`) | Куда (этот проект) |
| -------------------------- | ------------------ |
| `.docs/design/`            | `.docs/design/`    |
| `prototypes/`              | `.docs/ref/prototypes/` |
| `assets/`                  | `.docs/ref/assets/` |

Папки `prototypes` и `assets` должны лежать рядом: страницы прототипа ссылаются на `../assets/`.
Тему shadcn из токенов настроит агент в первом таске Phase 0 по правилам `.claude/rules/design.md`.
Нет дизайна — пропусти этот шаг, шаблон работает и без него.

### 3. Phase 0 → первый таск

1. Промпт `.docs/prompts/phase-init.md` → агент предлагает фазу → подтверждаешь → `phase-0.md`
2. Промпт `.docs/prompts/task-init.md` → `TASK.md`
3. «Реализуй задачу из TASK.md. Следуй CLAUDE.md»

Дальше — по циклу из `current-pipeline.md`.

### Пакеты для стека по умолчанию (ставятся в первом таске Phase 0)

```bash
npx shadcn@latest init
npm i next-auth@beta zod react-hook-form @hookform/resolvers bcryptjs @prisma/client @prisma/adapter-pg
npm i -D prisma tsx dotenv vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths
npm init playwright@latest
```

Скрипты в `package.json`: `type-check` = `tsc --noEmit`, `lint` = `eslint .`, `test` = `vitest run`, `test:e2e` = `playwright test`.
Настройка Prisma — `.docs/database.md`, Vitest/Playwright — `.claude/rules/testing.md`.

---

## Принципы

1. **CLAUDE.md** — конституция, агент читает всегда
2. **Фаза** = что пользователь сможет делать; **таск** = 1-2 дня, 3-7 файлов
3. **Out of scope** — защита от расползания задачи
4. **DoD** проверяешь ты; `dod-check` — необязательный второй взгляд в чистой сессии
5. **Документы обновляются вместе с кодом**: схема → `database.md`, статусы → `phase-N.md` / `_status.md`, итоги сессии → `dev-log.md`

---

## FAQ

**Проект уже идёт?** Скопируй всё так же, заполни `prd.md` и `database.md` по факту, отметь Phase 0 как ✅ и начинай с Phase 1.

**Нет авторизации / БД / ролей?** Напиши это в `prd.md` → «Отличия от стека по умолчанию» — правила в `.claude/rules/` применяются только к тому, что есть в проекте.

**Агент забыл правила?** Длинная сессия — начни новую или скажи «Следуй CLAUDE.md».

---

MIT
