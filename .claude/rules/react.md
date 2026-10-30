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
		// call a Server Action or signIn(...)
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

- The same Zod schema is validated again on the server (Server Action / `authorize`)
- Server errors (`{ success: false, error }`) are shown to the user via a field error or a toast (`sonner`)
- `useOptimistic` — only where instant feedback matters (likes, cart, toggles)

## Global state

Local state first. Shared between distant components → React Context; complex client state → Zustand.

## Error boundaries (`error.tsx`)

```typescript
'use client'; // must be a Client Component

export default function ErrorPage({
	error,
	unstable_retry,
}: {
	error: Error & { digest?: string };
	unstable_retry: () => void;
}) {
	return (
		<div role="alert">
			<h2>Что-то пошло не так</h2>
			<button onClick={() => unstable_retry()}>Попробовать снова</button>
		</div>
	);
}
```

Props of `error.tsx` differ between Next versions — check `node_modules/next/dist/docs/` (16.2 uses `unstable_retry`, earlier versions — `reset`).

## Accessibility

- Semantic HTML first (`<button>`, `<nav>`, `<main>`), not clickable `<div>`
- Icon-only buttons have `aria-label`; focus is visible; everything works from the keyboard
