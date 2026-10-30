## Core principles

- `strict: true` in tsconfig.json — always
- No `any` — use `unknown` or a specific type
- Explicit return types on exported functions; inference is fine for locals
- Avoid `as` (use type guards) and `!` (handle `null` explicitly); no `Function` type

## interface vs type

- `interface` — object shapes, including component props
- `type` — unions, intersections, utility types

```typescript
interface ButtonProps {
	children: React.ReactNode;
	onClick?: () => void;
	variant?: 'primary' | 'secondary';
}

type Status = 'pending' | 'approved' | 'rejected';
```

## Server Actions

```typescript
type ActionResult<T = void> = {
	success: boolean;
	error?: string;
	data?: T;
};

async function createItem(input: unknown): Promise<ActionResult<Item>> {
	// ...
}
```

## Zod → TypeScript (Zod 4)

```typescript
import { z } from 'zod';

export const loginSchema = z.object({
	email: z.email(),
	password: z.string().min(8),
});

export type LoginInput = z.infer<typeof loginSchema>;
```

One schema per form/action in `lib/validations/`, reused on client and server.

## Generics

```typescript
function getById<T extends { id: string }>(id: string, items: T[]): T | undefined {
	return items.find((item) => item.id === id);
}
```

## Prisma types

```typescript
// Prisma 7: types come from the generated client, not from @prisma/client
import type { User, Prisma } from '@/generated/prisma/client';

type UserWithRelation = Prisma.UserGetPayload<{ include: { /* связь из schema.prisma */ } }>;
```

## Error handling

```typescript
try {
	await riskyOperation();
} catch (error) {
	console.error('riskyOperation failed:', error);
	return { success: false, error: 'Не удалось выполнить операцию' };
}
```
