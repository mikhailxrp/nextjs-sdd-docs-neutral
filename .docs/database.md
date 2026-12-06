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

Клиент — один экземпляр в `lib/db.ts` с `@prisma/adapter-pg` и `import 'server-only'`, импорт из `@/generated/prisma/client`.
Точный синтаксис `prisma.config.ts` и генератора — сверить с докой Prisma для версии из `.docs/stack.md`.

---

## Модели

### Таблицы авторизации (Better Auth)

Модели `User`, `Session`, `Account`, `Verification` **не пишем руками**: их генерирует CLI Better Auth
по конфигу `lib/auth.ts` (с учётом подключённых плагинов, например `admin` для ролей):

```bash
npx auth@<версия из stack.md> generate   # дописывает модели в schema.prisma (команду сверить с докой)
npx prisma migrate dev --name auth       # миграцию создаёт и применяет Prisma
```

После генерации:
- добавь `@@map` / `@map` в snake_case, если так принято в проекте, и проверь, что Better Auth это поддерживает (опции `modelName` / `fields` в конфиге);
- впиши итоговые модели сюда, в этот раздел;
- пароль хранится в `Account` в виде хеша (хеширует Better Auth), в `User` поля пароля нет.

**Роли:** если в проекте есть роли (см. «Роли» в `prd.md`) — плагин `admin` Better Auth или дополнительное поле `role` пользователя; набор ролей проекта перечисли здесь.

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
npx prisma migrate deploy              # применить миграции (production; перед этим — бэкап БД)
npx prisma generate                    # перегенерировать клиент
npx prisma db seed                     # тестовые данные из prisma/seed.ts
npx prisma studio                      # просмотр данных
```

Seed создаёт минимум данных для разработки и e2e: тестового пользователя (и по одному на каждую роль, если роли есть).
Пользователей в seed создавай через API Better Auth (`auth.api.signUpEmail`), а не прямой записью в таблицы: так пароль будет захеширован правильно.
Пароли тестовых пользователей — только для dev/e2e, seed не запускается на production.
