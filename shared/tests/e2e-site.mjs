// End-to-end checks for the site shell (home, stream pages, sitemap) built by Astro.
// Usage: node shared/tests/e2e-site.mjs <base-url>   e.g. http://localhost:8765/data_centers_cookbook/
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const B = process.argv[2] || 'http://localhost:8765/data_centers_cookbook/';
let bad = 0; const check = (ok, msg) => { console.log(`${ok ? '✓' : '✗'} ${msg}`); if (!ok) bad++; };

const b = await chromium.launch();
const page = async (vp = { width: 1440, height: 900 }) => {
  const p = await b.newPage({ viewport: vp }); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => m.type() === 'error' && p.errors.push(m.text()));
  return p;
};

// Sitemap: every URL (re-based onto the test server) answers 200.
const sm = await (await fetch(B + 'sitemap.xml')).text();
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const origin = new URL(locs[0]).href;
check(locs.length >= 10, `sitemap lists ${locs.length} pages`);
for (const u of locs) { const r = await fetch(u.replace(origin, B), { method: 'HEAD' }); check(r.ok, `200 ${u.replace(origin, '/')}`); }

// Home: hero, stream tiles, one card per issue, nav links all work, no errors.
let p = await page();
await p.goto(B, { waitUntil: 'networkidle' });
check(await p.locator('.hero h1').isVisible(), 'home: featured issue hero visible');
const tiles = await p.locator('.stream-tiles .tile').count();
check(tiles >= 4, `home: ${tiles} stream tiles`);
const cards = await p.locator('.stream-row .card').count();
check(cards >= 7, `home: ${cards} issue cards`);
const links = await p.$$eval('a[href]', as => [...new Set(as.map(a => a.href).filter(h => h.startsWith(location.origin)))]);
for (const h of links) { const r = await fetch(h.split('#')[0], { method: 'HEAD' }); if (!r.ok) check(false, `link ${h} → ${r.status}`); }
check(true, `home: ${links.length} internal links checked`);
const imgs = await p.$$eval('img', is => is.filter(i => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').length);
check(imgs === 0, 'home: no broken eager images');
check(p.errors.length === 0, 'home: no console errors ' + p.errors.join(' | '));
const ads = await p.evaluate(() => ({ slots: document.querySelectorAll('.ad').length, scripts: [...document.scripts].filter(s => /googlesyndication|adsbygoogle/.test(s.src)).length }));
check(process.env.ADS_PREVIEW === '1' ? ads.slots >= 2 && ads.scripts === 0 : ads.slots === 0 && ads.scripts === 0, `ads: ${ads.slots} slots, ${ads.scripts} ad scripts (${process.env.ADS_PREVIEW === '1' ? 'preview' : 'off'})`);
const cls = await p.evaluate(() => new Promise(r => { let v = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => r(v), 800); }));
check(cls < 0.05, `home: layout shift ${cls.toFixed(3)} < 0.05`);

// Theme toggle flips and is remembered.
await p.click('#bTheme');
const t1 = await p.evaluate(() => document.documentElement.dataset.theme);
await p.reload({ waitUntil: 'networkidle' });
check(t1 && t1 === await p.evaluate(() => document.documentElement.dataset.theme), `theme switch remembered (${t1})`);
await p.close();

// Reading progress shows a Continue link on the right card.
p = await page();
await p.goto(B, { waitUntil: 'domcontentloaded' });
await p.evaluate(() => localStorage.setItem('cookbook:internet', JSON.stringify({ id: 'ch3', num: '3', title: 'DNS' })));
await p.reload({ waitUntil: 'networkidle' });
const resume = await p.locator('.card[data-slug="internet"] .resume a').first();
check(await resume.isVisible() && (await resume.getAttribute('href')).endsWith('internet/#ch3'), 'progress: Continue link on the Internet card');
await p.close();

// Every stream page, on desktop and phone: heading, cards, no sideways scroll, no errors.
const streams = locs.map(u => u.replace(origin, '')).filter(u => /^streams\/[^/]+\/$/.test(u));
for (const vp of [{ width: 1440, height: 900 }, { width: 360, height: 740 }]) {
  for (const s of streams) {
    p = await page(vp);
    await p.goto(B + s, { waitUntil: 'networkidle' });
    const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelector('h1')?.textContent, cards: document.querySelectorAll('.card').length, cur: document.querySelector('.streams-nav [aria-current="page"]')?.textContent }));
    check(r.over <= 0 && r.cards > 0 && r.h1 && r.cur && r.cur.includes(r.h1) && p.errors.length === 0, `${vp.width}px ${s}: "${r.h1}", ${r.cards} cards, menu marks it, no overflow or errors`);
    await p.close();
  }
}

// Phone home: no sideways scroll, Display and theme buttons big enough to tap.
p = await page({ width: 360, height: 740 });
await p.goto(B, { waitUntil: 'networkidle' });
const ph = await p.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, d: r('bDisplay'), t: r('bTheme') }; });
check(ph.over <= 0 && ph.d.width >= 40 && ph.d.height >= 40 && ph.t.width >= 40, 'phone home: no overflow, buttons ≥ 40 px');
await p.close();

// The content editor page is present and hidden from search.
const adm = await (await fetch(B + 'admin/')).text();
check(adm.includes('sveltia-cms') && adm.includes('noindex'), 'admin: editor page present, noindex');
const cfg = await fetch(B + 'admin/config.yml', { method: 'HEAD' });
check(cfg.ok, 'admin: config.yml served');

// Issues share the library's theme choice; photo, map and 3D stages stay dark in the light theme.
await Promise.all(['data-centers', 'internet', 'llm', 'netflix-streaming', 'sand-to-signal', 'azure-databricks', 'ai-model'].map(async slug => {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await c.addInitScript(() => { if (!localStorage.getItem('cookbook:theme')) localStorage.setItem('cookbook:theme', 'light'); });
  const q = await c.newPage(); await q.goto(B + slug + '/', { waitUntil: 'load' });
  const look = () => q.evaluate(() => { const v = (e, n) => e && getComputedStyle(e).getPropertyValue(n).trim(); return { page: v(document.documentElement, '--bg'), stage: v(document.querySelector('.stage'), '--bg') }; });
  const a = await look();
  await q.click('#bTheme, #themeBtn'); const d = await look();
  const kept = await q.evaluate(() => localStorage.getItem('cookbook:theme'));
  check(a.page === '#f4f2ec' && d.page === '#0b0d10' && kept === 'dark' && (!a.stage || a.stage === '#0b0d10'), `${slug}: follows and changes the library theme${a.stage ? ', stage stays dark' : ''}`);
  await c.close();
}));

await b.close();
console.log(bad ? `${bad} CHECK(S) FAILED` : 'ALL CHECKS PASSED');
process.exit(bad ? 1 : 0);
