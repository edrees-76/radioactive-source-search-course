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

