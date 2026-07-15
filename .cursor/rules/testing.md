# Testing Rules

> Rules governing unit tests, integration tests, end-to-end tests, and test quality standards.

---

## 🎯 Testing Philosophy

> **"Test behavior, not implementation."**

- Tests should describe **what the system does**, not how it does it internally.
- Tests must survive refactors — if a test breaks without user-facing behavior changing, it's a brittle test.
- A test that always passes is worthless. A test that occasionally fails ("flaky") is worse than no test.

---

## 🏗️ Testing Pyramid

```
          ┌─────────────┐
          │     E2E     │  Few, slow, high value
          ├─────────────┤
          │ Integration │  Some, medium speed
          ├─────────────┤
          │    Unit     │  Many, fast, cheap
          └─────────────┘
```

| Layer | Coverage Goal | Speed | Tools |
|---|---|---|---|
| Unit | 70%+ of logic | < 1s each | Jest, Vitest |
| Integration | Key user flows | < 10s each | Supertest, Jest |
| E2E | Critical paths only | < 60s each | Playwright, Cypress |

---

## ✅ Unit Testing

### Structure: Arrange-Act-Assert (AAA)
```ts
describe('OrderService.createOrder', () => {
  it('should throw when stock is insufficient', async () => {
    // Arrange
    const repo = createMockOrderRepo({ availableStock: 0 });
    const service = new OrderService(repo, mockPaymentGateway);

    // Act & Assert
    await expect(service.createOrder({ quantity: 5 }))
      .rejects.toThrow(InsufficientStockException);
  });
});
```

### Rules
- **One assertion concept per test** — tests with 10 `expect()` calls usually hide multiple behaviors.
- **Descriptive test names** — `it('should reject expired tokens')` not `it('works')`.
- Tests must be **independent** — no shared mutable state between tests.
- **Mock all external dependencies** — network, database, file system.
- Avoid testing framework internals (e.g., private methods).

### What to Unit Test
- ✅ Pure business logic and domain rules
- ✅ Data transformation functions
- ✅ Validation logic
- ✅ Edge cases and error conditions
- ❌ Framework-provided behavior (ORM queries, React lifecycle)
- ❌ External service responses (mock them)

---

## 🔗 Integration Testing

```ts
// ✅ Test the HTTP layer + service + real DB (test database)
describe('POST /orders', () => {
  it('should create an order and return 201', async () => {
    const res = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${testToken}`)
      .send({ productId: 'prod_123', quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ productId: 'prod_123' });

    // Verify side effects
    const order = await db.orders.findById(res.body.data.id);
    expect(order).toBeDefined();
  });
});
```

### Rules
- Use a **dedicated test database** — never run integration tests against production or staging.
- **Seed and teardown** test data per test or describe block.
- Test **success cases, failure cases, and edge cases** for each endpoint.
- Integration tests should NOT mock the database — use real queries.

---

## 🎭 E2E Testing

```ts
// Playwright example
test('user can complete checkout flow', async ({ page }) => {
  await page.goto('/products');
  await page.click('[data-testid="add-to-cart-btn"]');
  await page.click('[data-testid="checkout-btn"]');
  await page.fill('[data-testid="card-number"]', '4242424242424242');
  await page.click('[data-testid="pay-btn"]');
  await expect(page.locator('[data-testid="order-confirmation"]')).toBeVisible();
});
```

### Rules
- Only write E2E tests for **critical business paths** (signup, checkout, core workflow).
- Use `data-testid` attributes — never select by CSS class or text content.
- Tests must be **deterministic** — use fixed seed data, mock time-sensitive operations.
- Run E2E tests in **CI** against a staging environment, not localhost.

---

## 🎭 Mocking Guidelines

```ts
// ✅ Mock at the service boundary, not deep inside
const mockEmailService: jest.Mocked<EmailService> = {
  sendWelcomeEmail: jest.fn().mockResolvedValue({ messageId: 'msg_123' }),
  sendPasswordReset: jest.fn(),
};

// ✅ Reset mocks between tests
afterEach(() => jest.clearAllMocks());

// ❌ Don't mock internal private functions
// ❌ Don't mock what you don't own (mock at YOUR boundary of the 3rd party library)
```

---

## 📊 Coverage Standards

```jsonc
// jest.config.ts or vitest.config.ts
{
  "coverageThresholds": {
    "global": {
      "branches": 70,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

- Coverage is a **floor, not a ceiling** — 100% coverage with bad tests is useless.
- Prioritize **branch coverage** — untested branches are where bugs hide.
- Track coverage trends — alert when coverage drops more than 5%.

---

## 🧪 Test Data Management

- Use **factories** to build test objects, not raw literals.
  ```ts
  // factories/user.factory.ts
  export const createTestUser = (overrides?: Partial<User>): User => ({
    id: 'user_test_001',
    email: 'test@example.com',
    role: 'USER',
    createdAt: new Date('2024-01-01'),
    ...overrides,
  });
  ```
- Never use **production data** in tests.
- Avoid hardcoded IDs like `1` or `"abc"` — they collide. Use factories with unique generators.

---

## 🔁 CI Test Requirements

Every PR must pass:
- [ ] Full unit test suite
- [ ] Integration tests for changed modules
- [ ] Type checking (`tsc --noEmit`)
- [ ] Linting (`eslint`)
- [ ] No new console errors or warnings in tests
- [ ] Coverage thresholds maintained
