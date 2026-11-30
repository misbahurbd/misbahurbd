#!/usr/bin/env node
// Builds the profile README. Reads the public contribution calendar, draws every section as an SVG
// (light and dark, desktop and phone) into assets/, and writes README.md.
// No dependencies, no token: node scripts/build.mjs
//
// Text uses the viewer's system font; widths are measured with Arial metrics (scripts/metrics.json)
// plus a little slack. Brand logos: Simple Icons 16.30.0 (CC0), in scripts/icons.json.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const ASSETS = join(ROOT, 'assets');

// ─── Content ────────────────────────────────────────────────────────────────

const LOGIN = 'misbahurbd';
const NAME = 'Misbahur Rahman';
const ROLE = 'Software Engineer · Founder of Pxlhut';
const SINCE = 2021; // the year the GitHub account was made
const HEADLINE = ['I build systems,', 'not just screens.']; // the second half is drawn muted
const INTRO = 'Software engineer building multi-tenant SaaS since 2020. I work on EzyCourse 2.0 and EzyCommunity at AppifyLab, and run Pxlhut, where we ship TellyPOS and Institify.';
const FACTS = [
  ['briefcase', 'Currently', 'Software Engineer at AppifyLab'],
  ['rocket', 'Founder & CEO', 'Pxlhut, since 2020'],
  ['pin', 'Based in', 'Sylhet, Bangladesh'],
];
// Header pills, each its own linked image. The first is filled.
const LINKS = [
  { key: 'site', label: 'misbahurbd.com', href: 'https://www.misbahurbd.com', icon: 'globe', share: 0.21 },
  { key: 'li', label: 'LinkedIn', href: 'https://linkedin.com/in/misbahurbd', icon: 'linkedin', share: 0.15 },
  { key: 'mail', label: 'Email', href: 'mailto:misbah@pxlhut.com', icon: 'mail', share: 0.13 },
];
// Profile views: a hidden 1px image counts each visit; the build reads the total without adding one.
const VIEWS_ID = `${LOGIN}.github-profile`;
const VIEWS_COUNTER = `https://visitor-badge.laobi.icu/badge?page_id=${VIEWS_ID}`;
const MORE_LINKS = [['X', 'https://x.com/misbahurbd'], ['Pxlhut', 'https://www.pxlhut.com'], ['Facebook', 'https://facebook.com/misbahurbd']];

// About me: [icon, title, text], drawn as a grid of cards. Every line is backed by commits or shipped code.
const ABOUT = [
  ['layers', 'Multi-tenant, white-label SaaS', 'A course platform, a community platform that agencies resell, a point of sale for phone shops and an IELTS exam platform.'],
  ['sparkle', 'AI in production', 'Suggested IELTS Writing and Speaking bands from OpenAI, Anthropic, Gemini and DeepSeek models, and an AI agent that builds websites.'],
  ['wifi', 'Offline-first, cross-platform', 'One monorepo for web, Tauri desktop and Expo mobile. TellyPOS keeps selling without internet and syncs when it is back.'],
  ['upload', 'Data pipelines at scale', 'A staged CSV member import with preflight checks, a paced job queue and invitations through Amazon SES, plus member export.'],
  ['plug', 'Public APIs and webhooks', 'Agency and community Admin APIs with scoped keys, signed webhooks, idempotent writes and OpenAPI docs.'],
  ['card', 'Payments and billing', 'Checkout, installments, upgrade offers, add-ons and AppSumo licences, with Stripe, bKash, Nagad and SSLCommerz.'],
  ['globe', 'Internationalisation', 'Over 70 languages, translations served from a CDN with memory and Redis caching, and right-to-left layouts.'],
  ['gauge', 'Performance and quality', 'Keyset pagination, targeted indexes and bounded caches, with tests, code review and decision records on every change.'],
]

// Experience: newest first. Bullets are drawn muted with **bold** lead-ins.
const EXPERIENCE = [
  {
    org: 'AppifyLab', mark: 'AL', role: 'Software Engineer', dates: 'Dec 2025 – Present',
    points: [
      '**EzyCommunity** (Next.js, AdonisJS, MongoDB, MySQL): built member import and export, the agency and community Admin API with webhooks, and 70+ language support',
      '**EzyCourse 2.0** (Go, TanStack Start, PostgreSQL): own the community module: cross-channel posts, cursor feeds, moderation, drafts, paid channels and chat',
      '**Billing**: upgrade offers, installment plans and AppSumo licensing',
      '**1,600+ commits** across both products in under a year',
    ],
  },
  {
    org: 'Pxlhut', mark: 'PX', role: 'Founder & CEO', dates: 'Jan 2020 – Present',
    points: [
      'Founded an independent software studio in Sylhet that **builds and runs its own apps** for local businesses',
      'Lead engineer on the Pxlhut platform: **4,300+ commits** in 2026 across Institify, TellyPOS and Forge (AI site builder)',
      'Shipped **TellyPOS** (web, desktop, mobile, offline) and **Institify** (web, exam kiosk, mobile), both live',
      'Client work: payments and deploys for **Ummah Hands**, and the exam builder for **Mastermind Portal**',
    ],
  },
];

const PROJECTS = [
  { name: 'EzyCommunity', org: 'AppifyLab', text: 'White-label community platform that agencies resell. I built member import and export, the Admin API and webhooks, and 70+ languages.', stack: ['Next.js 16', 'AdonisJS', 'MongoDB', 'MySQL', 'Redis'] },
  { name: 'EzyCourse 2.0', org: 'AppifyLab', text: 'The course platform for creators, rebuilt from scratch. I own the community module: cross-channel posts, feeds, moderation, drafts, paid channels and chat.', stack: ['Go', 'TanStack Start', 'React 19', 'PostgreSQL'] },
  { name: 'TellyPOS', org: 'Pxlhut', status: 'Live', text: 'Point of sale for phone shops: IMEI checkout, repairs, dues, stock across branches and bKash or Nagad. Sells offline, with a LAN hub so two counters never sell the same phone.', stack: ['NestJS', 'Next.js', 'Tauri', 'Expo', 'PostgreSQL', 'Drizzle'] },
  { name: 'Institify', org: 'Pxlhut', status: 'Live', text: 'Multi-tenant IELTS platform for training centres: all four modules, AI-suggested Writing and Speaking bands confirmed by examiners, a locked-down exam kiosk and a mobile app.', stack: ['NestJS', 'Next.js', 'Tauri', 'Expo', 'Prisma', 'PostgreSQL'] },
  { name: 'Ummah Hands', org: 'Client', text: 'Charity and donation platform. My part: SSLCommerz payments, deployment and proxy setup, and admin features.', stack: ['Express', 'Prisma', 'BullMQ', 'Next.js'] },
  { name: 'Mastermind Portal', org: 'Client', text: 'Online exam portal. My part: the question builder, the exam and submission flow, highlights and notes, and Docker deploys.', stack: ['NestJS', 'Prisma', 'React', 'Docker'] },
];

// Live product sites, linked under Featured work (the cards themselves are one image).
const PRODUCT_LINKS = [['EzyCourse', 'https://ezycourse.com'], ['EzyCommunity', 'https://ezycommunity.com'], ['TellyPOS', 'https://tellypos.com'], ['Institify', 'https://institify.com']];

const OPEN_SOURCE = [
  { name: 'Brandrail', repo: 'pxlhut/brandrail', text: 'Brand theming for white-label platforms: one hex in, a light and dark token tree out, with APCA-checked contrast and per-tenant controls.', lang: ['TypeScript', '3178C6'] },
  { name: 'MenuStats', repo: 'misbahurbd/menu-stats', text: 'CPU, RAM and disk in one macOS menu bar item, with a minute of history on hover and well under 1% CPU.', lang: ['Swift', 'F05138'] },
];

// [name, logo]: a Simple Icons slug, or icon:<name> for a line icon where no brand logo exists.
// Every tool here is used in shipped work. The blurbs go into the alt text only.
const STACK = [
  { title: 'Languages', blurb: 'What I think and build in', items: [['TypeScript', 'typescript'], ['JavaScript', 'javascript'], ['Go', 'go'], ['SQL', 'icon:database'], ['Swift', 'swift'], ['Rust (Tauri)', 'tauri']] },
  { title: 'Frontend', blurb: 'Fast, accessible interfaces', items: [['React', 'react'], ['Next.js', 'nextdotjs'], ['TanStack Start', 'tanstack'], ['TanStack Query', 'reactquery'], ['Redux', 'redux'], ['Zustand', 'icon:layers'], ['Tailwind CSS', 'tailwindcss'], ['shadcn/ui', 'shadcnui'], ['Ant Design', 'antdesign'], ['Tiptap', 'icon:pen']] },
  { title: 'Mobile & Desktop', blurb: 'One codebase, every screen', items: [['React Native', 'react'], ['Expo', 'expo'], ['Tauri', 'tauri']] },
  { title: 'Backend', blurb: 'APIs, real-time and payments', items: [['Node.js', 'nodedotjs'], ['NestJS', 'nestjs'], ['Fastify', 'fastify'], ['AdonisJS', 'adonisjs'], ['Express', 'express'], ['Socket.IO', 'socketdotio'], ['BullMQ', 'icon:layers'], ['Prisma', 'prisma'], ['Drizzle', 'drizzle'], ['Zod', 'zod'], ['OpenAPI', 'openapiinitiative'], ['Stripe', 'stripe']] },
  { title: 'AI', blurb: 'Models and tooling in shipped features', items: [['OpenAI', 'icon:sparkle'], ['Claude', 'claude'], ['Gemini', 'googlegemini'], ['DeepSeek', 'deepseek'], ['AI SDK', 'vercel']] },
  { title: 'Databases', blurb: 'Relational, document and cache', items: [['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['MongoDB', 'mongodb'], ['Redis', 'redis'], ['SQLite', 'sqlite'], ['Supabase', 'supabase'], ['Firebase', 'firebase']] },
  { title: 'Cloud & DevOps', blurb: 'Shipping and running it', items: [['AWS', 'icon:cloud'], ['Docker', 'docker'], ['Kubernetes', 'kubernetes'], ['GitHub Actions', 'githubactions'], ['Caddy', 'caddy'], ['Vercel', 'vercel'], ['Linux', 'linux']] },
  { title: 'Developer Tools', blurb: 'The everyday workflow', items: [['Git', 'git'], ['Turborepo', 'turborepo'], ['pnpm', 'pnpm'], ['Vitest', 'vitest'], ['Playwright', 'icon:play'], ['ESLint', 'eslint']] },
];

// ─── Look ───────────────────────────────────────────────────────────────────
// GitHub's own Primer colours, so the cards sit natively on the profile page, with a blue accent.

const THEMES = {
  light: {
    canvas: '#ffffff', subtle: '#f6f8fa', fg: '#1f2328', onAccent: '#ffffff', muted: '#59636e', faint: '#818b98',
    border: '#d1d9e0', track: '#eff2f5', accent: '#0969da', accentSoft: '#ddf4ff', ok: '#1a7f37', okSoft: '#dafbe1', dark: false,
    heat: ['#eff2f5', '#b6e3ff', '#54aeff', '#0969da', '#0a3069'],
  },
  dark: {
    canvas: '#0d1117', subtle: '#151b23', fg: '#f0f6fc', onAccent: '#ffffff', muted: '#9198a1', faint: '#656c76',
    border: '#3d444d', track: '#212830', accent: '#4493f8', accentSoft: '#122542', ok: '#3fb950', okSoft: '#12261e', dark: true,
    heat: ['#151b23', '#0c2d6b', '#1158c7', '#388bfd', '#79c0ff'],
  },
};
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const R = 6; // corner radius
const P = 20; // padding inside a card
const WIDTH = { desktop: 880, phone: 400 };

// ─── Helpers ────────────────────────────────────────────────────────────────

const METRICS = JSON.parse(readFileSync(join(HERE, 'metrics.json'), 'utf8'));
const LOGOS = JSON.parse(readFileSync(join(HERE, 'icons.json'), 'utf8'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('en-US');
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? '' : 's'}`;
const r1 = (n) => Math.round(n * 10) / 10;
const iso = (d) => d.toISOString().slice(0, 10);
const dayLabel = (s, year = false) => {
  const [y, m, d] = s.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ''}`;
};

// Width of a string at a size; bold for weight 600+. 6% slack covers wider system fonts (SF, Segoe).
const tw = (s, size, weight = 400) => {
  const m = weight >= 600 ? METRICS.bold : METRICS.regular;
  let w = 0;
  for (const c of String(s)) w += m[c] ?? 0.6;
  return w * size * 1.06;
};

function wrap(s, maxW, size, weight) {
  const lines = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size, weight) > maxW) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return unorphan(lines.map((l) => l.split(' ')), (words) => tw(words.join(' '), size, weight) <= maxW).map((l) => l.join(' '));
}

// Typesetting: never leave one word alone on the last line when the line above can spare one.
function unorphan(lines, fits) {
  if (lines.length < 2 || lines.at(-1).length > 1 || lines.at(-2).length < 3) return lines;
  const moved = [lines.at(-2).at(-1), ...lines.at(-1)];
  return fits(moved) ? [...lines.slice(0, -2), lines.at(-2).slice(0, -1), moved] : lines;
}

// Rich text: **bold** runs. Words keep their weight through wrapping; each line is one <text>
// with bold <tspan>s, so the viewer's font lays out the spaces.
function richWords(src) {
  // glue: the word follows the previous one with no space ("**bold**:" keeps its colon attached).
  return src.split(/(\*\*[^*]+\*\*)/).filter(Boolean).flatMap((part) => {
    const bold = part.startsWith('**');
    const glued = !bold && !part.startsWith(' ');
    return part.replace(/\*\*/g, '').split(' ').filter(Boolean).map((w, i) => ({ w, bold, glue: glued && i === 0 }));
  });
}

function richWrap(src, maxW, size) {
  const lines = [[]];
  let width = 0;
  for (const word of richWords(src)) {
    const ww = tw(`${word.w} `, size, word.bold ? 700 : 400);
    if (width + ww - tw(' ', size) > maxW && lines.at(-1).length) { lines.push([]); width = 0; }
    lines.at(-1).push(word);
    width += ww;
  }
  const widthOf = (words) => words.reduce((n, word, i) => n + tw(`${i ? ' ' : ''}${word.w}`, size, word.bold ? 700 : 400), 0);
  return unorphan(lines, (words) => widthOf(words) <= maxW);
}

function richLine(x, y, words, size, color, boldColor) {
  let out = '';
  words.forEach((word, i) => {
    const t = esc(word.w);
    out += (i && !word.glue ? ' ' : '') + (word.bold ? `<tspan font-weight="600" fill="${boldColor}">${t}</tspan>` : t);
  });
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" fill="${color}">${out}</text>`;
}

const plain = (s) => s.replace(/\*\*/g, '');

function text(x, y, s, { size = 14, weight = 400, fill, anchor = 'start', ls = 0, extra = '' } = {}) {
  const spacing = ls ? ` letter-spacing="${ls}"` : '';
  const a = anchor === 'start' ? '' : ` text-anchor="${anchor}"`;
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"${a}${spacing}${extra}>${esc(s)}</text>`;
}

const rect = (x, y, w, h, fill, { r = R, stroke = null } = {}) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>`;

// A card: page-coloured with GitHub's border, drawn on the half pixel so the 1px line stays crisp.
const card = (t, x, y, w, h, fill = t.canvas) => rect(x + 0.5, y + 0.5, w - 1, h - 1, fill, { stroke: t.border });

// A joined grid: one bordered block whose cells share divider lines instead of gaps.
// rows: [{ y, h }] in order; every row is split into `cols` equal cells.
function gridFrame(t, W, rows, cols) {
  const top = rows[0].y, last = rows.at(-1), cw = W / cols;
  let out = card(t, 0, top, W, last.y + last.h - top);
  rows.forEach((r, i) => {
    if (i) out += `<path d="M1 ${r1(r.y) + 0.5}H${W - 1}" stroke="${t.border}"/>`;
    for (let c = 1; c < cols; c++) out += `<path d="M${Math.round(c * cw) + 0.5} ${r1(r.y) + 1}V${r1(r.y + r.h) - 1}" stroke="${t.border}"/>`;
  });
  return out;
}

function svg(w, h, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">`
    + `<title>${esc(label)}</title><style>text{font-family:${FONT}}</style>${body}</svg>\n`;
}

// Small line icons on a 24-unit grid.
const ICONS = {
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12.5h18"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  gauge: '<path d="M3.5 17a9 9 0 1 1 17 0"/><path d="m12 13 4-5"/><circle cx="12" cy="13" r="1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  cloud: '<path d="M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.2a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
  repo: '<path d="M5 19.5V5a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2.5zM5 19.5A2 2 0 0 0 7 22h12v-3"/>',
};

function icon(name, x, y, size, color) {
  if (name === 'x') return logo('x', x + size * 0.08, y + size * 0.08, size * 0.84, color);
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`;
}

function logo(slug, x, y, size, color) {
  return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${r1(size / 24 * 1000) / 1000})" fill="${color}" d="${LOGOS[slug]}"/>`;
}

function sectionTitle(t, W, title, note = '') {
  return text(0, 14, title.toUpperCase(), { size: 12, weight: 600, fill: t.muted, ls: 1.2 })
    + (note ? text(W, 14, note, { size: 12, fill: t.faint, anchor: 'end' }) : '');
}
const TITLE_H = 28;

// ─── Data ───────────────────────────────────────────────────────────────────
// The contribution calendar on the public profile: the same numbers a visitor sees.

async function calendar(range = '') {
  const url = `https://github.com/users/${LOGIN}/contributions${range}`;
  const res = await fetch(url, { headers: { 'user-agent': 'profile-readme-builder' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const html = await res.text();
  const dates = {};
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})" id="([^"]+)" data-level="(\d)"/g)) dates[m[2]] = { date: m[1], level: +m[3], count: 0 };
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = m[2].match(/^([\d,]+) contributions?/);
    if (dates[m[1]] && n) dates[m[1]].count = +n[1].replace(/,/g, '');
  }
  const days = Object.values(dates).sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 300) throw new Error(`${url}: found only ${days.length} days; has GitHub changed the page?`);
  return days;
}

// The view count, read-only. A failure only leaves the number out; it never stops the build.
async function profileViews() {
  try {
    const res = await fetch(`${VIEWS_COUNTER}&query_only=true`, { headers: { 'user-agent': 'profile-readme-builder' } });
    // The badge draws the count last; a page never visited yet says "Count API Failed" instead.
    const counts = res.ok ? [...(await res.text()).matchAll(/>([\d,]+)<\/text>/g)] : [];
    return counts.length ? +counts.at(-1)[1].replace(/,/g, '') : null;
  } catch {
    return null;
  }
}

async function fetchData() {
  const thisYear = new Date().getUTCFullYear();
  const lastYear = await calendar();
  const years = [];
  for (let y = SINCE; y <= thisYear; y++) years.push([y, await calendar(`?from=${y}-01-01&to=${y}-12-31`)]);

  const today = lastYear.at(-1).date; // the calendar's own today, in the profile's time zone
  const byDate = new Map();
  for (const [, days] of years) for (const d of days) if (d.date <= today) byDate.set(d.date, d);
  for (const d of lastYear) byDate.set(d.date, d);
  const all = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

  // The longest run of days with at least one contribution.
  let longest = { len: 0 }, run = { len: 0 };
  for (const d of all) {
    if (d.count > 0) run = run.len ? { ...run, len: run.len + 1, end: d.date } : { len: 1, start: d.date, end: d.date };
    else run = { len: 0 };
    if (run.len > longest.len) longest = run;
  }

  // The last 12 months as calendar months, oldest first.
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - i);
    const key = iso(d).slice(0, 7);
    months.push({ key, label: MONTHS[d.getUTCMonth()], count: all.filter((x) => x.date.startsWith(key)).reduce((s, x) => s + x.count, 0) });
  }

  const sum = (days) => days.reduce((s, d) => s + d.count, 0);
  // Weekday rhythm over the last 12 months, Monday first.
  const weekdays = Array(7).fill(0);
  for (const d of lastYear) weekdays[(new Date(`${d.date}T00:00:00Z`).getUTCDay() + 6) % 7] += d.count;
  return {
    today,
    yearTotal: sum(lastYear),
    perYear: years.map(([y, days]) => ({ year: y, count: sum(days.filter((d) => d.date <= today)) })),
    allTime: sum(all),
    longest,
    streakDays: longest.len ? all.filter((d) => d.date >= longest.start && d.date <= longest.end) : [],
    activeDays: lastYear.filter((d) => d.count > 0).length,
    totalDays: lastYear.length,
    weekdays,
    months,
    recent: all.slice(-30),
    views: await profileViews(),
  };
}

// ─── Panels ─────────────────────────────────────────────────────────────────

// The header is one row of separate images (name, spacer, pills) so each pill can be its own link.
// Each image is a slice of one virtual row; its share of the row is its width in the README.
const HEADER = { desktop: { w: 880, h: 50 }, phone: { w: 400, h: 52 } };
const NAME_SHARE = 1 - LINKS.reduce((s, l) => s + l.share, 0) - 0.005;

function brand(t, phone) {
  const { w: W, h: H } = HEADER[phone ? 'phone' : 'desktop'];
  const w = Math.round(W * NAME_SHARE);
  const [size, rs] = phone ? [18, 12.5] : [22, 14];
  const role = phone ? ROLE.split(' · ')[0] : ROLE;
  const body = text(0, phone ? 24 : 23, NAME, { size, weight: 700, fill: t.fg }) + text(0, phone ? 44 : 44, role, { size: rs, fill: t.muted });
  return svg(w, H, `${NAME}, ${ROLE}`, body);
}

function pill(t, link, phone, primary) {
  const { w: W, h: H } = HEADER[phone ? 'phone' : 'desktop'];
  const w = Math.round(W * link.share);
  const h = phone ? 40 : 38, y = (H - h) / 2, x = phone ? 4 : 8;
  const bw = w - x;
  const fg = primary ? t.onAccent : t.fg;
  const bg = primary ? rect(x, y, bw, h, t.accent, { r: h / 2 }) : rect(x + 0.5, y + 0.5, bw - 1, h - 1, t.canvas, { r: h / 2, stroke: t.border });
  const size = phone ? 14 : 15, isz = 16;
  const label = phone ? '' : link.label;
  const cw = isz + (label ? 8 + tw(label, size, 600) : 0);
  const cx = x + (bw - cw) / 2;
  const body = bg + icon(link.icon, cx, y + (h - isz) / 2, isz, fg) + (label ? text(cx + isz + 8, y + h / 2 + 5, label, { size, weight: 600, fill: fg }) : '');
  return svg(w, H, link.label, body);
}

function factTile(t, x, y, w, h, [ic, label, value], phone) {
  const box = 36;
  const by = y + (h - box) / 2;
  return rect(x + P, by, box, box, t.subtle, { r: 8 }) + icon(ic, x + P + 9, by + 9, 18, t.accent)
    + text(x + P + box + 12, y + h / 2 - 3, label, { size: 12.5, fill: t.muted })
    + text(x + P + box + 12, y + h / 2 + 15, value, { size: phone ? 14 : 14.5, weight: 600, fill: t.fg });
}

function hero(t, phone) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const hs = phone ? 28 : 38;
  let y = hs, body = '';
  if (phone) {
    for (const [i, part] of HEADLINE.entries()) { body += text(0, y, part, { size: hs, weight: 700, fill: i ? t.faint : t.fg, ls: -0.5 }); y += hs * 1.15; }
    y -= hs * 1.15;
  } else {
    // One <text> with a muted <tspan>, so the viewer's font sets the space between the halves.
    body += `<text x="0" y="${y}" font-size="${hs}" font-weight="700" fill="${t.fg}" letter-spacing="-0.8">${esc(HEADLINE[0])} <tspan fill="${t.faint}">${esc(HEADLINE[1])}</tspan></text>`;
  }
  y += phone ? 14 : 18;
  for (const line of wrap(INTRO, W, phone ? 15 : 16.5, 400)) { y += phone ? 22 : 25; body += text(0, y, line, { size: phone ? 15 : 16.5, fill: t.muted }); }
  y += 22;
  const tileH = 70;
  if (phone) {
    body += card(t, 0, y, W, tileH * FACTS.length);
    FACTS.forEach((f, i) => {
      if (i) body += `<path d="M1 ${y + tileH * i + 0.5}H${W - 1}" stroke="${t.border}"/>`;
      body += factTile(t, 0, y + tileH * i, W, tileH, f, true);
    });
    y += tileH * FACTS.length;
  } else {
    // Each fact gets the width its words need; the leftover is shared out evenly.
    const need = FACTS.map(([, l, v]) => P * 2 + 48 + Math.max(tw(l, 12.5), tw(v, 14.5, 600)));
    const extra = (W - need.reduce((a, b) => a + b, 0)) / FACTS.length;
    body += card(t, 0, y, W, tileH);
    let x = 0;
    FACTS.forEach((f, i) => {
      if (i) body += `<path d="M${r1(x) + 0.5} ${y + 1}V${y + tileH - 1}" stroke="${t.border}"/>`;
      body += factTile(t, x, y, need[i] + extra, tileH, f, false);
      x += need[i] + extra;
    });
    y += tileH;
  }
  const alt = `${HEADLINE.join(' ')} ${INTRO} ${FACTS.map(([, l, v]) => `${l}: ${v}.`).join(' ')}`;
  return svg(W, Math.ceil(y + 2), alt, body);
}

// Four cards: the last 12 months, active days, the longest streak, all time.
function stats(t, phone, d) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const cols = phone ? 2 : 4, ch = phone ? 150 : 156, cw = W / cols;
  const big = phone ? 26 : 32, ip = phone ? 16 : P;
  const cards = [
    { label: 'Last 12 months', value: fmt(d.yearTotal), sub: 'contributions', chart: monthBars },
    { label: 'Active days', value: `${fmt(d.activeDays)} days`, sub: `of the last ${fmt(d.totalDays)}`, chart: weekdayBars },
    { label: 'Longest streak', value: plural(d.longest.len, 'day'), sub: d.longest.len ? `${dayLabel(d.longest.start)} – ${dayLabel(d.longest.end, true)}` : 'none yet', chart: streakBars },
    { label: 'All time', value: fmt(d.allTime), sub: `contributions since ${SINCE}`, chart: yearBars },
  ];
  const rows = Array.from({ length: Math.ceil(cards.length / cols) }, (_, i) => ({ y: TITLE_H + i * ch, h: ch }));
  let body = sectionTitle(t, W, 'GitHub activity', `Updated ${dayLabel(d.today, true)}`) + gridFrame(t, W, rows, cols);
  cards.forEach((c, i) => {
    const x = (i % cols) * cw, y = TITLE_H + Math.floor(i / cols) * ch;
    body += text(x + ip, y + 28, c.label, { size: 13, fill: t.muted })
      + text(x + ip, y + 28 + big + 6, c.value, { size: big, weight: 700, fill: t.fg, ls: -0.5 })
      + text(x + ip, y + 28 + big + 27, c.sub, { size: 12.5, fill: t.muted })
      + c.chart(t, x + ip, y + ch - 50, cw - ip * 2, 30, d);
  });
  const alt = `On GitHub: ${fmt(d.yearTotal)} contributions in the last 12 months, active on ${fmt(d.activeDays)} of the last ${fmt(d.totalDays)} days, longest streak ${plural(d.longest.len, 'day')}, ${fmt(d.allTime)} contributions since ${SINCE}.`;
  return svg(W, TITLE_H + rows.length * ch + 1, alt, body);
}

// Chart area for a card: x, y is its top left, w × h its size; labels hang below it.
function monthBars(t, x, y, w, h, d) {
  const max = Math.max(1, ...d.months.map((m) => m.count));
  const gap = 3, bw = (w - gap * 11) / 12, hh = h - 4;
  let out = '';
  d.months.forEach((m, i) => {
    const bh = Math.max(3, (m.count / max) * hh);
    out += rect(x + i * (bw + gap), y + hh - bh, bw, bh, i === 11 ? t.accent : t.heat[2], { r: 2 });
  });
  return out + text(x, y + h + 12, d.months[0].label, { size: 11.5, fill: t.faint }) + text(x + w, y + h + 12, d.months[11].label, { size: 11.5, fill: t.faint, anchor: 'end' });
}

// Contributions by weekday, the busiest day in the accent colour.
function weekdayBars(t, x, y, w, h, d) {
  const max = Math.max(1, ...d.weekdays), top = d.weekdays.indexOf(max);
  const gap = 5, bw = (w - gap * 6) / 7, hh = h - 4;
  let out = '';
  d.weekdays.forEach((n, i) => {
    const bh = Math.max(3, (n / max) * hh), bx = x + i * (bw + gap);
    out += rect(bx, y + hh - bh, bw, bh, i === top ? t.accent : t.heat[2], { r: 2 })
      + text(bx + bw / 2, y + h + 12, 'MTWTFSS'[i], { size: 11, fill: t.faint, anchor: 'middle' });
  });
  return out;
}

// One bar per day of the longest streak.
function streakBars(t, x, y, w, h, d) {
  const days = d.streakDays;
  if (!days.length) return '';
  const max = Math.max(1, ...days.map((x) => x.count)), gap = days.length > 60 ? 1 : 2;
  const bw = (w - gap * (days.length - 1)) / days.length, hh = h - 4;
  let out = '';
  days.forEach((day, i) => {
    const bh = Math.max(2, (day.count / max) * hh);
    out += rect(x + i * (bw + gap), y + hh - bh, bw, bh, t.heat[2], { r: Math.min(1.5, bw / 2) });
  });
  return out + text(x, y + h + 12, dayLabel(days[0].date), { size: 11.5, fill: t.faint }) + text(x + w, y + h + 12, dayLabel(days.at(-1).date), { size: 11.5, fill: t.faint, anchor: 'end' });
}

function yearBars(t, x, y, w, h, d) {
  const n = d.perYear.length, max = Math.max(1, ...d.perYear.map((p) => p.count));
  const gap = 6, bw = (w - gap * (n - 1)) / n, hh = h - 4;
  let out = '';
  d.perYear.forEach((p, i) => {
    const bh = Math.max(3, (p.count / max) * hh), bx = x + i * (bw + gap);
    out += rect(bx, y + hh - bh, bw, bh, i === n - 1 ? t.accent : t.heat[2], { r: 2 })
      + text(bx + bw / 2, y + h + 12, `’${String(p.year).slice(2)}`, { size: 11, fill: t.faint, anchor: 'middle' });
  });
  return out;
}

// A small rounded label. tone: accent (an employer), live (a shipped product), neutral.
function tag(t, xRight, y, label, tone) {
  const w = tw(label, 11.5, 600) + (tone === 'live' ? 26 : 16);
  const [bg, fg] = tone === 'accent' ? [t.accentSoft, t.accent] : tone === 'live' ? [t.okSoft, t.ok] : [t.subtle, t.muted];
  const dot = tone === 'live' ? `<circle cx="${r1(xRight - w + 11)}" cy="${y + 11}" r="3" fill="${fg}"/>` : '';
  return { w, svg: rect(xRight - w, y, w, 22, bg, { r: 11 }) + dot + text(xRight - w / 2 + (tone === 'live' ? 5 : 0), y + 15, label, { size: 11.5, weight: 600, fill: fg, anchor: 'middle' }) };
}

// A joined grid of cards: name, tags on the right, a paragraph, then a footer line with an icon
// straight under it. A row is as tall as its tallest card.
function cardGrid(t, phone, title, items) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const cols = phone ? 1 : 2, cw = W / cols, ip = phone ? 16 : P;
  const ts = 14, lh = 20, fs = 12.5, fl = 18;
  const laid = items.map((it) => ({
    ...it,
    lines: wrap(it.text, cw - ip * 2, ts, 400),
    footLines: wrap(it.foot, cw - ip * 2 - 22, fs, 400),
  }));
  // Name baseline 33, text from 58, footer 14 below the last text line, 18 under the last footer line.
  const heightOf = (it) => 58 + (it.lines.length - 1) * lh + 14 + 13 + (it.footLines.length - 1) * fl + 18;
  const rows = [];
  for (let i = 0, y = TITLE_H; i < laid.length; i += cols) {
    const h = Math.max(...laid.slice(i, i + cols).map(heightOf));
    rows.push({ y, h, items: laid.slice(i, i + cols) });
    y += h;
  }
  let body = sectionTitle(t, W, title) + gridFrame(t, W, rows, cols);
  for (const { y, items: row } of rows) {
    row.forEach((it, j) => {
      const x = j * cw;
      body += text(x + ip, y + 33, it.name, { size: 16.5, weight: 700, fill: t.fg });
      let right = x + cw - ip;
      for (const [label, tone] of it.tags) { const g = tag(t, right, y + 16, label, tone); body += g.svg; right -= g.w + 6; }
      it.lines.forEach((line, k) => { body += text(x + ip, y + 58 + k * lh, line, { size: ts, fill: t.muted }); });
      const fy = y + 58 + (it.lines.length - 1) * lh + 14;
      body += (it.dot ? `<circle cx="${r1(x + ip + 7)}" cy="${r1(fy + 9)}" r="5" fill="${it.dot}"/>` : icon(it.icon, x + ip, fy + 1.5, 15, t.faint));
      it.footLines.forEach((line, k) => { body += text(x + ip + 22, fy + 13 + k * fl, line, { size: fs, fill: t.faint }); });
    });
  }
  const last = rows.at(-1);
  const alt = `${title}: ${items.map((it) => `${it.name}: ${it.text} ${it.foot}.`).join(' ')}`;
  return svg(W, Math.ceil(last.y + last.h + 1), alt, body);
}

function projects(t, phone) {
  return cardGrid(t, phone, 'Featured work', PROJECTS.map((p) => ({
    name: p.name, text: p.text, icon: 'layers', foot: p.stack.join(' · '),
    tags: [...(p.status ? [[p.status, 'live']] : []), [p.org, p.org === 'Client' ? 'neutral' : 'accent']],
  })));
}

function openSource(t, phone) {
  return cardGrid(t, phone, 'Open source', OPEN_SOURCE.map((o) => ({
    name: o.name, text: o.text, dot: `#${o.lang[1]}`, foot: `${o.lang[0]} · github.com/${o.repo}`, tags: [],
  })));
}

function about(t, phone) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const cols = phone ? 1 : 2, cw = W / cols, ip = phone ? 16 : 18;
  const box = 32, ts = 13.5, lh = 20;
  const laid = ABOUT.map(([ic, title, body]) => ({ ic, title, lines: wrap(body, cw - ip * 2, ts, 400) }));
  const rows = [];
  for (let i = 0, y = TITLE_H; i < laid.length; i += cols) {
    const row = laid.slice(i, i + cols);
    // Title row, then the text 24 below the icon, then the same padding as the top.
    const h = ip + box + 24 + (Math.max(...row.map((it) => it.lines.length)) - 1) * lh + ip - 2;
    rows.push({ y, h, items: row });
    y += h;
  }
  let out = sectionTitle(t, W, 'About me') + gridFrame(t, W, rows, cols);
  for (const { y, items: row } of rows) {
    row.forEach((it, j) => {
      const x = j * cw;
      out += rect(x + ip, y + ip, box, box, t.accentSoft, { r: 8 }) + icon(it.ic, x + ip + 8, y + ip + 8, 16, t.accent)
        + text(x + ip + box + 12, y + ip + box / 2 + 5.5, it.title, { size: 15.5, weight: 700, fill: t.fg });
      it.lines.forEach((line, k) => { out += text(x + ip, y + ip + box + 24 + k * lh, line, { size: ts, fill: t.muted }); });
    });
  }
  const last = rows.at(-1);
  return svg(W, Math.ceil(last.y + last.h + 1), `About me: ${ABOUT.map(([, title, body]) => `${title}: ${body}`).join(' ')}`, out);
}

function experience(t, phone) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const ip = phone ? 16 : P, mark = 44, ts = 14, lh = 21;
  const tx = ip + mark + 14, bx = phone ? ip + 14 : tx + 14, maxW = W - bx - ip;
  let inner = '', y = TITLE_H;
  const rows = [];
  for (const e of EXPERIENCE) {
    inner += rect(ip, y + ip, mark, mark, t.accentSoft, { r: 10 })
      + text(ip + mark / 2, y + ip + mark / 2 + 5.5, e.mark, { size: 15, weight: 700, fill: t.accent, anchor: 'middle' })
      + text(tx, y + ip + 18, e.org, { size: 17, weight: 700, fill: t.fg });
    if (phone) inner += text(tx, y + ip + 39, `${e.role} · ${e.dates}`, { size: 13, fill: t.muted });
    else inner += text(tx, y + ip + 39, e.role, { size: 14, fill: t.muted }) + text(W - ip, y + ip + 18, e.dates, { size: 13, fill: t.faint, anchor: 'end' });
    let py = y + ip + mark + 22;
    for (const point of e.points) {
      const lines = richWrap(point, maxW, ts);
      inner += `<circle cx="${r1(bx - 11)}" cy="${r1(py - 4.5)}" r="2.5" fill="${t.faint}"/>`;
      lines.forEach((line, k) => { inner += richLine(bx, py + k * lh, line, ts, t.muted, t.fg); });
      py += lines.length * lh + 6;
    }
    const h = py - y + ip - 20;
    rows.push({ y, h });
    y += h;
  }
  const body = sectionTitle(t, W, 'Experience') + gridFrame(t, W, rows, 1) + inner;
  const alt = `Experience: ${EXPERIENCE.map((e) => `${e.role} at ${e.org}, ${e.dates}: ${e.points.map(plain).join('; ')}.`).join(' ')}`;
  return svg(W, Math.ceil(y + 1), alt, body);
}

// An outlined pill with the logo in the muted text colour, so the section reads as one calm block.
function chip(t, x, y, [name, mark]) {
  const h = 28, ls = 14, size = 13;
  const w = Math.ceil(10 + ls + 7 + tw(name, size, 500) + 12);
  const logoSvg = mark.startsWith('icon:') ? icon(mark.slice(5), x + 10, y + (h - ls) / 2, ls, t.muted) : logo(mark, x + 10, y + (h - ls) / 2, ls, t.muted);
  return { w, h, svg: rect(x + 0.5, y + 0.5, w - 1, h - 1, 'none', { r: h / 2, stroke: t.border }) + logoSvg + text(x + 10 + ls + 7, y + h / 2 + 4.7, name, { size, weight: 500, fill: t.fg }) };
}

// One row per group: its name on the left (above the pills on a phone), then the pills.
function stack(t, phone) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const ip = phone ? 16 : P, pad = 14, gap = 8, ch = 28, labelW = 150;
  const x0 = phone ? ip : ip + labelW, maxX = W - ip;
  const total = STACK.reduce((n, g) => n + g.items.length, 0);
  let inner = '', y = TITLE_H;
  STACK.forEach((group, gi) => {
    if (gi) inner += `<path d="M1 ${y + 0.5}H${W - 1}" stroke="${t.border}"/>`;
    inner += text(ip, y + pad + ch / 2 + 4.8, group.title, { size: 13.5, weight: 500, fill: t.muted });
    let x = x0, rowY = phone ? y + pad + ch + 2 : y + pad;
    for (const item of group.items) {
      const c = chip(t, 0, 0, item);
      if (x + c.w > maxX && x > x0) { x = x0; rowY += ch + gap; }
      inner += chip(t, x, rowY, item).svg;
      x += c.w + gap;
    }
    y = rowY + ch + pad;
  });
  const body = sectionTitle(t, W, 'Tech stack', `${total} tools`) + card(t, 0, TITLE_H, W, y - TITLE_H) + inner;
  const alt = `Tech stack: ${STACK.map((g) => `${g.title} (${g.blurb}): ${g.items.map((i) => i[0]).join(', ')}.`).join(' ')}`;
  return svg(W, Math.ceil(y + 1), alt, body);
}

// The last 30 days, one bar a day, with the daily average as a dashed line.
function recent(t, phone, d) {
  const W = WIDTH[phone ? 'phone' : 'desktop'];
  const days = d.recent, total = days.reduce((s, x) => s + x.count, 0), avg = total / days.length;
  const max = Math.max(1, ...days.map((x) => x.count));
  const ip = phone ? 16 : P, top = TITLE_H, ch = phone ? 150 : 180;
  const cx = ip, cy = top + 30, cw = W - ip * 2, chartH = ch - 30 - 36;
  const gap = phone ? 3 : 5, bw = (cw - gap * (days.length - 1)) / days.length;
  const views = d.views == null ? [] : [`${fmt(d.views)} profile ${d.views === 1 ? 'view' : 'views'}`];
  const note = [...views, `${fmt(total)} contributions`, ...(phone && views.length ? [] : [`${r1(avg)} a day`])].join(' · ');
  let body = sectionTitle(t, W, 'Last 30 days', note) + card(t, 0, top, W, ch);
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a));
  days.forEach((day, i) => {
    const bh = day.count ? Math.max(3, (day.count / max) * chartH) : 2;
    const bx = cx + i * (bw + gap);
    body += rect(bx, cy + chartH - bh, bw, bh, day.count ? (day === busiest ? t.accent : t.heat[2]) : t.track, { r: 2 });
    if (day === busiest) body += text(bx + bw / 2, cy + chartH - bh - 6, fmt(day.count), { size: 11.5, weight: 600, fill: t.accent, anchor: 'middle' });
    if ((i % 7 === 0 && i < days.length - 4) || i === days.length - 1) {
      const label = i === days.length - 1 ? 'Today' : dayLabel(day.date);
      const anchor = i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle';
      body += text(anchor === 'start' ? bx : anchor === 'end' ? bx + bw : bx + bw / 2, cy + chartH + 20, label, { size: 11.5, fill: t.faint, anchor });
    }
  });
  const ay = cy + chartH - (avg / max) * chartH;
  if (avg > 0) body += `<path d="M${cx} ${r1(ay)}H${cx + cw}" stroke="${t.muted}" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>`;
  const viewsAlt = d.views == null ? '' : ` ${fmt(d.views)} profile views in all.`;
  return svg(W, top + ch + 1, `${fmt(total)} contributions in the last 30 days, ${r1(avg)} a day on average.${viewsAlt}`, body);
}

// ─── Output ─────────────────────────────────────────────────────────────────

const FILES = {};
// Writes the four variants of a panel and returns a <picture> that picks between them.
// The file name carries a hash of its content, so GitHub's image cache never shows an old one.
function picture(name, draw, { width = '100%', alt, phone = true }) {
  const src = {};
  for (const theme of ['light', 'dark']) for (const p of phone ? [false, true] : [false]) {
    const body = draw(THEMES[theme], p);
    const hash = createHash('sha1').update(body).digest('hex').slice(0, 8);
    const file = `${name}-${p ? 'phone-' : ''}${theme}.${hash}.svg`;
    FILES[file] = body;
    src[`${p ? 'phone-' : ''}${theme}`] = `assets/${file}`;
  }
  const narrow = '(max-width: 600px)';
  const sources = (phone ? [[`(prefers-color-scheme: dark) and ${narrow}`, src['phone-dark']], [narrow, src['phone-light']]] : [])
    .concat([['(prefers-color-scheme: dark)', src.dark]])
    .map(([media, s]) => `<source media="${media}" srcset="${s}">`).join('');
  return `<picture>${sources}<img src="${src.light}" width="${width}" alt="${esc(alt)}"></picture>`;
}

const altOf = (svgText) => svgText.match(/aria-label="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const pct = (share) => `${r1(share * 1000) / 10}%`;

async function main() {
  const d = await fetchData();
  const panel = (name, draw) => picture(name, draw, { alt: altOf(draw(THEMES.light, false)) });

  const header = `<a href="${LINKS[0].href}">${picture('brand', brand, { width: pct(NAME_SHARE), alt: `${NAME}, ${ROLE}` })}</a>`
    + LINKS.map((l, i) => `<a href="${l.href}">${picture(`pill-${l.key}`, (t, p) => pill(t, l, p, i === 0), { width: pct(l.share), alt: l.label })}</a>`).join('');
  const more = [...LINKS.map((l) => [l.key === 'site' ? 'Portfolio' : l.label, l.href]), ...MORE_LINKS]
    .map(([label, href]) => `<a href="${href}">${label}</a>`).join(' · ');

  const readme = [
    '<!-- Generated by scripts/build.mjs and redrawn every night. Edit the script, not this file. -->',
    '',
    '<div>',
    header,
    '<br><br>',
    panel('hero', hero),
    '<br><br>',
    panel('stats', (t, p) => stats(t, p, d)),
    '<br><br>',
    panel('about', about),
    '<br><br>',
    panel('experience', experience),
    '<br><br>',
    panel('projects', projects),
    `<sub>${PRODUCT_LINKS.map(([name, href]) => `<a href="${href}">${name}</a>`).join(' · ')}</sub>`,
    '<br><br>',
    panel('open-source', openSource),
    `<sub>${OPEN_SOURCE.map((o) => `<a href="https://github.com/${o.repo}">${o.name}</a>`).join(' · ')}</sub>`,
    '<br><br>',
    panel('stack', stack),
    '<br><br>',
    panel('recent', (t, p) => recent(t, p, d)),
    '<br>',
    `<sub>${more} · Numbers redrawn every night by a GitHub Action.</sub><img src="${VIEWS_COUNTER}" width="1" height="1" alt="">`,
    '</div>',
    '',
  ].join('\n');

  mkdirSync(ASSETS, { recursive: true });
  for (const f of readdirSync(ASSETS)) if (f.endsWith('.svg') && !FILES[f]) rmSync(join(ASSETS, f));
  for (const [f, body] of Object.entries(FILES)) writeFileSync(join(ASSETS, f), body);
  writeFileSync(join(ROOT, 'README.md'), readme);
  console.log(`README.md and ${Object.keys(FILES).length} SVGs written: ${fmt(d.yearTotal)} contributions in the last year, active on ${d.activeDays} of ${d.totalDays} days, longest streak ${d.longest.len}.`);
}

await main();
