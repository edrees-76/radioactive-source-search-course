// فحص كل صفحة على سطح المكتب (1366×850) والجوال (375×740):
// لا أخطاء JavaScript، لا أخطاء في الكونسول، لا طلبات محلية فاشلة،
// لا تمرير أفقي، وصفر مخالفات إتاحة WCAG 2 (A + AA) عبر axe-core.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { listPages, watchErrors } = require('./helpers/site');

for (const pagePath of listPages()) {
  test(pagePath, async ({ page }) => {
    const errors = await watchErrors(page);

    await page.goto(`/${pagePath}`, { waitUntil: 'load' });
    await page.waitForTimeout(500); // مهلة قصيرة لتشغيل السكربتات بعد التحميل

    // 1) لا أخطاء
    expect(errors, 'page/console/network errors').toEqual([]);

    // 2) لا تمرير أفقي (المحتوى أعرض من الشاشة)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(1);

    // 3) الإتاحة: WCAG 2 A + AA
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.nodes.length}): ${v.help} -> ${v.nodes[0].target.join(' ')}`
    );
    expect(summary, 'axe WCAG violations').toEqual([]);
  });
}


test('sw.js offline navigation works for .html and clean URLs after 308 redirects', async ({ browser }) => {
  const http = require('http');
  const fs = require('fs');
  const path = require('path');
  const ROOT = path.resolve(__dirname, '..');
  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
    '.json': 'application/json',
  };

  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (reqPath.endsWith('.html')) {
      const clean = reqPath === '/index.html' ? '/' : reqPath.slice(0, -5);
      res.writeHead(308, { Location: clean });
      return res.end();
    }
    const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    let filePath = path.join(ROOT, rel);
    if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
      filePath += '.html';
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') pageErrors.push(m.text()); });

  try {
    await page.goto(`${baseUrl}/lessons/01`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      for (let i = 0; i < 40; i++) {
        const cache = await caches.open('rss-static-v8');
        if (await cache.match('/lessons/05.html')) break;
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => {
          navigator.serviceWorker.addEventListener('controllerchange', r, { once: true });
          setTimeout(r, 5000);
        });
      }
    });

    await ctx.setOffline(true);

    for (const p of listPages()) {
      const clean = p === 'index.html' ? '/' : `/${p.slice(0, -5)}`;
      const rHtml = await page.goto(`${baseUrl}/${p}`, { waitUntil: 'domcontentloaded' });
      expect(rHtml && rHtml.status(), `offline .html failed: ${p}`).toBe(200);
      const rClean = await page.goto(`${baseUrl}${clean}`, { waitUntil: 'domcontentloaded' });
      expect(rClean && rClean.status(), `offline clean failed: ${clean}`).toBe(200);
    }

    await page.goto(`${baseUrl}/lessons/01#risk-estimates`, { waitUntil: 'domcontentloaded' });
    await page.locator('#risk-discussion-app .risk-q-btn').first().click();
    await expect(page.locator('#risk-discussion-app .risk-q-btn').first()).toHaveAttribute('aria-expanded', 'true');

    await page.goto(`${baseUrl}/lessons/02#task-device-match`, { waitUntil: 'domcontentloaded' });
    await page.locator('#tm-app [role="tab"]', { hasText: '4. التعرّف على النظير' }).click();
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
