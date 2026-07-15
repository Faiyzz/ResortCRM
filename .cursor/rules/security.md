# Security Rules

> Rules governing authentication, authorization, secret management, and threat mitigation.

---

## 🔑 Authentication

- **Never roll your own auth** — use battle-tested libraries (Passport.js, Auth.js, Clerk, Supabase Auth).
- Use **JWT** with short expiry (`15m` access token) + **refresh token rotation**.
- Store access tokens in **memory** (React state), never in `localStorage`.
- Store refresh tokens in **HttpOnly, Secure, SameSite=Strict** cookies.
- Implement **token revocation** — maintain a blocklist for invalidated tokens.
- Rate-limit login/registration endpoints — enforce **lockout** after N failed attempts.

```ts
// ✅ JWT payload — minimal, no sensitive data
interface JwtPayload {
  sub: string;      // user ID
  role: UserRole;
  iat: number;
  exp: number;
}

// ❌ Never store email, password hash, or PII in the JWT
```

---

## 🛡️ Authorization

### Principle of Least Privilege
- Every user and service account should have only the permissions it **absolutely needs**.
- Implement **Role-Based Access Control (RBAC)** or **Attribute-Based Access Control (ABAC)**.
- Verify authorization **server-side on every request** — never trust the client.

```ts
// ✅ Authorization guard example
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
@Delete('/users/:id')
async deleteUser(@Param('id') id: string) { ... }

// ❌ Never check roles only on the frontend
if (user.role === 'ADMIN') return <DeleteButton />; // Not enough!
```

### Resource-Level Authorization
- Always verify the requesting user **owns or has access to the resource** — not just role.
```ts
// ✅ Check ownership, not just role
const order = await orderRepo.findById(orderId);
if (order.userId !== currentUser.id && currentUser.role !== 'ADMIN') {
  throw new ForbiddenException();
}
```

---

## 🔒 Secret Management

| Where | ✅ OK | ❌ Never |
|---|---|---|
| Environment variables | `.env` (local), secret manager (prod) | Hardcoded in source |
| Config files | Reference `process.env.X` | Literal values |
| Git | `.env.example` (keys, no values) | `.env` with real secrets |
| Logs | Redacted/masked | Raw secret values |
| Client-side | Public API keys only (`NEXT_PUBLIC_`) | Private keys |

```bash
# ✅ .env.example — committed to git, no real values
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your-secret-here
STRIPE_SECRET_KEY=sk_test_...
```

- Use a **secret manager** in production: AWS Secrets Manager, Vault, Doppler.
- Rotate secrets on a schedule and immediately after suspected compromise.
- Never log environment variables, even at debug level.

---

## 🧹 Input Validation & Sanitization

```ts
// ✅ Validate ALL inputs at API boundaries
// ✅ Sanitize before rendering in HTML

// Prevent SQL Injection — use parameterized queries / ORM
const user = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
// NOT: `SELECT * FROM users WHERE id = ${userId}` ← NEVER

// Prevent XSS — sanitize HTML content before rendering
import DOMPurify from 'dompurify';
const safe = DOMPurify.sanitize(userProvidedHtml);
```

- Reject any input that doesn't match the expected schema — fail closed.
- **Whitelist** allowed characters/values rather than blacklisting bad ones.
- Strip or encode all user-provided content before rendering in HTML.

---

## 🌐 HTTP Security Headers

Set these headers on every response (use Helmet.js for Node.js):

```http
Content-Security-Policy: default-src 'self'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

---

## 🔗 CORS Configuration

```ts
// ✅ Explicit allowlist — not wildcard in production
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? [],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

// ❌ Never in production
app.use(cors({ origin: '*', credentials: true })); // FORBIDDEN
```

---

## 🚦 Rate Limiting

- Rate-limit **all public endpoints**.
- Apply stricter limits to **auth endpoints** (login, register, password reset).
- Use **IP + user ID** as the rate limit key (not IP alone — shared IPs exist).
- Return `429 Too Many Requests` with a `Retry-After` header.

```ts
rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                    // 100 requests per window (general)
  // Auth endpoints: max: 10
});
```

---

## 📁 File Uploads

- **Validate MIME type** server-side (not just the file extension).
- Limit **file size** — reject oversized uploads at the middleware level.
- Store uploaded files in **object storage** (S3, GCS) — never on the app server filesystem.
- **Scan for malware** before making uploads accessible to other users.
- Generate a **random UUID** for the stored filename — never use the user-provided name.
- Serve files via **signed, time-limited URLs** — never expose direct bucket paths.

---

## 🔐 Data Protection

- Hash passwords with **bcrypt** (cost factor ≥ 12) or **argon2id**.
- Encrypt sensitive PII at rest in the database (e.g., SSN, payment card data).
- Use **TLS 1.2+** for all communications — no plaintext.
- Implement **data retention policies** — purge data that is no longer needed.
- Anonymize or pseudonymize data in non-production environments.

---

## 🚨 Security Incident Response

1. **Detect** — Monitor for anomalous behavior, failed auth spikes, data exfiltration.
2. **Contain** — Revoke compromised tokens, disable affected accounts, isolate systems.
3. **Investigate** — Audit logs, trace the attack vector.
4. **Remediate** — Patch the vulnerability, rotate all potentially compromised secrets.
5. **Disclose** — Notify affected users within regulatory timeframes (GDPR: 72 hours).
6. **Post-mortem** — Document and improve security posture.
