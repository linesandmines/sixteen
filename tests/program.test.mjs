import test from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../js/program.js';
const st = (count = 0, level = 'new') => ({ count, slots: P.freshSlots(level) });

test('every rung names a real move with sane numbers', () => {
  for (const [id, s] of Object.entries(P.SLOTS)) for (const b of s.ladder) {
    assert.ok(P.MOVES[b.m], id + b.m); assert.ok(b.s >= 3 && b.s <= 10 && b.r >= 1 && b.rest >= 30);
    if (b.needs) assert.ok(P.SLOTS[b.needs[0]].ladder.some(x => x.m === b.needs[1]));
  }
});
test('within one move, total work never drops and rest never grows', () => {
  for (const s of Object.values(P.SLOTS)) s.ladder.forEach((b, i) => {
    const p = s.ladder[i - 1]; if (p?.m !== b.m) return;
    assert.ok(P.blockReps(b) >= P.blockReps(p)); assert.ok(b.rest <= p.rest);
    assert.ok(P.blockReps(b) > P.blockReps(p) || b.rest < p.rest);
  });
});
test('two solids climb, one easy climbs, two hards step down, pain steps down', () => {
  let s = P.freshSlots();
  let x = P.applyResult(s, 'squat', 'solid'); assert.equal(x.event, 'banked');
  x = P.applyResult(x.slots, 'squat', 'solid'); assert.equal(x.slots.squat.rung, 1);
  x = P.applyResult(x.slots, 'squat', 'easy'); assert.equal(x.slots.squat.rung, 2);
  x = P.applyResult(x.slots, 'squat', 'hard'); assert.equal(x.slots.squat.rung, 2);
  x = P.applyResult(x.slots, 'squat', 'hard'); assert.equal(x.slots.squat.rung, 1);
  x = P.applyResult(x.slots, 'squat', 'pain'); assert.equal(x.slots.squat.rung, 0);
  x = P.applyResult(x.slots, 'squat', 'pain'); assert.equal(x.slots.squat.rung, 0);
});
test('clean waits for the single-arm swing, and opens once it is reached', () => {
  let s = P.freshSlots(); s.press.rung = P.SLOTS.press.ladder.findIndex(b => b.m === 'clean') - 1;
  let x = P.applyResult(s, 'press', 'easy'); assert.equal(x.event, 'gated'); assert.equal(x.blocked.move, 'saswing');
  s.hinge.rung = 8; x = P.applyResult(s, 'press', 'easy'); assert.equal(P.SLOTS.press.ladder[x.slots.press.rung].m, 'clean');
});
test('whole programme is reachable: all-solid training tops out every ladder', () => {
  let state = st(), n = 0; const first = {};
  while (n < 400 && !P.SLOT_IDS.every(k => state.slots[k].rung === P.SLOTS[k].ladder.length - 1)) {
    const ses = P.buildSession(state);
    assert.ok(ses.mins >= 8 && ses.mins <= 40, `session ${n}: ${ses.mins} min`);
    for (const b of ses.blocks) { first[b.m] ??= n; if (!ses.easy) state.slots = P.applyResult(state.slots, b.slot, 'solid').slots; }
    state.count++; n++;
  }
  assert.ok(n < 400); console.log('sessions to top (all solid):', n, '=', Math.round(n / 3), 'weeks'); console.log(first);
});
test('easy wave, short sessions, layoffs', () => {
  assert.deepEqual([0, 8, 9, 11, 12].map(P.isEasy), [false, false, true, true, false]);
  const full = P.buildSession(st(0, 'current')), sh = P.buildSession(st(0, 'current'), { short: true });
  assert.ok(sh.mins < full.mins); console.log('full/short min', full.mins, sh.mins, 'first', P.buildSession(st()).mins);
  const s = P.freshSlots('current'); assert.equal(P.layoff(s, 10).dropped, 0);
  assert.equal(P.layoff(s, 12).slots.squat.rung, 2); assert.equal(P.layoff(s, 60).slots.squat.rung, 0);
});
test('weeks and streaks', () => {
  assert.equal(P.weekOf('2027-01-03'), '2026-12-28'); // Sunday belongs to the week before
  const s = ['2026-12-14','2026-12-16','2026-12-18','2026-12-21','2026-12-23','2026-12-27','2026-12-28'].map(date => ({ date }));
  assert.equal(P.weekStreak(s, 3, '2026-12-30'), 2); // current week unfinished: streak intact
  assert.equal(P.weekStreak(s, 3, '2027-01-05'), 0);
});
test('old saves keep their place on the rebuilt press ladder', async () => {
  const { clean } = await import('../js/store.js');
  const old = n => clean({ v: 1, slots: { press: { rung: n, wins: 1 }, squat: { rung: 4 } } }).slots;
  const at = n => P.SLOTS.press.ladder[old(n).press.rung].m;
  assert.deepEqual([0, 1, 3, 5, 7, 9, 15].map(at), ['rackup', 'press2', 'lower', 'press', 'clean', 'cap', 'cap']);
  assert.equal(old(1).squat.rung, 4); assert.equal(old(1).press.wins, 1); assert.equal(old(15).press.rung, P.SLOTS.press.ladder.length - 1);
  const now = clean({ v: 1, rev: 2, slots: { press: { rung: 5 } } }); assert.equal(now.slots.press.rung, 5); assert.equal(clean(now).slots.press.rung, 5);
});
