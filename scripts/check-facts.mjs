/* Fact check for text edits: compares each issue with another version of the repository (default: origin/main).
   Usage: node scripts/check-facts.mjs [git-ref]
   Fails if a chapter, stat, source, link, glossary term or number is gone, or if a text is over its length limit. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ref = process.argv[2] || 'origin/main', root = path.resolve(import.meta.dirname, '..');
const old = f => execFileSync('git', ['show', `${ref}:${f}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'facts-'));
const load = async (f, src, tag) => { const p = path.join(tmp, f.replace(/\W/g, '_') + tag + '.mjs'); fs.writeFileSync(p, src); return import(pathToFileURL(p).href); };
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, '');
const words = t => strip(t).split(/\s+/).filter(Boolean).length;
/* "3D" and "chapter 2" are words, not facts */
const numbers = t => new Set(strip(t).replace(/\b3D\b|\bchapter \d+/gi, '').match(/\d+(?:[.,:]\d+)*/g) || []);
let bad = 0; const fail = m => { bad++; console.log('  ✗ ' + m); }, rows = [];
const lost = (a, b, where) => { for (const n of numbers(a)) if (!numbers(b).has(n)) fail(`${where}: number ${n} is gone`); };
const same = (a, b, where) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${where} changed`); };

for (const id of ['data-centers', 'internet', 'llm']) {
  console.log(id);
  const f = id + '/data.js', A = await load(f, old(f), 'a'), B = await load(f, fs.readFileSync(path.join(root, f), 'utf8'), 'b');
  same(A.SOURCES, B.SOURCES, 'sources'); same(A.PHOTOS, B.PHOTOS, 'photos');
  same(A.CHAPTERS.map(c => [c.id, c.title]), B.CHAPTERS.map(c => [c.id, c.title]), 'chapter list');
  const w = M => M.CHAPTERS.flatMap(c => c.beats).reduce((n, b) => n + words(b.text), 0) + Object.values(M.RECAPS).flat().reduce((n, t) => n + words(t), 0);
  A.CHAPTERS.forEach((c, i) => {
    const d = B.CHAPTERS[i], all = x => [...x.beats.map(b => b.text), ...x.beats.map(b => b.stat?.slice(0, 2).join(' ') || '')].join(' \n ');
    lost(all(c), all(d), c.id);
    same(c.beats.map(b => [b.stat, b.src, b.photo, b.cue, b.try]), d.beats.map(b => [b.stat, b.src, b.photo, b.cue, b.try]), `${c.id}: stats, sources or pictures`);
    if (!B.RECAPS[c.id]?.length) fail(`${c.id}: no recap`);
    d.beats.forEach((b, k) => { if (words(b.text) > 28) fail(`${c.id} caption ${k + 1}: ${words(b.text)} words (limit 28)`); if (b.d < 5) fail(`${c.id} caption ${k + 1}: under 5 s`); });
  });
  rows.push([id, w(A), w(B)]);
}
for (const id of ['netflix-streaming', 'sand-to-signal']) {
  console.log(id);
  const f = id + '/data.js', A = await load(f, old(f), 'a'), B = await load(f, fs.readFileSync(path.join(root, f), 'utf8'), 'b');
  const box = s => s.dc?.text || s.where, all = s => [...s.lines, box(s)].join(' \n ');
  same(A.SOURCES, B.SOURCES, 'sources'); same(A.STOPS.map(s => [s.id, s.title, s.src]), B.STOPS.map(s => [s.id, s.title, s.src]), 'stops or their sources');
  A.STOPS.forEach((s, i) => {
    const t = B.STOPS[i]; lost(all(s), all(t), 'stop ' + s.id);
    t.lines.forEach(l => { if (words(l) > 20) fail(`stop ${s.id}: line of ${words(l)} words (limit 20)`); });
    if (words(box(t)) > 25) fail(`stop ${s.id}: box of ${words(box(t))} words (limit 25)`);
  });
  rows.push([id, A.STOPS.reduce((n, s) => n + words(all(s)), 0), B.STOPS.reduce((n, s) => n + words(all(s)), 0)]);
}
for (const id of ['azure-databricks', 'ai-model']) {
  console.log(id);
  const f = id + '/index.html', clean = h => h.replace(/<(script|style|svg)\b.*?<\/\1>/gs, ' ');
  const parts = h => clean(h).slice(clean(h).indexOf('<main')).split(/(?=<section class="chapter)/), A = parts(old(f)), B = parts(fs.readFileSync(path.join(root, f), 'utf8'));
  if (A.length !== B.length) { fail('chapters are missing'); continue; }
  const marks = h => [...h.matchAll(/(?:href|data-t|data-quiz|src)=(?:"[^"]*"|'[^']*')/g)].map(m => m[0]).sort();
  A.forEach((a, i) => {
    const b = B[i], where = a.match(/id="([^"]+)"/)?.[1] || 'cover';
    lost(a, b, where);
    const left = marks(b); for (const m of marks(a)) { const k = left.indexOf(m); if (k < 0) fail(`${where}: ${m.slice(0, 90)} is gone`); else left.splice(k, 1); }
    if (i && where !== 'finale') for (const m of b.matchAll(/<p(?: [^>]*)?>(.*?)<\/p>/gs)) if (!/class="[^"]*credit/.test(m[0]) && words(m[1]) > 45) fail(`${where}: paragraph of ${words(m[1])} words (limit 45): ${strip(m[1]).trim().slice(0, 60)}`);
  });
  rows.push([id, words(A.join(' ')), words(B.join(' '))]);
}
fs.rmSync(tmp, { recursive: true });
console.log('\n| Issue | Before | After | Change |\n|---|---|---|---|');
for (const [n, a, b] of rows) console.log(`| ${n} | ${a.toLocaleString('en-US')} | ${b.toLocaleString('en-US')} | ${Math.round((b / a - 1) * 100)}% |`);
console.log(bad ? `\n${bad} PROBLEM(S)` : '\nALL FACTS KEPT'); process.exit(bad ? 1 : 0);
