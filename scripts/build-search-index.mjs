// يبني assets/js/search-index.js من صفحات الموقع: أقسام الدروس وبطاقات القاموس والمراجع وغيرها.
// التشغيل:  node scripts/build-search-index.mjs          (يكتب الملف)
//           node scripts/build-search-index.mjs --check  (يفشل إذا كان الملف قديمًا)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/js/search-index.js');
const OUT_TIPS = path.join(ROOT, 'assets/js/glossary-tips-data.js');

const PAGES = [
  { file: 'lessons/01.html', group: 'الدرس 1' },
  { file: 'lessons/02.html', group: 'الدرس 2' },
  { file: 'lessons/03.html', group: 'الدرس 3' },
  { file: 'lessons/04.html', group: 'الدرس 4' },
  { file: 'lessons/05.html', group: 'الدرس 5' },
  { file: 'glossary.html', group: 'القاموس', glossary: true },
  { file: 'references.html', group: 'المراجع' },
  { file: 'help.html', group: 'المساعدة' },
  { file: 'tools.html', group: 'المعمل' },
  { file: 'pocket.html', group: 'بطاقة الجيب' },
  { file: 'scenarios.html', group: 'التدريب' },
  { file: 'review.html', group: 'التدريب' },
  { file: 'quiz.html', group: 'التدريب' }
];

// مصطلحات التلميحات داخل الدروس: معرّف بطاقة القاموس ← صيغ الكتابة
const TIP_TERMS = {
  exposure: ['التعرّض الإشعاعي'],
  contamination: ['التلوّث الإشعاعي'],
  'count-rate': ['معدل العدّ'],
  radioactivity: ['النشاط الإشعاعي'],
  spectrum: ['الطيف'],
  timeline: ['الرسم الزمني'],
  'ambient-dose-equivalent': ['مكافئ الجرعة المحيطي'],
  'personal-dose-equivalent': ['مكافئ الجرعة الشخصي']
};

const ENT = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&larr;': '←', '&rarr;': '→', '&mdash;': '—', '&ndash;': '–' };

function text(html) {
  return html
    .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, (m) => ENT[m] || ' ')
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pageTitle(html) {
  const t = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  return text(t).replace(/\s*—\s*البحث وتأمين المصادر المشعة$/, '');
}

function body(html) {
  const m = html.match(/<main[\s\S]*?<\/main>/);
  return m ? m[0] : html;
}

// يقسم المحتوى عند كل h2/h3 له معرّف (أو يقع داخل قسم له معرّف)
function sections(html) {
  const main = body(html);
  const re = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g;
  const heads = [];
  let m;
  while ((m = re.exec(main))) {
    const idm = m[2].match(/\sid="([^"]+)"/);
    let id = idm ? idm[1] : null;
    if (id && id.endsWith('-h') && new RegExp('\\sid="' + id.slice(0, -2) + '"').test(main)) id = id.slice(0, -2);
    heads.push({ level: +m[1], id, title: text(m[3]), start: m.index, end: re.lastIndex });
  }
  return heads.map((h, i) => {
    const stop = i + 1 < heads.length ? heads[i + 1].start : main.length;
    return { id: h.id, title: h.title, text: text(main.slice(h.end, stop)) };
  });
}

function glossaryCards(html) {
  const out = [];
  const re = /<article class="gl-card"[^>]*?\sid="([^"]+)"[\s\S]*?<\/article>/g;
  let m;
  while ((m = re.exec(html))) {
    const card = m[0];
    const term = text((card.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1] || '');
    const def = text((card.match(/<p class="gl-def">([\s\S]*?)<\/p>/) || [])[1] || '');
    const ex = text((card.match(/<div class="gl-example">([\s\S]*?)<\/div>/) || [])[1] || '');
    out.push({ id: m[1], term, def, ex });
  }
  return out;
}

export function build() {
  const entries = [];
  const tips = [];
  for (const pg of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, pg.file), 'utf8');
    const title = pageTitle(html);
    if (pg.glossary) {
      for (const c of glossaryCards(html)) {
        entries.push({ p: pg.file, a: c.id, g: pg.group, t: c.term, x: (c.def + ' ' + c.ex).slice(0, 700), k: 1 });
        if (TIP_TERMS[c.id]) tips.push({ id: c.id, term: c.term, def: c.def, forms: TIP_TERMS[c.id] });
      }
      continue;
    }
    const secs = sections(html).filter((s) => s.text.length > 25 || s.id);
    const intro = text((body(html).match(/<h1[\s\S]*?(?=<h[23])/) || [''])[0]);
    entries.push({ p: pg.file, a: '', g: pg.group, t: title, x: intro.slice(0, 500) });
    for (const s of secs) entries.push({ p: pg.file, a: s.id || '', g: pg.group, t: s.title, x: s.text.slice(0, 1200) });
  }
  const missing = Object.keys(TIP_TERMS).filter((id) => !tips.some((t) => t.id === id));
  if (missing.length) throw new Error('بطاقات قاموس ناقصة: ' + missing.join(', '));
  const head = '/* ملف مولَّد تلقائيًا: لا تعدّله يدويًا. شغّل: node scripts/build-search-index.mjs */\n';
  return {
    index: head + 'window.SEARCH_INDEX = ' + JSON.stringify(entries) + ';\n',
    tips: head + 'window.GL_TIPS = ' + JSON.stringify(tips) + ';\n'
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = build();
  const pairs = [[OUT, out.index], [OUT_TIPS, out.tips]];
  if (process.argv.includes('--check')) {
    let stale = false;
    for (const [file, content] of pairs) {
      const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (cur !== content) { console.error(path.basename(file) + ' قديم: شغّل node scripts/build-search-index.mjs'); stale = true; }
    }
    if (stale) process.exit(1);
    console.log('ملفات الفهرس محدّثة');
  } else {
    for (const [file, content] of pairs) {
      fs.writeFileSync(file, content);
      console.log('كُتب ' + path.basename(file) + ' (' + Math.round(Buffer.byteLength(content) / 1024) + ' KB)');
    }
  }
}
