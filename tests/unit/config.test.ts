import { describe, it, expect, vi } from 'vitest';
import {
  getConfig,
  getRequiredConfig,
  getAllConfig,
  setConfig,
  isFeatureEnabled,
  setFeatureFlag,
  configReader,
} from '../../src/lib/config.js';

// Mock D1Database
function createMockDb() {
  const mockFirst = vi.fn();
  const mockAll = vi.fn();
  const mockRun = vi.fn();
  const mockBind = vi.fn();

  mockBind.mockReturnValue({ first: mockFirst, all: mockAll, run: mockRun });

  return {
    db: {
      prepare: vi.fn().mockReturnValue({ bind: mockBind, all: mockAll }),
    } as unknown as D1Database,
    mockFirst,
    mockAll,
    mockRun,
    mockBind,
  };
}

describe('config', () => {
  describe('getConfig', () => {
    it('returns value when key exists', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue({ value: 'MI-BOX of Houston' });

      const result = await getConfig(db, 'business_name');
      expect(result).toBe('MI-BOX of Houston');
    });

    it('returns null when key does not exist', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue(null);

      const result = await getConfig(db, 'nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('getRequiredConfig', () => {
    it('returns value when key exists', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue({ value: 'test@example.com' });

      const result = await getRequiredConfig(db, 'business_email');
      expect(result).toBe('test@example.com');
    });

    it('throws when key does not exist', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue(null);

      await expect(getRequiredConfig(db, 'missing')).rejects.toThrow(
        'Missing required business config: missing',
      );
    });
  });

  describe('getAllConfig', () => {
    it('returns all config as key-value map', async () => {
      const { db, mockAll } = createMockDb();
      mockAll.mockResolvedValue({
        results: [
          { key: 'business_name', value: 'MI-BOX of Houston' },
          { key: 'timezone', value: 'America/Chicago' },
        ],
      });

      const result = await getAllConfig(db);
      expect(result).toEqual({
        business_name: 'MI-BOX of Houston',
        timezone: 'America/Chicago',
      });
    });

    it('returns empty object when no config exists', async () => {
      const { db, mockAll } = createMockDb();
      mockAll.mockResolvedValue({ results: [] });

      const result = await getAllConfig(db);
      expect(result).toEqual({});
    });
  });

  describe('setConfig', () => {
    it('calls db with upsert query', async () => {
      const { db, mockRun } = createMockDb();
      mockRun.mockResolvedValue({});

      await setConfig(db, 'business_phone', '7139296051');
      expect(db.prepare).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO business_config'),
      );
    });
  });

  describe('isFeatureEnabled', () => {
    it('returns true when flag is enabled', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue({ enabled: 1 });

      const result = await isFeatureEnabled(db, 'email_notifications');
      expect(result).toBe(true);
    });

    it('returns false when flag is disabled', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue({ enabled: 0 });

      const result = await isFeatureEnabled(db, 'maintenance_mode');
      expect(result).toBe(false);
    });

    it('returns false when flag does not exist', async () => {
      const { db, mockFirst } = createMockDb();
      mockFirst.mockResolvedValue(null);

      const result = await isFeatureEnabled(db, 'nonexistent');
      expect(result).toBe(false);
    });
  });

  describe('setFeatureFlag', () => {
    it('calls db with upsert query', async () => {
      const { db, mockRun } = createMockDb();
      mockRun.mockResolvedValue({});

      await setFeatureFlag(db, 'maintenance_mode', true);
      expect(db.prepare).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO feature_flags'));
    });
  });

  describe('configReader', () => {
    it('returns an object with all config methods', () => {
      const { db } = createMockDb();
      const env = { DB: db } as { DB: D1Database };
      const reader = configReader(env);

      expect(reader).toHaveProperty('get');
      expect(reader).toHaveProperty('getRequired');
      expect(reader).toHaveProperty('getAll');
      expect(reader).toHaveProperty('set');
      expect(reader).toHaveProperty('isFeatureEnabled');
      expect(reader).toHaveProperty('setFeatureFlag');
    });
  });
});
