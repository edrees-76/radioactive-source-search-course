// دليل الاستخدام المطبوع لا يتغيّر مع الموقع من تلقاء نفسه.
// يفشل هذا الفحص إذا تغيّر اسم زر أو عدد في الموقع وبقي قديمًا في scripts/user-guide.html،
// أو تغيّر عدد صفحات الدليل دون إعادة بناء ملف PDF (node scripts/build-user-guide.mjs).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const list = (dir, ext) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f));
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const guide = read('scripts/user-guide.html');

test('كل زر أو قسم يذكره الدليل موجود في الموقع بالاسم نفسه', () => {
  // المساعدة والفهرس يذكران أسماء الأزرار أيضًا، فوجود الاسم فيهما ليس دليلًا على وجود الزر
  const pages = [...list('.', '.html'), ...list('lessons', '.html')].filter((f) => f !== 'help.html');
  const scripts = list('assets/js', '.js').filter((f) => !f.endsWith('search-index.js'));
  const site = [...pages.map((f) => plain(read(f))), ...scripts.map(read)].join('\n');
  const names = [...new Set([...guide.matchAll(/<b>«(.+?)»/g)].map((m) => plain(m[1])))];
  expect(names.length).toBeGreaterThan(25);
  expect(names.filter((n) => !site.includes(n))).toEqual([]);
});

test('الأعداد في الدليل مطابقة للموقع ولملف PDF', () => {
  const sheets = guide.match(/<section class="page/g).length;
  const pdf = fs.readFileSync(path.join(ROOT, 'assets/docs/user-guide.pdf'), 'latin1');
  expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(sheets);
  expect(plain(read('help.html'))).toContain(`من ${sheets} صفحة`);

  const glossary = read('glossary.html');
  const terms = glossary.match(/\sdata-gl-card[\s>]/g).length;
  const groups = glossary.match(/\sdata-gl-pair[\s>]/g).length;
  expect(plain(guide)).toContain(`${terms} مصطلحًا في ${groups} مجموعات`);

  const pass = read('assets/js/quiz.js').match(/PASS_MARK = (\d+)/)[1];
  expect(plain(guide)).toContain(`حدّ الاجتياز ${pass} من 10`);
});
