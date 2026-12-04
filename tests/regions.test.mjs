import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRegions, normalizeRegions, searchUrl, validateRegions } from '../src/regions.ts';

test('builds a Google search URL with encoded query and region', () => {
  const url = new URL(searchUrl('caffè & tea', 'it'));
  assert.equal(url.origin + url.pathname, 'https://www.google.com/search');
  assert.equal(url.searchParams.get('q'), 'caffè & tea');
  assert.equal(url.searchParams.get('gl'), 'it');
});

test('validates and normalizes edited regions', () => {
  assert.equal(validateRegions([]), 'Add at least one region.');
  assert.ok(validateRegions([{ name: ' ', code: 'it' }]));
  assert.ok(validateRegions([{ name: 'Italy', code: 'ita' }]));
  assert.ok(validateRegions([{ name: 'Italy', code: 'IT' }, { name: 'Duplicate', code: ' it ' }]));
  assert.equal(validateRegions([{ name: ' Italy ', code: ' IT ' }]), null);
  assert.deepEqual(normalizeRegions([{ name: ' Italy ', code: ' IT ' }]), [{ name: 'Italy', code: 'it' }]);
});

test('loads defaults only when no saved regions exist', async () => {
  globalThis.chrome = { storage: { sync: { get: async () => ({}) } } };
  assert.deepEqual(await loadRegions(), [{ name: 'Italy', code: 'it' }, { name: 'Portugal', code: 'pt' }]);
  globalThis.chrome.storage.sync.get = async () => ({ regions: [{ name: ' France ', code: ' FR ' }] });
  assert.deepEqual(await loadRegions(), [{ name: 'France', code: 'fr' }]);
  globalThis.chrome.storage.sync.get = async () => ({ regions: [] });
  await assert.rejects(loadRegions(), /Saved regions are invalid/);
  globalThis.chrome.storage.sync.get = async () => { throw new Error('Storage unavailable'); };
  await assert.rejects(loadRegions(), /Storage unavailable/);
});
