## Component structure

```typescript
'use client'; // only if the component needs state/handlers

// 1. Imports
import { useState } from 'react';
import { Button } from '@/components/ui/button';

// 2. Types
interface CounterProps {
	title: string;
	onSubmit: () => void;
}

// 3. Component
export function Counter({ title, onSubmit }: CounterProps) {
	// 4. Hooks
	const [count, setCount] = useState(0);

	// 5. Handlers
	const handleClick = () => {
		setCount((c) => c + 1);
		onSubmit();
	};

	// 6. Early returns
	if (!title) return null;

	// 7. Render
	return (
		<section>
			<h2>{title}</h2>
			<Button onClick={handleClick}>Clicked {count}</Button>
		</section>
	);
}
```

- One component per file, named export, props destructured in the signature
- Hooks only at the top level of components / custom hooks (`use…`)
- Lists: `key` from a stable id, never the array index
- Derived values — compute during render; `useMemo`/`useCallback` only for measured slow spots
- `useEffect` — only to sync with something outside React (subscriptions, browser APIs), always with cleanup

## Forms (shadcn Field + react-hook-form + Zod)

```typescript
'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';

export function LoginForm() {
	const form = useForm<LoginInput>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: '', password: '' },
	});

	const onSubmit = async (data: LoginInput) => {
		// call a Server Action or authClient.signIn.email(...)
	};

	return (
		<form onSubmit={form.handleSubmit(onSubmit)}>
			<Controller
				name="email"
				control={form.control}
				render={({ field, fieldState }) => (
					<Field data-invalid={fieldState.invalid}>
						<FieldLabel htmlFor={field.name}>Email</FieldLabel>
						<Input {...field} id={field.name} aria-invalid={fieldState.invalid} />
						{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
					</Field>
				)}
			/>
		</form>
	);
}
```

- The same Zod schema is validated again on the server (Server Action / Route Handler)
- Server errors (`{ success: false, error }`) are shown to the user via a field error or a toast (`sonner`)
- `useOptimistic` — only where instant feedback matters (likes, cart, toggles)

## Global state

Local state first. Shared between distant components → React Context; complex client state → Zustand.

## Error boundaries (`error.tsx`, `global-error.tsx`)

```typescript
'use client'; // must be a Client Component

import { useEffect } from 'react';

export default function ErrorPage({
	error,
	retry,
}: {
	error: unknown;
	retry: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<div role="alert">
			<h2>Что-то пошло не так</h2>
			<button onClick={() => retry()}>Попробовать снова</button>
		</div>
	);
}
```

- `error` is `unknown` (a Client Component may throw a non-Error) — narrow with `instanceof Error` before reading `message`/`digest`
- In production, errors from Server Components arrive with a generic message; match them to server logs via `error.digest`
- `retry()` re-fetches and re-renders (stable since Next 16.3; 16.2 — `unstable_retry`); `reset()` only clears the error state
- `error.tsx` does not catch errors of the layout in the same segment; the root layout is covered by `app/global-error.tsx` (renders its own `<html>`/`<body>`)
- Props differ between Next versions — check `node_modules/next/dist/docs/` for the installed version

## Accessibility

- Semantic HTML first (`<button>`, `<nav>`, `<main>`), not clickable `<div>`
- Icon-only buttons have `aria-label`; focus is visible; everything works from the keyboard
