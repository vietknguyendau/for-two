import test from 'node:test';
import assert from 'node:assert/strict';
import { merge3 } from '../api/state.js';

test('keeps edits from both phones on different fields', () => {
  const base = { a: 1, b: 1 }, mine = { a: 2, b: 1 }, theirs = { a: 1, b: 3 };
  assert.deepEqual(merge3(base, mine, theirs), { a: 2, b: 3 });
});
test('merges lists of items by id without duplicates', () => {
  const base = { feeds: [{ id: 'x', oz: 1 }] };
  const mine = { feeds: [{ id: 'x', oz: 1 }, { id: 'm', oz: 2 }] };
  const theirs = { feeds: [{ id: 'x', oz: 1 }, { id: 't', oz: 3 }] };
  assert.deepEqual(merge3(base, mine, theirs).feeds.map(f => f.id).sort(), ['m', 't', 'x']);
});
test('a deletion on one phone wins over no change on the other', () => {
  const base = { q: [{ id: 1 }, { id: 2 }] }, mine = { q: [{ id: 2 }] }, theirs = { q: [{ id: 1 }, { id: 2 }] };
  assert.deepEqual(merge3(base, mine, theirs).q, [{ id: 2 }]);
});
test('an edit beats a deletion so data is not lost', () => {
  const base = { q: [{ id: 1, t: 'a' }] }, mine = { q: [] }, theirs = { q: [{ id: 1, t: 'b' }] };
  assert.deepEqual(merge3(base, mine, theirs).q, [{ id: 1, t: 'b' }]);
});
test('blank defaults as the base never overwrite real data', () => {
  const defaults = { stash: { base: 0 }, name: 'Christina' };
  const freshPhone = { stash: { base: 0 }, name: 'Christina' }, server = { stash: { base: 20 }, name: 'Christina' };
  assert.equal(merge3(defaults, freshPhone, server).stash.base, 20);
});
test('string sets merge additions and removals', () => {
  assert.deepEqual(merge3(['a', 'b'], ['a', 'b', 'c'], ['b']).sort(), ['b', 'c']);
});
