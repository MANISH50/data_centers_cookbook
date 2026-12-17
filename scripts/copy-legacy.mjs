// After `astro build`, copy the existing issue folders (players, photos, shared
// scripts) into dist/ unchanged, so every old URL keeps working.
import { cpSync, existsSync } from 'node:fs';
import { SITE } from '../src/site.config.mjs';

const skip = new Set(['tests', 'prerender.mjs', 'node_modules']);
for (const dir of SITE.legacy) {
  if (!existsSync(dir)) throw new Error(`missing folder ${dir}`);
  cpSync(dir, `dist/${dir}`, { recursive: true, filter: src => !src.split('/').some(p => skip.has(p)) });
}
console.log(`copied ${SITE.legacy.length} legacy folders into dist/`);
