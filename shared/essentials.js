/* ESSENTIALS: a short read of the long magazines (Issues 02 and 03). Folds each chapter down to its opening, its hook,
   the first paragraph under each heading and the recap. Nothing is copied or removed: the rest is only hidden, and each
   chapter can be opened in full. Without JavaScript the whole magazine shows. The choice is kept in 'cookbook:essentials'. */
export const ESS_KEY = 'cookbook:essentials';
const SKIP = '.lab, .quiz, .inside, .dyk, .recap, .hero, figure, nav';
const FOLDED = '.ess .chapter:not(.ess-open) .ess-off';

/* The elements that stay in a chapter. */
export function essentials(ch) {
  const keep = new Set(ch.querySelectorAll('.hero, .hook, .recap, .teaser'));
  for (const h of ch.querySelectorAll('h3')) {
    if (h.closest(SKIP)) continue;
    let p = h.nextElementSibling; while (p && p.tagName !== 'P') p = p.nextElementSibling;
    const body = p || h.nextElementSibling;
    if (!body || body.matches(SKIP) || body.querySelector('.lab')) continue;
    keep.add(h); keep.add(body);
    if (h.previousElementSibling?.matches('.kicker')) keep.add(h.previousElementSibling);
  }
  return keep;
}
/* Marks everything else, as high in the tree as possible. */
export function markFolded(ch, keep = essentials(ch)) {
  const holds = el => [...keep].some(k => el !== k && el.contains(k));
  (function walk(el) {
    for (const c of el.children) {
      if (keep.has(c)) continue;
      if (holds(c)) { c.classList.add('ess-part'); walk(c); } else c.classList.add('ess-off');
    }
  })(ch);
}
export const isFolded = el => !!el.closest(FOLDED);

export function mountEssentials() {
  const root = document.documentElement, bar = document.querySelector('.topbar');
  const chapters = [...document.querySelectorAll('.chapter')].filter(c => c.querySelector('.recap'));
  if (!bar || !chapters.length) return;
  const track = (name, data) => (window.cookbookEvents ||= []).push({ name, ...data });
  const btn = Object.assign(document.createElement('button'), { className: 'ess-btn', id: 'bEss', type: 'button', title: 'Essentials: the short read' });
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 8h7M2 13h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="t">Essentials</span>';
  (bar.querySelector('#bDisplay, #bTheme, #themeBtn, #menuBtn, #mapBtn')).before(btn);

  const label = ch => { const open = ch.classList.contains('ess-open'), b = ch.querySelector(':scope > .ess-more button'); b.textContent = open ? 'Show essentials only' : 'Show full chapter'; b.setAttribute('aria-expanded', open); };
  const setOpen = (ch, open) => { ch.classList.toggle('ess-open', open); label(ch); };
  for (const ch of chapters) {
    markFolded(ch);
    const more = document.createElement('div'); more.className = 'ess-more'; more.innerHTML = '<button type="button"></button>';
    more.firstChild.onclick = () => { const open = !ch.classList.contains('ess-open'); setOpen(ch, open); if (open) ch.querySelector('.ess-off')?.scrollIntoView({ block: 'center' }); else more.scrollIntoView({ block: 'center' }); track('essentials_chapter', { id: ch.id, open }); };
    ch.append(more); label(ch);
  }
  const set = on => {
    /* stay in the chapter being read while the page changes length */
    const cur = chapters.findLast(c => c.getBoundingClientRect().top < innerHeight / 2);
    root.classList.toggle('ess', on); btn.setAttribute('aria-pressed', on);
    if (on) chapters.forEach(c => setOpen(c, false));
    if (cur) cur.scrollIntoView({ behavior: 'instant' });
  };
  /* a link to something folded opens its chapter first */
  const reveal = () => {
    let el; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (el && isFolded(el)) { setOpen(el.closest('.chapter'), true); el.scrollIntoView(); }
  };
  btn.onclick = () => { const on = !root.classList.contains('ess'); set(on); window.__dock?.stop(); track('essentials', { on }); try { localStorage.setItem(ESS_KEY, on ? '1' : '0'); } catch (e) { /* this visit only */ } };
  addEventListener('hashchange', reveal);
  let saved = null; try { saved = localStorage.getItem(ESS_KEY); } catch (e) { /* private mode */ }
  btn.setAttribute('aria-pressed', 'false');
  if (saved === '1') { set(true); if (location.hash) { reveal(); document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); } }
}
if (typeof document !== 'undefined') mountEssentials();
