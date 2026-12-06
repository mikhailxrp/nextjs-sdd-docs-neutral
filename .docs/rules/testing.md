## Stack

- **Unit / component:** Vitest + React Testing Library (jsdom)
- **E2E:** Playwright
- **Lint:** ESLint flat config (`eslint.config.mjs`) with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`; Prettier optional with `eslint-config-prettier`

## Setup (Phase 0, once)

Versions — from `.docs/stack.md` (`npm i -D <pkg>@<version>`), not "whatever is latest today".

```bash
# Vitest
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths
# Playwright
npm init playwright
```

```ts
// vitest.config.mts
import { defineConfig, configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
	plugins: [tsconfigPaths(), react()],
	test: {
		environment: 'jsdom',
		// Playwright files must not be picked up by Vitest
		exclude: [...configDefaults.exclude, 'tests/e2e/**'],
	},
});
```

In `playwright.config.ts` set `testDir: './tests/e2e'` and `webServer` (so Playwright starts the app itself).

```json
"scripts": {
	"lint": "eslint .",
	"type-check": "tsc --noEmit",
	"check": "npm run type-check && npm run lint && npm test && npm run build",
	"test": "vitest run",
	"test:watch": "vitest",
	"test:e2e": "playwright test"
}
```

## What goes where

| Test with | What | Example |
| --------- | ---- | ------- |
| Vitest | Zod schemas | `loginSchema` rejects empty email, short password |
| Vitest | Pure functions, utils, formatters | price formatting, slug generation |
| Vitest + RTL | Client Components with logic | form shows field error on invalid input |
| Vitest + RTL | Synchronous Server Components | static layout piece |
| Playwright | Key user flows | guest → `/dashboard` → redirect to `/login`; login → dashboard |
| Vitest | Access helpers / DAL functions | another user's record is not returned; wrong role is rejected |
| Playwright | `async` Server Components, pages with data | list page renders rows from DB |

**Vitest does not support `async` Server Components** — cover them with Playwright.

## Rules

- Unit tests live next to the code: `lib/validations/auth.test.ts`. E2E tests: `tests/e2e/*.spec.ts`
- Test behaviour (what the user sees / what the function returns), not implementation details
- Query by role/label (`getByRole`, `getByLabelText`), not by CSS classes
- Keep Server Action logic thin: validation (Zod) + access check + call into a plain function in `lib/`. Test the schema and the plain function directly; cover the whole action with e2e
- Do not mock what you do not own without a reason; if a test needs the DB, say so in `TASK.md` and decide: test database or e2e
- E2E data (test user, roles if the project has them, project entities) comes from `prisma/seed.ts`, not from manual clicks
- Role-based apps: e2e covers «a user without the role is denied» for every protected area
- A fixed bug gets a test that failed before the fix
- Security-relevant code (access checks, ownership filters, input schemas) always has a negative test: the wrong user / role / input is rejected
- Every task fills the «Тесты» section of `TASK.md` — either a list of tests or «не требуется» with a reason (pure markup, config)
- Do not write snapshot tests for whole pages

## Before marking a task done

`npm run check` (= `type-check` → `lint` → `test` → `build`). Playwright (`npm run test:e2e`) — when the task has an e2e scenario, and always at the end of a phase.
