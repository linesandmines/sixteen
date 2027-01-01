// All data lives on the phone, in localStorage, under one key.
import { SLOTS, SLOT_IDS, freshSlots, MOVES, DAYS } from './program.js';
const KEY = 'sixteen.v1';
// Ladder revision 2 rebuilt the overhead press. Old rung -> new rung. Old single-arm
// press rungs 3-4 go to the new lowering step, so nobody is left pressing before they can.
const PRESS2 = [0, 1, 2, 3, 3, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const blank = () => ({ v: 1, rev: 2, weak: 'left', askedFour: false, ready: false, goal: 3, unit: 'kg', sound: true, count: 0, slots: freshSlots(), sessions: [], body: [], habits: {}, live: null, layoffFor: null });
const num = (x, lo, hi, d) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
const isDay = k => /^\d{4}-\d\d-\d\d$/.test(k);

// Rebuild state field by field, so a damaged or hand-edited backup can't break the app.
export function clean(raw) {
  const s = blank(); if (!raw || typeof raw !== 'object') return s;
  s.ready = !!raw.ready; s.goal = Math.round(num(raw.goal, 2, 4, 3)); s.unit = raw.unit === 'lb' ? 'lb' : 'kg'; s.sound = raw.sound !== false;
  s.weak = ['left', 'right', 'even'].includes(raw.weak) ? raw.weak : 'left'; s.askedFour = !!raw.askedFour;
  s.count = Math.round(num(raw.count, 0, 1e5, 0));
  s.layoffFor = isDay(raw.layoffFor) ? raw.layoffFor : null;
  const slots = o0 => { const o = { ...o0 }; if (raw.rev !== 2 && o.press) o.press = { ...o.press, rung: PRESS2[Math.round(num(o.press.rung, 0, 15, 0))] }; return Object.fromEntries(SLOT_IDS.map(k => [k, { rung: Math.round(num(o?.[k]?.rung, 0, SLOTS[k].ladder.length - 1, 0)), wins: Math.round(num(o?.[k]?.wins, 0, 2, 0)), hards: Math.round(num(o?.[k]?.hards, 0, 2, 0)) }])); };
  s.slots = slots(raw.slots);
  s.sessions = (Array.isArray(raw.sessions) ? raw.sessions : []).filter(x => isDay(x?.date) && DAYS[x.day]).map(x => ({
    date: x.date, day: x.day, easy: !!x.easy, short: !!x.short, mins: num(x.mins, 0, 600, 0), kg: num(x.kg, 0, 1e5, 0),
    blocks: (Array.isArray(x.blocks) ? x.blocks : []).filter(b => MOVES[b?.m]).map(b => ({ m: b.m, done: num(b.done, 0, 99, 0), r: num(b.r, 0, 99, 0), rating: ['easy', 'solid', 'hard', 'pain'].includes(b.rating) ? b.rating : 'solid' })),
    ...(x.before && { before: slots(x.before) }) }));
  s.body = (Array.isArray(raw.body) ? raw.body : []).filter(b => isDay(b?.date)).map(b => ({ date: b.date, kg: b.kg ? num(b.kg, 25, 400, null) : null, waist: b.waist ? num(b.waist, 30, 300, null) : null })).sort((a, b) => a.date < b.date ? -1 : 1);
  for (const [k, v] of Object.entries(raw.habits || {})) if (isDay(k)) s.habits[k] = { protein: !!v?.protein, walk: !!v?.walk, sleep: !!v?.sleep };
  return s;
}
export let S = blank();
export let saveOk = true;
export function load() {
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = clean(raw); if (raw?.live?.ses?.blocks?.every(b => MOVES[b.m] && SLOTS[b.slot])) S.live = raw.live; } catch { S = blank(); }
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch { saveOk = false; } }
export function replace(raw) { S = clean(raw); save(); }
export const exportText = () => JSON.stringify({ ...S, live: null }, null, 1);
