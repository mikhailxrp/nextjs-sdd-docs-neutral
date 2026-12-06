## Tailwind CSS v4

- No `tailwind.config.ts`. Tailwind is wired by `create-next-app` (`@import "tailwindcss";` in `app/globals.css`; in recent versions via the `@tailwindcss/turbopack` loader in `next.config.ts`, earlier — `postcss.config.mjs` with `@tailwindcss/postcss`). Keep whatever it generated; check `npx shadcn@latest init` works with it
- Theme lives in CSS: `@theme { … }` and shadcn variables in `:root` / `.dark`
- Mobile-first: base → `sm:` → `md:` → `lg:`; dark mode via `dark:`
- No inline `style={{}}`; no `!important` except utility overrides
- Conditional classes: `cn()` from `@/lib/utils`, never string concatenation
- Same markup repeated 3+ times → extract a component

## shadcn/ui

- Init once: `npx shadcn@latest init` (creates `components.json`, `lib/utils.ts`, theme variables)
- Add on demand: `npx shadcn@latest add button input field card …` → copied into `components/ui/`, it is our code
- Check shadcn first, write a custom component only if nothing fits
- Project variants go into the component's `variants`, not into wrapper copies
- Colors/radii only from theme tokens (`bg-background`, `text-muted-foreground`), no hex in components
- Restyling the app = editing CSS variables in `globals.css`, not every component
- Forms: `field` + `react-hook-form` `Controller` + `zodResolver` (example in `react.md`). Toasts: `sonner`. Icons: `lucide-react`
- Data tables/lists: `table` (+ TanStack Table when sorting/filtering is needed)

## Screen states

Every screen that loads data has: loading (`loading.tsx` or `skeleton`), empty, error (`error.tsx`), success.

## Responsiveness

Check 375px and desktop (1280px). Prefer `container` / `max-w-*` + padding over fixed widths. Tap targets ≥ 40px on mobile.
