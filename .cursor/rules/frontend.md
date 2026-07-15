# Frontend Rules

> Rules governing UI components, state management, accessibility, and UX patterns.

---

## 🗂️ Project Structure

```
src/
├── app/               # Pages / routing (Next.js App Router or React Router)
├── components/
│   ├── ui/            # Generic, reusable primitives (Button, Input, Modal)
│   └── features/      # Feature-specific components (OrderCard, UserAvatar)
├── hooks/             # Custom React hooks
├── store/             # Global state management
├── services/          # API client functions
├── utils/             # Pure helper functions
├── types/             # Frontend TypeScript types
├── styles/            # Global CSS / design tokens
└── assets/            # Static files (images, fonts, icons)
```

---

## 🧱 Component Rules

### Component Design
- Follow the **Single Responsibility Principle** — one component, one job.
- Prefer **functional components** with hooks over class components.
- Keep components **small**: if a component exceeds ~150 lines, split it.
- Extract **logic into custom hooks**, keep JSX clean.

```tsx
// ✅ Lean component — logic extracted into a hook
function OrderList() {
  const { orders, isLoading, error } = useOrders();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage message={error.message} />;
  return <ul>{orders.map(o => <OrderCard key={o.id} order={o} />)}</ul>;
}
```

### Props
- Define explicit prop types for every component — no `any` props.
- Use **required props** for critical data; use **optional props** with defaults for configuration.
- Avoid prop drilling beyond 2 levels — use context or state management.

```tsx
interface ButtonProps {
  label: string;                          // required
  onClick: () => void;                    // required
  variant?: 'primary' | 'secondary' | 'ghost';  // optional with default
  isLoading?: boolean;
  disabled?: boolean;
}
```

### Composition Over Configuration
```tsx
// ❌ Config-hell
<Table columns={cols} sortable filterable paginated striped />

// ✅ Composable
<Table>
  <TableHeader sortable />
  <TableBody striped />
  <TableFooter><Pagination /></TableFooter>
</Table>
```

---

## 🔄 State Management

### Decision Matrix
| State Type | Where to Store |
|---|---|
| Server data (API responses) | React Query / SWR / TanStack Query |
| UI state (modal open/close) | Local `useState` |
| Shared UI state (theme, sidebar) | React Context or Zustand |
| Form state | React Hook Form / Formik |
| Global app state (auth, cart) | Zustand / Redux Toolkit |

### Rules
- **Prefer local state** — don't lift state higher than necessary.
- **No business logic in the store** — store is data-only; logic lives in services/hooks.
- **Normalize server state** — avoid duplicating API data across multiple stores.
- Reset state on logout — don't leak user data between sessions.

---

## 📡 API & Data Fetching

```tsx
// ✅ Use React Query for server state
const { data: orders, isLoading } = useQuery({
  queryKey: ['orders', userId],
  queryFn: () => ordersApi.getByUser(userId),
  staleTime: 1000 * 60 * 5,  // 5 minutes
});

// ✅ Centralize API calls in a service layer
// services/orders.api.ts
export const ordersApi = {
  getByUser: (userId: string) => api.get<Order[]>(`/users/${userId}/orders`),
  create: (dto: CreateOrderDto) => api.post<Order>('/orders', dto),
};
```

- Never call `fetch`/`axios` directly inside a component.
- Always handle **loading, error, and empty** states.
- Implement **optimistic updates** for actions that feel sluggish (likes, toggles).

---

## 📝 Forms

```tsx
// ✅ Use React Hook Form with zod schema validation
const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
});

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
});
```

- Validate on **blur** (not on every keystroke) for better UX.
- Show **inline validation errors** directly below the field.
- Disable the submit button during submission — prevent double submits.
- Clear form on successful submission or navigate away.

---

## ♿ Accessibility (a11y)

- Every interactive element must be **keyboard navigable** (Tab, Enter, Escape).
- All images need descriptive `alt` text. Decorative images use `alt=""`.
- Use semantic HTML: `<button>` not `<div onClick>`, `<nav>` not `<div id="nav">`.
- Color is never the **only** indicator of meaning — pair with icons or text.
- All form inputs must have associated `<label>` elements.
- Modals must **trap focus** and return focus to trigger on close.
- Target WCAG 2.1 AA compliance minimum.

---

## 🎨 Styling Rules

- Use **CSS custom properties** (design tokens) for all colors, spacing, typography.
- Never use magic numbers — define spacing in a scale (`--space-2: 8px`).
- Mobile-first responsive design: base styles for mobile, breakpoints for larger.
- Avoid inline styles except for truly dynamic values (e.g., animation progress).
- Component styles should be scoped (CSS Modules, styled-components, or utility classes).

```css
/* ✅ Design tokens */
:root {
  --color-primary: hsl(220, 90%, 56%);
  --color-text: hsl(220, 15%, 15%);
  --space-4: 16px;
  --radius-md: 8px;
  --transition-base: 150ms ease;
}
```

---

## ⚡ Performance

- **Lazy load** all page-level components and heavy libraries.
- **Memoize** expensive computations with `useMemo`.
- **Stabilize callbacks** passed to child components with `useCallback`.
- Avoid unnecessary re-renders — profile with React DevTools before optimizing.
- Images must be **optimized** (WebP format, correct `width`/`height`, lazy loading).
- Code-split by **route** at minimum; by **feature** when bundles are large.

---

## 🚦 Error Boundaries

- Wrap every major page section with an `ErrorBoundary`.
- Show a graceful fallback UI — never let a JS error crash the whole page.
- Log errors to an error tracking service (Sentry, Datadog).

```tsx
<ErrorBoundary fallback={<ErrorPage />}>
  <Dashboard />
</ErrorBoundary>
```
