// يبني assets/js/search-index.js من صفحات الموقع: أقسام الدروس وبطاقات القاموس والمراجع وغيرها،
// وassets/js/pdf-manifest.js: قائمة كل ملفات PDF وأحجامها (لزر «حفظ المراجع للعمل دون اتصال»).
// التشغيل:  node scripts/build-search-index.mjs          (يكتب الملف)
//           node scripts/build-search-index.mjs --check  (يفشل إذا كان الملف قديمًا)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/js/search-index.js');
const OUT_TIPS = path.join(ROOT, 'assets/js/glossary-tips-data.js');
const OUT_PDF = path.join(ROOT, 'assets/js/pdf-manifest.js');
const OUT_SITEMAP = path.join(ROOT, 'sitemap.xml');
// robots.txt وsitemap.xml لا يُقرآن إلا من جذر النطاق، وهذا متحقق على Cloudflare Pages وحده
const SITE_ORIGIN = 'https://radioactive-source-search-course.pages.dev';
// صفحات لا تُفهرس: 404 تُعرض للروابط الخاطئة، وoffline لانقطاع الاتصال
const SITEMAP_SKIP = new Set(['404.html', 'offline.html']);

// خريطة الموقع بالصيغة التي يخدمها Cloudflare مباشرة (بلا .html)
function sitemap() {
  const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !SITEMAP_SKIP.has(f)).sort()
    .concat(fs.readdirSync(path.join(ROOT, 'lessons')).filter((f) => f.endsWith('.html')).sort().map((f) => 'lessons/' + f));
  const urls = pages.map((p) => SITE_ORIGIN + '/' + (p === 'index.html' ? '' : p.replace(/\.html$/, '')));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<!-- ملف مولَّد تلقائيًا: شغّل node scripts/build-search-index.mjs -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '  <url><loc>' + u + '</loc></url>\n').join('') + '</urlset>\n';
}
const PDF_DIRS = ['assets/refs', 'assets/docs', 'assets/amman-workshop-pdfs'];

// كل ملفات PDF في مجلدات المراجع مع أحجامها بالبايت، مرتبة ثابتًا
function pdfManifest() {
  const list = [];
  for (const dir of PDF_DIRS) {
    for (const name of fs.readdirSync(path.join(ROOT, dir)).sort()) {
      if (!name.toLowerCase().endsWith('.pdf')) continue;
      list.push({ u: dir + '/' + name, s: fs.statSync(path.join(ROOT, dir, name)).size });
    }
  }
  return list;
}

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
  'personal-dose-equivalent': ['مكافئ الجرعة الشخصي'],
  'gamma-constant': ['ثابت غاما'],
  bremsstrahlung: ['إشعاع الصدم'],
  'swipe-test': ['اختبار المسحة']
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
    .replace(/([(\[«]) /g, '$1').replace(/ ([)\]».،؛:؟!])/g, '$1') // مسافة مكان الوسم الملاصق للقوس أو علامة الترقيم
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

// يقسم المحتوى عند كل h2/h3 له معرّف (أو يقع داخل حاوية لها معرّف)
function sections(html) {
  const main = body(html);
  const clean = main
    .replace(/<!--[\s\S]*?-->/g, (s) => ' '.repeat(s.length))
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, (s) => ' '.repeat(s.length));
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tagRe = /<\/?([a-zA-Z0-9]+)([^>]*)>/g;
  const stack = [];
  const heads = [];
  let m;
  while ((m = tagRe.exec(clean))) {
    const full = m[0];
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    if (full.startsWith('</')) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) { stack.length = i; break; }
      }
      continue;
    }
    const idm = attrs.match(/\sid="([^"]+)"/);
    const ownId = idm ? idm[1] : null;
    if (tag === 'h2' || tag === 'h3') {
      const endTag = clean.indexOf('</' + tag + '>', tagRe.lastIndex);
      if (endTag !== -1) {
        let id = ownId;
        if (id && id.endsWith('-h') && new RegExp('\\sid="' + id.slice(0, -2) + '"').test(main)) id = id.slice(0, -2);
        if (!id) {
          for (let i = stack.length - 1; i >= 0; i--) {
            if (stack[i].id && stack[i].tag !== 'main' && stack[i].tag !== 'body') {
              id = stack[i].id;
              break;
            }
          }
        }
        heads.push({
          level: +tag[1],
          id,
          hasOwnId: Boolean(ownId),
          title: text(main.slice(tagRe.lastIndex, endTag)),
          start: m.index,
          end: endTag + 5
        });
      }
    }
    if (!full.endsWith('/>') && !voidTags.has(tag)) {
      stack.push({ tag, id: ownId });
    }
  }
  return heads.map((h, i) => {
    const stop = i + 1 < heads.length ? heads[i + 1].start : main.length;
    return { id: h.id, hasOwnId: h.hasOwnId, title: h.title, text: text(main.slice(h.end, stop)) };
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

// مشهد «أين تختبئ المصادر؟» في الدرس الأول: مدخل له، ومدخل لكل مكان يفتح رابطُه شرحَه.
// يُقتطع من القسم الذي يحويه، فلا يطول نص القسم ولا تدخله أسماء الأزرار والعدّاد.
const SCENE = /<div class="hs" id="([^"]+)"[\s\S]*?<!-- \/hidden-sources -->/;
function sceneEntries(scene) {
  const pick = (re) => text((scene.match(re) || [])[1] || '');
  const out = [{ a: scene.match(SCENE)[1], t: pick(/<h3>([\s\S]*?)<\/h3>/), x: pick(/<p class="hs-lead">([\s\S]*?)<\/p>/) }];
  const re = /<button[^>]*\sid="([^"]+)"[\s\S]*?<h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/div>/g;
  let m;
  while ((m = re.exec(scene))) out.push({ a: m[1], t: text(m[2]), x: text(m[3]) });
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
        entries.push({ p: pg.file.replace(/\.html$/, ''), a: c.id, g: pg.group, t: c.term, x: (c.def + ' ' + c.ex).slice(0, 700), k: 1 });
        if (TIP_TERMS[c.id]) tips.push({ id: c.id, term: c.term, def: c.def, forms: TIP_TERMS[c.id] });
      }
      continue;
    }
    const scene = (html.match(SCENE) || [''])[0];
    const secs = sections(html.replace(scene, '')).filter((s) => s.text.length > 25 || s.hasOwnId);
    const intro = text((body(html).match(/<h1[\s\S]*?(?=<h[23])/) || [''])[0]);
    entries.push({ p: pg.file.replace(/\.html$/, ''), a: '', g: pg.group, t: title, x: intro.slice(0, 500) });
    for (const s of secs) entries.push({ p: pg.file.replace(/\.html$/, ''), a: s.id || '', g: pg.group, t: s.title, x: s.text.slice(0, 1200) });
    if (scene) for (const s of sceneEntries(scene)) entries.push({ p: pg.file.replace(/\.html$/, ''), a: s.a, g: pg.group, t: s.t, x: s.x });
  }
  const missing = Object.keys(TIP_TERMS).filter((id) => !tips.some((t) => t.id === id));
  if (missing.length) throw new Error('بطاقات قاموس ناقصة: ' + missing.join(', '));
  const head = '/* ملف مولَّد تلقائيًا: لا تعدّله يدويًا. شغّل: node scripts/build-search-index.mjs */\n';
  return {
    index: head + 'window.SEARCH_INDEX = ' + JSON.stringify(entries) + ';\n',
    tips: head + 'window.GL_TIPS = ' + JSON.stringify(tips) + ';\n',
    pdfs: head + 'window.PDF_MANIFEST = ' + JSON.stringify(pdfManifest()) + ';\n',
    sitemap: sitemap()
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = build();
  const pairs = [[OUT, out.index], [OUT_TIPS, out.tips], [OUT_PDF, out.pdfs], [OUT_SITEMAP, out.sitemap]];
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
