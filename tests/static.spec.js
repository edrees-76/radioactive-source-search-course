// فحوص ثابتة لا تحتاج متصفحًا:
// 1) صياغة كل ملفات JavaScript (مع فحص وحدات ES كوحدات فعلًا)
// 2) الروابط والمصادر المحلية المكسورة في كل الصفحات
const { test, expect } = require('@playwright/test');
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { ROOT, listPages } = require('./helpers/site');

const JS_DIR = path.join(ROOT, 'assets', 'js'); // مجلد vendor خارج هذا المسار فلا يُفحص

// الملف وحدة ES إذا احتوى سطرًا يبدأ بـ import أو export
// (import('./x.js') الديناميكية لا تجعل الملف وحدة)
function isModule(source) {
  return /^\s*(import\s*[\w*{'"]|export\s)/m.test(source);
}

test.describe('JavaScript syntax', () => {
  const files = fs.readdirSync(JS_DIR).filter((f) => f.endsWith('.js')).sort();

  for (const file of files) {
    test(file, () => {
      const source = fs.readFileSync(path.join(JS_DIR, file), 'utf8');
      const asModule = isModule(source);
      // تنبيه: "node --check file.js" لا يكشف أخطاء ملفات الوحدات أحيانًا،
      // لذلك نمرر الوحدات عبر stdin مع --input-type=module لتُفحص كوحدة فعلًا.
      const args = asModule ? ['--input-type=module', '--check'] : ['--check', path.join(JS_DIR, file)];
      const r = spawnSync(process.execPath, args, { input: asModule ? source : undefined, encoding: 'utf8' });
      expect(r.status, `${file} (${asModule ? 'module' : 'script'}):\n${r.stderr}`).toBe(0);
    });
  }

  test('3D viewer/model files are checked as ES modules', () => {
    const threeD = files.filter((f) => /-3d-(model|viewer)\.js$/.test(f));
    expect(threeD.length).toBeGreaterThanOrEqual(8);
    for (const f of threeD) {
      expect(isModule(fs.readFileSync(path.join(JS_DIR, f), 'utf8')), `${f} should be detected as module`).toBe(true);
    }
  });
});

test.describe('Broken local links', () => {
  // روابط لا نفحصها: مواقع خارجية، بريد، مرساة داخل الصفحة، data:, javascript:, هاتف
  const SKIP = /^(https?:|\/\/|mailto:|#|data:|javascript:|tel:)/i;

  for (const page of listPages()) {
    test(page, () => {
      const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
      const broken = [];
      const re = /\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
      let m;
      while ((m = re.exec(html))) {
        const ref = (m[1] ?? m[2]).trim();
        if (!ref || SKIP.test(ref)) continue;
        const clean = ref.split('#')[0].split('?')[0];
        if (!clean) continue;
        let decoded;
        try {
          decoded = decodeURIComponent(clean); // الأسماء العربية المرمّزة
        } catch {
          decoded = clean;
        }
        const target = path.normalize(path.join(ROOT, path.dirname(page), decoded));
        // الروابط الداخلية بلا امتداد: lessons/02 تعني lessons/02.html
        const exists = fs.existsSync(target) || (!path.extname(target) && fs.existsSync(target + '.html'));
        if (!exists) broken.push(ref);
      }
      expect(broken, `Broken links in ${page}`).toEqual([]);
    });
  }
});

// 3) قائمة PRECACHE في sw.js تطابق الصفحات وملفات CSS/JS/الخطوط/الصور/three.js
//    (ملف جديد غير مضاف إليها لا يعمل دون إنترنت). نفس قاعدة scripts/build-offline-bundle.py
test('sw.js PRECACHE matches site files', () => {
  const src = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const m = src.match(/var PRECACHE = \[([\s\S]*?)\];/);
  expect(m, 'PRECACHE list not found in sw.js').toBeTruthy();
  const listed = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]).filter((p) => p !== './');

  const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    return e.isDirectory() ? walk(rel) : [rel];
  });
  const assetDirs = ['assets/css', 'assets/js', 'assets/img', 'assets/fonts', 'assets/vendor'];
  const expected = [
    // 404.html يعرضه الخادم للروابط الخاطئة فقط، فلا معنى لحفظه دون اتصال
    ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && f !== '404.html'),
    ...fs.readdirSync(path.join(ROOT, 'lessons')).filter((f) => f.endsWith('.html')).map((f) => `lessons/${f}`),
    ...assetDirs.flatMap((d) => walk(d)).filter((f) => !/\.(txt|md)$/i.test(f)),
  ];
  const missing = expected.filter((f) => !listed.includes(f));
  const stale = listed.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  expect(missing, 'files missing from PRECACHE in sw.js').toEqual([]);
  expect(stale, 'PRECACHE lists files that do not exist').toEqual([]);
});

// كل ملف PDF في مجلدات المراجع له بطاقة في صفحة المراجع (القائمة نفسها التي يحفظها زر «حفظ كل المراجع»)
test('كل ملفات PDF مربوطة من صفحة المراجع', () => {
  const html = fs.readFileSync(path.join(ROOT, 'references.html'), 'utf8');
  const manifest = fs.readFileSync(path.join(ROOT, 'assets/js/pdf-manifest.js'), 'utf8');
  const files = [...manifest.matchAll(/"u":"([^"]+)"/g)].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((f) => !html.includes(`href="${f}`))).toEqual([]);
});

// الروابط الداخلية بلا امتداد: Cloudflare Pages يحوّل «X.html» إلى «X» (308)، فيكلّف كل
// انتقال رحلة إضافية إلى الخادم. GitHub Pages وخادم الحزمة (serve.py) يخدمان الصيغتين.
test('الروابط الداخلية في الصفحات مكتوبة بلا .html', () => {
  const bad = [];
  for (const page of listPages()) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    for (const m of html.matchAll(/\s(?:href|action)="([^"]+)"/g)) {
      const ref = m[1];
      if (/^(https?:|\/\/|mailto:|#|data:)/i.test(ref)) continue;
      if (/\.html(?:[?#]|$)/.test(ref)) bad.push(`${page}: ${ref}`);
    }
  }
  expect(bad).toEqual([]);
});

// حزم الأنماط: الصفحات تربط ملفين على الأكثر (core.css + extra-…) بدل 9–11 ملفًا.
test('حزم CSS محدّثة (node scripts/build-css.mjs --check)', () => {
  const r = spawnSync('node', ['scripts/build-css.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
});

test('كل صفحة تربط حزم CSS المولَّدة فقط، وcore.css أولًا', () => {
  const bundles = new Set(fs.readdirSync(path.join(ROOT, 'assets', 'css')));
  for (const page of listPages()) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    expect(css.length, page).toBeGreaterThan(0);
    expect(css.length, page).toBeLessThanOrEqual(2);
    for (const href of css) {
      expect(href, page).toMatch(/^(\.\.\/)?assets\/css\/[\w-]+\.css$/);
      expect(bundles.has(path.basename(href)), `${page}: ${href}`).toBe(true);
    }
    if (css.length === 2) expect(path.basename(css[0]), page).toBe('core.css');
    expect(html.includes('css-src'), `${page} يربط مصدرًا بدل الحزمة`).toBe(false);
  }
});

// الصور الثقيلة العريضة لها نسخ أصغر (srcset) حتى لا يحمّل الجوال الأصل كاملًا.
// لتوليد النسخ: python scripts/make-image-variants.py <مسار الصورة>
test('كل صورة أكبر من 100 KB وأعرض من 900 بكسل في الصفحات لها srcset', () => {
  const bad = [];
  for (const page of listPages()) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const tag = m[0];
      const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
      if (!src || /^https?:/.test(src)) continue;
      const file = path.join(ROOT, path.dirname(page), src);
      if (!fs.existsSync(file) || fs.statSync(file).size <= 100 * 1024) continue;
      const w = Number((tag.match(/\swidth="(\d+)"/) || [])[1] || 0);
      if (w > 900 && !/\ssrcset="/.test(tag)) bad.push(`${page}: ${src}`);
      if (/\ssrcset="/.test(tag) && !/\ssizes="/.test(tag)) bad.push(`${page}: ${src} (srcset بلا sizes)`);
    }
  }
  expect(bad).toEqual([]);
});

// صور المشاركة (og:image) ووسومها مولَّدة من عنوان كل صفحة ووصفها
test('وسوم المشاركة وصورها محدّثة (node scripts/build-og-images.mjs --check)', () => {
  const r = spawnSync('node', ['scripts/build-og-images.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
});
