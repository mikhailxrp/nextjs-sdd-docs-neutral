# Database Schema

Актуальная схема БД (Prisma 7 + PostgreSQL). Обновляй после каждой миграции —
это источник правды для агента. В `prd.md` только список сущностей.

**Конвенция:** поля в коде — camelCase, в БД — snake_case через `@map`,
таблицы — во множественном числе через `@@map`.

---

## Настройка (один раз, Phase 0)

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"   // добавь generated/ в .gitignore
}

datasource db {
  provider = "postgresql"             // url задаётся в prisma.config.ts
}
```

```ts
// prisma.config.ts
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
	datasource: { url: env('DATABASE_URL') },
});
```

Клиент — один экземпляр в `lib/db.ts` с `@prisma/adapter-pg`, импорт из `@/generated/prisma/client`.

---

## Модели

### `users`

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  emailVerified DateTime? @map("email_verified")
  passwordHash  String?   @map("password_hash") // только для входа по паролю; у OAuth-юзеров null
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  @@map("users")
}
```

**Назначение:** пользователи. Если в проекте есть роли (см. «Роли» в `prd.md`), добавь `enum Role { … }` с набором ролей проекта и поле `role Role @default(<роль по умолчанию>)`.

> Поля `name`, `email`, `image`, `emailVerified` названы так, как ожидает
> `@auth/prisma-adapter`. Сессии хранятся в JWT, таблицы `Session` нет.
> При подключении OAuth или входа по email-ссылке добавь модели `Account` и
> `VerificationToken` из доки адаптера: authjs.dev/getting-started/adapters/prisma.

---

### `< название >`

```prisma
model < Name > {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("< names >")
}
```

**Назначение:** < … >

---

## Команды

```bash
npx prisma migrate dev --name <name>   # создать и применить миграцию (dev)
npx prisma migrate deploy              # применить миграции (production)
npx prisma generate                    # перегенерировать клиент
npx prisma db seed                     # тестовые данные из prisma/seed.ts
npx prisma studio                      # просмотр данных
```

Seed создаёт минимум данных для разработки и e2e: тестового пользователя (и по одному на каждую роль, если роли есть).
