import type { BusinessConfig, Env, FeatureFlag } from '../types.js';

/**
 * Read a business config value from the D1 business_config table.
 * Returns null if the key doesn't exist.
 */
export async function getConfig(db: D1Database, key: string): Promise<string | null> {
  const row = await db
    .prepare('SELECT value FROM business_config WHERE key = ?')
    .bind(key)
    .first<BusinessConfig>();
  return row?.value ?? null;
}

/**
 * Read a business config value, throwing if it doesn't exist.
 */
export async function getRequiredConfig(db: D1Database, key: string): Promise<string> {
  const value = await getConfig(db, key);
  if (value === null) {
    throw new Error(`Missing required business config: ${key}`);
  }
  return value;
}

/**
 * Read all business config as a key-value map.
 */
export async function getAllConfig(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db
    .prepare('SELECT key, value FROM business_config')
    .all<BusinessConfig>();
  const config: Record<string, string> = {};
  for (const row of results) {
    config[row.key] = row.value;
  }
  return config;
}

/**
 * Set a business config value (upsert).
 */
export async function setConfig(db: D1Database, key: string, value: string): Promise<void> {
  await db
    .prepare(
      `INSERT INTO business_config (key, value, updated_at)
       VALUES (?, ?, unixepoch())
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(key, value)
    .run();
}

/**
 * Check if a feature flag is enabled.
 */
export async function isFeatureEnabled(db: D1Database, key: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT enabled FROM feature_flags WHERE key = ?')
    .bind(key)
    .first<FeatureFlag>();
  return row?.enabled === 1;
}

/**
 * Set a feature flag.
 */
export async function setFeatureFlag(db: D1Database, key: string, enabled: boolean): Promise<void> {
  await db
    .prepare(
      `INSERT INTO feature_flags (key, enabled, updated_at)
       VALUES (?, ?, unixepoch())
       ON CONFLICT(key) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at`,
    )
    .bind(key, enabled ? 1 : 0)
    .run();
}

/**
 * Helper to build an Env-aware config reader (for use in route handlers).
 */
export function configReader(env: Env) {
  return {
    get: (key: string) => getConfig(env.DB, key),
    getRequired: (key: string) => getRequiredConfig(env.DB, key),
    getAll: () => getAllConfig(env.DB),
    set: (key: string, value: string) => setConfig(env.DB, key, value),
    isFeatureEnabled: (key: string) => isFeatureEnabled(env.DB, key),
    setFeatureFlag: (key: string, enabled: boolean) => setFeatureFlag(env.DB, key, enabled),
  };
}
