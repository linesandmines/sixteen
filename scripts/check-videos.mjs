// Asks YouTube's public oEmbed endpoint for the title and channel of every video the app uses.
// Fails on dead or non-embeddable videos, and on any channel other than Mark Wildman.
import { readFileSync } from 'node:fs'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
import { MOVES } from '../js/program.js'; import { LIBRARY } from '../js/library.js';
const run = promisify(execFile), app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), ids = new Map();
const add = (id, use) => id && ids.set(id, [...(ids.get(id) || []), use]);
for (const m of Object.values(MOVES)) { add(m.yt, `move: ${m.name}`); add(m.short, `short: ${m.name}`); }
for (const l of LIBRARY) add(l.yt, `library ${l.n}: ${l.name}`);
for (const [, id, t] of app.matchAll(/\['([\w-]{11})', '([^']+)'\]/g)) add(id, `learn: ${t}`);
const todo = [...ids]; let bad = 0;
await Promise.all(Array.from({ length: 8 }, async () => { for (let x; (x = todo.pop());) {
  const [id, use] = x, url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`;
  let out; try { const { stdout } = await run('curl', ['-sS', '-m', '15', '-w', '\n%{http_code}', url]); const [body, code] = [stdout.slice(0, stdout.lastIndexOf('\n')), stdout.slice(-3)];
    if (code !== '200') out = `HTTP ${code}`; else { const j = JSON.parse(body); if (j.author_name !== 'Mark Wildman') out = `channel is ${j.author_name}: ${j.title}`; else console.log('ok  ', id, j.title, '<-', use.join(' | ')); } } catch (e) { out = e.message.split('\n')[0]; }
  if (out) { bad++; console.log('BAD ', id, out, '<-', use.join(' | ')); } } }));
console.log(`${ids.size - bad} ok, ${bad} bad`); process.exit(bad ? 1 : 0);
