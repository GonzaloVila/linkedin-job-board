import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isCompanyStatus, nameKey, parseWebLink } from '../src/lib/companies';

test('only web links are accepted', () => {
  assert.deepEqual(parseWebLink('  '), { url: null });
  assert.deepEqual(parseWebLink('https://a.com/empleos'), { url: 'https://a.com/empleos' });
  assert.ok('error' in parseWebLink('javascript:alert(1)'));
  assert.ok('error' in parseWebLink('a.com'));
});

test('accents, case and punctuation do not make a new company', () => {
  assert.equal(nameKey('Río Uruguay Seguros'), nameKey('RIO URUGUAY  SEGUROS.'));
  assert.equal(isCompanyStatus('toString'), false);
});
