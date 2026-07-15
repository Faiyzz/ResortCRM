# Code Review Rules

> Standards for conducting thorough, constructive, and efficient code reviews.

---

## 🎯 Code Review Goals

A code review's purpose is to:
1. **Catch bugs** before they reach production.
2. **Share knowledge** — reviewers learn; authors get fresh eyes.
3. **Maintain consistency** — ensure the codebase remains coherent.
4. **Improve the design** — a second opinion often surfaces a simpler approach.

A code review's purpose is NOT to:
- ❌ Prove the reviewer is smarter than the author.
- ❌ Force the author to rewrite perfectly functional code in the reviewer's preferred style.
- ❌ Be a quality gate that replaces testing and CI.

---

## ⏱️ SLA & Expectations

| Role | Expectation |
|---|---|
| **Reviewer** | First review within **24 hours** of PR open (business days) |
| **Author** | Address all comments within **24 hours** of review |
| **Both** | Resolve blocking disagreements via a 15-min sync — not 20 comment threads |

- PRs should be **small** (< 400 lines changed ideally). Large PRs get superficial reviews.
- If a PR must be large, the author should provide a **review guide** in the PR description.

---

## 📋 PR Template (Author Checklist)

Before requesting review, the author must ensure:

```markdown
## What does this PR do?
[1-2 sentence summary of the change and why]

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Refactor
- [ ] Performance improvement
- [ ] Documentation

## How to Test
[Steps to reproduce and verify the change manually]

## Checklist
- [ ] Tests added/updated for new behavior
- [ ] No new TypeScript `any` types introduced
- [ ] API changes are backward-compatible (or noted as breaking)
- [ ] Migrations are reversible
- [ ] Secrets are not hardcoded
- [ ] `console.log` statements removed
- [ ] Self-reviewed my own diff before requesting review
```

---

## 🔍 What Reviewers Must Check

### Correctness
- [ ] Does the code do what the PR description says it does?
- [ ] Are edge cases handled (null, empty, max values, concurrent access)?
- [ ] Are errors caught and handled meaningfully?
- [ ] Are business rules correctly implemented?

### Security
- [ ] User input is validated/sanitized before use.
- [ ] No secrets or PII hardcoded or logged.
- [ ] Authorization checks exist on new endpoints.
- [ ] No obvious SQL injection, XSS, or CSRF vectors.

### Performance
- [ ] No obvious N+1 queries.
- [ ] No unbounded loops on large datasets.
- [ ] Appropriate indexes for new query patterns.
- [ ] No unnecessary blocking operations in hot paths.

### Maintainability
- [ ] Code is readable without extensive explanation.
- [ ] No obvious duplication that should be abstracted.
- [ ] Functions are focused and named clearly.
- [ ] Comments explain "why", not "what".

### Testing
- [ ] Tests cover the new/changed behavior.
- [ ] Tests cover failure/edge cases, not just happy path.
- [ ] Tests will not be brittle (no over-mocking, no implementation details).

---

## 💬 Comment Etiquette

### Use Comment Prefixes to Signal Intent

```
nit:    Minor style preference, author can ignore if they disagree.
        "nit: could rename `res` to `response` for clarity"

blocker: Must be resolved before merge.
         "blocker: This will cause a race condition under concurrent writes."

question: Asking to understand — not necessarily requesting a change.
          "question: Why did we choose polling here over a webhook?"

suggestion: Non-blocking idea worth considering.
            "suggestion: We could extract this into a shared util if it appears elsewhere."

praise: Acknowledge good work explicitly.
        "praise: Clever use of cursor pagination here!"
```

### Comment Tone Rules
- **Be specific**: "This could cause a null pointer on line 42 if `user` is undefined" not "This is wrong".
- **Explain why**: "nit: rename to `isEmailVerified` — booleans read better as questions" not just "rename this".
- **Suggest, don't demand** (for non-blockers): "Consider using `Promise.all` here" not "Use `Promise.all`".
- **No sarcasm, no condescension**. Assume good intent always.

---

## 🤝 Author Response Rules

- **Don't take it personally** — the code is being reviewed, not you.
- For every comment, either:
  - **Implement the suggestion** and reply "Done ✓" or
  - **Explain why you disagree** and propose an alternative — then resolve together.
- Never mark a review comment as "Resolved" without addressing it.
- If a suggestion is out of scope, open a follow-up ticket instead.

---

## ✅ Merge Requirements

A PR may only be merged when ALL of the following are true:

- [ ] **CI passes**: All tests, type checks, and linting green.
- [ ] **Required approvals**: At least 1 approval from a senior/peer reviewer.
- [ ] **No unresolved blockers**: All `blocker:` comments addressed.
- [ ] **Branch is up to date**: Rebased or merged from `main`/`develop`.
- [ ] **Migrations verified**: Schema changes tested against a real DB.
- [ ] **Breaking changes documented**: Noted in CHANGELOG and communicated to team.

---

## 🚦 Automated Review Gates (CI Must Include)

```yaml
# .github/workflows/ci.yml — minimum required checks
jobs:
  quality:
    steps:
      - run: npm run lint          # ESLint
      - run: npm run type-check    # tsc --noEmit
      - run: npm run test          # Unit + integration tests
      - run: npm run test:coverage # Coverage thresholds
      - run: npm audit --audit-level=high  # Dependency vulnerabilities
```

Reviewers should **not need to manually check** things that CI can catch:
- Code style / formatting → Prettier (auto-format on commit)
- Obvious type errors → TypeScript strict mode
- Linting rules → ESLint
- Test failures → Jest/Vitest in CI

---

## 🧹 Post-Merge Hygiene

- Delete the feature branch immediately after merge.
- Close related tickets and update project board.
- Monitor the deployment for the first 30 minutes after merge.
- If a bug is introduced, open a hotfix branch — do not force-push `main`.
