import { test } from 'node:test';
import assert from 'node:assert/strict';
import { healthWarnings, type Run } from '../src/lib/runHealth';

const NOW = Date.parse('2026-12-23T20:00:00Z');
const run = (hoursAgo: number, down: boolean): Run => ({
  id: hoursAgo,
  started_at: new Date(NOW - hoursAgo * 3_600_000),
  new_jobs: 0,
  reports: [{ source: 'remoteok', fetched: 0, accepted: 0, failed: down ? 1 : 0, attempted: 1, down }],
});

test('warns only after three failed runs in a row', () => {
  assert.deepEqual(healthWarnings([run(1, true), run(5, true)], NOW), []);
  assert.deepEqual(healthWarnings([run(1, true), run(5, false), run(9, true)], NOW), []);
  const three = [run(1, true), run(5, true), run(9, true)];
  assert.match(healthWarnings(three, NOW)[0]!, /^Remote OK viene fallando/);
  assert.deepEqual(healthWarnings(three, NOW, new Set(['remoteok'])), []);
});

test('warns when the bot goes quiet', () => {
  assert.match(healthWarnings([run(13, false)], NOW)[0]!, /hace 13 horas/);
  assert.deepEqual(healthWarnings([], NOW), []);
});
