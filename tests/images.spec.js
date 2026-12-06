// كل صورة في الصفحات لها نص بديل مفيد، وكل رسم مولَّد بالذكاء الاصطناعي عليه وسم يوضّح ذلك.
// فحص ساكن (بلا متصفح): يقرأ ملفات HTML مباشرة.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PAGES = ['index.html', 'home.html', 'glossary.html', 'help.html', 'quiz.html', 'references.html']
  .concat(fs.readdirSync(path.join(ROOT, 'lessons')).filter((f) => f.endsWith('.html')).map((f) => 'lessons/' + f));

// صور أي رسم جديد مولَّد بالذكاء الاصطناعي يُضاف هنا ليُفرض عليه الوسم
const AI_GENERATED = [
  'lesson-01-exposure-vs-contamination.webp',
  'lesson-02-two-classifications.webp',
  'lesson-03-roles-around-plan.webp',
  'lesson-04-after-search-flow.webp',
];
const MIN_ALT = 12;

// الصور داخل <figure> محتوى تعليمي ويلزمها نص بديل مفيد؛ أما alt="" خارجها (شعارات بجانب نص، زخرفة) فمقبول
function imgs(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => ({
    tag: m[0],
    inFigure: html.lastIndexOf('<figure', m.index) > html.lastIndexOf('</figure>', m.index),
  }));
}
const attr = (tag, name) => {
  const m = tag.match(new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')', 'i'));
  return m ? (m[2] ?? m[3]) : null;
};

for (const page of PAGES) {
  test(`${page}: نص بديل لكل صورة وأبعاد معلنة`, () => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const problems = [];
    for (const { tag, inFigure } of imgs(html)) {
      const src = attr(tag, 'src') || '(بلا src)';
      const alt = attr(tag, 'alt');
      if (alt === null) problems.push(`${src}: بلا alt`);
      else if (alt.trim() === '' && inFigure) problems.push(`${src}: صورة محتوى داخل figure بنص بديل فارغ`);
      else if (alt.trim() !== '' && alt.trim().length < MIN_ALT) problems.push(`${src}: نص بديل قصير («${alt}»)`);
      if (!/\swidth\s*=/.test(tag) || !/\sheight\s*=/.test(tag)) problems.push(`${src}: بلا width/height (يسبّب قفزة في التخطيط)`);
    }
    expect(problems).toEqual([]);
  });
}

test('كل رسم مولَّد بالذكاء الاصطناعي عليه وسم المصدر', () => {
  const missing = [];
  for (const file of AI_GENERATED) {
    const users = PAGES.filter((p) => fs.readFileSync(path.join(ROOT, p), 'utf8').includes(file));
    if (users.length === 0) { missing.push(`${file}: غير مستخدم في أي صفحة`); continue; }
    for (const p of users) {
      const html = fs.readFileSync(path.join(ROOT, p), 'utf8');
      const i = html.indexOf(file);
      const end = html.indexOf('</figure>', i);
      const block = html.slice(i, end);
      if (!/مولَّد بالذكاء الاصطناعي/.test(block)) missing.push(`${p}: ${file} بلا وسم «مولَّد بالذكاء الاصطناعي»`);
    }
  }
  expect(missing).toEqual([]);
});

test('كل ملف webp في مجلد الدروس مستخدم في صفحة (لا صور يتيمة)', () => {
  const dir = path.join(ROOT, 'assets/img/lessons');
  const all = PAGES.map((p) => fs.readFileSync(path.join(ROOT, p), 'utf8')).join('\n');
  const orphans = fs.readdirSync(dir).filter((f) => /\.(webp|png|jpe?g|svg)$/i.test(f) && !all.includes(f));
  expect(orphans).toEqual([]);
});
