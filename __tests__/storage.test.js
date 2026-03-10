/**
 * Tests for localStorage helper functions: loadAll, saveAll, save, get.
 *
 * These functions are the foundation of all data persistence in the app.
 * Every form field, score, guess, and ranking is read/written through them.
 */

const { loadAll, saveAll, save, get } = require('../app');

const STORAGE_KEY = 'vinklubb_2025';

beforeEach(() => {
  localStorage.clear();
});

// ─── loadAll ────────────────────────────────────────────────────────────────

describe('loadAll()', () => {
  test('returns empty object when localStorage is empty', () => {
    expect(loadAll()).toEqual({});
  });

  test('returns parsed data when valid JSON is stored', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ '1a-nose': 'fruktig', '1a-score': '7' }));
    expect(loadAll()).toEqual({ '1a-nose': 'fruktig', '1a-score': '7' });
  });

  test('returns empty object when localStorage contains invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not-valid-json{{');
    expect(loadAll()).toEqual({});
  });

  test('returns empty object when stored value is null', () => {
    // localStorage.getItem returns null for missing keys; JSON.parse(null) === null
    // The || {} guard must handle this
    localStorage.removeItem(STORAGE_KEY);
    expect(loadAll()).toEqual({});
  });
});

// ─── saveAll ────────────────────────────────────────────────────────────────

describe('saveAll(data)', () => {
  test('stores data as JSON string under the storage key', () => {
    saveAll({ '1a-score': '8' });
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{"1a-score":"8"}');
  });

  test('overwrites any previously stored data', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ old: 'value' }));
    saveAll({ new: 'data' });
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual({ new: 'data' });
  });

  test('can store an empty object', () => {
    saveAll({});
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{}');
  });
});

// ─── save ───────────────────────────────────────────────────────────────────

describe('save(key, value)', () => {
  test('adds a new key to an empty store', () => {
    save('1a-nose', 'sitrus');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual({ '1a-nose': 'sitrus' });
  });

  test('adds a key alongside existing keys without overwriting them', () => {
    saveAll({ '1a-nose': 'sitrus' });
    save('1a-score', '9');
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored['1a-nose']).toBe('sitrus');
    expect(stored['1a-score']).toBe('9');
  });

  test('overwrites an existing key', () => {
    save('1a-score', '6');
    save('1a-score', '9');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))['1a-score']).toBe('9');
  });

  test('persists all wine note keys independently', () => {
    const keys = ['1a-nose','1a-taste','1a-score','1b-nose','1b-taste','1b-score',
                  '2a-nose','2a-taste','2a-score','2b-nose','2b-taste','2b-score',
                  '2c-nose','2c-taste','2c-score'];
    keys.forEach((k, i) => save(k, String(i)));
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    keys.forEach((k, i) => expect(stored[k]).toBe(String(i)));
  });
});

// ─── get ────────────────────────────────────────────────────────────────────

describe('get(key, fallback)', () => {
  test('returns stored value when key exists', () => {
    saveAll({ '1a-nose': 'røkt' });
    expect(get('1a-nose')).toBe('røkt');
  });

  test('returns empty string by default when key does not exist', () => {
    expect(get('nonexistent-key')).toBe('');
  });

  test('returns custom fallback when key does not exist', () => {
    expect(get('nonexistent-key', 'default')).toBe('default');
  });

  test('returns stored value even when it is falsy (0)', () => {
    saveAll({ '1a-score': 0 });
    // 0 ?? '' → 0 (nullish coalescing, not falsy check)
    expect(get('1a-score')).toBe(0);
  });

  test('returns fallback for null stored value', () => {
    saveAll({ 'guess-1a': null });
    expect(get('guess-1a', 'fallback')).toBe('fallback');
  });

  test('handles all guess keys', () => {
    ['guess-1a','guess-1b','guess-2a','guess-2b','guess-2c'].forEach(k => {
      saveAll({ [k]: 'gammel' });
      expect(get(k)).toBe('gammel');
    });
  });

  test('handles all ranking keys', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    expect(get('rank-1')).toBe('A');
    expect(get('rank-2')).toBe('B');
    expect(get('rank-3')).toBe('C');
  });
});
