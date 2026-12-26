import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ESS_KEY, isFolded, markFolded } from '../essentials.js';

const page = d => readFileSync(new URL(`../../${d}/index.html`, import.meta.url), 'utf8');
/* a tiny stand-in for DOM elements: enough for markFolded */
const el = (name, ...children) => { const cls = new Set(); const e = { name, children, classList: cls, contains: x => x === e || children.some(c => c.contains(x)) }; return e; };

test('every numbered chapter of both magazines has an opening, a hook and a recap for the short read', () => {
  for (const [d, n] of [['azure-databricks', 21], ['ai-model', 25]]) {
    const ch = page(d).split(/(?=<section[^>]*id="ch\d+")/).slice(1);
    assert.equal(ch.length, n, d);
    ch.forEach((c, i) => { for (const k of ['hero', 'hook', 'recap']) assert.match(c, new RegExp(`class="[^"]*\\b${k}\\b`), `${d} ch${i + 1}: ${k}`); });
  }
});
test('markFolded folds everything that is not kept, and only marks the parents of what is', () => {
  const keep1 = el('hook'), lab = el('lab'), keep2 = el('p'), extra = el('p2'), box = el('box', keep2, extra), ch = el('ch', keep1, lab, box);
  markFolded(ch, new Set([keep1, keep2]));
  assert.deepEqual([keep1, keep2, box, lab, extra].map(e => [...e.classList].join()), ['', '', 'ess-part', 'ess-off', 'ess-off']);
});
test('isFolded asks for folded text in a chapter that is not opened', () => {
  assert.equal(isFolded({ closest: s => (assert.match(s, /\.ess \.chapter:not\(\.ess-open\) \.ess-off/), null) }), false);
  assert.equal(ESS_KEY, 'cookbook:essentials');
});
