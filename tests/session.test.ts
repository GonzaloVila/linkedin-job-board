import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidSession, sessionToken } from '../src/lib/session';

test('the session cookie does not contain the password and is verified', async () => {
  process.env.DASHBOARD_PASSWORD = 'secret-pass';
  const token = await sessionToken('secret-pass');
  assert.doesNotMatch(token, /secret/);
  assert.notEqual(token, Buffer.from('secret-pass').toString('base64'));
  assert.equal(await isValidSession(token), true);
  assert.equal(await isValidSession(await sessionToken('other')), false);
  assert.equal(await isValidSession(undefined), false);
});
