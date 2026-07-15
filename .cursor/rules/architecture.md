# Architecture Rules

> Rules governing system design, project structure, layering, and modularity.

---

## 📐 Project Structure

### Monorepo Layout (preferred for full-stack projects)
```
/
├── apps/
│   ├── web/           # Frontend application
│   ├── api/           # Backend application
│   └── mobile/        # (if applicable)
├── packages/
│   ├── types/         # Shared TypeScript types
│   ├── utils/         # Shared utility functions
│   ├── config/        # Shared config (eslint, tsconfig, etc.)
│   └── ui/            # Shared UI component library
├── .cursor/           # Cursor AI rules
├── .github/           # CI/CD workflows
├── docker-compose.yml
└── README.md
```

### Single-App Layout
```
src/
├── modules/           # Feature-based modules (preferred)
│   └── [feature]/
│       ├── controllers/
│       ├── services/
│       ├── models/
│       ├── dto/
│       ├── tests/
│       └── index.ts
├── shared/            # Cross-cutting concerns
│   ├── middleware/
│   ├── guards/
│   ├── utils/
│   └── types/
├── config/            # Environment & app config
└── main.ts / index.ts
```

---

## 🏛️ Layered Architecture

Enforce a strict **one-direction dependency** rule:

```
Controller → Service → Repository → Database
     ↓           ↓           ↓
  (HTTP)     (Business)   (Data Access)
```

- **Controllers**: Handle HTTP/WS input, delegate to services, format responses. No business logic.
- **Services**: Contain all business logic. Must be testable in isolation (no HTTP, no DB).
- **Repositories**: Abstract all database access. Services must never query DB directly.
- **Models/Entities**: Define data shape. No methods except simple validators/formatters.

---

## 🧩 Module Design

### Domain-Driven Design (DDD) Alignment
- Group code by **business domain**, not by technical layer.
- Each module owns its data — avoid cross-module database queries.
- Use events/messaging for inter-module communication.

### Module Rules
```ts
// ✅ Each module exposes a clean public API via its index.ts
// modules/users/index.ts
export { UsersService } from './users.service';
export { UserDto } from './dto/user.dto';
// ❌ Do NOT export internal repositories or private helpers
```

- Modules must **not** import from sibling module internals — only from their `index.ts`.
- Circular dependencies between modules are **forbidden**.

---

## 🔌 Dependency Injection

- Prefer constructor injection over property injection.
- All service dependencies should be explicitly declared — no singletons hidden in module scope.
- Use a DI container (e.g., NestJS, InversifyJS, tsyringe) for non-trivial backends.

---

## 🌿 Branching & Git Strategy

- **`main`** — Production-ready code only. Protected branch.
- **`develop`** — Integration branch. All features merge here first.
- **`feat/<ticket-id>-short-description`** — Feature branches.
- **`fix/<ticket-id>-short-description`** — Bug fix branches.
- **`chore/<description>`** — Non-functional changes (deps, config).

### Commit Format (Conventional Commits)
```
feat(auth): add JWT refresh token rotation
fix(orders): prevent double-charge on retry
chore(deps): upgrade TypeScript to 5.5
docs(api): document pagination query params
test(users): add edge cases for email validation
```

---

## 🚫 Anti-Patterns to Avoid

| Anti-Pattern | Why It's Bad | Preferred Alternative |
|---|---|---|
| God Object / God Service | Single class does everything | Break into focused domain services |
| Shared Mutable State | Causes race conditions & bugs | Immutable data, message passing |
| Tight Coupling | Hard to test, hard to change | Interfaces + Dependency Injection |
| Anemic Domain Model | Logic scattered everywhere | Rich domain objects with behavior |
| Hardcoded Configuration | Breaks across environments | Environment variables + config module |
| Deep Inheritance | Fragile, hard to follow | Composition over inheritance |
| Feature Flags as Code Branches | Accumulates tech debt | Use a feature flag service |

---

## 📏 File & Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Files | `kebab-case` | `user-profile.service.ts` |
| Classes | `PascalCase` | `UserProfileService` |
| Functions/Variables | `camelCase` | `getUserProfile()` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_RETRY_COUNT` |
| Types/Interfaces | `PascalCase` | `UserProfileDto` |
| Database Tables | `snake_case` (plural) | `user_profiles` |
| API Routes | `kebab-case` (plural) | `/api/user-profiles` |
| Environment Variables | `SCREAMING_SNAKE_CASE` | `DATABASE_URL` |
