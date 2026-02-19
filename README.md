# MI-BOX Project Template

Cloudflare Workers + TypeScript starter for MI-BOX franchise projects. Includes Hono, D1 database, Vitest, Playwright, ESLint, Prettier, GitHub Actions CI/CD, and a Single Source of Truth config system.

## Quick Start

### 1. Create a new repo from this template

```bash
gh repo create mibox-NEW-CITY \
  --template a2011stang-pixel/mibox-project-template \
  --public --clone

cd mibox-NEW-CITY
npm install
```

### 2. Create your D1 database

```bash
npx wrangler d1 create mibox-NEW-CITY
```

Copy the `database_id` from the output into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "mibox-NEW-CITY"
database_id = "paste-id-here"
```

### 3. Run the D1 migration

```bash
npm run db:migrate          # local
npm run db:migrate:remote   # production
```

This creates the `business_config` and `feature_flags` tables.

### 4. Update business config

Edit `migrations/001_create_business_config.sql` seed values for your city, or insert directly:

```bash
npx wrangler d1 execute mibox-NEW-CITY --local --command \
  "UPDATE business_config SET value = 'MI-BOX of Dallas' WHERE key = 'business_name'"
```

### 5. Start developing

```bash
npm run dev   # starts wrangler dev server at http://localhost:8787
```

Visit `http://localhost:8787/api/health` to verify it's running.

## Project Structure

```
src/
  index.ts            Hono app entry point
  types.ts            TypeScript interfaces (Env, config types)
  lib/
    config.ts         D1 config reader (Single Source of Truth)
  middleware/          Hono middleware (auth, rate limiting, etc.)
  routes/             API route handlers
  services/           Business logic services
  utils/              Shared utilities
migrations/            D1 SQL migrations
tests/
  unit/               Vitest unit tests
  e2e/                Playwright E2E tests
.github/
  workflows/
    ci.yml            Lint + test + E2E on PRs
    security.yml      npm audit + Gitleaks + Snyk
    deploy-preview.yml  Preview worker deploy on PRs
  dependabot.yml      Weekly dependency updates
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start local dev server (wrangler dev) |
| `npm run deploy` | Deploy worker to production |
| `npm run deploy:preview` | Deploy to preview environment |
| `npm test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage (80% threshold) |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm run typecheck` | Run TypeScript compiler checks |
| `npm run db:migrate` | Apply D1 migrations locally |
| `npm run db:migrate:remote` | Apply D1 migrations to production |

## Single Source of Truth

Business data (prices, fees, phone numbers, service areas) is **never hardcoded**. Everything lives in the D1 `business_config` table and is read at runtime via `src/lib/config.ts`.

```typescript
import { configReader } from './lib/config.js';

// In a Hono route handler:
app.get('/api/example', async (c) => {
  const config = configReader(c.env);

  const name = await config.getRequired('business_name');
  const phone = await config.get('business_phone');
  const allConfig = await config.getAll();

  // Feature flags
  if (await config.isFeatureEnabled('maintenance_mode')) {
    return c.json({ error: 'Under maintenance' }, 503);
  }

  return c.json({ name, phone });
});
```

### Config API

| Method | Description |
|--------|-------------|
| `config.get(key)` | Get a config value (returns `null` if missing) |
| `config.getRequired(key)` | Get a config value (throws if missing) |
| `config.getAll()` | Get all config as a key-value object |
| `config.set(key, value)` | Set/update a config value |
| `config.isFeatureEnabled(key)` | Check if a feature flag is enabled |
| `config.setFeatureFlag(key, enabled)` | Enable/disable a feature flag |

## Adding a New Migration

```bash
# Create a new migration file
touch migrations/002_your_migration_name.sql

# Write your SQL, then apply
npm run db:migrate          # local
npm run db:migrate:remote   # production
```

## Setting Up Secrets

Use Wrangler to set secrets (never commit them to code):

```bash
npx wrangler secret put JWT_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put CLOUDFLARE_API_TOKEN   # for CI deploy
```

Add corresponding CI secrets in GitHub repo Settings > Secrets and variables > Actions.

## CI/CD

### CI (`ci.yml`)
Runs on every push and PR to `main`:
- TypeScript type checking
- ESLint linting
- Prettier format check
- Vitest unit tests with coverage
- Playwright E2E tests

### Security (`security.yml`)
Runs on every push/PR and weekly on Mondays:
- `npm audit` for known vulnerabilities
- Gitleaks secret scanning
- Snyk scanning (opt-in: set `SNYK_ENABLED=true` in repo variables and add `SNYK_TOKEN` secret)

### Deploy Preview (`deploy-preview.yml`)
Runs on PRs to `main`:
- Deploys a preview worker
- Comments the preview URL on the PR

**Required GitHub secret**: `CLOUDFLARE_API_TOKEN`

## Optional: Enable KV and R2

Uncomment the bindings in `wrangler.toml` as needed:

```bash
# Create KV namespace
npx wrangler kv namespace create KV

# Create R2 bucket
npx wrangler r2 bucket create mibox-NEW-CITY-backups
```

Update the IDs in `wrangler.toml` and add the bindings to `src/types.ts`:

```typescript
export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  BACKUPS: R2Bucket;
}
```

## Tech Stack

- **Runtime**: [Cloudflare Workers](https://workers.cloudflare.com/)
- **Framework**: [Hono](https://hono.dev/)
- **Database**: [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite)
- **Language**: TypeScript (strict mode)
- **Unit Tests**: [Vitest](https://vitest.dev/) (80% coverage threshold)
- **E2E Tests**: [Playwright](https://playwright.dev/)
- **Linting**: ESLint + Prettier
- **CI/CD**: GitHub Actions + Cloudflare Wrangler
- **Dependencies**: Dependabot (weekly)
