import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types.js';
import { configReader } from './lib/config.js';

const app = new Hono<{ Bindings: Env }>();

// CORS
app.use('*', cors());

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Example: read config from D1 (Single Source of Truth)
app.get('/api/config/:key', async (c) => {
  const config = configReader(c.env);
  const key = c.req.param('key');
  const value = await config.get(key);
  if (value === null) {
    return c.json({ error: 'Config key not found' }, 404);
  }
  return c.json({ key, value });
});

// 404 fallback
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err.message);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
