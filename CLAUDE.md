@AGENTS.md

# CLAUDE.md — дополнения для Claude Code

Все правила проекта — в `AGENTS.md` (подключён строкой выше) и в `.docs/rules/`. Здесь только то, что относится к Claude Code. Правила сюда не копируй: другие агенты (Codex, Antigravity) этот файл не читают.

## Правила по темам подключаются сразу

@.docs/rules/general.md
@.docs/rules/stack-versions.md
@.docs/rules/security.md
@.docs/rules/nextjs.md
@.docs/rules/react.md
@.docs/rules/typescript.md
@.docs/rules/ui.md
@.docs/rules/design.md
@.docs/rules/testing.md

## Инструменты Claude Code

- Документация библиотек — MCP Context7, если подключён (с версией из `.docs/stack.md`); иначе — порядок из `AGENTS.md`.
- Нужно решение пользователя — задай вопрос через встроенный инструмент вопросов, а не продолжай на догадках.
- Новая чистая сессия для `.docs/prompts/dod-check.md` — `/clear`.
