import * as P from './program.js';
import { S, load, save, saveOk, replace, exportText } from './store.js';
import { LIBRARY, PLAYLIST } from './library.js';
const { MOVES, SLOTS, SLOT_IDS, BELL_KG } = P;
const $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const say = t => { $('#live').textContent = t; };
const today = () => P.dayKey();
// Some hosts show the app inside a frame that blocks YouTube. Link out there.
const framed = window.top !== window;
let tab = 'today', setup = { level: null, goal: 3, health: null };

/* ---------- drawing ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const I = {
  today: svg('<path d="M8.5 10C7 8 7 3.500 9.500 3.500h5C17 3.500 17 8 15.500 10"/><circle cx="12" cy="15" r="6.500"/>'),
  path: svg('<path d="M7 21V3M17 21V3M7 7h10M7 12h10M7 17h10"/>'),
  progress: svg('<path d="M4 20V13M10 20V8M16 20v-9M22 20V4"/>'),
  learn: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10.500 9.500 4 2.500-4 2.500z" fill="currentColor"/>'),
  x: svg('<path d="M5 5l14 14M19 5 5 19"/>'), check: svg('<path d="m4 13 5 5L20 6" stroke-width="3"/>'),
  protein: svg('<path d="M12 3c4 4 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-7 6-11z"/>'),
  walk: svg('<circle cx="13" cy="4" r="1.800"/><path d="m9 21 2.500-6L9.500 12l1-4.500L14 9l3 2M14.500 21l-1-5-2-2M10.500 7.500 7 10v3"/>'),
  sleep: svg('<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>'),
};
const play = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#ffd21f"/><path d="M17 13.500 32 22 17 30.500z" fill="#171613"/></svg>';
// The bell carries one chalk mark for each session this week.
function bell(marks, goal, fresh = false) {
  const t = Array.from({ length: Math.max(goal, marks) }, (_, i) => {
    const x = 128 - (Math.max(goal, marks) - 1) * 13 + i * 26, on = i < marks;
    return `<path class="${on && fresh && i === marks - 1 ? 'new' : ''}" d="M${x} 176q3 24-2 50" stroke="#fff" stroke-opacity="${on ? 1 : .2}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  }).join('');
  return `<svg class="bell tally" viewBox="0 0 256 290" role="img" aria-label="${marks} of ${goal} sessions this week"><path fill="#171613" fill-rule="evenodd" d="M70 118C44 70 48 14 92 12h72c44 2 48 58 22 106 34 18 54 50 54 86 0 36-20 62-46 74H62c-26-12-46-38-46-74 0-36 20-68 54-86zM98 104c9-4 19-6 30-6s21 2 30 6c16-30 18-58 0-60H98c-18 2-16 30 0 60z"/><path d="M34 196c2-30 18-54 42-66" stroke="#4a463c" stroke-width="6" stroke-linecap="round" fill="none"/>${t}</svg>`;
}
const ytUrl = (id, short) => short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
const video = (id, label, short) => framed
  ? `<a class="vid ${short ? 'tall' : ''}" href="${ytUrl(id, short)}" target="_blank" rel="noopener"><span class="pl">${play}<span>${esc(label)}<br>Opens YouTube</span></span></a>`
  : `<button class="vid ${short ? 'tall' : ''}" data-act="video" data-id="${id}" data-label="${esc(label)}" style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)"><span class="pl">${play}<span>${esc(label)}</span></span></button>`;

/* ---------- derived ---------- */
const fmtW = kg => S.unit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg.toFixed(1)} kg`;
const fmtL = cm => S.unit === 'lb' ? `${(cm / 2.54).toFixed(1)} in` : `${cm.toFixed(1)} cm`;
const load2 = kg => S.unit === 'lb' ? Math.round(kg * 2.20462) : Math.round(kg);
const fmtLoad = kg => `${load2(kg).toLocaleString()}\u00a0${S.unit}`;
const thisWeek = () => S.sessions.filter(s => P.weekOf(s.date) === P.weekOf(today())).length;
const total = () => S.sessions.reduce((t, s) => t + s.kg, 0);
const last = () => S.sessions.at(-1);
const date = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) => P.fromKey(k).toLocaleDateString(undefined, o);
const THINGS = [[450, 'a grand piano'], [1200, 'a small car'], [6000, 'an African elephant'], [12000, 'a double-decker bus'], [30000, 'a humpback whale'], [75000, 'a loaded airliner'], [200000, 'a blue whale and a half']];
const cap = t => t[0].toUpperCase() + t.slice(1);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function slotStatus(slot) {
  const st = S.slots[slot], L = SLOTS[slot].ladder, nx = L[st.rung + 1];
  if (!nx) return 'Top rung. Own it.';
  const g = P.gate(slot, st.rung + 1, S.slots), cur = L[st.rung];
  const what = nx.m !== cur.m ? MOVES[nx.m].name.toLowerCase() : nx.s !== cur.s || nx.r !== cur.r ? `${nx.s} × ${nx.r}` : `${nx.rest} s rest`;
  if (g && st.wins >= 2) return `Next: ${what}, once you reach ${MOVES[g.move].name.toLowerCase()}`;
  return `${plural(Math.max(1, 2 - st.wins), 'solid session')} to ${what}`;
}

/* ---------- screens ---------- */
function vSetup() {
  const lv = [['new', 'Brand new', 'I’ve never trained with a kettlebell.'], ['back', 'Coming back', 'I’ve swung one before, but I’ve lost my base.'], ['current', 'Swinging now', 'Two-hand swings and presses at 16 kg feel fine.']];
  return `<div class="hero"><div class="say" style="min-height:230px"><h1>One bell. Get strong again.</h1><p>Three short sessions a week with your 16.</p></div>${bell(0, 3)}</div>
  <section><h2>Where are you starting?</h2><div class="pick">${lv.map(([k, a, b]) => `<button data-act="level" data-v="${k}" aria-pressed="${setup.level === k}"><b>${a}</b>${b}</button>`).join('')}</div></section>
  <section><h2>Sessions a week</h2><div class="pick h">${[2, 3, 4].map(n => `<button data-act="goal" data-v="${n}" aria-pressed="${setup.goal === n}"><b>${n}</b></button>`).join('')}</div><p class="mute small" style="margin-top:8px">Three is the sweet spot. Two still works. Pick the number you’d hit in a bad week.</p></section>
  <section><h2>Quick health check</h2><p>Do any of these apply: a heart condition, chest pain or dizziness with effort, high blood pressure that isn’t controlled, pregnancy, recent surgery, or a back or joint injury?</p>
  <div class="pick h" style="grid-template-columns:1fr 1fr;margin-top:12px"><button data-act="health" data-v="no" aria-pressed="${setup.health === 'no'}"><b>No</b></button><button data-act="health" data-v="yes" aria-pressed="${setup.health === 'yes'}"><b>Yes</b></button></div>
  ${setup.health === 'yes' ? '<p style="margin-top:12px">Talk to your doctor before you start, and show them the moves under Learn. Your place will be here.</p>' : ''}</section>
  <section><button class="btn" data-act="begin" ${setup.level && setup.health ? '' : 'disabled style="opacity:.4"'}>${setup.health === 'yes' ? 'I’ve been cleared to train' : 'Build my plan'}</button><p class="mute small" style="margin-top:12px">Everything you log stays on this phone.</p></section>`;
}

function vToday() {
  const l = last(), off = l ? P.daysBetween(l.date, today()) : 0, done = l?.date === today();
  const ses = P.buildSession(S), wk = thisWeek(), left = S.goal - wk, h = S.habits[today()] || {};
  const line = S.live ? 'You’re partway through. Pick up where you stopped.' : done ? (left > 0 ? `${plural(left, 'session')} to go this week. Rest is where muscle is built.` : 'That’s your week done. Everything else is a bonus.') : !l ? 'Your first session. Go lighter than you think.' : off > 10 ? 'Good to see you. We’ve eased things down a little.' : left === 1 ? 'This one completes your week.' : left <= 0 ? 'Week already complete. This is extra credit.' : `Chalk mark ${wk + 1} of ${S.goal} this week.`;
  const weighed = S.body.at(-1), dueW = !weighed || P.daysBetween(weighed.date, today()) >= 7;
  return `<div class="hero"><div class="say"><h1>${done && !S.live ? 'Done for today' : S.live ? S.live.ses.name : ses.name}</h1><p>${line}</p></div>${bell(wk, S.goal)}
    ${S.live ? '<button class="btn" data-act="resume">Resume session</button><div class="alt"><button class="link" data-act="abandon">Discard it</button></div>' : done ? '<div class="alt"><button class="link" data-act="start">Train again anyway</button></div>' : `<button class="btn" data-act="start">Start, about ${ses.mins} min</button><div class="alt"><button class="link" data-act="short">Only got ${P.buildSession(S, { short: true }).mins} min?</button><button class="link" data-act="swapday">Other day</button></div>`}</div>
  ${ses.easy ? '<p class="note">Easy week. Fewer sets on purpose, so your joints and tendons catch up with your muscles. Your level holds.</p>' : ''}
  ${saveOk ? '' : '<p class="note err">This browser isn’t saving your data. Turn off private browsing.</p>'}
  ${S.goal === 3 && !S.askedFour && S.sessions.length >= 12 && P.weekStreak(S.sessions, 3, today()) >= 3 ? '<div class="note"><p>Three weeks in a row on target. A fourth day would work every muscle twice a week, which helps it grow.</p><div class="row"><button class="link" data-act="four" data-v="4">Make it four</button><button class="link" data-act="four" data-v="3">Stay at three</button></div></div>' : ''}
  <section><h2>${done ? 'Next time' : 'What you’ll do'}</h2>${ses.blocks.map(b => `<button class="move" data-act="move" data-m="${b.m}"><span class="n">${b.s} × ${b.r}</span><span class="g"><h3>${MOVES[b.m].name}</h3><p>${ses.easy ? SLOTS[b.slot].works : slotStatus(b.slot)}</p></span></button>`).join('')}</section>
  <section><h2>The other 23 hours</h2><div class="habits">${[['protein', 'Protein every meal'], ['walk', '20 min walk'], ['sleep', '7 hours’ sleep']].map(([k, t]) => `<button class="habit" data-act="habit" data-k="${k}" aria-pressed="${!!h[k]}">${h[k] ? I.check : I[k]}${t}</button>`).join('')}</div><p class="mute small" style="margin-top:10px">Lifting tells your body to keep muscle. Food and walking are what move the scale.</p></section>
  ${dueW ? `<section><div class="row"><p class="g">${weighed ? 'It’s been a week. Time to weigh in.' : 'Log a starting weight and waist, so you can see the change later.'}</p><button class="link" data-act="weigh">Log it</button></div></section>` : ''}`;
}

function vPath() {
  const r = SLOT_IDS.reduce((t, k) => t + S.slots[k].rung, 0), all = SLOT_IDS.reduce((t, k) => t + SLOTS[k].ladder.length - 1, 0);
  return `<div class="pad top"><h1>Your ladders</h1><p style="margin-top:8px">${r ? `${r} of ${all} rungs climbed.` : 'Six ladders, one bell.'} Two solid sessions move you up one. Each bar is a rung: more reps, more sets, then less rest.</p></div>
  ${SLOT_IDS.map(k => { const L = SLOTS[k].ladder, cur = S.slots[k].rung; const ms = [...new Set(L.map(b => b.m))];
    return `<section class="lad"><h2>${SLOTS[k].name}</h2><p class="mute small" style="margin:-6px 0 6px">${SLOTS[k].works}</p>${ms.map(m => { const ix = L.map((b, i) => b.m === m ? i : -1).filter(i => i >= 0), c = cur > ix.at(-1) ? 'past' : cur < ix[0] ? 'next' : 'now';
      return `<button class="stop ${c}" data-act="move" data-m="${m}"><i></i><span><b>${MOVES[m].name}</b><span class="sr">${c === 'past' ? ', climbed' : c === 'now' ? ', you are here' : ', ahead'}</span></span><span class="pips">${ix.map(i => `<u class="${i < cur ? 'on' : i === cur ? 'cur' : ''}"></u>`).join('')}</span></button>`; }).join('')}</section>`; }).join('')}`;
}

function vProgress() {
  const t = total(), streak = P.weekStreak(S.sessions, S.goal, today()), hit = THINGS.filter(x => t >= x[0]).at(-1), nx = THINGS.find(x => t < x[0]);
  const weeks = []; for (let i = 7, w = P.fromKey(P.weekOf(today())); i >= 0; i--) { const d = new Date(w); d.setDate(d.getDate() - 7 * i); const k = P.dayKey(d); weeks.push({ k, v: S.sessions.filter(s => P.weekOf(s.date) === k).reduce((a, s) => a + s.kg, 0) }); }
  const ws = S.body.filter(b => b.kg), wa = S.body.filter(b => b.waist);
  const diff = (a, f) => a.length < 2 ? '' : (d => Math.abs(d) < .05 ? 'No change yet.' : `${d < 0 ? 'Down' : 'Up'} ${f(Math.abs(d))} since ${date(a[0].k, { day: 'numeric', month: 'short' })}.`)(a.at(-1).v - a[0].v);
  const W = ws.map(b => ({ k: b.date, v: b.kg })), A = wa.map(b => ({ k: b.date, v: b.waist }));
  return `<div class="pad top"><h1>${t ? `You’ve moved ${fmtLoad(t)}` : 'Nothing logged yet'}</h1><p style="margin-top:8px">${hit ? `That’s more than ${hit[1]}. ` : ''}${nx ? `${t ? 'Next up' : 'First target'}: ${nx[1]}, about ${fmtLoad(nx[0])}.` : ''}</p></div>
  <section><div class="fig"><div><b>${S.sessions.length}</b><span>sessions</span></div><div><b>${streak}</b><span>${streak === 1 ? 'week' : 'weeks'} in a row on target</span></div><div><b>${SLOT_IDS.reduce((a, k) => a + S.slots[k].rung, 0)}</b><span>rungs climbed</span></div></div></section>
  ${weeks.some(x => x.v) ? `<section><h2>Load per week</h2><p class="mute small">Reps × ${BELL_KG} kg. Tap a bar.</p><svg class="chart" data-chart="bars" data-rows="${esc(JSON.stringify(weeks))}"></svg></section>` : ''}
  <section><div class="row"><h2 class="g">Body</h2><button class="link" data-act="weigh">Log weight</button></div>
  ${W.length > 1 ? `<h3>Weight</h3><p class="mute small">${diff(W, fmtW)} Day-to-day wobble is water.</p><svg class="chart" data-chart="line" data-kind="w" data-rows="${esc(JSON.stringify(W))}"></svg>` : W.length ? `<p>Starting weight: ${fmtW(W[0].v)}. Log again in a week.</p>` : '<p class="mute">Once a week, same morning, before breakfast.</p>'}
  ${A.length > 1 ? `<h3 style="margin-top:16px">Waist</h3><p class="mute small">${diff(A, fmtL)}</p><svg class="chart" data-chart="line" data-kind="l" data-rows="${esc(JSON.stringify(A))}"></svg>` : ''}
  <p class="mute small" style="margin-top:12px">Nobody can choose where fat leaves first, so belly, chest and thighs change on their own schedule. If the scale stalls but your waist shrinks, you’re swapping fat for muscle.</p></section>
  ${S.sessions.length ? `<section><h2>History</h2>${S.sessions.slice(-12).reverse().map(s => `<div class="move"><span class="g"><h3>${P.DAYS[s.day].name}${s.short ? ', short' : s.easy ? ', easy week' : ''}</h3><p>${date(s.date)} · ${s.mins} min · ${fmtLoad(s.kg)}</p></span></div>`).join('')}${last().before ? '<button class="link" data-act="undo">Remove the last session</button>' : ''}</section>` : ''}
  <section><h2>Settings</h2><div class="row"><span class="g">Units</span><button class="link" data-act="unit">${S.unit === 'kg' ? 'kg and cm' : 'lb and inches'}</button></div><div class="row"><span class="g">Sessions a week</span><button class="link" data-act="cyclegoal">${S.goal}</button></div><div class="row"><span class="g">Weaker side, goes first</span><button class="link" data-act="weak">${S.weak === 'even' ? 'Both even' : cap(S.weak)}</button></div><div class="row"><span class="g">Rest timer sound</span><button class="link" data-act="sound">${S.sound ? 'On' : 'Off'}</button></div>
  <div class="row"><span class="g">Backup</span><button class="link" data-act="export">Copy</button><button class="link" data-act="import">Restore</button></div><p class="mute small">Your log is only on this phone. Copy a backup into Notes now and then.</p></section>`;
}

const SHORTS = [['eaQPi0LDoE0', 'Learn the clean and press in 1 minute'], ['ipCu9y7Tank', 'Press mistakes beginners always make'], ['L2p4HSy6ojA', 'Fix these common get-up mistakes'], ['BxD0eLea420', 'The perfect two-hand kettlebell swing'], ['6sulElSJarQ', 'Basic kettlebell swing you need to master'], ['abDCWxsm2LM', 'The start stop swing changes your breathing'], ['oYjpyoifOQc', 'Goblet squat mistakes to avoid'], ['sKqQrXlN1ZM', '10 minutes twice a week changes everything'], ['VJDo1YzFrHM', 'The best swing protocol I’ve found'], ['WhGxFwGtf2M', 'The safest way to learn the snatch']];
const LONG = [['--2jBFKXrtQ', 'Strength imbalances: start sets with your weak side'], ['qCCoGSi-22g', 'You have a weak side, train it'], ['-2dvGQsWc20', '10 minutes twice a week with one kettlebell'], ['0alngI4jt8g', 'You only need 1 kettlebell'], ['sAcBo4H__hE', 'Program design for beginners: Tetris of Training'], ['lcECmuWTL3g', 'Is 10 minutes of kettlebelling enough?'], ['e4mizgRSqcg', 'Squat progression for every fitness level']];
function vLearn() {
  const lib = LIBRARY.filter(x => !x.two);
  return `<div class="pad top"><h1>Learn from Mark Wildman</h1><p style="margin-top:8px">Watch one before you train. Every move here comes from his channel.</p></div>
  <section><h2>Shorts</h2><div class="reel">${SHORTS.map(v => video(v[0], v[1], true)).join('')}</div></section>
  <section class="stack"><h2>Why this works</h2>${LONG.map(v => video(v[0], v[1])).join('')}</section>
  <section class="lib"><h2>Every one-bell drill</h2><p class="mute small">${lib.length} drills in his teaching order.</p>${lib.map(x => x.yt
    ? `<button data-act="lib" data-n="${x.n}"><span class="k">${x.n}</span><span>${esc(x.name)}${x.skill ? `<br><span class="mute small">${esc(x.skill)}</span>` : ''}</span></button>`
    : `<a href="https://www.youtube.com/playlist?list=${PLAYLIST}" target="_blank" rel="noopener"><span class="k">${x.n}</span><span>${esc(x.name)}<br><span class="mute small">In his playlist, near video ${x.list}</span></span></a>`).join('')}</section>
  <section><p class="mute small">A personal fan project, not affiliated with Mark Wildman. Drill order adapted from <a href="https://github.com/dznz/wildman-skill-trees" target="_blank" rel="noopener" style="color:inherit">wildman-skill-trees</a> by dznz, CC BY-NC-SA 4.0. His full programs are at <a href="https://www.wildmanathletica.com" target="_blank" rel="noopener" style="color:inherit">wildmanathletica.com</a>.</p></section>`;
}

const VIEWS = { today: vToday, path: vPath, progress: vProgress, learn: vLearn };
function render(keep) {
  const y = scrollY;
  if (!S.ready) { app.innerHTML = vSetup(); $('#tabs').hidden = true; }
  else {
    app.innerHTML = VIEWS[tab](); const nav = $('#tabs'); nav.hidden = false;
    nav.innerHTML = `<div>${[['today', 'Today'], ['path', 'Path'], ['progress', 'Progress'], ['learn', 'Learn']].map(([k, t]) => `<button data-act="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${I[k]}${t}</button>`).join('')}</div>`;
    charts();
  }
  scrollTo(0, keep ? y : 0);
}

/* ---------- charts: one series each, ink marks, tap to read ---------- */
function charts() {
  document.querySelectorAll('.chart').forEach(el => {
    const rows = JSON.parse(el.dataset.rows), w = el.clientWidth, h = 170, bars = el.dataset.chart === 'bars', f = bars ? fmtLoad : el.dataset.kind === 'w' ? fmtW : fmtL;
    el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.setAttribute('role', 'img');
    el.setAttribute('aria-label', rows.map(r => `${date(r.k)}: ${f(r.v)}`).join('; '));
    const vs = rows.map(r => r.v), hi = Math.max(...vs), lo = bars ? 0 : Math.min(...vs), span = (hi - lo) || 1, top = 30, base = h - 24;
    const t0 = P.fromKey(rows[0].k), t1 = P.fromKey(rows.at(-1).k);
    const x = i => bars ? (i + .5) * w / rows.length : 8 + (t1 - t0 ? (P.fromKey(rows[i].k) - t0) / (t1 - t0) : 0) * (w - 16);
    const y = v => bars ? base - v / span * (base - top) : base - 10 - (v - lo) / span * (base - top - 16);
    const draw = sel => {
      const bw = Math.min(28, w / rows.length - 8);
      const marks = bars
        ? rows.map((r, i) => { const H = base - y(r.v), c = Math.min(4, H); return H ? `<path d="M${x(i) - bw / 2} ${base}v${-(H - c)}q0 ${-c} ${c} ${-c}h${bw - 2 * c}q${c} 0 ${c} ${c}v${H - c}z" fill="var(--bar)" opacity="${i === sel ? 1 : .45}"/>` : ''; }).join('')
        : `<polyline points="${rows.map((r, i) => `${x(i)},${y(r.v)}`).join(' ')}" fill="none" stroke="var(--bar)" stroke-width="2" stroke-linejoin="round"/><line x1="${x(sel)}" x2="${x(sel)}" y1="${top}" y2="${base}" stroke="var(--line)"/><circle cx="${x(sel)}" cy="${y(rows[sel].v)}" r="5.500" fill="var(--bar)" stroke="var(--bg)" stroke-width="2"/>`;
      const d = k => date(k, { day: 'numeric', month: 'short' });
      el.innerHTML = `<line x1="0" x2="${w}" y1="${base}" y2="${base}" stroke="var(--line)"/>${marks}<text class="read" x="0" y="14">${bars ? 'Week of ' : ''}${d(rows[sel].k)}: ${f(rows[sel].v)}</text><text x="0" y="${h - 6}">${d(rows[0].k)}</text><text x="${w}" y="${h - 6}" text-anchor="end">${bars ? 'This week' : d(rows.at(-1).k)}</text>`;
    };
    draw(rows.length - 1);
    el.onpointerdown = el.onpointermove = e => { const px = e.clientX - el.getBoundingClientRect().left; let b = 0; rows.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(b) - px)) b = i; }); draw(b); };
  });
}

/* ---------- sheets ---------- */
function open(html, title, hideTitle) { sheet.innerHTML = `<div class="in stack"><div class="row"><h2 class="g">${hideTitle ? '' : title}</h2><button class="x" data-act="close" aria-label="Close">${I.x}</button></div>${html}</div>`; sheet.setAttribute('aria-label', title); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
sheet.addEventListener('close', () => { sheet.innerHTML = ''; });           // stops any playing video
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
function moveSheet(id) {
  const m = MOVES[id];
  open(`${m.yt ? video(m.yt, `Watch: ${m.name}`) : m.src === 'added' ? `<p class="mute">${m.why}</p>` : `<p>No single video is linked for this drill yet. <a href="https://www.youtube.com/playlist?list=${PLAYLIST}" target="_blank" rel="noopener" style="color:inherit">It’s in his kettlebell playlist</a>.</p>`}
  <ul class="cues">${m.cues.map(c => `<li>${c}</li>`).join('')}</ul>${m.short ? `<h3>The short version</h3>${video(m.short, 'Watch the Short', true)}` : ''}`, m.name);
}
function weighSheet(err = '') {
  const u = S.unit === 'lb', l = S.body.at(-1);
  open(`<label class="f">Weight (${u ? 'lb' : 'kg'})<input id="w" inputmode="decimal" autocomplete="off" placeholder="${l?.kg ? fmtW(l.kg).split(' ')[0] : ''}"></label><label class="f">Waist at the navel (${u ? 'in' : 'cm'}), optional<input id="wa" inputmode="decimal" autocomplete="off" placeholder="${l?.waist ? fmtL(l.waist).split(' ')[0] : ''}"></label><p class="err" role="alert">${err}</p><button class="btn y" data-act="saveweigh">Save</button>`, 'This week’s numbers');
}
const askSheet = (title, text, yes, act) => open(`<p>${text}</p><button class="btn y" data-act="${act}">${yes}</button><button class="btn line" data-act="close">Keep it</button>`, title);

/* ---------- player ---------- */
let tick = null, wake = null, ac = null;
const box = () => $('.play') || app.appendChild(Object.assign(document.createElement('div'), { className: 'play' }));
function beep(f = 880, t = .12, at = 0) { if (!S.sound || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at; o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.3, s); g.gain.exponentialRampToValueAtTime(.001, s + t); o.start(s); o.stop(s + t); }
async function awake() { try { wake ??= await navigator.wakeLock?.request('screen'); wake?.addEventListener('release', () => { wake = null; }); } catch { wake = null; } }
function arm() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* silent is fine */ } awake(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.live && $('.play')) { awake(); ac?.resume(); player(); } });
function start(o) { arm(); S.live = { ses: P.buildSession(S, o), phase: o?.short ? 'work' : 'warm', bi: 0, set: 0, results: [], t0: Date.now(), ends: 0 }; save(); player(); }
const bars = L => `<div class="bar">${L.ses.blocks.map((_, i) => `<s class="${i < L.bi || L.phase === 'done' ? 'on' : ''}"></s>`).join('')}</div>`;
function player() {
  const L = S.live; if (!L) return; clearInterval(tick);
  const b = L.ses.blocks[L.bi], m = MOVES[b.m], el = box(); el.className = `play ${L.phase === 'rest' ? 'rest' : ''}`; $('#tabs').hidden = true;
  const head = `<div>${bars(L)}<div class="head"><button class="link" data-act="pause">Pause and exit</button><button class="link" data-act="move" data-m="${b.m}">${m.yt ? 'Video and cues' : 'Cues'}</button></div></div>`;
  if (L.phase === 'warm') el.innerHTML = `<div>${bars(L)}<div class="head"><button class="link" data-act="pause">Pause and exit</button></div></div><div class="mid"><h1>Warm up</h1><p style="margin:8px 0 10px">Once through, no rush.</p>${P.WARMUP.map(w => `<button class="move" style="border-color:rgba(23,22,19,.25)" data-act="move" data-m="${w.m}"><span class="g"><h3>${MOVES[w.m].name}</h3><p style="color:inherit">${w.text}</p></span><span class="link">${MOVES[w.m].yt ? 'Watch' : 'Cues'}</span></button>`).join('')}</div><button class="btn" data-act="warmed">I’m warm</button>`;
  if (L.phase === 'work') el.innerHTML = `${head}<div class="mid"><h1>${m.name}</h1><div class="big" style="margin-top:20px">${b.r}</div><p class="unit">${b.r === 1 ? 'rep' : 'reps'}${m.side ? ' each side' : ''}</p>${m.side && S.weak !== 'even' ? `<p style="margin-top:6px"><b>${cap(S.weak)} first.</b> Match that on the ${S.weak === 'left' ? 'right' : 'left'}, no extras.</p>` : ''}<div class="sets" role="img" aria-label="Set ${L.set + 1} of ${b.s}">${Array.from({ length: b.s }, (_, i) => `<u class="${i < L.set ? 'on' : ''}"></u>`).join('')}</div><p style="margin-top:16px">${m.cues[L.set % m.cues.length]}</p></div><button class="btn" data-act="set">Set ${L.set + 1} done</button><div class="head"><button class="link" data-act="enough">Stop here</button><button class="link" data-act="hurts">Something hurts</button></div>`;
  if (L.phase === 'rest') {
    const left = () => Math.max(0, Math.ceil((L.ends - Date.now()) / 1000));
    if (!left()) { L.phase = 'work'; save(); return player(); }
    el.innerHTML = `${head}<div class="mid"><h1>Breathe</h1><div class="big" id="cd" style="margin-top:20px">${left()}</div><p class="unit">seconds</p><p style="margin-top:20px">Next: set ${L.set + 1} of ${b.s}, ${P.repText(b)}.<br>Can you say a full sentence? Then you’re ready. If not, add time.</p></div><button class="btn y" data-act="go">I’m ready</button><div class="head"><button class="link" data-act="more">Add 15 seconds</button></div>`;
    let was = left();
    tick = setInterval(() => { const n = left(); if (n === was) return; was = n; const c = $('#cd'); if (!c) return clearInterval(tick); c.textContent = n; if (n && n <= 3) beep(660); if (!n) { beep(990, .4); navigator.vibrate?.(200); L.phase = 'work'; save(); player(); say('Go'); } }, 200);
  }
  if (L.phase === 'rate') el.innerHTML = `${bars(L)}<div class="mid"><h1>How was that?</h1><p style="margin:8px 0 18px">${m.name}, ${L.set} of ${b.s} sets. ${m.side && S.weak !== 'even' ? `Judge it by your ${S.weak} side.` : 'Be honest, this sets your next session.'}</p><div class="rate">${L.set >= b.s ? '<button data-act="rate" data-v="easy"><b>Easy</b><span>Four or more good reps left every set</span></button><button data-act="rate" data-v="solid"><b>Solid</b><span>Two or three good reps left, all of them clean</span></button>' : ''}<button data-act="rate" data-v="hard"><b>${L.set >= b.s ? 'Hard' : 'Enough for today'}</b><span>${L.set >= b.s ? 'Form slipped, it shook, or I had to grind' : 'Stopping early is a skill. Same level next time.'}</span></button><button class="p" data-act="rate" data-v="pain"><b>Something hurt</b><span>Skip it and step down a rung</span></button></div></div>`;
}
function rate(v) {
  const L = S.live, b = L.ses.blocks[L.bi];
  L.results.push({ ...b, done: L.set, rating: v }); L.set = 0; L.bi++;
  if (L.bi < L.ses.blocks.length) { L.phase = 'work'; save(); return player(); }
  finish();
}
function finish() {
  const L = S.live, before = structuredClone(S.slots), ev = [];
  for (const r of L.results) {
    // Easy weeks and short sessions hold your level, but pain always steps it down.
    if ((L.ses.easy || L.ses.short) && r.rating !== 'pain') continue;
    const x = P.applyResult(S.slots, r.slot, r.rating); S.slots = x.slots; ev.push({ ...r, ...x });
  }
  const kg = L.results.reduce((t, r) => t + P.blockKg(r, r.done), 0), t0 = total(), did = L.results.some(r => r.done);
  S.live = null; clearInterval(tick); wake?.release?.(); wake = null;
  if (!did) { save(); $('.play')?.remove(); tab = 'today'; render(); return; }
  S.sessions.push({ date: today(), day: L.ses.day, easy: L.ses.easy, short: L.ses.short, mins: Math.max(1, Math.min(120, Math.round((Date.now() - L.t0) / 6e4))), kg, blocks: L.results.map(({ m, done, r, rating }) => ({ m, done, r, rating })), before });
  for (const s of S.sessions.slice(0, -1)) delete s.before;
  S.count++; save();
  const ups = ev.filter(e => e.event === 'up'), down = ev.filter(e => e.event === 'down'), bank = ev.filter(e => e.event === 'banked'), pain = L.results.some(r => r.rating === 'pain');
  const thing = THINGS.filter(x => t0 < x[0] && t0 + kg >= x[0]).at(-1), wk = thisWeek();
  const txt = e => { const n = SLOTS[e.slot].ladder[S.slots[e.slot].rung]; return n.m !== e.m ? `New move: ${MOVES[n.m].name.toLowerCase()}` : `${MOVES[n.m].name} goes to ${n.s} × ${n.r}${n.s === SLOTS[e.slot].ladder[S.slots[e.slot].rung - 1].s && n.r === e.r ? `, ${n.rest} s rest` : ''}`; };
  const el = box(); el.className = 'play';
  el.innerHTML = `<div class="mid"><div class="pop" style="width:190px;margin-left:-12px">${bell(wk, S.goal, true)}</div><h1 style="margin-top:14px">${wk === S.goal ? 'Week complete' : 'That’s in the bank'}</h1><p class="unit" style="margin-top:6px">${fmtLoad(kg)} moved</p>
    <ul class="cues" style="margin-top:16px">${thing ? `<li>You’ve now lifted more than ${thing[1]} in total.</li>` : ''}${ups.map(e => `<li>${txt(e)}.</li>`).join('')}${bank.length ? `<li>${bank.map(e => MOVES[e.m].name).join(' and ')}: one more solid session to move up.</li>` : ''}${down.length ? `<li>${down.map(e => MOVES[e.m].name).join(' and ')} steps back a rung, so you can build it properly.</li>` : ''}${L.ses.easy ? '<li>Easy week done as planned. Levels hold.</li>' : L.ses.short ? '<li>Short sessions hold your level and keep the habit alive.</li>' : ''}${pain ? '<li>If that pain is sharp, or still there in a few days, get it looked at before you load it again.</li>' : ''}</ul></div><button class="btn" data-act="home">Done</button>`;
  say('Session saved');
}

/* ---------- actions ---------- */
const A = {
  tab: d => { tab = d.v; render(); }, level: d => { setup.level = d.v; render(1); }, goal: d => { setup.goal = +d.v; render(1); }, health: d => { setup.health = d.v; render(1); },
  begin: () => { S.ready = true; S.goal = setup.goal; S.slots = P.freshSlots(setup.level); save(); navigator.storage?.persist?.(); render(); },
  start: () => start(), short: () => start({ short: true }), resume: () => { arm(); player(); },
  swapday: () => { const o = P.dayFor(S.count) === 'A' ? 'B' : 'A'; open(`<p>Today is set up as ${P.DAYS[P.dayFor(S.count)].name.toLowerCase()}. You can do ${P.DAYS[o].name.toLowerCase()} instead.</p><button class="btn y" data-act="other" data-v="${o}">Start ${P.DAYS[o].name.toLowerCase()}</button>`, 'Switch days?'); },
  other: d => { sheet.close(); start({ day: d.v }); },
  abandon: () => askSheet('Discard this session?', 'The sets you’ve done so far won’t be logged.', 'Discard session', 'abandon2'), abandon2: () => { S.live = null; save(); sheet.close(); render(); },
  warmed: () => { arm(); S.live.phase = 'work'; save(); player(); },
  set: () => { arm(); const L = S.live, b = L.ses.blocks[L.bi]; L.set++; if (L.set >= b.s) L.phase = 'rate'; else { L.phase = 'rest'; L.ends = Date.now() + b.rest * 1000; } save(); player(); },
  go: () => { S.live.phase = 'work'; save(); player(); }, more: () => { S.live.ends += 15000; save(); player(); },
  enough: () => { S.live.phase = 'rate'; save(); player(); }, hurts: () => rate('pain'), rate: d => rate(d.v),
  pause: () => { clearInterval(tick); wake?.release?.(); wake = null; $('.play')?.remove(); tab = 'today'; render(); },
  home: () => { tab = 'today'; $('.play')?.remove(); render(); },
  habit: d => { const h = S.habits[today()] ??= {}; h[d.k] = !h[d.k]; save(); render(1); },
  move: d => moveSheet(d.m), lib: d => { const x = LIBRARY.find(l => l.n === +d.n); open(`${video(x.yt, x.name)}${x.skill ? `<p>Key idea: ${esc(x.skill.toLowerCase())}.</p>` : ''}`, esc(x.name)); },
  close: () => sheet.close(), weigh: () => weighSheet(),
  saveweigh: () => {
    const p = i => { const t = $(i).value.trim().replace(',', '.'); return t ? +t : null; }, u = S.unit === 'lb', w = p('#w'), a = p('#wa'), kg = w && (u ? w / 2.20462 : w), cm = a && (u ? a * 2.54 : a);
    const bad = (v, lo, hi) => v !== null && !(v >= lo && v <= hi);
    const keep = [$('#w').value, $('#wa').value];
    if ((w === null && a === null) || bad(kg, 25, 400) || bad(cm, 30, 300)) { weighSheet(w === null && a === null ? 'Enter a weight, a waist, or both.' : `That doesn’t look right. Check the number and the unit.`); [$('#w').value, $('#wa').value] = keep; return; }
    const o = S.body.find(b => b.date === today()); if (o) { if (kg) o.kg = kg; if (cm) o.waist = cm; } else S.body.push({ date: today(), kg, waist: cm }); save(); sheet.close(); tab = 'progress'; render(); },
  unit: () => { S.unit = S.unit === 'kg' ? 'lb' : 'kg'; save(); render(1); }, sound: () => { S.sound = !S.sound; save(); render(1); }, cyclegoal: () => { S.goal = S.goal === 4 ? 2 : S.goal + 1; save(); render(1); },
  weak: () => { S.weak = { left: 'right', right: 'even', even: 'left' }[S.weak]; save(); render(1); }, four: d => { S.goal = +d.v; S.askedFour = true; save(); render(1); },
  undo: () => askSheet('Remove the last session?', `${P.DAYS[last().day].name}, ${date(last().date)}. Your ladders go back to where they were before it.`, 'Remove session', 'undo2'),
  undo2: () => { const s = S.sessions.pop(); S.slots = s.before; S.count = Math.max(0, S.count - 1); save(); sheet.close(); render(); },
  export: async (_, el) => { try { await navigator.clipboard.writeText(exportText()); el.textContent = 'Copied'; } catch { open(`<p>Select all and copy this into Notes.</p><label class="f">Backup<textarea id="ex" readonly rows="8" style="width:100%;font-size:16px"></textarea></label>`, 'Backup'); $('#ex').value = exportText(); } },
  import: () => open('<p>Paste a backup here. It replaces everything on this phone.</p><label class="f">Backup<textarea id="im" rows="6" style="width:100%;font-size:16px"></textarea></label><p class="err" id="ime" role="alert"></p><button class="btn y" data-act="import2">Restore</button>', 'Restore a backup'),
  import2: () => { try { const o = JSON.parse($('#im').value); if (o?.v !== 1 || !Array.isArray(o.sessions)) throw 0; replace(o); sheet.close(); render(); } catch { $('#ime').textContent = 'That isn’t a Sixteen backup. Paste the whole text, from { to }.'; } },
  video: (d, el) => { const v = document.createElement('div'); v.className = el.className; v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.id}?autoplay=1&playsinline=1&rel=0" title="${esc(d.label)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; el.replaceWith(v);
    if (!navigator.onLine) v.innerHTML = '<span class="pl">You’re offline. The written cues still work.</span>'; },
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; A[el.dataset.act]?.(el.dataset, el); });

/* ---------- boot ---------- */
load();
function checkLayoff() { const l = last(); if (!l || S.live || S.layoffFor === l.date) return; const x = P.layoff(S.slots, P.daysBetween(l.date, today())); if (x.dropped) { S.slots = x.slots; S.layoffFor = l.date; delete l.before; save(); } }
checkLayoff(); render();
let shown = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && shown !== today()) { shown = today(); checkLayoff(); if (!$('.play')) render(); } });
addEventListener('resize', () => { if (tab === 'progress') charts(); });
if (!framed && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
