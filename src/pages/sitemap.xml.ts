import { loadAll, url } from '../lib/data.mjs';
export async function GET({ site }) {
  const { streams, issues } = await loadAll();
  const abs = p => new URL(url(p), site).href;
  const rows = [
    [abs(''), new Date()],
    [abs('streams/'), new Date()],
    ...streams.map(s => [abs(`streams/${s.id}/`), new Date()]),
    ...issues.map(i => [abs(`${i.id}/`), i.data.published])
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d.toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
