// The content "database": every stream and issue is one JSON record in
// src/content/<collection>/<slug>.json, checked against these schemas at build
// time. Records are edited in the browser at /admin/ (Sveltia CMS) or by hand.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'a colour like #38bdf8');

const streams = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/streams' }),
  schema: z.object({
    name: z.string().min(2),
    intro: z.string().min(10),
    token: z.enum(['cloud', 'ai', 'data', 'net', 'more']).default('more'),
    colour,
    order: z.number().int(),
    sponsor: z.object({ name: z.string(), url: z.string().url(), line: z.string().max(120) }).optional(),
    draft: z.boolean().default(false)
  })
});

const issues = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/issues' }),
  schema: z.object({
    number: z.number().int().positive(),
    title: z.string().min(3),
    highlight: z.string().default(''),
    subtitle: z.string(),
    summary: z.string().min(40),
    stream: reference('streams'),
    format: z.enum(['walkthrough', 'tour', 'magazine']),
    published: z.coerce.date(),
    chapters: z.number().int().positive(),
    minutes: z.number().int().positive(),
    essentialsMinutes: z.number().int().positive().optional(),
    level: z.string(),
    accent: colour,
    cover: z.string().regex(/^[a-z0-9-]+\/[a-z0-9/-]+$/, 'a path like llm/images/cover (no -sm.jpg ending)'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false)
  })
});

export const collections = { streams, issues };
