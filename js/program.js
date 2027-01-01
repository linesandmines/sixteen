// Training data + progression engine. Pure functions only: no DOM, no storage.
// Progression idea: the bell never changes (16 kg), so the work does.
// Order of levers: skill -> volume -> density (less rest) -> harder variation.

export const BELL_KG = 16;

// yt/short: YouTube ids. src: 'wildman' = a Mark Wildman video; 'added' = not from
// him, included for balance, written cues only. sec = seconds per rep, for time estimates.
export const MOVES = {
  atw:      { name: 'Around the world', kb: 3, yt: 'XaegZzSbtr0', sec: 2, cues: ['Pass the bell around your waist, hand to hand.', 'Ribs down, hips still. Only the bell travels.'] },
  halo:     { name: 'Halo', kb: 4, yt: '25xdtjbFPtw', sec: 3, cues: ['Hold the bell upside down by the horns.', 'Circle it close around your head, slowly.', 'Too heavy today? Do it empty-handed.'] },
  deadlift: { name: 'Two-hand deadlift', kb: 1, yt: 'x0XkmM34BPI', sec: 3.5, cues: ['Bell between your ankles. Push your hips back to reach it.', 'Flat back, arms long, then stand up tall.', 'Feel it in hamstrings and glutes, never the low back.'] },
  swing:    { name: 'Two-hand swing', kb: 2, yt: 'm-S9H2XVvYg', short: 'BxD0eLea420', sec: 1.7, cues: ['Hike the bell back, then snap your hips through.', 'Arms are ropes. Your legs throw the bell.', 'Stand tall at the top and breathe out sharply.'] },
  saswing:  { name: 'Single-arm swing', kb: 9, yt: 'ejPpyLKZ1L4', sec: 1.8, side: true, cues: ['Turn the thumb back as the bell passes your knees.', 'Keep both shoulders square. Don’t let the bell twist you.'] },
  h2h:      { name: 'Hand-to-hand swing', kb: 10, yt: '0Uk0Rdm3QFs', sec: 1.8, cues: ['Switch hands at the top, when the bell floats.', 'Practise over grass or a mat until it’s boring.'] },
  boxsquat: { name: 'Goblet box squat', kb: 20, yt: 'k5Bc7pkEmrU', sec: 4, cues: ['Hold the bell at your chest. Sit back to a chair.', 'Touch the chair without collapsing, then drive up.'] },
  goblet:   { name: 'Goblet squat with halo', kb: 22, yt: 'cnZ8Mx8NQPE', short: 'oYjpyoifOQc', sec: 6, cues: ['Squat as deep as you can with heels down.', 'Elbows inside knees, chest proud.', 'Stand fully, one halo, then the next rep.'] },
  front:    { name: 'Single-bell front squat', kb: 23, yt: 'KTDVl0Lkdc4', sec: 4, side: true, cues: ['Bell in the rack: fist under chin, elbow in.', 'The load is on one side. Stay square anyway.'] },
  lunge:    { name: 'Racked step-back lunge', kb: 24, yt: 'hCPFcyzi1mY', sec: 4, side: true, cues: ['Hold the bell in the rack. Step back with the opposite leg.', 'Keep your spine vertical and lower the knee softly.', 'Push the front foot through the floor to stand.'] },
  rackup:   { name: 'Two hands up, one hand down', kb: 8, yt: 'eMkDP9VmMc0', sec: 5, side: true, cues: ['Use both hands to bring the bell to your shoulder.', 'Lower it with one hand, slowly.', 'This teaches the rack before the clean.'] },
  press2:   { name: 'Seated two-hand press', kb: 49, yt: 'nU-gdg0pAGg', sec: 3.5, cues: ['Sit tall on the floor or a chair, both hands on the bell.', 'Press overhead until your arms are straight.', 'Ribs down. Don’t lean back to finish.'] },
  lower:    { name: 'Slow press lowering', src: 'added', why: 'This step isn’t from Wildman. Lowering a bell you can’t press cleanly yet builds the strength and control to press it.', sec: 7, side: true, cues: ['Press the bell up with both hands. Get steady, then let one go.', 'Lower to your shoulder for four slow seconds.', 'Keep your free hand close. If it wobbles, help straight away.'] },
  pushpress:{ name: 'Push press', kb: 44, yt: 'mRAV8-JVYX8', sec: 5, side: true, cues: ['Dip your knees a little, then drive up with your legs.', 'Lock out and hold for a second. No wobble, no next rep.', 'Lower slowly. That’s the part that builds your press.'] },
  press:    { name: 'Single-arm press', kb: 14, yt: 'XHkI03S6Pls', short: 'ipCu9y7Tank', sec: 4, side: true, cues: ['Squeeze the handle, glutes and belly before you press.', 'Press up in a slight arc to a straight arm.', 'Lower it as if you were pulling it down.'] },
  clean:    { name: 'Swing clean', kb: 12, yt: '_nIsSXWs5iU', sec: 3, side: true, cues: ['Same hips as a swing, elbow close to your ribs.', 'Slide your hand around the bell. It shouldn’t bang your wrist.'] },
  cap:      { name: 'Clean & press', kb: 17, yt: 'SSxB3m5qRas', short: 'eaQPi0LDoE0', sec: 5, side: true, cues: ['Clean, settle in the rack, then press.', 'Pause for a breath at the shoulder on every rep.'] },
  floor:    { name: 'Single-arm floor press', kb: 28, yt: 'md0deOTOC08', sec: 4, side: true, cues: ['On your back, knees bent. Use both hands to get the bell in place.', 'Lower until your upper arm touches the floor, pause, press.', 'Keep both shoulders heavy on the ground.'] },
  bridge:   { name: 'Bridge floor press', yt: 'RvIoUXzTYFM', sec: 4, side: true, cues: ['Lift your hips into a bridge and hold them there.', 'Press from the bridge. Chest and glutes work together.'] },
  row:      { name: 'Supported single-arm row', yt: 'l_cgMGUbFfc', sec: 3.5, side: true, cues: ['Hinge over, free hand on a bench or sturdy chair.', 'Pull the bell to your hip, not your armpit.', 'Lower it for two full seconds.'] },
  freerow:  { name: 'Unsupported single-arm row', yt: 'bZ4h1Bqw-to', sec: 4, side: true, cues: ['Same row, but the free hand floats. Nothing to lean on.', 'Brace so your torso doesn’t twist toward the bell.', 'Pull to the hip, lower slowly.'] },
  elbow0:   { name: 'Get-up to elbow, no bell', yt: 'LDS7Grx3mLc', sec: 8, side: true, free: true, cues: ['Make a fist and point it at the ceiling.', 'Roll up to your elbow. Your fist never drops.', 'Go slowly. Smooth beats fast.'] },
  elbow:    { name: 'Get-up to elbow', yt: 'LDS7Grx3mLc', sec: 9, side: true, cues: ['Press the bell with two hands to start. Eyes on it.', 'Drive through the planted foot and roll to your elbow.', 'Reverse it slowly and finish with two hands.'] },
  hkcap:    { name: 'Half-kneeling clean & press', kb: 29, yt: '_SSEgx0GK_o', sec: 6, side: true, cues: ['One knee down, bell on the kneeling side.', 'Squeeze that glute so your low back can’t help.'] },
  tgu0:     { name: 'Turkish get-up, no bell', yt: 'mJAaVi8oBHM', sec: 25, side: true, free: true, cues: ['Elbow, hand, hips up, leg through, kneel, stand.', 'Pause at every station. Then reverse the whole thing.'] },
  tgu:      { name: 'Turkish get-up', yt: '2YollP91Wro', short: 'L2p4HSy6ojA', sec: 30, side: true, cues: ['One rep is a whole set. Take your time.', 'Wrist straight, arm locked, eyes on the bell until you kneel.', 'Keep clear space around you in case you need to put it down.'] },
};
for (const k in MOVES) { MOVES[k].id = k; MOVES[k].src ||= 'wildman'; }

const r = (m, s, n, rest, needs) => ({ m, s, r: n, rest, ...(needs && { needs }) });

export const SLOTS = {
  squat: { name: 'Squat', works: 'Thighs, glutes', ladder: [
    r('boxsquat',3,6,75), r('boxsquat',3,8,75), r('boxsquat',4,8,75),
    r('goblet',3,6,75), r('goblet',4,6,75), r('goblet',4,8,75), r('goblet',5,8,60), r('goblet',5,10,60),
    r('front',3,5,75), r('front',4,6,75), r('front',5,6,60), r('front',5,8,60),
    r('lunge',3,6,75), r('lunge',4,8,60), r('lunge',5,8,45) ] },
  push: { name: 'Floor press', works: 'Chest, triceps', ladder: [
    r('floor',3,6,60), r('floor',3,8,60), r('floor',4,8,60), r('floor',4,10,60), r('floor',5,10,60), r('floor',5,10,40),
    r('bridge',3,8,60), r('bridge',4,8,60), r('bridge',4,10,60), r('bridge',5,10,60), r('bridge',5,12,60), r('bridge',5,12,40) ] },
  hinge: { name: 'Swing', works: 'Hips, back, lungs', ladder: [
    r('deadlift',3,8,75), r('deadlift',4,10,60),
    r('swing',5,8,60), r('swing',6,10,60), r('swing',8,10,60), r('swing',10,10,60), r('swing',10,10,45), r('swing',10,10,30),
    r('saswing',5,6,60), r('saswing',6,8,60), r('saswing',8,8,60), r('saswing',8,8,40),
    r('h2h',8,16,45), r('h2h',10,16,45), r('h2h',10,20,45), r('h2h',10,20,30) ] },
  ground: { name: 'Get-up', works: 'Belly, shoulders, whole body', ladder: [
    r('elbow0',3,3,45), r('elbow',3,2,60), r('elbow',3,3,60), r('elbow',4,3,60),
    r('tgu0',3,1,45), r('tgu0',5,1,30),
    r('hkcap',3,4,60,['press','cap']), r('hkcap',4,5,60),
    r('tgu',3,1,60), r('tgu',5,1,60), r('tgu',5,1,40), r('tgu',5,1,30) ] },
  // Long on purpose: the strict press at 16 kg is this user's weakest link.
  // Changing the order or length needs a migration in store.js.
  press: { name: 'Overhead press', works: 'Shoulders, arms', ladder: [
    r('rackup',3,4,60), r('press2',3,6,60), r('press2',4,8,60),
    r('lower',3,3,75), r('lower',4,4,75),
    r('pushpress',3,3,90), r('pushpress',4,5,90),
    r('press',5,1,90), r('press',5,2,90), r('press',4,3,90), r('press',5,4,75),
    r('clean',4,5,60,['hinge','saswing']), r('clean',5,6,60),
    r('cap',4,3,75), r('cap',5,3,60), r('cap',5,4,60), r('cap',5,5,60), r('cap',6,5,60), r('cap',6,5,45), r('cap',7,5,45) ] },
  pull: { name: 'Row', works: 'Upper back, biceps', ladder: [
    r('row',3,8,60), r('row',4,8,60), r('row',4,10,60), r('row',5,10,60), r('row',5,12,45),
    r('freerow',3,8,60), r('freerow',4,8,60), r('freerow',5,8,60), r('freerow',5,10,60), r('freerow',5,10,40) ] },
};
export const SLOT_IDS = Object.keys(SLOTS);

// Two alternating days, after Wildman's two-day pairing of swing / get-up / press / squat.
export const DAYS = {
  A: { name: 'Squat & swing', slots: ['squat', 'push', 'hinge'] },
  B: { name: 'Get-up & press', slots: ['ground', 'press', 'pull'] },
};
export const WARMUP = [ { m: 'atw', text: '10 each direction' }, { m: 'halo', text: '5 each direction' }, { m: 'deadlift', text: '8 slow, just to groove the hinge' } ];

export const START = {
  new:     { squat: 0, push: 0, hinge: 0, ground: 0, press: 0, pull: 0 },
  back:    { squat: 1, push: 1, hinge: 1, ground: 0, press: 1, pull: 1 },
  current: { squat: 3, push: 2, hinge: 3, ground: 1, press: 9, pull: 2 },
};
export const freshSlots = (level = 'new') =>
  Object.fromEntries(SLOT_IDS.map(s => [s, { rung: START[level][s], wins: 0, hards: 0 }]));

const WAVE = 12, EASY = 3;   // nine building sessions, then three easy ones
export const isEasy = count => count % WAVE >= WAVE - EASY;
export const dayFor = count => (count % 2 ? 'B' : 'A');

export const wins2 = 2; // solid sessions needed to climb
export function gate(slot, rung, slots) {
  const n = SLOTS[slot].ladder[rung]?.needs;
  return n && slots[n[0]].rung < SLOTS[n[0]].ladder.findIndex(b => b.m === n[1]) ? { slot: n[0], move: n[1] } : null;
}

// Apply one result. rating: 'easy' | 'solid' | 'hard' | 'pain'
export function applyResult(slots, slot, rating) {
  const cur = { ...slots[slot] }, top = SLOTS[slot].ladder.length - 1;
  let event = 'hold', blocked = null;
  const climb = () => {
    cur.hards = 0;
    if (cur.rung >= top) { cur.wins = wins2; event = 'top'; return; }
    blocked = gate(slot, cur.rung + 1, slots);
    if (blocked) { cur.wins = wins2; event = 'gated'; return; }
    cur.rung++; cur.wins = 0; event = 'up';
  };
  const drop = () => { if (cur.rung > 0) { cur.rung--; event = 'down'; } cur.wins = 0; cur.hards = 0; };
  if (rating === 'easy') climb();
  else if (rating === 'solid') { cur.hards = 0; cur.wins++; if (cur.wins >= wins2) climb(); else event = 'banked'; }
  else if (rating === 'hard') { cur.wins = 0; cur.hards++; if (cur.hards >= 2) drop(); }
  else if (rating === 'pain') drop();
  return { slots: { ...slots, [slot]: cur }, event, blocked };
}

// After time off, step down gently instead of failing the first session back.
export function layoff(slots, daysOff) {
  const d = daysOff > 28 ? 3 : daysOff > 17 ? 2 : daysOff > 10 ? 1 : 0;
  if (!d) return { slots, dropped: 0 };
  return { dropped: d, slots: Object.fromEntries(Object.entries(slots).map(([k, v]) =>
    [k, { rung: Math.max(0, v.rung - d), wins: 0, hards: 0 }])) };
}

export const sides = m => (MOVES[m].side ? 2 : 1);
export const blockReps = b => b.s * b.r * sides(b.m);
export const blockKg = (b, done = b.s) => (MOVES[b.m].free ? 0 : done * b.r * sides(b.m) * BELL_KG);
export const blockSecs = b => b.s * (b.r * sides(b.m) * MOVES[b.m].sec + 8) + (b.s - 1) * b.rest + 40;
export const repText = b => `${b.r} ${b.r === 1 ? 'rep' : 'reps'}${MOVES[b.m].side ? ' each side' : ''}`;

export function buildSession(state, { short = false, day } = {}) {
  const easy = isEasy(state.count), key = day || dayFor(state.count);
  const blocks = DAYS[key].slots.map(slot => {
    const rung = state.slots[slot].rung, base = SLOTS[slot].ladder[rung];
    const f = (easy ? .6 : 1) * (short ? .5 : 1);
    return { slot, rung, m: base.m, r: base.r, rest: base.rest, s: f === 1 ? base.s : Math.max(short ? 1 : 2, Math.round(base.s * f)) };
  });
  const mins = Math.round((blocks.reduce((t, b) => t + blockSecs(b), 0) + (short ? 90 : 240)) / 60);
  return { day: key, name: DAYS[key].name, easy, short, blocks, mins, kg: blocks.reduce((t, b) => t + blockKg(b), 0) };
}

// Weeks start Monday, local time.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const daysBetween = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 864e5);
export function weekOf(key) { const d = fromKey(key); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d); }

// Streak counts weeks that hit the goal. The current week can only add, never break it.
export function weekStreak(sessions, goal, today) {
  const n = {}; for (const s of sessions) { const w = weekOf(s.date); n[w] = (n[w] || 0) + 1; }
  let w = weekOf(today), streak = (n[w] || 0) >= goal ? 1 : 0;
  for (;;) { const d = fromKey(w); d.setDate(d.getDate() - 7); w = dayKey(d); if ((n[w] || 0) >= goal) streak++; else break; }
  return streak;
}
