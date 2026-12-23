// يجمع ملفات الأنماط المصدرية (assets/css-src/) في ملفات قليلة تربطها الصفحات (assets/css/).
// السبب: كانت كل صفحة تحمّل 9–11 ملف CSS، والمتصفح لا يرسم شيئًا قبل وصولها كلها.
// الآن: core.css مشترك بين الصفحات (يُخزَّن مرة)، وملف صغير لما يأتي بعده في كل صفحة.
// الترتيب داخل كل حزمة هو ترتيب الربط القديم نفسه، فلا يتغيّر تتابع الأنماط (cascade).
// المجلدان في العمق نفسه، فمسارات url("../fonts/…") و'../img/…' تبقى صحيحة.
//
// الاستعمال: node scripts/build-css.mjs          (يكتب الحزم)
//           node scripts/build-css.mjs --check  (يفشل إذا كانت حزمة قديمة أو ناقصة أو زائدة)
// عدّل الأنماط في assets/css-src/ فقط، ثم شغّل الأمر.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets/css-src');
const OUT = path.join(ROOT, 'assets/css');

const CORE = ['base', 'layout', 'components', 'pages', 'lesson-widgets', 'quiz-glossary', 'effects', 'media', 'dark'];

// اسم الحزمة ← ملفاتها المصدرية بالترتيب. الصفحة تربط core.css ثم حزمة واحدة من «extra-…»،
// أو mind-map-all.css وحده (خريطة الدورة لا تحمّل lesson-widgets).
export const BUNDLES = {
  'core.css': CORE,
  'extra.css': ['viewer-3d'],
  'extra-entrance.css': ['entrance'],
  'extra-home.css': ['home'],
  'extra-train.css': ['viewer-3d', 'train'],
  'extra-zoom.css': ['image-zoom', 'viewer-3d'],
  'extra-lesson.css': ['image-zoom', 'viewer-3d', 'train', 'lesson'],
  'extra-pocket.css': ['viewer-3d', 'pocket'],
  'extra-lab.css': ['viewer-3d', 'lab'],
  'mind-map-all.css': ['base', 'layout', 'components', 'pages', 'quiz-glossary', 'effects', 'media', 'mind-map', 'dark'],
};

// ضغط محافظ: يحذف التعليقات والمسافات الزائدة فقط، ولا يمسّ ما داخل النصوص المقتبسة.
// لا يحذف المسافات حول + و- و~ ولا قبل «:» (تبقى calc() والمحدِّدات مثل «.a :is()» كما هي)؛
// المسافة بعد «:» لا معنى لها في CSS فتُحذف.
export function minify(css) {
  let out = '';
  let i = 0;
  const n = css.length;
  while (i < n) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
      out += ' ';
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && css[j] !== c) j += css[j] === '\\' ? 2 : 1;
      out += css.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (/\s/.test(c)) {
      while (i < n && /\s/.test(css[i])) i++;
      out += ' ';
      continue;
    }
    out += c;
    i++;
  }
  // حذف المسافات حول { } ; , > خارج النصوص: النصوص لا تحتوي مسافات مكررة بعد هذه المرحلة إلا كما هي،
  // لذا نعالج الأجزاء بين علامات الاقتباس فقط.
  return out
    .split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/)
    .map((part, k) => (k % 2 ? part : part
      .replace(/ *([{};,>]) */g, '$1')
      .replace(/: /g, ':')
      .replace(/;}/g, '}')))
    .join('')
    .trim() + '\n';
}

function build(files) {
  const parts = files.map((name) => {
    const text = fs.readFileSync(path.join(SRC, name + '.css'), 'utf8').replace(/\r\n/g, '\n');
    return minify(text);
  });
  return `/* مولَّد بـ node scripts/build-css.mjs ومضغوط — لا تعدّله؛ عدّل assets/css-src/ ثم أعد التوليد. */\n${parts.join('')}`;
}

const check = process.argv.includes('--check');
const stale = [];
const wanted = new Set(Object.keys(BUNDLES));
for (const [name, files] of Object.entries(BUNDLES)) {
  const out = path.join(OUT, name);
  const text = build(files);
  if (check) {
    if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== text) stale.push(name);
  } else {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(out, text);
  }
}
const extra = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((f) => !wanted.has(f)) : [];
if (check) {
  if (stale.length || extra.length) {
    if (stale.length) console.error('حزم CSS قديمة أو ناقصة: ' + stale.join('، '));
    if (extra.length) console.error('ملفات في assets/css ليست حزمًا معرَّفة (ضع المصادر في assets/css-src): ' + extra.join('، '));
    console.error('شغّل: node scripts/build-css.mjs');
    process.exit(1);
  }
  console.log('حزم CSS محدّثة');
} else {
  for (const f of extra) console.warn('تنبيه: ملف زائد في assets/css: ' + f);
  console.log('كُتبت ' + wanted.size + ' حزم في assets/css');
}
