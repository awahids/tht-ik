# Infokes Explorer

Monorepo Bun workspace that exposes a versioned Elysia API backed by PostgreSQL and Prisma, plus a Vue 3 explorer UI that mimics Windows Explorer behaviour.

## Tech Stack
- **Runtime:** Bun (workspaces enabled)
- **Backend:** Elysia, Prisma ORM, PostgreSQL
- **Frontend:** Vue 3 (Composition API) + Vite
- **Shared:** `@infokes/types` package with DTO contracts

## Project Structure
```
apps/
  backend/      # Elysia API + Prisma schema + seed script
  frontend/     # Vue 3 explorer client powered by Vite
packages/
  types/        # Shared API response contracts
```

## Prerequisites
- Bun ≥ 1.0
- PostgreSQL instance

## Getting Started
1. **Install dependencies**
   ```bash
   bun install
   ```
   > If Bun cannot write to your default temp directory (e.g. inside a sandbox), set `TMPDIR` to a writable path in the repo, e.g. `TMPDIR=./.tmp bun install`.

2. **Configure environment variables**
   ```bash
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```
   Update `DATABASE_URL` to point at your PostgreSQL database and change `VITE_API_BASE_URL` if your backend runs on a different host/port.

3. **Provision the database**
   ```bash
   bun run db:generate     # prisma client
   bun run db:push         # apply schema
   bun run db:seed         # optional demo data
   ```

4. **Start the services**
   - Backend API: `bun run dev:backend`
   - Frontend UI: `bun run dev:frontend`

   The API listens on `http://localhost:3001/api/v1/...` and exposes
   - `GET /folders/tree` – full hierarchy for the left panel
   - `GET /folders/:id/children` – direct folders/files for the right panel

   The Vue app defaults to `http://localhost:5173` and consumes the API via the shared DTOs.

## Notable Features
- Recursive Prisma repository + service layer to keep the API clean and testable.
- Custom tree builder and Vue components (no third-party tree library) with expand/collapse behaviour.
- Optional file listing in the right pane with counts for folders and files.
- Versioned REST namespace (`/api/v1`) to allow future evolution.

## Next Steps
- Add automated tests (unit tests for services and components).
- Containerise services (e.g. docker-compose) for reproducible local setup.
- Implement search and pagination for very large datasets.
