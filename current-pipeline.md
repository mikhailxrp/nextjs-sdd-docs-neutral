# Pipeline

Статус фаз — `.docs/phases/_status.md`.

## Таск

1. Нет активного таска → промпт `.docs/prompts/task-init.md` → подтвердить → `TASK.md`
2. «Реализуй задачу из TASK.md. Следуй CLAUDE.md»
3. `npm run type-check` → `lint` → `test` → `build` (+ `test:e2e`, если есть в таске)
4. Проверить DoD руками в браузере (`TASK.md` + `.docs/dod-global.md`); по желанию — `/clear` и `.docs/prompts/dod-check.md`
5. Отметить таск ✅ в `phase-N.md`, закоммитить

## Фаза

1. Нет фазы → промпт `.docs/prompts/phase-init.md` → подтвердить → `phase-N.md`
2. Таски по циклу выше
3. Все ✅ → `npm run test:e2e` → попросить агента создать `phase-N-report.md` → фаза ✅ в `_status.md`

## Конец сессии

Запись в `.docs/dev-log.md`: что сделано, что дальше.
