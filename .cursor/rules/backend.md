# Backend Rules

> Rules governing API design, server-side services, middleware, and infrastructure.

---

## 🌐 API Design

### REST Conventions
- Use **nouns**, not verbs, in endpoint paths:
  - ✅ `GET /orders` not `GET /getOrders`
- Use **plural** resource names: `/users`, `/products`, `/orders`
- Use **nested routes** to express ownership:
  - `GET /users/:userId/orders` — orders belonging to a user
- Use **HTTP methods** correctly:

| Method | Action | Idempotent? |
|---|---|---|
| `GET` | Read resource(s) | ✅ |
| `POST` | Create new resource | ❌ |
| `PUT` | Full replacement of resource | ✅ |
| `PATCH` | Partial update | ✅ |
| `DELETE` | Remove resource | ✅ |

### HTTP Status Codes
```ts
200 OK          // Successful GET, PUT, PATCH
201 Created     // Successful POST (return the created resource)
204 No Content  // Successful DELETE (no body)
400 Bad Request // Invalid input / validation failure
401 Unauthorized// Not authenticated
403 Forbidden   // Authenticated but not authorized
404 Not Found   // Resource doesn't exist
409 Conflict    // Duplicate / state conflict
422 Unprocessable Entity // Business rule violation
429 Too Many Requests    // Rate limited
500 Internal Server Error// Unexpected server failure
```

### Response Shape (Consistent)
```ts
// ✅ Success
{ "data": { ... }, "meta": { "total": 100, "page": 1 } }

// ✅ Error
{ "error": { "code": "USER_NOT_FOUND", "message": "No user with id 42", "field": "userId" } }

// ❌ Never mix success and error in the same shape
```

### Pagination
- Always paginate list endpoints — never return unbounded arrays.
- Use **cursor-based pagination** for real-time/large datasets.
- Use **offset pagination** for admin interfaces with fixed datasets.
```
GET /orders?page=2&limit=20
GET /feed?cursor=eyJpZCI6MTAwfQ==&limit=20
```

---

## 🔄 Service Layer Rules

```ts
// ✅ Services are pure business logic — no HTTP, no direct DB calls
class OrderService {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly eventBus: EventBus,
  ) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    // Validate business rules
    // Orchestrate repositories and external services
    // Emit domain events
  }
}
```

- Services **must** be injectable and mockable in tests.
- Never `new` a service inside another service — use DI.
- One service should own one domain — no `UtilsService` catch-alls.

---

## 🧰 Middleware

Implement middleware in this order:
1. **Helmet** — Security headers
2. **CORS** — Allowed origins
3. **Rate Limiter** — Throttle abuse
4. **Body Parser** — JSON / form data
5. **Request Logger** — Structured logging
6. **Authentication Guard** — Verify tokens
7. **Authorization Guard** — Check permissions
8. **Validation Pipe** — DTO validation
9. **Route Handlers**
10. **Global Exception Filter** — Catch & format errors

---

## ✅ DTO Validation
```ts
// Use class-validator or zod for every inbound DTO
import { z } from 'zod';

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  role: z.enum(['ADMIN', 'USER']),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;
```
- **Validate at the boundary** — never trust raw input inside a service.
- Return descriptive validation errors pointing to the specific field.

---

## 🌊 Async & Error Handling

```ts
// ✅ Always handle promise rejections
const result = await someAsyncOperation().catch((err) => {
  logger.error('Operation failed', { err, context });
  throw new InternalServerException('Failed to process request');
});

// ❌ Never leave floating promises
someAsyncOperation(); // FORBIDDEN — unhandled rejection
```

- Use **custom exception classes** per domain (e.g., `OrderNotFoundException`).
- Never expose raw database or stack trace errors to the client.
- Implement a **global exception handler** to catch unhandled errors.

---

## 📡 External Service Integrations

```ts
// ✅ Wrap all 3rd-party SDKs behind an interface
interface PaymentGateway {
  charge(amount: number, currency: string, token: string): Promise<ChargeResult>;
}

class StripeGateway implements PaymentGateway {
  async charge(...) { /* Stripe-specific code here */ }
}
```

- **Always abstract** external services behind interfaces — makes mocking easy.
- **Circuit breaker** pattern for critical external dependencies.
- **Retry with exponential backoff** for transient failures.
- Store all API keys in environment variables — never hardcode.

---

## 📋 Logging Standards

```ts
// Use structured logging (JSON format)
logger.info('Order created', {
  orderId: order.id,
  userId: order.userId,
  amount: order.total,
  durationMs: Date.now() - startTime,
});

// Log Levels:
// error — Service-breaking problems
// warn  — Unexpected but recoverable (e.g., retry triggered)
// info  — Key business events (order created, payment processed)
// debug — Detailed diagnostic info (disabled in production)
```

- **Never log PII** (passwords, credit card numbers, full SSNs).
- Log all incoming requests with method, path, status, and duration.
- Include a **correlation/trace ID** in every log entry.

---

## 🔁 Background Jobs & Queues

- Use a message queue (BullMQ, RabbitMQ, SQS) for all async workloads.
- Jobs must be **idempotent** — safe to run multiple times.
- Implement **dead-letter queues** for failed jobs.
- Monitor queue depth and alert on backlogs.
