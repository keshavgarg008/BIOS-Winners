import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('Firebase project configuration points at reviewed Firestore rules', () => {
  const firebase = JSON.parse(read('firebase.json'));
  assert.equal(firebase.firestore?.rules, 'firestore.rules');
});

test('Firestore child records have no universal allow true rule', () => {
  const rules = read('firestore.rules');
  assert.match(rules, /match\s+\/children\/\{childId\}/);
  assert.doesNotMatch(rules, /allow\s+[^;:]+:\s*if\s+true\s*;/);
  assert.match(rules, /allow\s+list:\s*if\s+false/);
  assert.match(rules, /canAccessChild\(childId\)/);
});
