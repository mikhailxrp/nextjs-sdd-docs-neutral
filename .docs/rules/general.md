## Universal

- One file = one responsibility
- Always handle errors explicitly (try/catch, fallback UI)
- No magic numbers — use named constants
- Prefer simple over clever
- Never hardcode secrets — always use .env.local
- Before writing code — make sure you understand the task fully
- If task is unclear — ask ONE question before coding
- Don't trust your memory for library APIs and versions — check the docs for the installed version (`.docs/stack.md`)

Language-specific rules: `typescript.md`, `react.md`, `nextjs.md`, `ui.md`. Security: `security.md`. Versions: `stack-versions.md`.

## HTML / JSX

- Semantic tags first: `<main>`, `<section>`, `<article>`, `<nav>`
- Accessibility required: `alt` on images, `aria-*` and `role` where needed
- No inline styles — use Tailwind classes

## CSS / Tailwind

- Mobile-first by default: base styles → `sm:` → `md:` → `lg:`
- Use Tailwind utilities — custom CSS only when absolutely needed
- Dark mode (`dark:`) only if the design has dark tokens — see `design.md`
- Avoid `!important` except for utility overrides

## Error Handling

- Always wrap async operations in try/catch
- User sees: friendly message. Log sees: full error (without passwords, tokens, personal data)
- Never suppress errors silently
