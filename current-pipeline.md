# Pipeline

Статус фаз — `.docs/phases/_status.md`.

## Старт проекта (один раз)

Всё происходит в этой папке: приложение разворачивается в её корне. Не помнишь шаг — спроси агента «Что дальше?».

1. Заполнить `.docs/prd.md`
2. Промпт `.docs/prompts/stack-check.md` → проверить таблицу версий → подтвердить → `.docs/stack.md`
3. Phase 0 (ниже); её первый таск — `node scripts/init-next.mjs` разворачивает приложение в корне

## Таск

1. Нет активного таска → промпт `.docs/prompts/task-init.md` → подтвердить → `TASK.md`
2. «Реализуй задачу из TASK.md. Следуй AGENTS.md»
3. `npm run check` (`type-check` → `lint` → `test` → `build`) (+ `test:e2e`, если есть в таске); новый пакет → строка в `stack.md`
4. Проверить DoD руками в браузере (`TASK.md` + `.docs/dod-global.md`); по желанию — новая сессия (или другой агент) и `.docs/prompts/dod-check.md`
5. Отметить таск ✅ в `phase-N.md`, закоммитить, дождаться зелёного CI

## Фаза

1. Нет фазы → промпт `.docs/prompts/phase-init.md` (включает `npm outdated` + `npm audit`) → подтвердить → `phase-N.md`
2. Таски по циклу выше
3. Все ✅ → `npm run test:e2e` + `npm audit --omit=dev` → попросить агента создать `phase-N-report.md` → фаза ✅ в `_status.md`

## Конец сессии

Запись в `.docs/dev-log.md`: что сделано, что дальше.
