# Harbor — Resort Management CRM

MERN monorepo CRM for resort operations with complete RBAC, JWT auth, and repository-backed mock data ready to swap for MongoDB.

## Stack

| Layer | Tech |
|---|---|
| Web | React 18, Vite, TanStack Query, Zustand, React Router, CSS Modules |
| API | Express, TypeScript, Zod, JWT + HttpOnly refresh cookies |
| Shared | `@crm/types` — roles, permissions, DTOs |
| Data | `DATA_SOURCE=mock` (default). Same repository interfaces for future `mongo` |

## Quick start

```bash
npm install
npm run build -w @crm/types
npm run dev:api    # http://localhost:4000
npm run dev:web    # http://localhost:5173  (proxies /api → API)
```

## Demo accounts

Password for all: `Password123!`

| Email | Role |
|---|---|
| `director@resort.local` | Director |
| `manager@resort.local` | Resort Manager |
| `sales@resort.local` | Sales Manager |
| `frontdesk@resort.local` | Front Desk |

## Roles & permissions

| Permission | Director | Resort Manager | Sales Manager | Front Desk |
|---|---|---|---|---|
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| Guests read/write | ✓ | ✓ | ✓ | ✓ |
| Reservations | ✓ | ✓ | ✓ | ✓ |
| Check-in / out | ✓ | ✓ | — | ✓ |
| Leads | ✓ | ✓ | ✓ | — |
| Properties write | ✓ | ✓ | — | — |
| Team write | ✓ | ✓ (below own rank) | — | — |
| Settings | ✓ | — | — | — |

Property scoping: Director sees all properties. Other roles are scoped to their assigned property.

## Architecture

```
apps/api          Controller → Service → Repository → DataSource
apps/web          Pages → Hooks → services/*.api.ts → /api
packages/types    Shared Role / Permission / DTO contracts
```

### Swap mock → Mongo later

1. Implement `Mongo*Repository` classes against the interfaces in [`apps/api/src/shared/data/repository-types.ts`](apps/api/src/shared/data/repository-types.ts).
2. Update the factory in [`apps/api/src/shared/data/data-source.ts`](apps/api/src/shared/data/data-source.ts).
3. Set `DATA_SOURCE=mongo` and `MONGODB_URI=...` in `apps/api/.env`.
4. Optional: `docker compose --profile mongo up -d` for local Mongo.

Services and controllers do not change.

## Auth model

- Access JWT (~15m) held in memory on the client (not `localStorage`).
- Refresh token in HttpOnly, `SameSite=Strict` cookie under `/api/auth`.
- Login rate-limited; account lockout after repeated failures.
- Authorization checked on every protected API route via `authorize(...)` middleware.

## Scripts

| Command | Description |
|---|---|
| `npm run dev:api` | API with hot reload |
| `npm run dev:web` | Vite frontend |
| `npm run build` | Build all workspaces |
| `npm run build:types` | Rebuild shared types |

## Brand

Product name **Harbor**. Custom “resort ink” UI (Fraunces + DM Sans) — no shadcn.
# ResortCRM
