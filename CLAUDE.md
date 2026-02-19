# Project Rules for Claude

## Single Source of Truth Policy

**NEVER hardcode business data in code.** Prices, zones, fees, phone numbers,
email addresses, service areas, and all business rules MUST come from:

1. **D1 `business_config` table** — for business settings (prices, fees, contact info)
2. **D1 `feature_flags` table** — for feature toggles and kill switches
3. **Wrangler secrets** — for API keys, tokens, and credentials

Use `src/lib/config.ts` to read config values. If you need a new config key,
add it to the `business_config` table via a D1 migration — never as a constant
in source code.

```typescript
// WRONG — hardcoded business data
const DELIVERY_FEE = 75;
const PHONE = '(713) 929-6051';

// RIGHT — read from D1
const deliveryFee = await config.getRequired('delivery_fee');
const phone = await config.getRequired('business_phone');
```

## Testing Defaults

- **Test email address**: Always use `mike@miboxhouston.com` for test API requests

## Testing Requirements

- **Unit tests**: Vitest with 80% coverage threshold (statements, branches, functions, lines)
- **E2E tests**: Playwright against the worker dev server
- Run `npm test` before every commit
- Run `npm run test:coverage` to verify coverage thresholds

```bash
npm test              # Run all unit tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
npm run test:e2e      # Run Playwright E2E tests
```

## Code Quality

- **TypeScript strict mode** — no `any` types, no implicit returns
- **ESLint** — enforced via Husky pre-commit hook
- **Prettier** — consistent formatting (single quotes, trailing commas, 100 char width)
- Run `npm run typecheck` to verify TypeScript compilation

## Project Structure

```
src/
  index.ts          — Hono app entry point
  types.ts          — TypeScript interfaces (Env, config types)
  lib/
    config.ts       — D1 config reader (Single Source of Truth)
  middleware/        — Hono middleware (auth, rate limiting, etc.)
  routes/            — API route handlers
  services/          — Business logic services
  utils/             — Shared utilities
migrations/          — D1 SQL migrations
tests/
  unit/              — Vitest unit tests
  e2e/               — Playwright E2E tests
```

## Before Committing

1. Run `npm run lint` — fix any linting errors
2. Run `npm run typecheck` — fix any type errors
3. Run `npm test` — all tests must pass
4. Run `npm run test:coverage` — must meet 80% thresholds

## Deploy Commands

```bash
npm run dev                   # Local dev server (wrangler dev)
npm run deploy                # Deploy worker to production
npm run db:migrate            # Run D1 migrations locally
npm run db:migrate:remote     # Run D1 migrations on remote
```

## Security Practices (OWASP)

### Input Validation
- Validate all user inputs on the server side
- Use allowlist validation where possible
- Sanitize inputs before storing or displaying

### Secrets
- Never hardcode secrets, API keys, or credentials in code
- Use `wrangler secret put SECRET_NAME` for all sensitive values
- Never log sensitive data (emails, phone numbers, tokens)

### Injection Prevention
- Use parameterized D1 queries (`.bind()`) — never string concatenation
- Escape user data before rendering in HTML

### Code Review Checklist
- [ ] No hardcoded secrets or API keys
- [ ] No hardcoded business data (prices, fees, phone numbers)
- [ ] All config reads go through src/lib/config.ts
- [ ] Parameterized queries for all D1 operations
- [ ] Input validation on all public endpoints
