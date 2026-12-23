import { getCollection } from 'astro:content';

export const url = (p = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + p.replace(/^\//, '');

export const FORMAT = {
  walkthrough: { label: 'Photo walkthrough', verb: 'Start the walkthrough' },
  tour: { label: 'Interactive tour', verb: 'Start the tour' },
  magazine: { label: 'Magazine', verb: 'Start reading' }
};

export const pad = n => String(n).padStart(2, '0');
export const levelText = l => l.replace(/\s+to\s+/i, ' → ');
export const sVar = s => `--s:var(--s-${s.data.token})`;

export const time = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);

export async function loadAll() {
  const streams = (await getCollection('streams', s => !s.data.draft)).sort((a, b) => a.data.order - b.data.order);
  const live = new Set(streams.map(s => s.id));
  const issues = (await getCollection('issues', i => !i.data.draft && live.has(i.data.stream.id)))
    .sort((a, b) => b.data.published - a.data.published || b.data.number - a.data.number);
  const byStream = Object.fromEntries(streams.map(s => [s.id, issues.filter(i => i.data.stream.id === s.id)]));
  const streamOf = Object.fromEntries(streams.map(s => [s.id, s]));
  const featured = issues.find(i => i.data.featured) || issues[0];
  return { streams, issues, byStream, streamOf, featured };
}
