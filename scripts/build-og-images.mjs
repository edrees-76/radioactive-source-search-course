// يولّد صور المعاينة عند مشاركة الروابط (og:image) في assets/og/ ويضيف وسوم المشاركة إلى الصفحات.
// السبب: رابط الدرس في واتساب أو تيليجرام كان يظهر نصًا بلا صورة.
// لكل درس بطاقة فيها رقمه وعنوانه وصورة غلافه، وبقية الصفحات تشترك في بطاقة الدورة.
// الصور خارج assets/img عمدًا: لا يحتاجها الموقع دون اتصال، فلا تدخل قائمة PRECACHE.
//
// الاستعمال: node scripts/build-og-images.mjs          (يكتب الصور ويحدّث وسوم الصفحات)
//           node scripts/build-og-images.mjs --tags   (يحدّث الوسوم فقط، دون متصفح)
//           node scripts/build-og-images.mjs --check  (يفشل إذا كانت وسوم صفحة قديمة أو صورة ناقصة)
// العنوان والوصف يُقرآن من <title> و<meta name="description"> في كل صفحة؛ شغّل الأمر بعد تغييرهما.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/og');
// العنوان المعتمد للموقع (كما في sitemap.xml)؛ منصات المشاركة تحتاج رابطًا كاملًا للصورة
const SITE = 'https://radioactive-source-search-course.pages.dev';
const COURSE = 'البحث وتأمين المصادر المشعة';

const LESSONS = {
  '01': { photo: 'assets/img/lessons/lesson-01-field.webp' },
  '02': { photo: 'assets/img/hero-field.webp' },
  '03': { photo: 'assets/img/lessons/lesson-03-team-briefing.webp' },
  '04': { photo: 'assets/img/lessons/lesson-02-real-detector-closeup.webp' },
  '05': { photo: 'assets/img/lessons/lesson-05-real-scrapyard-second-view.webp' },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function listPages() {
  const top = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  const les = fs.readdirSync(path.join(ROOT, 'lessons')).filter((f) => f.endsWith('.html')).map((f) => 'lessons/' + f);
  // صفحتا الخطأ وعدم الاتصال لا تُشاركان
  return [...top, ...les].filter((p) => !['404.html', 'offline.html'].includes(p)).sort();
}

// الصورة الخاصة بكل صفحة، ورابطها العام (بلا .html كما يقدّمه Cloudflare Pages)
function pageInfo(page) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const title = unesc((html.match(/<title>([^<]*)<\/title>/) || [])[1] || COURSE).trim();
  const desc = unesc((html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '').trim();
  const m = page.match(/^lessons\/(\d\d)\.html$/);
  const image = m ? `lesson-${m[1]}.jpg` : 'course.jpg';
  const slug = page === 'index.html' ? '' : page.replace(/\.html$/, '');
  return { html, title, desc, image, url: `${SITE}/${slug}`, lesson: m && m[1] };
}

function tagsFor(info) {
  return [
    '<!-- og:start (مولَّد: node scripts/build-og-images.mjs) -->',
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(COURSE)}">`,
    '<meta property="og:locale" content="ar_AR">',
    `<meta property="og:title" content="${esc(info.title)}">`,
    info.desc ? `<meta property="og:description" content="${esc(info.desc)}">` : null,
    `<meta property="og:url" content="${esc(info.url)}">`,
    `<meta property="og:image" content="${SITE}/assets/og/${info.image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(info.title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<!-- og:end -->',
  ].filter(Boolean).join('\n');
}

function withTags(info) {
  const block = tagsFor(info);
  const re = /<!-- og:start[\s\S]*?<!-- og:end -->/;
  if (re.test(info.html)) return info.html.replace(re, block);
  // بعد الوصف إن وُجد، وإلا بعد العنوان
  const anchor = info.html.match(/<meta name="description" content="[^"]*">\n/) || info.html.match(/<title>[^<]*<\/title>\n/);
  if (!anchor) throw new Error('لا عنوان في الصفحة');
  const at = anchor.index + anchor[0].length;
  return info.html.slice(0, at) + block + '\n' + info.html.slice(at);
}

function cardHtml({ title, desc, badge, photo }) {
  const f = (n) => pathToFileURL(path.join(ROOT, n)).href;
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:Cairo;font-weight:400;src:url(${f('assets/fonts/cairo-arabic-400-normal.woff2')})}
@font-face{font-family:Cairo;font-weight:800;src:url(${f('assets/fonts/cairo-arabic-800-normal.woff2')})}
@font-face{font-family:Cairo;font-weight:400;src:url(${f('assets/fonts/cairo-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:Cairo;font-weight:800;src:url(${f('assets/fonts/cairo-latin-800-normal.woff2')});unicode-range:U+0000-00FF}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:Cairo,sans-serif;background:#0A2E3B;color:#fff;display:grid;grid-template-columns:1fr 470px}
.text{padding:58px 64px 52px 40px;display:flex;flex-direction:column;gap:20px}
.brand{display:flex;align-items:center;gap:16px;font-size:30px;font-weight:800;color:#F4C21B}
.brand img{width:64px;height:64px}
.badge{align-self:flex-start;background:#F4C21B;color:#0A2E3B;font-weight:800;font-size:28px;padding:4px 22px;border-radius:999px}
h1{font-size:${title.length > 26 ? 56 : 66}px;line-height:1.3;font-weight:800}
p{font-size:29px;line-height:1.6;color:#cfe3e4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.foot{margin-top:auto;font-size:22px;color:#8fb5bb}
.photo{background:url(${f(photo)}) center/cover;position:relative}
.photo::after{content:"";position:absolute;inset:0;background:linear-gradient(to left,rgba(10,46,59,0) 70%,#0A2E3B)}
</style></head><body>
<div class="text">
<div class="brand"><img src="${f('assets/img/shield-reversed.svg')}" alt="">${badge ? esc(COURSE) : 'دورة تدريبية'}</div>
${badge ? `<span class="badge">${esc(badge)}</span>` : ''}
<h1>${esc(title)}</h1>
${desc ? `<p>${esc(desc)}</p>` : ''}
<div class="foot">مركز القياسات الإشعاعية والتدريب — مؤسسة الطاقة الذرية</div>
</div>
<div class="photo"></div>
</body></html>`;
}

async function renderImages(pages) {
  const { chromium } = await import('@playwright/test');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const jobs = [{ file: 'course.jpg', title: COURSE, desc: 'دورة تدريبية في البحث عن المصادر المشعة اليتيمة وتأمينها: خمسة دروس، ومعمل، واختبارات.', photo: 'assets/img/lessons/lesson-05-real-scrapyard-team.webp' }];
  for (const p of pages) {
    const info = pageInfo(p);
    if (!info.lesson) continue;
    const h1 = (info.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() || info.title;
    jobs.push({ file: info.image, title: unesc(h1), desc: info.desc, badge: `الدرس ${Number(info.lesson)} من 5`, photo: LESSONS[info.lesson].photo });
  }
  const tmp = path.join(OUT, '_card.html');
  for (const j of jobs) {
    fs.writeFileSync(tmp, cardHtml(j));
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, j.file), type: 'jpeg', quality: 82 });
    console.log(`كُتبت assets/og/${j.file} (${Math.round(fs.statSync(path.join(OUT, j.file)).size / 1024)} KB)`);
  }
  fs.rmSync(tmp);
  await browser.close();
}

const args = process.argv.slice(2);
const pages = listPages();
if (args.includes('--check')) {
  const bad = [];
  for (const p of pages) {
    const info = pageInfo(p);
    if (withTags(info) !== info.html) bad.push(`${p}: وسوم المشاركة قديمة أو ناقصة`);
    if (!fs.existsSync(path.join(OUT, info.image))) bad.push(`${p}: الصورة assets/og/${info.image} غير موجودة`);
  }
  if (bad.length) {
    console.error(bad.join('\n') + '\nشغّل: node scripts/build-og-images.mjs');
    process.exit(1);
  }
  console.log('وسوم المشاركة وصورها محدّثة');
} else {
  if (!args.includes('--tags')) await renderImages(pages);
  let n = 0;
  for (const p of pages) {
    const info = pageInfo(p);
    const next = withTags(info);
    if (next !== info.html) { fs.writeFileSync(path.join(ROOT, p), next); n++; }
  }
  console.log(`حُدّثت وسوم ${n} صفحة`);
}
