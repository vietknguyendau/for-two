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

const { default: track } = await import('../api/track.js');
test('family tracker: PIN to change, token to view, shows only stage and names', async () => {
  assert.equal((await call(track, { method: 'POST', pin: '', body: { action: 'new' }, ip: '6.6.6.1' })).status, 401);
  const made = await call(track, { method: 'POST', pin: PIN, body: { action: 'new', mom: 'Christina', baby: 'Xander' }, ip: '6.6.6.2' });
  assert.equal(made.status, 200); const t = made.body.token; assert.ok(t.length >= 20);
  assert.equal((await call(track, { query: { t: 'x'.repeat(24) } })).status, 404);
  assert.equal((await call(track, { query: {} })).status, 404);
  assert.equal((await call(track, { method: 'POST', pin: PIN, body: { action: 'stage', stage: 9 }, ip: '6.6.6.2' })).status, 400);
  assert.equal((await call(track, { method: 'POST', pin: PIN, body: { action: 'stage', stage: 7 }, ip: '6.6.6.2' })).status, 400);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'stage', stage: 3 }, ip: '6.6.6.2' });
  const seen = await call(track, { query: { t } });
  assert.equal(seen.status, 200); assert.deepEqual(Object.keys(seen.body).sort(), ['album', 'at', 'baby', 'mom', 'reactions', 'stage', 'updates', 'visits']); assert.equal(seen.body.stage, 3);
  assert.equal((await call(track, { method: 'POST', pin: '', body: { action: 'stage', stage: 5 }, ip: '6.6.6.3' })).status, 401);
  const posted = await call(track, { method: 'POST', pin: PIN, body: { action: 'post', text: 'All good <b>here</b>', photo: 'data:image/jpeg;base64,AAAA' }, ip: '6.6.6.2' });
  const up = posted.body.updates[0]; assert.equal(up.text, 'All good bhere/b'); assert.equal(up.photo, true);
  assert.equal((await call(track, { query: { t, ph: up.id } })).body.data, 'data:image/jpeg;base64,AAAA');
  assert.equal((await call(track, { query: { t: 'y'.repeat(24), ph: up.id } })).status, 404);
  assert.equal((await call(track, { method: 'POST', pin: PIN, body: { action: 'album', url: 'javascript:alert(1)' }, ip: '6.6.6.2' })).status, 400);
  assert.equal((await call(track, { method: 'POST', pin: PIN, body: { action: 'album', url: 'https://photos.app.goo.gl/abc' }, ip: '6.6.6.2' })).body.album, 'https://photos.app.goo.gl/abc');
  assert.equal((await call(track, { method: 'POST', pin: '', body: { action: 'post', text: 'hi' }, ip: '6.6.6.4' })).status, 401);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'off' }, ip: '6.6.6.2' });
  assert.equal((await call(track, { query: { t, ph: up.id } })).status, 404);
  assert.equal((await call(track, { query: { t } })).status, 404);
});

test('tracker links made before the 7 stages keep a sensible stage', async () => {
  db.db['ft:track'] = JSON.stringify({ on: true, token: 'z'.repeat(24), stage: 3, at: 1, mom: 'C', baby: 'X' });
  assert.equal((await call(track, { query: { t: 'z'.repeat(24) } })).body.stage, 2);
});

test('tracker alerts: token to subscribe, generic message, dead devices removed', async () => {
  const sent = []; globalThis.__FT_PUSH__ = async (sub, data) => { sent.push({ sub, data: JSON.parse(data) }); if (sub.endpoint.includes('gone')) { const e = new Error('gone'); e.statusCode = 410; throw e; } };
  const made = await call(track, { method: 'POST', pin: PIN, body: { action: 'new', mom: 'Christina', baby: 'Xander' }, ip: '7.7.7.1' });
  const t = made.body.token;
  const sub = ep => ({ endpoint: ep, keys: { p256dh: 'BPk', auth: 'au' } });
  assert.equal((await call(track, { method: 'POST', body: { action: 'subscribe', t: 'w'.repeat(24), sub: sub('https://push.example/a') } })).status, 404);
  assert.equal((await call(track, { method: 'POST', body: { action: 'subscribe', t, sub: sub('http://insecure/a') } })).status, 400);
  assert.equal((await call(track, { method: 'POST', body: { action: 'subscribe', t, sub: sub('https://push.example/a') } })).status, 200);
  assert.equal((await call(track, { method: 'POST', body: { action: 'subscribe', t, sub: sub('https://push.example/gone') } })).status, 200);
  assert.equal((await call(track, { query: { t, vapid: '1' } })).body.key.length > 40, true);
  const mf = await call(track, { query: { manifest: t } });
  assert.equal(mf.body.start_url, `/track.html#t=${t}`);
  assert.equal((await call(track, { query: { manifest: 'q'.repeat(24) } })).status, 404);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'stage', stage: 4 }, ip: '7.7.7.1' });
  assert.equal(sent.length, 2);
  assert.equal(sent[0].data.body, 'New update. Tap to see.');
  assert.ok(!JSON.stringify(sent[0].data).includes('here'), 'alert never says what happened');
  const got = await call(track, { method: 'POST', pin: PIN, body: { action: 'get' }, ip: '7.7.7.1' });
  assert.equal(got.body.alerts, 1, 'device that returned 410 is removed');
  sent.length = 0;
  await call(track, { method: 'POST', pin: PIN, body: { action: 'stage', stage: 4 }, ip: '7.7.7.1' });
  assert.equal(sent.length, 0, 'no alert when the stage did not change');
  await call(track, { method: 'POST', pin: PIN, body: { action: 'post', text: 'hi' }, ip: '7.7.7.1' });
  assert.equal(sent.length, 1);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'off' }, ip: '7.7.7.1' });
  assert.equal(await db.hgetall('ft:tracksubs'), null);
  delete globalThis.__FT_PUSH__;
});

test('tracker posts keep up to 1000 characters', async () => {
  const made = await call(track, { method: 'POST', pin: PIN, body: { action: 'new', mom: 'C', baby: 'X' }, ip: '8.8.8.1' });
  const long = 'a'.repeat(1200);
  const r = await call(track, { method: 'POST', pin: PIN, body: { action: 'post', text: long }, ip: '8.8.8.1' });
  assert.equal(r.body.updates.slice(-1)[0].text.length, 1000);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'off' }, ip: '8.8.8.1' });
});

test('tracker reactions: token needed, one per device, anonymous', async () => {
  const made = await call(track, { method: 'POST', pin: PIN, body: { action: 'new', mom: 'C', baby: 'X' }, ip: '9.9.9.1' });
  const t = made.body.token;
  const post = (await call(track, { method: 'POST', pin: PIN, body: { action: 'post', text: 'He is here' }, ip: '9.9.9.1' })).body.updates[0].id;
  const react = (b) => call(track, { method: 'POST', body: { action: 'react', t, ...b }, ip: '9.9.9.2' });
  assert.equal((await call(track, { method: 'POST', body: { action: 'react', t: 'v'.repeat(24), target: post, emoji: '💙', device: 'devabc123' } })).status, 404);
  assert.equal((await react({ target: post, emoji: '💩', device: 'devabc123' })).status, 400);
  await react({ target: post, emoji: '💙', device: 'devabc123', name: 'Grandma' });
  await react({ target: post, emoji: '💙', device: 'devabc123', name: 'Grandma' });
  await react({ target: post, emoji: '💙', device: 'devxyz789', name: 'Aunt Kim' });
  await react({ target: 's4', emoji: '🎉', device: 'devxyz789' });
  const pub = await call(track, { query: { t } });
  assert.equal(pub.body.reactions[post]['💙'], 2, 'same device counts once');
  assert.ok(!JSON.stringify(pub.body).includes('Grandma'), 'names are never shown');
  const mine = await call(track, { method: 'POST', pin: PIN, body: { action: 'get' }, ip: '9.9.9.1' });
  assert.equal(mine.body.reactions[post]['💙'], 2);
  assert.ok(!JSON.stringify(await db.hgetall('ft:trackreact')).includes('Grandma'), 'names are never stored');
  await react({ target: post, emoji: '💙', device: 'devabc123', on: false });
  assert.equal((await call(track, { query: { t } })).body.reactions[post]['💙'], 1);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'delpost', id: post }, ip: '9.9.9.1' });
  assert.equal((await call(track, { query: { t } })).body.reactions[post], undefined);
  await call(track, { method: 'POST', pin: PIN, body: { action: 'off' }, ip: '9.9.9.1' });
  assert.equal(await db.hgetall('ft:trackreact'), null);
});

function tzOff(ts, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ts).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ts / 60000) * 60000;
}
function slotAt(daysAhead, minutes, tz = 'America/Chicago') {
  const d = new Date(Date.now() + daysAhead * 86400000);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
  const guess = Date.UTC(+p.year, +p.month - 1, +p.day, 0, minutes);
  let ts = guess - tzOff(guess, tz); const o2 = tzOff(ts, tz); if (guess - o2 !== ts) ts = guess - o2; return ts;
}
test('visit calendar: open within visiting hours unless blocked, one booking per time, names only for parents', async () => {
  const P = (b) => call(track, { method: 'POST', pin: PIN, body: b, ip: '5.5.5.1' });
  const t = (await P({ action: 'new', mom: 'C', baby: 'X' })).body.token;
  let r = await P({ action: 'visitcfg', from: 600, to: 1080, mins: 60, days: 14, tz: 'America/Chicago' });
  assert.deepEqual(r.body.visits.cfg, { from: 600, to: 1080, mins: 60, days: 14, tz: 'America/Chicago' });
  assert.equal((await P({ action: 'visitcfg', mins: 17 })).status, 400);
  const ten = slotAt(2, 600), eleven = slotAt(2, 660), late = slotAt(2, 1050), off = slotAt(2, 630);
  const F = (b, ip = '5.5.5.2') => call(track, { method: 'POST', body: { t, ...b }, ip });
  const book = { action: 'book', slot: ten, name: 'Grandma', size: 2, note: 'Bringing soup', healthy: true, device: 'famdevice1' };
  assert.equal((await F(book)).status, 409, 'closed until Christina opens booking');
  await P({ action: 'visitopen', open: true });
  assert.equal((await F({ ...book, slot: late })).status, 409, 'visit would run past visiting hours');
  assert.equal((await F({ ...book, slot: off })).status, 409, 'not on a slot boundary');
  assert.equal((await F({ ...book, slot: slotAt(20, 600) })).status, 409, 'too far ahead');
  await P({ action: 'block', start: eleven });
  assert.equal((await F({ ...book, slot: eleven })).status, 409, 'blocked time refused');
  assert.equal((await F({ ...book, healthy: false })).status, 400, 'health ask required');
  assert.equal((await F(book)).status, 200);
  assert.equal((await F({ ...book, name: 'Aunt Kim', device: 'famdevice2' }, '5.5.5.3')).status, 409, 'no double booking');
  const pub = (await call(track, { query: { t } })).body.visits;
  assert.deepEqual(pub.taken, [ten]); assert.deepEqual(pub.blocked, [eleven]);
  assert.ok(!JSON.stringify(pub).includes('Grandma'), 'family never see who booked');
  const mine = (await P({ action: 'get' })).body.visits;
  assert.equal(mine.bookings[ten].name, 'Grandma'); assert.equal(mine.bookings[ten].size, 2);
  await P({ action: 'block', starts: [eleven], on: false });
  assert.equal((await F({ ...book, slot: eleven, device: 'famdevice2', name: 'Aunt Kim' }, '5.5.5.3')).status, 200, 'unblocked time can be booked');
  await F({ action: 'cancelbook', slot: ten, device: 'famdevice2' }, '5.5.5.3');
  assert.ok((await call(track, { query: { t } })).body.visits.taken.includes(ten), 'only the booker can cancel');
  await F({ action: 'cancelbook', slot: ten, device: 'famdevice1' });
  assert.ok(!(await call(track, { query: { t } })).body.visits.taken.includes(ten));
  await P({ action: 'unbook', slot: eleven });
  assert.deepEqual((await call(track, { query: { t } })).body.visits.taken, [], 'parents can remove a booking');
  await P({ action: 'off' });
  assert.equal(await db.hgetall('ft:trackvisit'), null);
});
