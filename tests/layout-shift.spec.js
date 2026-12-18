// قفزة المحتوى أثناء التحميل (CLS): القائمة لا تُعرض مفتوحة ثم تُطوى، والأجزاء التي ترسمها السكربتات
// تحجز مكانها. الشبكة والمعالج مُبطَّآن حتى يتأخر main.js كما على جوال حقيقي.
const { test, expect } = require('@playwright/test');

const PAGES = ['home', 'lessons/04', 'quiz', 'review', 'scenarios', 'tools', 'references'];

async function measureCls(page, url) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  return page.evaluate(() => window.__cls);
}

for (const [label, viewport] of [['الحاسوب', { width: 1366, height: 850 }], ['الجوال', { width: 390, height: 844 }]]) {
  test.describe(`قفزة المحتوى على ${label}`, () => {
    test.use({ viewport });
    for (const p of PAGES) {
      test(`${p}: أقل من 0.1`, async ({ page }) => {
        test.setTimeout(90_000);
        expect(await measureCls(page, '/' + p + '.html')).toBeLessThan(0.1);
      });
    }
  });
}

test('دون JavaScript تبقى القائمة المسطّحة ظاهرة (العرض البديل)', async ({ browser }) => {
  for (const viewport of [{ width: 1366, height: 850 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport });
    const page = await ctx.newPage();
    await page.goto('/home.html');
    await expect(page.locator('#site-nav')).toBeVisible();
    await expect(page.locator('#site-nav a[href$="search"]')).toBeVisible();
    await expect(page.locator('#lab-app')).toHaveCount(0);
    await ctx.close();
  }
});
