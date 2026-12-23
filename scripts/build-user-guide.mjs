// يبني دليل استخدام الموقع assets/docs/user-guide.pdf من scripts/user-guide.html.
// السبب: الدليل السابق كان بلا مصدر قابل للتحرير في المستودع، فبقيت لقطاته وأرقامه قديمة بعد كل تعديل في الموقع.
// السكربت يصوّر صفحات الموقع الحالية بنفسه، ثم يطبع الدليل بمتصفح Chromium.
//
// الاستعمال: node scripts/build-user-guide.mjs          (يكتب ملف PDF)
//           node scripts/build-user-guide.mjs --keep   (ويُبقي اللقطات في dist/user-guide للمعاينة)
// شغّله على Windows: الدليل بخط Segoe UI لأن نصه العربي يبقى قابلًا للبحث والنسخ داخل PDF، بخلاف خط الموقع Cairo.
// ثم شغّل node scripts/build-search-index.mjs ليُحدَّث حجم الملف في pdf-manifest.js.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('@playwright/test');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/docs/user-guide.pdf');
const TMP = path.join(ROOT, 'dist/user-guide');
const PORT = 4196;
const BASE = `http://127.0.0.1:${PORT}/`;
const DPI = 220; // دقة اللقطات على الورق: واضحة عند التكبير دون تضخيم الملف

const click = (page, sel, hasText) => page.locator(sel, hasText ? { hasText } : undefined).first().click();

// يتقدّم في خطوات المحاكاة الأربع الأولى حتى شاشة «كوّن بلاغك»، ثم يختار بطاقتين
async function openReport(page) {
  for (let i = 0; i < 4; i++) {
    await click(page, '#sim .sim-option');
    await click(page, '#sim .btn-primary');
  }
  for (const i of [0, 1]) await page.locator('#sim .report-card').nth(i).click();
}

// لكل لقطة: الصفحة، وخطوات التحضير (run)، والعناصر التي تحدّ الصورة (cut) أو ارتفاع من أعلى الصفحة (top)،
// والعلامات المرقّمة على الأزرار (marks) ورقم أولها (from). open: قائمة أو تلميح يُغلَق إذا فقد التركيز.
// width: عرض النافذة (1366 إن لم يُذكر)؛ الأصغر يكبّر نص الصفحة على الورق.
const SHOTS = {
  enter: { url: 'index.html', top: 768, marks: ['.btn-enter'] },
  home: { url: 'home.html', phone: true, store: { rss_last_lesson: '02' }, top: 844 },
  nav: { url: 'home.html', top: 330, open: true, run: (p) => click(p, '.nav-group > button', 'التدريب') },
  menu: { url: 'lessons/01.html', phone: true, top: 844, open: true, run: async (p) => { await click(p, '.nav-toggle'); await click(p, '.nav-group > button', 'المراجع'); } },
  toc: { url: 'lessons/03.html', phone: true, cut: ['.toc-mobile'], pad: 14, run: (p) => click(p, '.toc-mobile > summary') },
  lesson: { url: 'lessons/02.html', store: { rss_completed_lessons: '["01"]' }, top: 830, marks: ['.lesson-steps', '.lesson-aside .toc'] },
  orphan: { url: 'lessons/01.html', cut: ['.orphan-start', '.orphan-note'], pad: 12, run: (p) => click(p, '#path-btn-lost') },
  question: { url: 'lessons/01.html', cut: ['.orphan-quiz'], run: (p) => click(p, '.orphan-quiz .quiz-option', 'المعلومات غير كافية') },
  devices: { url: 'lessons/02.html', cut: ['#selector-groups'], pad: 12, run: (p) => click(p, '#dev-tab-inspector-1000'), marks: ['#standalone-list', '#generic-btn'] },
  screen: { url: 'lessons/02.html', cut: ['#reader-stage .device-visual', '#reader-stage .sim-screen'], pad: 8, run: (p) => click(p, '#dev-tab-inspector-1000'), marks: ['#reader-stage .sim-controls'], from: 3 },
  source: { url: 'lessons/02.html', cut: ['#reader-stage .source-box'], run: (p) => click(p, '#dev-tab-inspector-1000'), marks: ['#reader-stage .source-actions'], from: 4 },
  know: { url: 'lessons/02.html', cut: ['#wyk-app'], run: (p) => click(p, '#wyk-app .wyk-choice-btn') },
  report: { url: 'lessons/05.html', cut: ['#sim'], run: openReport },
  journey: { url: 'home.html', cut: ['#progress-path'], grow: 24, store: { rss_completed_lessons: '["01","02"]' } },
  complete: { url: 'lessons/01.html', cut: ['.lesson-complete-box'], pad: 4 },
  glossary: { url: 'glossary.html', cut: ['.gl-toolbar', '#exposure', '#contamination'], pad: 14 },
  tip: { url: 'lessons/04.html', phone: true, cut: ['#risk li:has(.gl-tip)', '#gl-pop'], pad: 14, open: true, run: (p) => click(p, '#risk .gl-tip') },
  search: { url: 'search.html?q=التلوث الاشعاعي', cut: ['#site-search-form', '#sr-list > :nth-child(2)'], pad: 14 },
  quiz: { url: 'quiz.html', cut: ['#fq-stage'], run: async (p) => { await p.locator('#fq-stage .fq-radio').first().check({ force: true }); await click(p, '#fq-check-btn'); } },
  lab: { url: 'tools.html?debug=1&seed=7', cut: ['#lab-app'], run: async (p) => { for (let i = 0; i < 8; i++) { await click(p, '.lab-up'); await p.waitForTimeout(320); } } },   // المصدر في أعلى المسار: وقفة في كل خلية تُسجّل قراءتها
  scenario: { url: 'scenarios.html', width: 900, cut: ['#sc-stage .scn'], run: async (p) => { await click(p, '[data-start="plan"]'); await click(p, 'label[for="sc-opt-1"]'); await click(p, '#sc-decide'); } },
  refs: { url: 'references.html', cut: ['.ref-search', '#ref-packeye'], pad: 14, run: (p) => p.fill('#ref-search-input', 'PackEye') },
  pocket: { url: 'pocket.html', phone: true, top: 844 },
};

// width: عرض اللقطة في الدليل بالبكسل، ومنه يُحسب تكبيرها
async function shoot(browser, name, width) {
  const s = SHOTS[name];
  const ctx = await browser.newContext({
    viewport: { width: s.phone ? 390 : s.width || 1366, height: Math.max(s.top || 0, s.phone ? 844 : 768) },
    isMobile: !!s.phone, hasTouch: !!s.phone, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'ar',
  });
  const page = await ctx.newPage();
  await page.addInitScript((store) => {
    // أسئلة الاختبار عشوائية؛ بذرة ثابتة تعطي اللقطة نفسها في كل بناء
    let seed = 11;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [k, v] of Object.entries({ rss_theme: 'light', ...store })) localStorage.setItem(k, v);
  }, s.store || {});
  await page.goto(BASE + s.url);
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
  if (s.run) await s.run(page);
  // المقاطع تُصوَّر بلا الشريط العائم
  if (s.cut) await page.addStyleTag({ content: '.site-header{visibility:hidden!important}' });
  if (!s.open) await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(500);
  const box = await page.evaluate(({ cut, top, pad = 0, grow = 0, marks = [] }) => {
    const rect = (sel) => { const e = document.querySelector(sel); if (!e) throw new Error('عنصر غير موجود: ' + sel); const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY }; };
    let clip = { x: 0, y: 0, r: innerWidth, b: top };
    if (cut) {
      const all = cut.map(rect);
      clip = { x: Math.min(...all.map((a) => a.x)) - pad, y: Math.min(...all.map((a) => a.y)) - pad, r: Math.max(...all.map((a) => a.r)) + pad, b: Math.max(...all.map((a) => a.b)) + pad + grow };
      clip = { x: Math.max(0, clip.x), y: Math.max(0, clip.y), r: Math.min(document.documentElement.clientWidth, clip.r), b: clip.b };
    }
    const w = clip.r - clip.x, h = clip.b - clip.y;
    return { clip: { x: clip.x, y: clip.y, width: w, height: h }, marks: marks.map(rect).map((m) => [((m.r - clip.x) / w) * 100, (((m.b - m.y < 70 ? (m.y + m.b) / 2 : m.y + 22) - clip.y) / h) * 100]) };
  }, { cut: s.cut, top: s.top, pad: s.pad, grow: s.grow, marks: s.marks });
  const cdp = await ctx.newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 74, captureBeyondViewport: !!s.cut, clip: { ...box.clip, scale: (width * DPI) / 96 / box.clip.width } });
  fs.writeFileSync(path.join(TMP, name + '.jpg'), Buffer.from(data, 'base64'));
  await ctx.close();
  return [name, { src: `/dist/user-guide/${name}.jpg`, marks: box.marks, from: s.from || 1 }];
}

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
const server = spawn(process.execPath, [path.join(ROOT, 'tests/helpers/static-server.js'), String(PORT)], { stdio: 'ignore' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(BASE + 'scripts/user-guide.html');
  const widths = await page.evaluate(() => {
    const w = {};
    document.querySelectorAll('img[data-shot]').forEach((i) => { w[i.dataset.shot] = Math.max(w[i.dataset.shot] || 0, i.parentElement.clientWidth); });
    return w;
  });
  const names = Object.keys(SHOTS);
  const shots = {};
  // ثلاث لقطات في الوقت نفسه: أسرع دون إثقال الجهاز
  for (let i = 0; i < names.length; i += 3) Object.assign(shots, Object.fromEntries(await Promise.all(names.slice(i, i + 3).map((n) => shoot(browser, n, widths[n])))));

  const problems = await page.evaluate(async (shots) => {
    const bad = [];
    for (const img of document.querySelectorAll('img[data-shot]')) {
      const s = shots[img.dataset.shot];
      if (!s) { bad.push('لقطة غير معرّفة: ' + img.dataset.shot); continue; }
      img.src = s.src;
      if ('marks' in img.dataset) s.marks.forEach(([x, y], i) => { const m = document.createElement('b'); m.className = 'mark'; m.textContent = s.from + i; m.style.cssText = `left:${x}%;top:${y}%`; img.parentElement.append(m); });
    }
    const pages = [...document.querySelectorAll('.page')];
    pages.forEach((p, i) => {
      const foot = p.querySelector('.foot span:last-child');
      if (foot) foot.textContent += ` · صفحة ${i + 1} من ${pages.length}`;
    });
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => bad.push('صورة لم تُحمَّل: ' + i.getAttribute('src')))));
    // محتوى يتجاوز الورقة يُقصّ في الطباعة دون تنبيه
    pages.forEach((p, i) => {
      const limit = p.getBoundingClientRect().top + (p.querySelector('.foot')?.offsetTop ?? p.clientHeight);
      const low = Math.max(...[...p.querySelectorAll(':scope > :not(.foot)')].map((e) => e.getBoundingClientRect().bottom));
      if (low > limit + 1) bad.push(`صفحة ${i + 1}: المحتوى أطول من الورقة بمقدار ${Math.round(low - limit)}px`);
    });
    return bad;
  }, shots);
  await page.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  if (!fs.readFileSync(OUT).includes('SegoeUI')) problems.push('الخط Segoe UI غير مضمّن: شغّل السكربت على Windows');
  console.log(`كُتب assets/docs/user-guide.pdf (${Math.round(fs.statSync(OUT).size / 1024)} KB)`);
  if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
} finally {
  await browser.close();
  server.kill();
  if (!process.argv.includes('--keep')) fs.rmSync(TMP, { recursive: true, force: true });
}
