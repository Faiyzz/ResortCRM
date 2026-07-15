# Database Rules

> Rules governing schema design, migrations, query patterns, and data integrity.

---

## 🏗️ Schema Design Principles

### Naming Conventions
| Object | Convention | Example |
|---|---|---|
| Tables | `snake_case`, plural | `user_profiles`, `sales_orders` |
| Columns | `snake_case` | `created_at`, `first_name` |
| Primary Keys | `id` (UUID v7 preferred) | `id UUID DEFAULT gen_random_uuid()` |
| Foreign Keys | `{table_singular}_id` | `user_id`, `order_id` |
| Indexes | `idx_{table}_{columns}` | `idx_users_email` |
| Constraints | `{table}_{column}_{type}` | `users_email_unique` |
| Enums | `SCREAMING_SNAKE_CASE` | `'PENDING'`, `'CONFIRMED'` |

### Primary Keys
- Prefer **UUID v7** (time-sortable) over UUID v4 or auto-increment integers.
- Benefits: globally unique, safe for distributed systems, avoids enumeration attacks.
- Never expose auto-increment IDs in public APIs — leaks business volume.

### Required Columns on Every Table
```sql
CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- ... domain columns ...
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,          -- for soft deletes
  created_by  UUID REFERENCES users(id),
  version     INTEGER NOT NULL DEFAULT 1  -- for optimistic locking
);
```

---

## 🔄 Migrations

### Rules
- **Every schema change** must be done through a migration file — never modify the DB directly.
- Migrations must be **reversible** — always write a `down` migration.
- Migrations must be **idempotent** — safe to run multiple times.
- Test migrations against a **production-sized dataset** before deploying.
- Never edit a migration that has been merged to `main` — create a new one.

```ts
// ✅ Additive migration (safe, backward compatible)
export async function up(db: Knex) {
  await db.schema.table('users', (t) => {
    t.string('phone_number').nullable(); // nullable = backward compatible
  });
}

export async function down(db: Knex) {
  await db.schema.table('users', (t) => {
    t.dropColumn('phone_number');
  });
}
```

### Dangerous Migrations (Do With Care)
| Operation | Risk | Safe Alternative |
|---|---|---|
| `DROP TABLE` | Data loss | Soft delete first, drop later |
| `DROP COLUMN` | Data loss | Mark deprecated, clean later |
| `NOT NULL` on existing column | Fails if nulls exist | Add default + backfill first |
| Rename column/table | Breaks app code | Add new + migrate + remove old |
| Add index on large table | Locks table (use `CONCURRENTLY`) | `CREATE INDEX CONCURRENTLY` |

---

## 🔍 Query Patterns

### Always Index These
```sql
-- Foreign keys
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- Frequently filtered columns
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Unique constraints (creates implicit index)
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE(email);

-- Composite index for common filter + sort patterns
CREATE INDEX idx_orders_user_status ON orders(user_id, status, created_at DESC);
```

### Query Anti-Patterns
```sql
-- ❌ Full table scan — cannot use index
SELECT * FROM users WHERE LOWER(email) = 'test@example.com';

-- ✅ Use a functional index or store data normalized
CREATE INDEX idx_users_email_lower ON users(LOWER(email));

-- ❌ Leading wildcard — cannot use index
WHERE name LIKE '%john%';

-- ✅ Use full-text search for this pattern
WHERE to_tsvector(name) @@ to_tsquery('john');

-- ❌ Implicit type cast prevents index use
WHERE user_id = '123'; -- user_id is INT, '123' is TEXT

-- ✅ Match types
WHERE user_id = 123;
```

---

## 🔐 Data Integrity

### Constraints — Enforce at DB Level, Not Just Application
```sql
-- NOT NULL for required fields
ALTER TABLE orders ALTER COLUMN user_id SET NOT NULL;

-- CHECK constraints for business rules
ALTER TABLE orders ADD CONSTRAINT orders_total_positive
  CHECK (total_amount > 0);

-- Foreign key constraints with appropriate cascade
ALTER TABLE order_items ADD CONSTRAINT order_items_order_fk
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;

-- Unique constraints
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE(email);
```

### Soft Deletes
```ts
// ✅ Soft delete pattern — never hard delete user-facing data
await db.orders.update({
  where: { id: orderId },
  data: { deletedAt: new Date() },
});

// Always filter deleted records in queries
const activeOrders = await db.orders.findMany({
  where: { deletedAt: null },
});
```

### Optimistic Locking (Preventing Lost Updates)
```ts
// Update only if version matches — prevents race conditions
const result = await db.orders.updateMany({
  where: { id: orderId, version: currentVersion },
  data: { status: 'CONFIRMED', version: currentVersion + 1 },
});

if (result.count === 0) {
  throw new ConflictException('Order was modified by another request');
}
```

---

## 🔄 Transactions

```ts
// ✅ Use transactions for multi-step operations
await db.$transaction(async (tx) => {
  const order = await tx.orders.create({ data: orderData });
  await tx.inventory.decrement({ where: { productId }, by: quantity });
  await tx.auditLog.create({ data: { orderId: order.id, action: 'CREATED' } });
});
// If any step fails, ALL changes are rolled back

// ❌ Never do multi-step DB operations outside a transaction
await db.orders.create({ data: orderData });
await db.inventory.decrement(...); // if this fails, order exists but inventory not decremented!
```

- Keep transactions **as short as possible** — long transactions hold locks.
- Do NOT call external services (APIs, emails) inside a transaction.
- Use **serializable isolation** only when absolutely needed — prefer `read committed`.

---

## 🏎️ Connection Management

```ts
// ✅ Use a connection pool — configure per environment
const pool = new Pool({
  max: 20,          // max connections (match DB max_connections / num_app_instances)
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// ❌ Never create a new connection per request
const conn = await Client.connect(); // FORBIDDEN in request handlers
```

- Monitor **pool exhaustion** — it causes cascading timeouts.
- Close connections gracefully on app shutdown.
- Use **read replicas** for read-heavy workloads.

---

## 🗄️ Multi-Tenancy Patterns

| Pattern | When to Use |
|---|---|
| Row-Level (column `tenant_id`) | Simple, low isolation needs |
| Schema-per-Tenant | Medium isolation, moderate scale |
| Database-per-Tenant | High isolation, compliance requirements |

```sql
-- Row-level: every table must have tenant_id
-- Enable Row Level Security (PostgreSQL)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON orders
  USING (tenant_id = current_setting('app.tenant_id')::UUID);
```
