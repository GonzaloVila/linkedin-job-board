import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSearch, parseTerms } from '../src/lib/radarInput';

test('category terms are cleaned and never empty', () => {
  assert.deepEqual(parseTerms(' Java, spring  boot,\njava, , '), ['java', 'spring boot']);
});

test('a new search gets the same settings as the built-in ones', () => {
  assert.deepEqual(buildSearch('GENERAL', 'Cajero', 'Concordia', false), {
    branch: 'GENERAL', keyword: 'Cajero', location: 'Concordia', remote: false,
    geoId: null, label: 'Cajero @ Concordia', local: true,
  });
  const remote = buildSearch('IT', 'QA', 'Argentina', true);
  assert.ok('geoId' in remote && remote.geoId === '100446943' && remote.local === false);
  assert.ok('error' in buildSearch('OTRO', 'QA', 'Argentina', true));
  assert.ok('error' in buildSearch('IT', ' ', 'Argentina', true));
});
