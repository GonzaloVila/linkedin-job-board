import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseManualJob } from '@/lib/manualJob';

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const valid = { url: 'https://ar.computrabajo.com/x', title: 'Cajero', company: 'Acme', branch: 'GENERAL' };

test('accepts a complete job', () => {
  const result = parseManualJob(form(valid));
  assert.ok('job' in result);
  assert.equal(result.job.location, null);
});

test('rejects links that are not web addresses and missing fields', () => {
  for (const bad of [{ url: 'javascript:alert(1)' }, { url: 'computrabajo' }, { title: ' ' }, { branch: 'X' }]) {
    assert.ok('error' in parseManualJob(form({ ...valid, ...bad })), JSON.stringify(bad));
  }
});
