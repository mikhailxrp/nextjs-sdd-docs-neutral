## Core principles

- Next.js 16+ App Router only — no Pages Router in new code
- Server Components by default — `'use client'` only when necessary
- Server Actions for mutations, Route Handlers only for external callers
- The exact version is in `.docs/stack.md`. When unsure about an API — read `node_modules/next/dist/docs/` for the installed version; if this file disagrees with those docs, the docs win (report the mismatch)

## Next.js 16 — differences that break code

> Checked against Next.js 16.3 docs. Re-check on every major/minor upgrade (`stack-check`).

- `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` are Promises — always `await`
  (type helpers `PageProps<'/route'>`, `LayoutProps`: `npx next typegen`)
- `middleware.ts` → `proxy.ts`, exported function `proxy`, Node.js runtime
- Turbopack is the default bundler; a custom `webpack` config breaks `next build`
- `next lint` removed, `next build` does not lint — run `eslint` separately
- Parallel route slots (`@slot`) require `default.tsx`
- `images.domains` → `images.remotePatterns`; local images with query strings need `images.localPatterns`
- `revalidateTag(tag, 'max')` — second argument recommended (`'max'` = stale-while-revalidate); `updateTag(tag)` — Server Actions only
- `error.tsx` props: `error` (type `unknown`), `retry()` (stable since 16.3; was `unstable_retry` in 16.2), `reset()`
- Minimum Node.js 20.9+, TypeScript 5.1+ (the project uses the current Node LTS from `stack.md`)

## Routing

- `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` (Client Component), `not-found.tsx`
- `app/global-error.tsx` — catches errors in the root layout (which `error.tsx` does not); Client Component with its own `<html>`/`<body>`
- Dynamic routes: `[id]/page.tsx`; route groups `(name)/` do not add a URL segment
- Two `page.tsx` resolving to the same URL (e.g. `app/page.tsx` and `app/(app)/page.tsx`) — build error
- Layouts do not re-render on navigation — never use a layout as the only access check

## Server Components (default)

- Async, read data via functions in `lib/data/` (Data Access Layer with `import 'server-only'`)
- No hooks, no browser APIs
- Pass Client Components only serializable props with the fields they need (DTO) — never a whole DB record

## Client Components (`'use client'`)

Use only for: event handlers, hooks (`useState`, `useEffect`, …), browser APIs, libraries that use hooks.
Keep them small — put `'use client'` on the leaf, not on the whole page.

## Server Actions

- `'use server'` at the top of the file in `actions/`
- Order: Zod `safeParse` → access check → call a plain function from `lib/` → revalidate
- Return `{ success: boolean; error?: string; data?: T }`; wrap in try/catch, but call `redirect()` outside the try block (it works by throwing)
- Refresh cache: `revalidatePath(path)`, `revalidateTag(tag, 'max')`, or `updateTag(tag)` when the user must see their own change immediately
- Every action is a public POST endpoint — check access inside it, not only in `proxy.ts`
- Never trust ids/roles from the form: take the user from the session, check ownership in the query
- Behind a reverse proxy with a different host — `experimental.serverActions.allowedOrigins` (check the docs for the installed version)

## Route Handlers (`app/api/`)

- For webhooks of external services, external/mobile clients, the Better Auth handler
- Validate input with Zod; check auth (session, API key or webhook signature — verify the signature before parsing)

## Data fetching

- Server Components: query Prisma via functions in `lib/data/`
- Client Components: receive data as props from a Server Component; if client-side fetching is really needed — SWR/React Query against a Route Handler
- Do not use Server Actions for reading data — they are for mutations

## Caching (Cache Components)

- Whether `cacheComponents: true` is enabled is decided at `stack-check` and recorded in `.docs/stack.md` (recent `create-next-app` enables it by default; to opt out — `node scripts/init-next.mjs -- --no-cache-components`)
- If enabled: cache shared data with `'use cache'` + `cacheLife(...)` + `cacheTag(...)`; invalidate with `revalidateTag`/`updateTag` in Server Actions
- Never put per-user data (session, cookies, headers) inside a shared `'use cache'` scope
- Exact rules (what can be read inside `'use cache'`, Suspense requirements) — from `node_modules/next/dist/docs/` for the installed version, not from memory

## Auth & access (Better Auth)

Exact API — from the Better Auth docs for the version in `stack.md` (lookup order — `AGENTS.md` → «Как работать»). Shape:

```typescript
// lib/auth.ts — server
import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { db } from '@/lib/db';

export const auth = betterAuth({
	database: prismaAdapter(db, { provider: 'postgresql' }),
	emailAndPassword: { enabled: true },
	plugins: [/* admin() for roles, … */ nextCookies()], // nextCookies() — always last
});
```

```typescript
// app/api/auth/[...all]/route.ts
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { GET, POST } = toNextJsHandler(auth);
```

```typescript
// lib/access.ts — the real checks
import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireUser() {
	const session = await getSession();
	if (!session) redirect('/login');
	return session.user;
}
```

```typescript
// proxy.ts — optimistic redirect only: checks that the cookie EXISTS, does not validate it
import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

export function proxy(request: NextRequest) {
	if (!getSessionCookie(request)) {
		return NextResponse.redirect(new URL('/login', request.url));
	}
	return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*'] };
```

- Browser: `lib/auth-client.ts` with `createAuthClient()` from `better-auth/react`; sign-in/out — `authClient.signIn.email(...)`, `authClient.signOut()`
- Real checks live in `lib/access.ts` (`requireUser()`, `requireRole('admin')`) and are called in pages, Server Actions and Route Handlers
- Roles — Better Auth `admin` plugin or an additional `role` field on the user (choose in Phase 0, follow the docs); role is read on the server from the session, never from the client
- Auth tables (user, session, account, verification) are generated by the Better Auth CLI into `schema.prisma`, then migrated with Prisma
- Always set `matcher`; without it proxy runs on every static asset

## Database (Prisma 7)

- Client is generated into the project (`generator client { provider = "prisma-client"; output = "../generated/prisma" }`), import from `@/generated/prisma/client`, not `@prisma/client`
- One client instance in `lib/db.ts` (global singleton for dev) with a driver adapter (`@prisma/adapter-pg`), `import 'server-only'`
- Connection URL and seed command live in `prisma.config.ts`
- Related writes — in a transaction; index frequently filtered fields; `select` only the fields you need
- Soft delete (`deleted_at`) only where data must be restorable or audited

## Security & observability

- Security headers in `next.config.ts` and CSP — see `.docs/rules/security.md`
- `instrumentation.ts` with `onRequestError` to log server errors (check the API in the docs for the installed version)

## Performance

- `next/image` for images, `next/font` for fonts
- Heavy client-only components — `dynamic(() => import('./Heavy'))`
