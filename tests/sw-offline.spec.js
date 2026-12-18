// فحص عمل الموقع دون اتصال عبر عامل الخدمة (sw.js) بسلوك يشبه Cloudflare Pages:
// تحويل 308 من «.html» إلى الرابط النظيف، ورؤوس Cache-Control: max-age=0, must-revalidate.
// يغطي: الصفحات الإحدى عشرة بالأشكال الثلاثة (‎.html، النظيف، الشرطة النهائية)،
// وتحديث الصفحة بعد نشر جديد، والنشر تحت بادئة فرعية (GitHub Pages)، وفشل ملف واحد أثناء التثبيت.
const { test, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { listPages } = require('./helpers/site');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.pdf': 'application/pdf',
};
const CACHE_CONTROL = 'public, max-age=0, must-revalidate';

// خادم يحاكي Cloudflare Pages. prefix: بادئة النشر الفرعي (مثل '/radioactive-source-search-course').
// tweaks: { transform: {'lessons/01.html': (text)=>text}, failPaths: Set }
async function startServer({ prefix = '', tweaks = {} } = {}) {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (prefix) {
      if (reqPath === prefix) {
        res.writeHead(308, { Location: `${prefix}/`, 'Cache-Control': CACHE_CONTROL });
        return res.end();
      }
      if (!reqPath.startsWith(`${prefix}/`)) {
        res.writeHead(404);
        return res.end('Not found');
      }
      reqPath = reqPath.slice(prefix.length);
    }
    if (tweaks.failPaths && tweaks.failPaths.has(reqPath)) {
      res.writeHead(500);
      return res.end('fail');
    }
    if (reqPath.endsWith('.html')) {
      const clean = reqPath === '/index.html' ? '/' : reqPath.slice(0, -5);
      res.writeHead(308, { Location: prefix + clean, 'Cache-Control': CACHE_CONTROL });
      return res.end();
    }
    const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    let filePath = path.join(ROOT, rel);
    if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) filePath += '.html';
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    const relFile = path.relative(ROOT, filePath).split(path.sep).join('/');
    let body = fs.readFileSync(filePath);
    if (tweaks.transform && tweaks.transform[relFile]) {
      body = Buffer.from(tweaks.transform[relFile](body.toString('utf8')), 'utf8');
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': CACHE_CONTROL });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, base: `http://127.0.0.1:${server.address().port}${prefix}` };
}

// ينتظر اكتمال تثبيت عامل الخدمة وتفعيله (install ينتهي بعد حفظ كل الملفات مسبقًا)
async function waitForServiceWorker(page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
        setTimeout(resolve, 5000);
      });
    }
  });
}

const cleanOf = (p) => (p === 'index.html' ? '/' : `/${p.slice(0, -5)}`);

async function openOffline(page, url) {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  return response;
}

test('offline: كل الصفحات تفتح بالأشكال الثلاثة ثم تعمل النشاطان', async ({ browser }) => {
  // يفتح كل صفحة بصيغتين أو ثلاث (نحو 40 تنقّلًا)، فيقترب من مهلة 60 ثانية على الأجهزة البطيئة
  test.slow();
  const { server, base } = await startServer();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') pageErrors.push(m.text()); });
  try {
    await page.goto(`${base}/lessons/01`, { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    await ctx.setOffline(true);

    // 404.html لا تُحفظ دون اتصال (يعرضها الخادم للروابط الخاطئة فقط)
    for (const p of listPages().filter((f) => f !== '404.html')) {
      const clean = cleanOf(p);
      const forms = [`/${p}`, clean];
      if (p.startsWith('lessons/')) forms.push(`${clean}/`);
      for (const form of forms) {
        const r = await openOffline(page, `${base}${form}`);
        expect(r && r.status(), `offline ${form}`).toBe(200);
        await expect(page.locator('h1').first(), `h1 في ${form}`).toBeVisible();
      }
    }
    // الجذر وindex بصيغه
    for (const form of ['/', '/index', '/index.html']) {
      const r = await openOffline(page, `${base}${form}`);
      expect(r && r.status(), `offline ${form}`).toBe(200);
    }

    await openOffline(page, `${base}/lessons/01#risk-estimates`);
    const q1 = page.locator('#risk-discussion-app .risk-q-btn').first();
    await q1.click();
    await expect(q1).toHaveAttribute('aria-expanded', 'true');

    await openOffline(page, `${base}/lessons/02#task-device-match`);
    await page.locator('#tm-app .tm-scenario-btn', { hasText: '4. التعرّف على النظير' }).click();
    await page.locator('#tm-app .tm-device-btn', { hasText: 'I-1000/SPIR-Ace' }).click();
    await page.locator('#tm-app .btn-primary', { hasText: 'تحقق من الاختيار' }).click();
    await expect(page.locator('#tm-app .tm-feedback.is-ok')).toHaveCount(1);

    expect(pageErrors, 'offline console/page errors').toEqual([]);
  } finally {
    await ctx.setOffline(false);
    await ctx.close();
    server.close();
  }
});

test('offline: بعد نشر جديد تعرض صيغتا الصفحة النسخة الجديدة نفسها', async ({ browser }) => {
  const tweaks = { transform: {} };
  const { server, base } = await startServer({ tweaks });
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  try {
    await page.goto(`${base}/lessons/01`, { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    const before = await page.title();
    expect(before).not.toContain('V2');

    // «نشر جديد»: يتغير عنوان الصفحة على الخادم فقط (لا على القرص)
    tweaks.transform['lessons/01.html'] = (t) => t.replace('<title>', '<title>V2 ');
    await page.goto(`${base}/lessons/01`, { waitUntil: 'networkidle' });
    expect(await page.title()).toContain('V2');
    // انتظار اكتمال حفظ النسخة الجديدة في الذاكرة بدل مهلة ثابتة
    await expect.poll(() => page.evaluate(async (u) => {
      const r = await caches.match(u, { ignoreVary: true });
      return r ? (await r.text()).includes('<title>V2 ') : false;
    }, `${base}/lessons/01.html`)).toBe(true);

    await ctx.setOffline(true);
    for (const form of ['/lessons/01', '/lessons/01.html', '/lessons/01/']) {
      await openOffline(page, `${base}${form}`);
      expect(await page.title(), `النسخة الجديدة دون اتصال في ${form}`).toContain('V2');
    }
  } finally {
    await ctx.setOffline(false);
    await ctx.close();
    server.close();
  }
});

test('offline: النشر تحت بادئة فرعية (GitHub Pages) يعمل بالأشكال كلها', async ({ browser }) => {
  // يفتح كل صفحة بصيغتين أو ثلاث (نحو 40 تنقّلًا)، فيقترب من مهلة 60 ثانية على الأجهزة البطيئة
  test.slow();
  const prefix = '/radioactive-source-search-course';
  const { server, base } = await startServer({ prefix });
  const origin = new URL(base).origin;
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  const outside = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.origin === origin && !u.pathname.startsWith(`${prefix}/`) && u.pathname !== prefix) outside.push(u.pathname);
  });
  try {
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    const scope = await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => new URL(r.scope).pathname));
    expect(scope).toBe(`${prefix}/`);
    await ctx.setOffline(true);

    // 404.html لا تُحفظ دون اتصال (يعرضها الخادم للروابط الخاطئة فقط)
    for (const p of listPages().filter((f) => f !== '404.html')) {
      const clean = cleanOf(p);
      const forms = [`/${p}`, clean];
      if (p.startsWith('lessons/')) forms.push(`${clean}/`);
      for (const form of forms) {
        const r = await openOffline(page, `${base}${form}`);
        expect(r && r.status(), `offline ${prefix}${form}`).toBe(200);
      }
    }
    // الجذر بشرطة نهائية (الرابط دونها خارج نطاق عامل الخدمة ويحوّله GitHub Pages أثناء الاتصال)
    const r = await openOffline(page, `${base}/`);
    expect(r && r.status(), 'offline جذر البادئة').toBe(200);
    expect(outside, 'طلبات خارج البادئة').toEqual([]);
  } finally {
    await ctx.setOffline(false);
    await ctx.close();
    server.close();
  }
});

test('offline: فشل حفظ ملف واحد أثناء التثبيت لا يُفشل التثبيت ولا بقية الصفحات', async ({ browser }) => {
  const failPaths = new Set(['/lessons/04.html', '/assets/js/what-now.js']);
  const { server, base } = await startServer({ tweaks: { failPaths } });
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  try {
    await page.goto(`${base}/lessons/01`, { waitUntil: 'networkidle' });
    await waitForServiceWorker(page);
    await ctx.setOffline(true);

    const r3 = await openOffline(page, `${base}/lessons/03`);
    expect(r3 && r3.status()).toBe(200);
    const r5 = await openOffline(page, `${base}/lessons/05.html`);
    expect(r5 && r5.status()).toBe(200);

    // الصفحة التي فشل حفظها تحوّل دون اتصال إلى صفحة «لا يوجد اتصال» بدل خطأ المتصفح،
    // وزر «إعادة المحاولة» فيها يعود إلى الصفحة المطلوبة
    await openOffline(page, `${base}/lessons/04`);
    await expect(page).toHaveURL(/\/offline\.html\?from=%2Flessons%2F04$/);
    await expect(page.locator('h1')).toContainText('غير محفوظة');
    await expect(page.locator('#offline-retry')).toHaveAttribute('href', '/lessons/04');
    await expect(page.locator('#offline-path')).toHaveText('/lessons/04');

    // وبعد عودة الاتصال تعود صفحة «لا يوجد اتصال» تلقائيًا إلى الصفحة المطلوبة،
    // فتُفتح وتُحفظ عند أول زيارة، فتعمل دون اتصال لاحقًا
    failPaths.clear();
    await ctx.setOffline(false);
    await page.waitForURL(`${base}/lessons/04`);
    await page.waitForLoadState('networkidle');
    await expect.poll(() => page.evaluate(async (u) => !!(await caches.match(u, { ignoreVary: true })), `${base}/lessons/04.html`)).toBe(true);
    await ctx.setOffline(true);
    const r4 = await openOffline(page, `${base}/lessons/04.html`);
    expect(r4 && r4.status()).toBe(200);
  } finally {
    await ctx.setOffline(false);
    await ctx.close();
    server.close();
  }
});
