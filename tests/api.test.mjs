import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeRedis, call } from './fake-redis.mjs';

const db = new FakeRedis();
globalThis.__FT_REDIS__ = db;
process.env.APP_PIN = 'test-pin-123';
const { default: state } = await import('../api/state.js');
const { default: photo } = await import('../api/photo.js');
const PIN = 'test-pin-123';

test('rejects missing and wrong PINs, then locks out after 20 wrong tries', async () => {
  assert.equal((await call(state, { pin: '' })).status, 401);
  for(let i = 0; i < 20; i++) assert.equal((await call(state, { pin: 'nope', ip: '9.9.9.9' })).status, 401);
  assert.equal((await call(state, { pin: PIN, ip: '9.9.9.9' })).status, 429);
  assert.equal((await call(state, { pin: PIN, ip: '5.5.5.5' })).status, 200);
});
test('refuses to run with a short APP_PIN', async () => {
  process.env.APP_PIN = '1234';
  const r = await call(state, { pin: '1234', ip: '7.7.7.7' });
  assert.equal(r.status, 500); assert.equal(r.body.code, 'short_pin');
  process.env.APP_PIN = PIN;
});
test('two phones saving the same day keep both entries', async () => {
  const day = '2026-12-28';
  await call(state, { method: 'POST', pin: PIN, body: { v: 2, days: { [day]: { base: undefined, value: { feeds: [{ id: 'a' }] } } } } });
  const r = await call(state, { method: 'POST', pin: PIN, body: { v: 2, days: { [day]: { base: { feeds: [] }, value: { feeds: [{ id: 'b' }] } } } } });
  assert.deepEqual(r.body.days[day].feeds.map(f => f.id).sort(), ['a', 'b']);
});
test('retries when another save lands at the same moment', async () => {
  db.casFailures = 2;
  const r = await call(state, { method: 'POST', pin: PIN, body: { v: 2, meta: { base: undefined, value: { settings: { name: 'Christina' } } } } });
  assert.equal(r.status, 200); assert.equal(r.body.meta.settings.name, 'Christina');
});
test('reset needs confirmation and keeps a 30-day backup', async () => {
  assert.equal((await call(state, { method: 'POST', pin: PIN, body: { reset: true } })).status, 400);
  const r = await call(state, { method: 'POST', pin: PIN, body: { reset: true, confirm: 'DELETE' } });
  assert.equal(r.status, 200);
  assert.ok(db.db[`ft:trash:${r.body.backup}:meta`], 'meta backup kept');
  assert.equal((await call(state, { pin: PIN })).body.meta, null);
});
test('photos need the PIN and are size-limited', async () => {
  assert.equal((await call(photo, { method: 'POST', pin: '', body: { id: 'p-abc1', data: 'data:image/jpeg;base64,AA' } })).status, 401);
  assert.equal((await call(photo, { method: 'POST', pin: PIN, body: { id: 'p-abc1', data: 'data:image/jpeg;base64,AA' } })).status, 200);
  assert.equal((await call(photo, { method: 'GET', pin: PIN, query: { id: 'p-abc1' } })).status, 200);
  assert.equal((await call(photo, { method: 'POST', pin: PIN, body: { id: 'p-big1', data: 'data:image/jpeg;base64,' + 'A'.repeat(400000) } })).status, 400);
});
test('photo route shares the wrong-PIN lockout', async () => {
  for(let i = 0; i < 20; i++) await call(photo, { method: 'GET', pin: 'bad', ip: '8.8.8.8', query: { id: 'p-abc1' } });
  assert.equal((await call(photo, { method: 'GET', pin: PIN, ip: '8.8.8.8', query: { id: 'p-abc1' } })).status, 429);
});
