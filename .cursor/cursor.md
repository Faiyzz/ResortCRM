# Cursor AI Rules — Project Master Guide

> A generalized, opinionated rule set for any type of software project.
> These rules apply globally unless overridden by a more specific rule file.

---

## 📁 Rule File Index

| Rule File | Scope |
|---|---|
| [`architecture.md`](rules/architecture.md) | System design, project structure, modularity |
| [`backend.md`](rules/backend.md) | APIs, services, server-side logic |
| [`frontend.md`](rules/frontend.md) | UI, components, state management |
| [`database.md`](rules/database.md) | Schema design, queries, migrations |
| [`security.md`](rules/security.md) | Auth, secrets, input validation |
| [`testing.md`](rules/testing.md) | Unit, integration, E2E testing |
| [`performance.md`](rules/performance.md) | Optimization, caching, profiling |
| [`code-review.md`](rules/code-review.md) | Review standards, PR etiquette |

---

## 🌐 Global Principles

These principles apply to **every file** in **every project**.

### 1. Clarity Over Cleverness
Write code that a junior developer can understand in under 60 seconds.
Avoid over-engineering. Premature abstractions are a debt, not an asset.

### 2. Explicit Over Implicit
- Never rely on side effects or hidden behavior.
- Configuration should be visible and discoverable.
- Naming should be intention-revealing: `getUserByEmail()` not `getUser()`.

### 3. Consistency First
- Follow the existing code style of the project before introducing a new pattern.
- When in doubt, match what's already there.
- Do not mix conventions (e.g., camelCase and snake_case in the same file).

### 4. Fail Loudly, Recover Gracefully
- Validate inputs at boundaries (API, CLI, UI).
- Throw meaningful, descriptive errors — never swallow exceptions silently.
- Log errors with enough context to reproduce the issue.

### 5. Single Responsibility
Every module, class, or function should have **one reason to change**.
If you find yourself writing "and" in a function description, split it.

### 6. DRY Without Dogma
- Eliminate duplication when it's clearly the same concept.
- Do not over-abstract code that is only used twice and may diverge.
- Prefer duplication over the wrong abstraction.

### 7. Comments Explain "Why", Code Explains "What"
```ts
// ❌ BAD: Iterates over users
users.forEach(u => process(u));

// ✅ GOOD: Process in batches to avoid hitting rate limits on the payment API
users.forEach(u => process(u));
```

### 8. No Magic Numbers / Strings
```ts
// ❌
if (status === 3) { ... }

// ✅
const ORDER_STATUS = { CANCELLED: 3 } as const;
if (status === ORDER_STATUS.CANCELLED) { ... }
```

### 9. Delete Dead Code
- Do not comment out old code. Use version control (Git) for history.
- Remove unused imports, variables, and functions aggressively.

### 10. Commit to Clean Boundaries
- Public APIs (functions, classes, endpoints) should be stable and well-documented.
- Internal implementation details should be private and free to change.

---

## 🤖 AI Assistant Behavior

When generating code, Cursor AI **must**:

- [ ] Respect the folder structure and naming conventions already present in the project.
- [ ] Generate TypeScript types for all functions, arguments, and return values.
- [ ] Never use `any` unless absolutely unavoidable — and even then, add a `// TODO: type this` comment.
- [ ] Write self-contained, runnable code snippets — no placeholders like `// implement later`.
- [ ] Ask for clarification before making architectural decisions that affect multiple files.
- [ ] Prefer editing the minimal number of files needed to accomplish a task.
- [ ] Always produce production-quality code, not just proof-of-concept stubs.

---

## 🔧 Environment Assumptions

Unless a project-specific `.cursor/` file overrides these, assume:

- **Language**: TypeScript (strict mode enabled)
- **Runtime**: Node.js LTS
- **Package Manager**: `npm` or `pnpm`
- **Version Control**: Git with conventional commits
- **CI/CD**: GitHub Actions or equivalent
- **Target Environments**: Development, Staging, Production (3-tier)
