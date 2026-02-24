# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run start:dev        # Watch mode (recommended for development)
npm run build            # Compile TypeScript

# Testing
npm run test             # Unit tests (runs *.spec.ts in src/)
npm run test:e2e         # E2E tests (requires live DB and valid TEST_USER_JWT)
npm run test:all         # Both unit and e2e
npm run test:watch       # Unit tests in watch mode

# Single test file
npx jest src/user/user.service.spec.ts

# Linting / formatting
npm run lint             # ESLint with auto-fix
npm run format           # Prettier

# Database
npm run db:create        # Create the Postgres database
npm run db:recreate      # Drop, recreate, migrate, and seed
npm run migration:run    # Run pending migrations
npm run migration:revert # Revert last migration
npm run migration:create --name=<migration_name>  # Scaffold new migration
npm run db:schema:seed   # Run seeders
```

## Environment Variables

Copy `.env` and fill in:

```
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=
TEST_USER_JWT=   # Valid Clerk JWT for e2e tests (must be non-expired)
```

## Architecture

This is a NestJS REST API template integrating **Clerk** (auth), **PostgreSQL** via **TypeORM**, and **neverthrow** for Railway-Oriented Programming (ROP) error handling.

### Auth Flow

`ClerkAuthGuard` (`src/auth/clerk-auth.guard.ts`) is registered globally as `APP_GUARD`. Every request is authenticated by default. To make a route public, use the `@Public()` decorator (`src/decorators/public.decorator.ts`).

On each authenticated request, the guard:
1. Validates the Bearer JWT via Clerk
2. Upserts the Clerk user into the local `users` table via `UserService.createOrUpdateByExternalId`
3. Attaches the local `User` entity to `request['user']`

Use `@CurrentUser()` (`src/decorators/current-user.decorator.ts`) to access the authenticated user in controllers.

### Error Handling Pattern (neverthrow)

Services return `Result<T, E>` (from `neverthrow`) instead of throwing. Controllers unwrap results and throw NestJS HTTP exceptions:

```typescript
const result = await this.service.doSomething(id);
if (result.isErr()) {
  throw new NotFoundException(result.error);
}
return result.value;
```

Error types live in `src/common/errors/`: `NotFoundError`, `AlreadyExistsError`, `InvalidUpdateError`, `InvalidAccessError`.

### Base Classes

- **`BaseEntity`** (`src/common/repository/BaseEntity.ts`): All entities extend this — provides `id` (UUID), `createdAt`, `updatedAt`.
- **`BaseService<Entity>`** (`src/common/service/BaseService.ts`): Provides `read`, `create`, `update` with `@Transactional` decorators.
- **`CompositeService`** (`src/common/service/CompositeService.ts`): For services that coordinate across multiple other services.
- **`BaseDTO`** (`src/common/repository/BaseDTO.ts`): Type with `id`, `createdAt`, `updatedAt`.

### Database Migrations

Migrations live in `src/database/migrations/`. Use `src/database/migration.helpers.ts` for shared column definitions (e.g., `standardColumns`). The TypeORM CLI config is at `src/config/typeorm.config.ts`.

### Testing

Unit tests (`*.spec.ts` in `src/`) spin up the full `AppModule` against a live database and use `typeorm-transactional`. The setup file `src/common/test-utils/test-transactions-setup.ts` initializes the transactional context globally.

`src/common/test-utils/test-data.ts` provides helpers (`getTestUser`, `generateEmail`, `generateId`) for use in specs.

E2E tests in `test/` use `supertest` and require a real Clerk `TEST_USER_JWT` in `.env`.

### Swagger

Available at `http://localhost:3001/api` when running locally. Controllers use `@ApiTags`, `@ApiOperation`, `@ApiOkResponse`, etc. for documentation.

### Module Structure

Each feature module follows: `*.entity.ts` → `*.repo.ts` → `*.service.ts` → `*.controller.ts` → `*.module.ts`. The `UserModule` exports its service and repo so they can be consumed by `AppModule` and other modules.
