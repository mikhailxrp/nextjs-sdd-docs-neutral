## Core principles

- Next.js 16+ App Router only — no Pages Router in new code
- Server Components by default — `'use client'` only when necessary
- Server Actions for mutations, Route Handlers only for external callers
- When unsure about an API — read `node_modules/next/dist/docs/` for the installed version

## Next.js 16 — differences that break code

- `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` are Promises — always `await`
  (type helpers `PageProps<'/route'>`, `LayoutProps`: `npx next typegen`)
- `middleware.ts` → `proxy.ts`, exported function `proxy`, Node.js runtime
- Turbopack is the default bundler; a custom `webpack` config breaks `next build`
- `next lint` removed, `next build` does not lint — run `eslint` separately
- Parallel route slots (`@slot`) require `default.tsx`
- `images.domains` → `images.remotePatterns`; local images with query strings need `images.localPatterns`
- `revalidateTag(tag, 'max')` — second argument required; `updateTag(tag)` — Server Actions only
- Node.js 20.9+, TypeScript 5.1+

## Routing

- `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` (Client Component), `not-found.tsx`
- Dynamic routes: `[id]/page.tsx`; route groups `(name)/` do not add a URL segment
- Two `page.tsx` resolving to the same URL (e.g. `app/page.tsx` and `app/(app)/page.tsx`) — build error
- Layouts do not re-render on navigation — never use a layout as the only access check

## Server Components (default)

- Async, fetch data directly via Prisma
- No hooks, no browser APIs
- Can render Client Components and pass serializable props

## Client Components (`'use client'`)

Use only for: event handlers, hooks (`useState`, `useEffect`, …), browser APIs, libraries that use hooks.
Keep them small — put `'use client'` on the leaf, not on the whole page.

## Server Actions

- `'use server'` at the top of the file in `actions/`
- Order: Zod `safeParse` → access check → call a plain function from `lib/` → revalidate
- Return `{ success: boolean; error?: string; data?: T }`; wrap in try/catch, but call `redirect()` outside the try block (it works by throwing)
- Refresh cache: `revalidatePath(path)`, `revalidateTag(tag, 'max')`, or `updateTag(tag)` when the user must see their own change immediately
- Every action is a public POST endpoint — check access inside it, not only in `proxy.ts`

## Route Handlers (`app/api/`)

- For webhooks of external services, external/mobile clients, Auth.js
- Validate input with Zod; check auth (session, API key or webhook signature)

## Data fetching

- Server Components: query Prisma directly (via functions in `lib/`)
- Client Components: receive data as props from a Server Component; if client-side fetching is really needed — SWR/React Query against a Route Handler
- Do not use Server Actions for reading data — they are for mutations

## Auth & access (Auth.js v5)

```typescript
// proxy.ts — fast redirect only
export { auth as proxy } from '@/lib/auth';

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

- What is allowed is decided in the `authorized` callback in `lib/auth.ts`
- Real checks live in `lib/access.ts` (e.g. `requireUser()`, `requireRole('admin')`) and are called in pages, Server Actions and Route Handlers
- Role is stored in the JWT via `jwt`/`session` callbacks, but anything critical is re-checked against the DB
- Always set `matcher`; without it proxy runs on every static asset

## Database (Prisma 7)

- Client is generated into the project (`generator client { provider = "prisma-client"; output = "../generated/prisma" }`), import from `@/generated/prisma/client`, not `@prisma/client`
- One client instance in `lib/db.ts` (global singleton for dev) with a driver adapter (`@prisma/adapter-pg`)
- Connection URL and seed command live in `prisma.config.ts`
- Related writes — in a transaction; index frequently filtered fields
- Soft delete (`deleted_at`) only where data must be restorable or audited

## Performance

- `next/image` for images, `next/font` for fonts
- Heavy client-only components — `dynamic(() => import('./Heavy'))`
