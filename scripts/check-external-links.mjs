#!/usr/bin/env node
// فحص الروابط الخارجية في صفحات الموقع (بلا اعتماديات: Node 18+).
// الاستخدام: node scripts/check-external-links.mjs [--dir=.] [--strict]
//  - معطوب  : 404/410 أو فشل DNS/اتصال أو انتهاء المهلة → يفشل الفحص.
//  - غير مؤكد: 401/403/429/999 (حماية ضد الروبوتات) أو 5xx → تحذير فقط، ويفشل مع --strict.
// الجزء بعد # (مثل #page=58) لا يُرسل للخادم، فلا يتحقق الفحص من رقم الصفحة داخل ملف PDF.
import { readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const dir = (args.find((a) => a.startsWith('--dir=')) || '--dir=.').slice(6);
const strict = args.includes('--strict');
const SKIP_DIRS = new Set(['node_modules', '.git', 'tests', 'test-results', 'playwright-report', 'scripts']);
const OWN_HOSTS = /(^|\.)radioactive-source-search-course\.(pages\.dev|github\.io)$|^localhost$|^127\.0\.0\.1$/;

function htmlFiles(d) {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (SKIP_DIRS.has(e.name) ? [] : htmlFiles(join(d, e.name)))
      : e.name.endsWith('.html') ? [join(d, e.name)] : []);
}

// رابط → الصفحات التي ورد فيها
const found = new Map();
for (const f of htmlFiles(dir)) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/href\s*=\s*["'](https?:\/\/[^"'#\s]+)(?:#[^"']*)?["']/gi)) {
    let u;
    try { u = new URL(m[1].replace(/&amp;/g, '&')); } catch { continue; }
    if (OWN_HOSTS.test(u.hostname)) continue;
    const key = u.href;
    if (!found.has(key)) found.set(key, new Set());
    found.get(key).add(f);
  }
}

const UA = 'Mozilla/5.0 (compatible; course-link-check/1.0)';
async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': UA, accept: '*/*', ...(method === 'GET' ? { range: 'bytes=0-0' } : {}) } });
      clearTimeout(t);
      if (r.status < 400) return { status: r.status };
      if (method === 'HEAD' && ![404, 410].includes(r.status)) continue; // بعض الخوادم ترفض HEAD
      return { status: r.status };
    } catch (e) {
      clearTimeout(t);
      if (method === 'GET') return { error: e.cause?.code || e.name || String(e) };
    }
  }
}

const results = [];
const queue = [...found.keys()];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const url = queue.shift();
    const r = await probe(url);
    let level = 'ok';
    if (r.error) level = 'broken';
    else if ([404, 410].includes(r.status)) level = 'broken';
    else if (r.status >= 400) level = 'unsure';
    results.push({ url, level, detail: r.error || r.status, pages: [...found.get(url)] });
  }
}));

results.sort((a, b) => a.level.localeCompare(b.level) || a.url.localeCompare(b.url));
const bad = results.filter((r) => r.level !== 'ok');
const lines = [`## فحص الروابط الخارجية`, `فُحص ${results.length} رابطًا: ${results.filter((r) => r.level === 'ok').length} سليم، ${results.filter((r) => r.level === 'unsure').length} غير مؤكد، ${results.filter((r) => r.level === 'broken').length} معطوب.`, ''];
for (const r of bad) {
  lines.push(`- ${r.level === 'broken' ? '❌ معطوب' : '⚠️ غير مؤكد'} (${r.detail}) ${r.url}`);
  lines.push(`  - ورد في: ${r.pages.join('، ')}`);
}
lines.push('', 'ملاحظة: لا يتحقق الفحص من رقم الصفحة بعد #page= داخل ملفات PDF.');
const report = lines.join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');

const broken = results.some((r) => r.level === 'broken');
const unsure = results.some((r) => r.level === 'unsure');
process.exit(broken || (strict && unsure) ? 1 : 0);
