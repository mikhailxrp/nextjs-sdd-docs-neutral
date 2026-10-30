## Universal

- One file = one responsibility
- Always handle errors explicitly (try/catch, fallback UI)
- No magic numbers — use named constants
- Prefer simple over clever
- Never hardcode secrets — always use .env.local
- Before writing code — make sure you understand the task fully
- If task is unclear — ask ONE question before coding

## TypeScript

- `strict: true` in tsconfig.json — no exceptions
- No `any` — use `unknown` if dynamic type needed
- Interfaces for props, types for unions/intersections
- Zod schemas → infer types via `z.infer<typeof schema>`
- Explicit return types on exported functions

## React / Next.js

- Functional components only — no class components
- Server Component by default — `'use client'` only when needed
- One component per file
- Props destructuring in function signature
- Early returns for conditional rendering

## HTML / JSX

- Semantic tags first: `<main>`, `<section>`, `<article>`, `<nav>`
- Accessibility required: `alt` on images, `aria-*` and `role` where needed
- No inline styles — use Tailwind classes

## CSS / Tailwind

- Mobile-first by default: base styles → `sm:` → `md:` → `lg:`
- Use Tailwind utilities — custom CSS only when absolutely needed
- Dark mode support via `dark:` prefix
- Avoid `!important` except for utility overrides

## Error Handling

- Always wrap async operations in try/catch
- User sees: friendly message. Console sees: full error
- Never suppress errors silently
