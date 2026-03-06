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

## Procedures

### Creating a New Feature (entity + module + service + controller)

Use this when adding a new set of REST endpoints where the entity and module do not yet exist.

**Gather requirements first — ask all of these before writing any code:**

1. What are the entity's fields and their types?
2. Does it need custom queries beyond basic CRUD? → determines whether a custom repo is needed
3. Does it need to aggregate data across other entities? → determines whether a `CompositeService` is needed (in addition to the `BaseService`)
4. Should the module be top-level (`AppModule`) or nested inside a parent module?
5. What HTTP endpoints are needed, and who can access them (authenticated or public)?

**Implementation order:**

1. **Module** — follow _Adding a Module_ first; the entity must live inside it
2. **Entity** — follow _Adding a New Entity_ (includes repo tests if custom repo)
3. **Migration** — follow _Adding a Migration_
4. **BaseService** — follow _Adding a Service_ using `BaseService<Entity>` (includes unit tests)
5. **CompositeService** (if needed) — follow _Adding a Service_ using `CompositeService`; add it as a provider in the module (includes unit tests)
6. **DTOs** — follow _Adding DTOs_; update the module if needed
7. **Controller** — follow _Adding a Controller_; update the module to register it (includes e2e tests)

### Adding a New Entity

**Before starting:** Ask whether the entity's module should be top-level (imported into `AppModule`) or nested inside an existing parent module.

**Steps:**

1. **Entity** (`src/<feature>/<feature>.entity.ts`) — always required. Extend `BaseEntity`.

2. **Repository** — choose one:
   - **Custom repo** (`src/<feature>/<feature>.repo.ts`): Only if you need custom queries. Extend `Repository<Entity>`. See `UserRepo` for the pattern. Write a unit test in `src/<feature>/<feature>.repo.spec.ts` covering each custom query method — both the found and not-found cases.
   - **No custom repo**: Inject `@InjectRepository(Entity) private repo: Repository<Entity>` directly wherever needed.

3. **Module** (`src/<feature>/<feature>.module.ts`) — import `TypeOrmModule.forFeature([Entity])`. Register the custom repo as a provider and export it if other modules need it.

4. **Register the module** — import into `AppModule` (top-level) or into the parent feature module (nested).

5. **Migration** — always required for any new or changed entity:
   ```bash
   npm run migration:create --name=create-<feature>
   ```
   Then implement `up` and `down` in the generated file.

### Adding a Service

Services are the sole business logic layer — controllers and other consumers must never access repos directly. Services are also the transaction boundary; use `@Transactional()` to demarcate writes.

**Choose the base class:**

- **`BaseService<Entity>`** — when the service is a direct abstraction over a single entity's persistence. It provides `read`, `create`, and `update` out of the box. The repo it receives must live in the same module.
- **`CompositeService`** — when the service aggregates data or behaviour across multiple entities by coordinating other `BaseService` instances. A `CompositeService` should only call other services, never access repos directly.

**Steps:**

1. **Create** `src/<feature>/<feature>.service.ts`.
   - For `BaseService`: `extends BaseService<Entity>`, inject the repo in the constructor.
   - For `CompositeService`: `extends CompositeService`, inject the required services in the constructor.

2. **Transactions** — annotate write methods with `@Transactional()`. Read-only methods that need to participate in a caller's transaction can use `@Transactional({ propagation: Propagation.SUPPORTS })`.

3. **Return types** — all methods return `Promise<Result<T, E>>` using `neverthrow`. Never throw; use `okAsync` / `errAsync`.
   - `T` is the returned entity or array of entities
   - `E` is a union of the error types that can occur for that specific operation. Available errors: `NotFoundError`, `AlreadyExistsError`, `InvalidUpdateError`, `InvalidAccessError` (all in `src/common/errors/`)

4. **Tests** — write a unit test in `src/<feature>/<feature>.service.spec.ts` for every method not inherited from `BaseService`. Spin up `AppModule` and the feature module against the live database. Cover both the success path (`isOk()`) and every error path (`isErr()`) for each method. Use `generateId()` and `generateEmail()` from `src/common/test-utils/test-data.ts` to generate test data:
   ```typescript
   beforeAll(async () => {
     moduleRef = await Test.createTestingModule({
       imports: [AppModule, FeatureModule],
       providers: [FeatureService, FeatureRepo],
     }).compile();
     service = moduleRef.get<FeatureService>(FeatureService);
   });
   ```

5. **Register** the service as a provider in its module. Export it if other modules need to consume it.

### Adding DTOs

DTOs are the only types controllers may return or accept as request bodies. Each feature needs a response DTO, and a create/update DTO for any write endpoints.

**Response DTO** (`src/<feature>/<feature>.dto.ts`):
- Extend `BaseDto` (`src/common/dto/base.dto.ts`) — provides `id`, `createdAt`, `updatedAt`
- Constructor accepts the entity and maps each field explicitly
- Decorate every field with `@ApiProperty()` for Swagger

**Create/Update DTOs** — use the utility types from `src/common/dto/create.dto.ts`:
- `CreateDto<Entity>` — omits `id`, `createdAt`, `updatedAt`; use as the `@Body()` type on POST endpoints
- `UpdateDto<Entity>` — same omissions but all fields optional; use as the `@Body()` type on PATCH endpoints

### Adding a Controller

Controllers are thin HTTP adapters — zero business logic. They call a service, unwrap the `Result`, and either return a DTO or throw a NestJS HTTP exception.

**Steps:**

1. **Create** `src/<feature>/<feature>.controller.ts`. Inject the relevant service(s) in the constructor — never a repo.

2. **DTOs** — controllers must never return raw entities.
   - **Response**: return a DTO that extends `BaseDto` (`src/common/dto/base.dto.ts`), constructed from the entity.
   - **Create request body**: accept a `CreateDto<Entity>` (`@Body()`).
   - **Update request body**: accept an `UpdateDto<Entity>` (`@Body()`). Note: `UpdateDto` does not exist yet and will need to be created when first needed.

3. **Unwrap results** — map each `Result` error type to the appropriate NestJS HTTP exception:
   ```typescript
   const result = await this.service.doSomething(id);
   if (result.isErr()) {
     throw new NotFoundException(result.error);
   }
   return new FeatureDto(result.value);
   ```

4. **Auth** — all routes are authenticated by default via the global `ClerkAuthGuard`. Use `@Public()` to opt out. Use `@CurrentUser()` to inject the authenticated `User`.

5. **Swagger** — decorate the class with `@ApiTags('...')` and `@ApiBearerAuth()`. Decorate each method with `@ApiOperation`, `@ApiOkResponse` (referencing the DTO type), and appropriate error response decorators (`@ApiNotFoundResponse`, etc.).

6. **Register** the controller in its module's `controllers` array.

7. **E2E tests** — create `test/<feature>/<feature>.e2e-spec.ts`. Spin up the full app and use `supertest` to hit each endpoint. Every endpoint must cover:
   - No auth token → 403
   - Invalid auth token → 403
   - Happy path → expected 2xx with correct DTO shape
   - Every error condition the controller can return (404, 409, 400, etc.)

   Use `TEST_USER_JWT` from `process.env` for authenticated requests. See `test/user/users.e2e-spec.ts` for the setup pattern:
   ```typescript
   beforeAll(async () => {
     const moduleFixture = await Test.createTestingModule({
       imports: [AppModule, FeatureModule],
     }).compile();
     app = moduleFixture.createNestApplication();
     app.useGlobalPipes(new ValidationPipe({ transform: true }));
     await app.init();
   });
   ```

### Adding a Module

**Before starting:** Ask whether the module should be top-level (imported into `AppModule`) or nested inside an existing parent module.

**Steps:**

1. **Create** `src/<feature>/<feature>.module.ts`.

2. **Imports** — if the module owns an entity, import `TypeOrmModule.forFeature([Entity])`.

3. **Providers** — register the custom repo (if any) and service(s).

4. **Controllers** — register the controller (if any).

5. **Exports** — export anything other modules need to consume:
   - Export the service if other modules will call it.
   - Export the custom repo and re-export `TypeOrmModule.forFeature([Entity])` if other modules need to inject the repo or `Repository<Entity>` directly. See `UserModule` for this pattern.

6. **Register the module** — import into `AppModule` (top-level) or into the parent feature module (nested).

### Adding a New Error Type

Before creating a new error type, check whether an existing one fits: `NotFoundError`, `AlreadyExistsError`, `InvalidUpdateError`, `InvalidAccessError` (all in `src/common/errors/`). Add a new type only when none of the existing ones accurately describe the failure condition.

**Steps:**

1. **Create** `src/common/errors/<ErrorName>.ts`:
   ```typescript
   export class <ErrorName> extends Error {}
   ```

2. **Map to an HTTP exception** in any controller that handles it:

   | Error | HTTP Exception |
   |---|---|
   | `NotFoundError` | `NotFoundException` (404) |
   | `AlreadyExistsError` | `ConflictException` (409) |
   | `InvalidUpdateError` | `BadRequestException` (400) |
   | `InvalidAccessError` | `ForbiddenException` (403) |

   Choose the HTTP exception that best matches the semantics of the new error and apply it consistently across all controllers that use it.

### Adding a Migration

Migrations are required for every new or changed entity. Always implement both `up` and `down` — `down` must fully reverse `up` wherever possible.

**Steps:**

1. **Scaffold** the migration:
   ```bash
   npm run migration:create --name=<descriptive_name>
   ```
   This generates a timestamped file in `src/database/migrations/`.

2. **Implement `up`**:
   - **New table**: use `queryRunner.createTable()` with `Table` and `TableColumn` from `typeorm`. Always spread `standardColumns` from `src/database/migration.helpers.ts` — these provide `id`, `created_at`, and `updated_at`.
   - **Alter existing table**: use `queryRunner.addColumn()`, `queryRunner.dropColumn()`, `queryRunner.changeColumn()`, etc.
   - Column names must be `snake_case` to match the `name` property on the entity's `@Column` decorators.

3. **Implement `down`** to fully reverse `up`:
   - Drop tables created in `up` with `queryRunner.dropTable()`.
   - Remove columns added in `up` with `queryRunner.dropColumn()`.

4. **Run** the migration:
   ```bash
   npm run migration:run
   ```

### Adding a Seeder

Seeders populate the database with initial or test data. All seeders use `typeorm-extension` and run against a clean database (schema is dropped and recreated before seeding).

**Steps:**

1. **Create** `src/database/<feature>.seeder.ts` implementing `Seeder`:
   ```typescript
   import { DataSource } from 'typeorm';
   import { Seeder, SeederFactoryManager } from 'typeorm-extension';
   import { MyEntity } from '../<feature>/<feature>.entity';

   export class MyEntitySeeder implements Seeder {
     public async run(
       dataSource: DataSource,
       _factoryManager: SeederFactoryManager,
     ): Promise<any> {
       const repo = dataSource.getRepository(MyEntity);
       await repo.save({ /* fields */ });
     }
   }
   ```

2. **Register** the seeder in `src/database/seed.ts` by adding it to the `seeds` array:
   ```typescript
   seeds: [MainSeeder, UserSeeder, MyEntitySeeder],
   ```

3. **Run** all seeders:
   ```bash
   npm run db:schema:seed
   ```

### Pagination

All list endpoints use offset/page-based pagination via shared types in `src/common/pagination/`.

**Types:**
- **`PaginationParams`** (`src/common/pagination/pagination-params.dto.ts`) — query param class. `page` defaults to 1, `limit` defaults to 20, max limit is 100. `ValidationPipe({ transform: true })` converts string params to numbers.
- **`Page<T>`** (`src/common/pagination/page.type.ts`) — plain interface used by the service layer: `{ items, totalItems, totalPages, currentPage, pageSize }`.
- **`PageDto<TDto>`** (`src/common/pagination/page.dto.ts`) — generic controller response. Accepts a mapper function to convert entities to DTOs.

**In a service:**

`BaseService` provides `list(params: PaginationParams): Promise<Result<Page<Entity>, never>>` for free — no additional implementation needed. Override it in the feature service for custom filtering.

**In a controller:**

```typescript
@Get()
async listItems(@Query() params: PaginationParams): Promise<PageDto<ItemDto>> {
  const result = await this.itemService.list(params);
  if (result.isErr()) {
    throw new Error('Unexpected error listing items');
  }
  return new PageDto(result.value, (i) => new ItemDto(i as Item));
}
```

**E2E setup:** Add `app.useGlobalPipes(new ValidationPipe({ transform: true }))` before `app.init()` to enable validation (400s for out-of-range params).
