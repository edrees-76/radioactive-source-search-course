// صفحة 404: تُعرض من أي عمق، فيحدد سكربتها المضمَّن (المسموح ببصمته في CSP) جذر الموقع
// قبل تحميل الأنماط: «/» على Cloudflare Pages و«/radioactive-source-search-course/» على GitHub Pages.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, watchErrors } = require('./helpers/site');

async function expectStyled(page) {
  // الأنماط محمّلة: الترويسة داكنة، وليس الخلفية الافتراضية الشفافة
  const bg = await page.locator('.site-header').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe('rgba(0, 0, 0, 0)');
}

test('رابط خاطئ في عمق الموقع يعرض صفحة 404 بتنسيقها وروابطها الصحيحة', async ({ page }) => {
  const errors = await watchErrors(page);
  const res = await page.goto('/lessons/no-such-page.html');
  expect(res.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('لم نجد هذه الصفحة');
  await expectStyled(page);
  const base = new URL(page.url()).origin;
  expect(await page.locator('a', { hasText: 'التمرين العملي' }).first().evaluate((a) => a.href)).toBe(`${base}/lessons/05`);

  await page.locator('#nf-search').fill('تلوث');
  await page.locator('#nf-search').press('Enter');
  await page.waitForURL(/\/search\?q=/);
  await expect(page.locator('#site-search')).toHaveValue('تلوث');
  // الـ 404 للصفحة المطلوبة نفسها مقصودة؛ ولا خطأ غيرها (كل الأنماط والسكربتات وُجدت)
  const missing = /no-such-page|Failed to load resource: the server responded with a status of 404/;
  expect(errors.filter((e) => !missing.test(e))).toEqual([]);
});

test('على GitHub Pages (مسار فرعي) تُحمَّل الموارد من جذر المشروع', async ({ page }) => {
  const HOST = 'https://edrees-76.github.io';
  const PREFIX = '/radioactive-source-search-course/';
  const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  const requested = [];
  await page.route(`${HOST}/**`, (route) => {
    const p = new URL(route.request().url()).pathname;
    requested.push(p);
    const rel = p.startsWith(PREFIX) ? p.slice(PREFIX.length) : null;
    let file = rel && path.join(ROOT, rel);
    if (file && !fs.existsSync(file) && !path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
    if (file && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
    }
    return route.fulfill({ status: 404, contentType: TYPES['.html'], body: fs.readFileSync(path.join(ROOT, '404.html')) });
  });
  await page.goto(`${HOST}${PREFIX}lessons/old/name`);
  await expect(page.locator('h1')).toHaveText('لم نجد هذه الصفحة');
  await expectStyled(page);
  expect(await page.locator('a', { hasText: 'المراجع' }).first().evaluate((a) => a.href)).toBe(`${HOST}${PREFIX}references`);
  // لا طلب لأي مورد خارج جذر المشروع (مثل /assets/... على جذر النطاق)
  expect(requested.filter((p) => p.startsWith('/assets/'))).toEqual([]);
});

test('رابط «انتقل إلى المحتوى» في صفحة 404 يبقى في الصفحة وينقل التركيز إلى المحتوى', async ({ page }) => {
  await page.goto('/lessons/no-such-page.html');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  expect(new URL(page.url()).pathname).toBe('/lessons/no-such-page.html');
  await expect(page.locator('h1')).toHaveText('لم نجد هذه الصفحة');
});
