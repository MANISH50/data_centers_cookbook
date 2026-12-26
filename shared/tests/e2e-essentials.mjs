// End-to-end check of the "Essentials" short read of the two magazines (Issues 02 and 03) and its times on the cards.
// Serve the build, then:  node shared/tests/e2e-essentials.mjs http://localhost:8765/
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const FAKE_SPEECH = readFileSync(new URL('./fake-speech.js', import.meta.url), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const fails = [], check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails.push(msg); };
const browser = await chromium.launch();
const near = (p, id) => p.waitForFunction(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.height > 0 && r.top > -60 && r.top < innerHeight; }, id, { timeout: 8000 }).then(() => true, () => false);
const words = p => p.evaluate(() => [...document.querySelectorAll('.chapter')].filter(c => c.querySelector('.recap')).reduce((n, c) => n + c.innerText.split(/\s+/).filter(Boolean).length, 0));

for (const dir of ['azure-databricks', 'ai-model']) {
  console.log(dir);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await ctx.addInitScript({ content: FAKE_SPEECH + ';window.__msPerWord=5;' });
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(BASE + dir + '/'); await p.waitForSelector('#bEss');
  check(await p.getAttribute('#bEss', 'aria-pressed') === 'false' && await p.locator('.ess-more:visible').count() === 0, 'Full is the default');
  const full = await words(p); await p.click('#bEss'); const short = await words(p);
  check(short < full * 0.4 && short > 2500, `Essentials: ${short.toLocaleString()} of ${full.toLocaleString()} words`);
  const c = p.locator('#ch3');
  check(await c.locator('.hook').isVisible() && await c.locator('.recap').isVisible() && await c.locator('.quiz').first().isHidden(), 'hook and recap stay, the quiz is folded');
  await c.locator('.ess-more button').click();
  check(await c.locator('.quiz').first().isVisible() && await p.locator('#ch4 .quiz').first().isHidden() && await c.locator('.ess-more button').getAttribute('aria-expanded') === 'true', '"Show full chapter" opens that chapter only');
  await c.locator('.ess-more button').click();
  check(await c.locator('.quiz').first().isHidden(), 'and closes it again');
  await p.reload(); await p.waitForSelector('#bEss');
  check(await p.getAttribute('#bEss', 'aria-pressed') === 'true', 'the choice is remembered');
  await p.goto(BASE + dir + '/#ch9'); check(await near(p, 'ch9'), '#ch9 goes to chapter 9');
  const inner = await p.evaluate(() => { const e = document.querySelector('#ch5 .ess-off'); e.id ||= 'ess-test'; location.hash = e.id; return e.id; });
  check(await near(p, inner) && await p.locator('#ch5.ess-open').count() === 1, 'a link to folded text opens its chapter');
  await p.evaluate(() => { document.querySelector('#ch5 .ess-more button').click(); document.getElementById('ch5').scrollIntoView(); });
  await p.click('#gdListen'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const said = window.__spoken.map(x => (x.text || x).toString().trim()).filter(t => t.length > 40), off = [...document.querySelectorAll('.chapter:not(.ess-open) .ess-off')].map(e => e.textContent.replace(/\s+/g, ' ')); return { n: said.length, bad: said.filter(t => off.some(o => o.includes(t.replace(/\s+/g, ' ')))) }; });
  check(r.n > 2 && !r.bad.length, `Listen reads ${r.n} passages and skips folded text ${r.bad[0] || ''}`);
  await p.click('#gdListen').catch(() => {});
  await p.click('#bEss'); check(await words(p) >= full - 5, 'Full brings everything back');
  check(!errors.length, 'no errors ' + errors.slice(0, 2).join(' | '));
  await p.setViewportSize({ width: 375, height: 740 });
  const m = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, b: [...document.querySelectorAll('.topbar button')].filter(b => b.offsetWidth).map(b => { const r = b.getBoundingClientRect(); return [r.left, r.right, r.width, r.height].map(Math.round); }) }));
  check(m.over <= 0 && m.b.every(([l, rr, w, h]) => l >= 0 && rr <= 375 && w >= 40 && h >= 40) && m.b.every((x, i) => !i || x[0] >= m.b[i - 1][1] - 1), `phone: top bar buttons fit, ≥ 40 px ${JSON.stringify(m.b)}`);
  await ctx.close();
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await plain.goto(BASE + dir + '/');
  check(await plain.locator('#ch3 .quiz, #ch3 .recap').first().isVisible(), 'without JavaScript the full text shows');
}
console.log('Cards');
const p = await browser.newPage(); await p.goto(BASE); const t = await p.locator('body').innerText();
check(/Essentials 20 min · Full 2 h/i.test(t) && /Essentials 25 min · Full/i.test(t), 'cards show both times');
await browser.close();
console.log(fails.length ? `\n${fails.length} FAILED` : '\nALL CHECKS PASSED'); process.exit(fails.length ? 1 : 0);
