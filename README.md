# NestJS + Clerk + TypeORM API Template

[![CI](https://github.com/jefmsmit/nestjs-clerk-api-ai-template/actions/workflows/ci.yml/badge.svg)](https://github.com/jefmsmit/nestjs-clerk-api-ai-template/actions/workflows/ci.yml)

A starting point for building TypeScript REST APIs with NestJS, Clerk authentication, and PostgreSQL via TypeORM. Built with best practices baked in — and a comprehensive `CLAUDE.md` to help AI assistants (like Claude Code) build features correctly from day one.

## What's Included

- **[NestJS](https://nestjs.com/)** — structured, modular TypeScript API framework
- **[Clerk](https://clerk.com/)** — authentication via JWT, with a global auth guard and `@CurrentUser()` decorator
- **[TypeORM](https://typeorm.io/)** — PostgreSQL ORM with migration support and transactional context
- **[neverthrow](https://github.com/supermacro/neverthrow)** — Railway-Oriented Programming for explicit, type-safe error handling
- **[Swagger](https://swagger.io/)** — auto-generated API docs at `/api`
- **Base classes** — `BaseEntity`, `BaseService<T>`, `CompositeService`, `BaseDto` to keep feature code minimal and consistent
- **Seeder support** — via `typeorm-extension`
- **Unit + E2E tests** — Jest with live database and Supertest

## AI-Assisted Development

This template includes a detailed `CLAUDE.md` with step-by-step procedures for common tasks:

- Creating a full feature (module, entity, migration, service, DTOs, controller, tests)
- Adding individual pieces: entities, custom repos, services, composite services, controllers, modules, DTOs, migrations, seeders, error types

These procedures encode the architectural patterns of this project so that AI coding assistants can follow them correctly without guesswork.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in:

```
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=
TEST_USER_JWT=   # Valid Clerk JWT for e2e tests
```

### 3. Set up the database

```bash
npm run db:create       # Create the Postgres database
npm run migration:run   # Run migrations
npm run db:schema:seed  # Seed initial data
```

### 4. Start the server

```bash
npm run start:dev
```

Swagger UI is available at `http://localhost:3001/api`.

## Testing

```bash
npm run test        # Unit tests
npm run test:e2e    # E2E tests (requires live DB and valid TEST_USER_JWT)
npm run test:all    # Both
```

## Project Structure

```
src/
  auth/           # Clerk auth guard
  common/         # Base classes, errors, DTOs, test utilities
  config/         # TypeORM and app config
  database/       # Migrations, seeders
  decorators/     # @CurrentUser(), @Public()
  user/           # Example feature module
test/             # E2E tests
```

## Architecture Highlights

- All routes are **authenticated by default** — use `@Public()` to opt out
- Services return `Result<T, E>` via neverthrow — controllers unwrap and throw HTTP exceptions
- `@Transactional()` decorators on service methods define transaction boundaries
- `BaseService<Entity>` for single-entity services; `CompositeService` for cross-entity coordination
- Controllers are thin adapters — zero business logic, always return DTOs

## License

MIT
