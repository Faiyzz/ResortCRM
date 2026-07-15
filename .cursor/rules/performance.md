# Performance Rules

> Rules governing application speed, resource efficiency, caching strategies, and scalability.

---

## 📏 Performance Budgets

Define performance budgets per environment and enforce them in CI:

| Metric | Target | Fail Threshold |
|---|---|---|
| **API P50 Latency** | < 100ms | > 200ms |
| **API P99 Latency** | < 500ms | > 1000ms |
| **Web LCP** (Largest Contentful Paint) | < 2.5s | > 4.0s |
| **Web FID** (First Input Delay) | < 100ms | > 300ms |
| **Web CLS** (Cumulative Layout Shift) | < 0.1 | > 0.25 |
| **JS Bundle Size (initial)** | < 200KB gzipped | > 500KB |
| **Time to Interactive** | < 3.5s | > 7.5s |

---

## ⚡ Backend Performance

### Database Query Optimization
```ts
// ✅ Select only needed columns — never SELECT *
const users = await db.users.findMany({
  select: { id: true, email: true, name: true },
  where: { isActive: true },
});

// ✅ Use database-level pagination — never load all rows into memory
const page = await db.orders.findMany({
  skip: (pageNum - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
});

// ❌ Never filter in application code what the DB can filter
const allUsers = await db.users.findMany();
const activeUsers = allUsers.filter(u => u.isActive); // FORBIDDEN
```

### N+1 Query Problem
```ts
// ❌ N+1: 1 query for orders + N queries for users
const orders = await db.orders.findMany();
for (const order of orders) {
  order.user = await db.users.findById(order.userId); // N queries!
}

// ✅ Eager load with JOIN / include
const orders = await db.orders.findMany({
  include: { user: { select: { id: true, name: true } } },
});
```

- Always use **query logging** in development to spot accidental N+1 queries.
- Add **database indexes** on all foreign keys and frequently queried columns.
- Analyze slow queries with `EXPLAIN ANALYZE` (PostgreSQL) before adding indexes blindly.

### Caching Strategy
```
┌─────────────────────────────────────────────────────┐
│ Cache Hierarchy (fastest to slowest)                │
│                                                     │
│  1. In-Memory (process cache)  — ms, limited size   │
│  2. Redis / Distributed Cache  — ms, shared         │
│  3. CDN Cache                  — ms, edge            │
│  4. Database Query Cache       — 10s-100s ms        │
│  5. Database                   — ground truth       │
└─────────────────────────────────────────────────────┘
```

```ts
// Cache-aside pattern
async function getProduct(id: string): Promise<Product> {
  const cached = await redis.get(`product:${id}`);
  if (cached) return JSON.parse(cached);

  const product = await db.products.findById(id);
  await redis.setex(`product:${id}`, 3600, JSON.stringify(product)); // 1hr TTL
  return product;
}
```

**Cache Invalidation Rules:**
- Use **TTL-based expiry** as a safety net — always.
- **Invalidate explicitly** on mutation (write-through or event-based).
- Cache at the **service layer**, not the repository layer.
- Never cache user-specific data without scoping the cache key by user ID.

---

## 🌐 Frontend Performance

### Code Splitting
```tsx
// ✅ Lazy load heavy pages/features
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));

// ✅ Dynamic import for heavy libraries
const { default: Chart } = await import('chart.js');
```

### Image Optimization
```tsx
// ✅ Always specify width/height to prevent layout shift
// ✅ Use WebP format with fallback
// ✅ Lazy load below-fold images
<img
  src="/hero.webp"
  width={1200}
  height={600}
  loading="lazy"
  decoding="async"
  alt="Hero image"
/>
```

### JavaScript Bundle Rules
- Audit your bundle with `webpack-bundle-analyzer` or `vite-plugin-visualizer`.
- Tree-shake all imports — import named exports, not full libraries:
  ```ts
  // ❌ Imports entire lodash (~70KB)
  import _ from 'lodash';

  // ✅ Imports only debounce (~2KB)
  import debounce from 'lodash/debounce';
  ```
- Prefer **native browser APIs** over libraries when the gap is small.
- Defer non-critical third-party scripts with `defer` or `async`.

### Rendering Strategy (SSR / SSG / CSR)
| Content Type | Strategy |
|---|---|
| Marketing pages | SSG (Static Site Generation) |
| Product catalog | SSG + ISR (revalidate on change) |
| User dashboard | SSR or CSR with API |
| Real-time feeds | CSR with WebSocket/SSE |
| SEO-critical pages | SSR |

---

## 🔁 Async & Concurrency

```ts
// ✅ Parallelize independent async operations
const [user, orders, settings] = await Promise.all([
  userService.getById(userId),
  orderService.getByUser(userId),
  settingsService.getByUser(userId),
]);

// ❌ Sequential when parallel is possible
const user = await userService.getById(userId);
const orders = await orderService.getByUser(userId);     // waits unnecessarily
const settings = await settingsService.getByUser(userId); // waits unnecessarily
```

- Use **connection pooling** for databases — never open a new connection per request.
- Implement **request coalescing** (DataLoader pattern) for batch fetching.
- Offload **CPU-intensive tasks** to worker threads or a job queue.

---

## 📡 Network Performance

- Enable **HTTP/2** — multiplexes requests over a single connection.
- Use **compression** (Brotli > gzip) for text responses.
- Set proper **Cache-Control headers** for static assets:
  ```http
  # Immutable assets (hashed filenames)
  Cache-Control: public, max-age=31536000, immutable

  # HTML pages (always revalidate)
  Cache-Control: no-cache
  ```
- Implement **CDN** for static assets and media files.
- Use **keep-alive** connections and **connection pooling** for external HTTP calls.

---

## 📊 Monitoring & Observability

- Track the **RED metrics** for every service:
  - **R**ate — requests per second
  - **E**rrors — error rate percentage
  - **D**uration — latency (P50, P95, P99)
- Set **alerting thresholds** — get paged before users notice.
- Use **distributed tracing** (OpenTelemetry) to trace requests across services.
- Profile memory usage — alert on heap growth trends (memory leaks).
- Monitor **database connection pool** usage — exhaustion causes cascading failures.

---

## 🚫 Performance Anti-Patterns

| Anti-Pattern | Impact | Fix |
|---|---|---|
| Synchronous I/O in hot path | Blocks event loop | Use async/await or streams |
| Loading all data upfront | High memory + slow TTFB | Paginate + lazy load |
| Missing database indexes | O(n) table scans | Add targeted indexes |
| Chatty API (many small requests) | High latency overhead | Batch or GraphQL |
| Unbounded caches | Memory exhaustion | Set LRU limits + TTLs |
| Polling instead of push | Wasted requests | WebSockets, SSE, or webhooks |
| Blocking renders with large JS | Poor FID | Code-split, defer |
