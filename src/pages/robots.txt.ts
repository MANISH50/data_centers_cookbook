import { url } from '../lib/data.mjs';
// Search engines and AI assistants are welcome: being read is how the site gets cited.
export function GET({ site }) {
  return new Response(`User-agent: *\nAllow: /\nDisallow: ${url('admin/')}\n\nSitemap: ${new URL(url('sitemap.xml'), site).href}\n`, { headers: { 'Content-Type': 'text/plain' } });
}
