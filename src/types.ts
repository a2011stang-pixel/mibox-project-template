export interface Env {
  DB: D1Database;
  // Add KV, R2, secrets as needed:
  // KV: KVNamespace;
  // BACKUPS: R2Bucket;
  // JWT_SECRET: string;
}

export interface BusinessConfig {
  key: string;
  value: string;
  description: string | null;
  updated_at: number;
}

export interface FeatureFlag {
  key: string;
  enabled: number;
  description: string | null;
  updated_at: number;
}
