import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertLoopbackUrl,
  assertValidJourney,
  buildMockSupabaseResponse,
} from './verify-jobs-scraper-web.mjs';

test('assertLoopbackUrl rejects remote hosts', () => {
  assert.equal(assertLoopbackUrl('http://127.0.0.1:3106/'), 'http://127.0.0.1:3106');
  assert.throws(() => assertLoopbackUrl('https://supabase.co'), /non-loopback/);
});

test('buildMockSupabaseResponse serves jobs, counts, and single objects', () => {
  const list = buildMockSupabaseResponse('GET', '/rest/v1/jobs', '');
  assert.equal(list.status, 200);
  assert.equal(Array.isArray(list.body), true);
  assert.equal(list.headers['content-range'], '0-0/1');

  const single = buildMockSupabaseResponse('GET', '/rest/v1/base_resume', 'application/vnd.pgrst.object+json');
  assert.equal(single.body.id, 'verify-resume-1');
});

test('assertValidJourney accepts valid steps and rejects invalid ones', () => {
  assert.equal(assertValidJourney({ id: 'jobs', steps: [{ action: 'goto', path: '/' }, { action: 'screenshot', name: '01' }] }), true);
  assert.throws(() => assertValidJourney({ id: 'bad', steps: [{ action: 'eval' }] }), /unsupported action/);
});
