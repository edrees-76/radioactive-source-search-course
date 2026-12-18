// الفهرس مواكب للصفحات، وكل رابط فيه يشير إلى صفحة وقسم موجودَين.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const { pageFile } = require('./helpers/site');
const win = {};
for (const f of ['search-index.js', 'glossary-tips-data.js']) new Function('window', fs.readFileSync(path.join(ROOT, 'assets/js/' + f), 'utf8'))(win);

test('الفهرس محدّث (node scripts/build-search-index.mjs --check)', () => {
  execFileSync('node', ['scripts/build-search-index.mjs', '--check'], { cwd: ROOT });
});

test('كل مدخل يشير إلى صفحة وقسم موجودَين', () => {
  const cache = {};
  for (const e of win.SEARCH_INDEX) {
    const html = cache[e.p] || (cache[e.p] = fs.readFileSync(path.join(ROOT, pageFile(e.p)), 'utf8'));
    if (e.a) expect(html.includes(`id="${e.a}"`), `${e.p}#${e.a}`).toBe(true);
    expect(e.t.length, e.p).toBeGreaterThan(0);
  }
});

test('الفهرس يغطي الدروس الخمسة والقاموس وفيه أحد عشر مصطلحًا للتلميحات', () => {
  const pages = new Set(win.SEARCH_INDEX.map((e) => e.p));
  for (const p of ['lessons/01', 'lessons/02', 'lessons/03', 'lessons/04', 'lessons/05', 'glossary', 'references']) expect(pages.has(p), p).toBe(true);
  expect(win.GL_TIPS).toHaveLength(11);
});
