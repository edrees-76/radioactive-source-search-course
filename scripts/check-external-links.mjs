#!/usr/bin/env node
// فحص الروابط الخارجية في صفحات الموقع (بلا اعتماديات: Node 18+).
// الاستخدام: node scripts/check-external-links.mjs [--dir=.] [--strict]
//  - خطأ HTTP مؤكد: 404/410 من GET → يفشل الفحص.
//  - عطل اتصال    : فشل DNS/اتصال/إعادة ضبط/انتهاء المهلة دون دليل HTTP من GET → يفشل الفحص.
//  - غير مؤكد/غير محسوم: 401/403/429/999 أو 5xx، أو 404/410 من HEAD وحده مع تعذّر GET → تحذير فقط، ويفشل مع --strict.
// الجزء بعد # (مثل #page=58) لا يُرسل للخادم، فلا يتحقق الفحص من رقم الصفحة داخل ملف PDF.
import { readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const dir = (args.find((a) => a.startsWith('--dir=')) || '--dir=.').slice(6);
const strict = args.includes('--strict');
const SKIP_DIRS = new Set(['node_modules', '.git', 'tests', 'test-results', 'playwright-report', 'scripts']);
const OWN_HOSTS = /(^|\.)(radioactive-source-search-course\.(pages\.dev|github\.io)|edrees-76\.github\.io)$|^localhost$|^127\.0\.0\.1$/;

function htmlFiles(d) {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (SKIP_DIRS.has(e.name) ? [] : htmlFiles(join(d, e.name)))
      : e.name.endsWith('.html') ? [join(d, e.name)] : []);
}

const UA = 'Mozilla/5.0 (compatible; course-link-check/1.0)';

export async function probe(url) {
  const attempts = [
    { label: 'HEAD', method: 'HEAD', headers: { 'user-agent': UA, accept: '*/*' } },
    { label: 'GET(range)', method: 'GET', headers: { 'user-agent': UA, accept: '*/*', range: 'bytes=0-0' } },
    { label: 'GET', method: 'GET', headers: { 'user-agent': UA, accept: '*/*' } }
  ];
  const history = [];
  for (const { label, method, headers } of attempts) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: ctrl.signal, headers });
      clearTimeout(t);
      await r.body?.cancel().catch(() => {});
      history.push({ label, method, status: r.status });
      if (r.status < 400) return { level: 'ok', status: r.status, history };
    } catch (e) {
      clearTimeout(t);
      history.push({ label, method, error: e.cause?.code || e.name || String(e) });
    }
  }
  return classify(history);
}

export function classify(history) {
  const detail = history.map((h) => `${h.label}: ${h.error || h.status}`).join('، ');
  const getHttpBad = history.find((h) => h.method === 'GET' && [404, 410].includes(h.status));
  if (getHttpBad) return { level: 'http', detail, history };

  const headHttpBad = history.find((h) => h.method === 'HEAD' && [404, 410].includes(h.status));
  const getStatuses = history.filter((h) => h.method === 'GET' && typeof h.status === 'number');
  if (headHttpBad && getStatuses.length === 0) return { level: 'unsure', detail, history };

  const anyHttp = history.filter((h) => typeof h.status === 'number');
  if (anyHttp.length > 0 && history.every((h) => h.status === undefined || h.status >= 400)) {
    const lastStatus = anyHttp[anyHttp.length - 1].status;
    if (![404, 410].includes(lastStatus)) return { level: 'unsure', detail, history };
    return { level: 'http', detail, history };
  }

  return { level: 'conn', detail, history };
}

if (process.argv[1] && (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('check-external-links.mjs'))) {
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

  const results = [];
  const queue = [...found.keys()];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      const r = await probe(url);
      results.push({ url, level: r.level, detail: r.detail || r.status, pages: [...found.get(url)] });
    }
  }));

  results.sort((a, b) => a.level.localeCompare(b.level) || a.url.localeCompare(b.url));
  const httpBad = results.filter((r) => r.level === 'http');
  const connBad = results.filter((r) => r.level === 'conn');
  const unsureList = results.filter((r) => r.level === 'unsure');
  const okCount = results.filter((r) => r.level === 'ok').length;
  const lines = [
    `## فحص الروابط الخارجية`,
    `فُحص ${results.length} رابطًا: ${okCount} سليم، ${unsureList.length} غير محسوم، ${httpBad.length} خطأ HTTP مؤكد، ${connBad.length} عطل اتصال.`,
    ''
  ];
  for (const r of [...httpBad, ...connBad, ...unsureList]) {
    const label = r.level === 'http' ? '❌ خطأ HTTP مؤكد' : r.level === 'conn' ? '❌ عطل اتصال' : '⚠️ غير محسوم';
    lines.push(`- ${label} (${r.detail}) ${r.url}`);
    lines.push(`  - ورد في: ${r.pages.join('، ')}`);
  }
  lines.push('', 'ملاحظة: لا يتحقق الفحص من رقم الصفحة بعد #page= داخل ملفات PDF.');
  const report = lines.join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');

  process.exit(httpBad.length > 0 || connBad.length > 0 || (strict && unsureList.length > 0) ? 1 : 0);
}
