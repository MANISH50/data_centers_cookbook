/* ANCHORS: makes in-page links land exactly in the two long magazines. Chapters off screen are not laid out until they
   come near (content-visibility in magazine.css), so their heights are estimates and a long jump can end a little off.
   After a jump this lines the target up again, and stops as soon as the reader scrolls, taps or types. */
const targetOf = hash => { try { return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch (e) { return null; } };
let run = 0;
export function settle(el) {
  if (!el) return;
  const id = ++run, t0 = performance.now(), cancel = () => { if (run === id) run++; };
  const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown']; evs.forEach(e => addEventListener(e, cancel, { passive: true, once: true }));
  let last = scrollY, still = 0;
  (function step() {
    if (run !== id || performance.now() - t0 > 4000) { evs.forEach(e => removeEventListener(e, cancel)); return; }
    still = Math.abs(scrollY - last) < 1 ? still + 1 : 0; last = scrollY;
    if (still >= 8) { /* the browser's own scroll has ended */
      const off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      if (el.getClientRects().length && Math.abs(off) > 2 && !(end && off > 0)) { el.scrollIntoView({ behavior: 'instant', block: 'start' }); still = 0; }
      else if (still > 30) { evs.forEach(e => removeEventListener(e, cancel)); return; }
    }
    requestAnimationFrame(step);
  })();
}
export function mountAnchors() {
  addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); const el = a && targetOf(a.getAttribute('href')); if (el && !e.defaultPrevented) setTimeout(() => settle(el)); });
  addEventListener('hashchange', () => settle(targetOf(location.hash)));
  if (location.hash && !performance.getEntriesByType?.('navigation')[0]?.type?.match(/reload|back_forward/)) settle(targetOf(location.hash));
}
if (typeof document !== 'undefined') mountAnchors();
