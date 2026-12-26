/* THEME: one light/dark choice for the whole library, kept in localStorage 'cookbook:theme' (the site shell uses the same key).
   With no choice made, pages follow the system. The photo, map and 3D stages stay dark either way (see tokens.css). */
export const THEME_KEY = 'cookbook:theme';
const root = () => document.documentElement;
export const isDark = () => root().dataset.theme ? root().dataset.theme === 'dark' : !matchMedia('(prefers-color-scheme: light)').matches;
export function toggleTheme() {
  root().dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, root().dataset.theme); } catch (e) { /* storage blocked: this page only */ }
}
/* Adds the theme button to a player's top bar, after its other tools. */
export function mountTheme(tools = document.querySelector('.bar .tools')) {
  if (!tools || document.getElementById('bTheme')) return;
  const b = document.createElement('button');
  b.className = 'tb tb-theme'; b.id = 'bTheme'; b.type = 'button'; b.title = 'Light or dark theme'; b.setAttribute('aria-label', 'Switch light or dark theme');
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
  b.addEventListener('click', toggleTheme);
  tools.append(b);
}
