// إضافات الدرس الثاني من كتاب الوكالة (IAEA NW-T-1.3): ثابت غاما، واختبارات المسحة،
// وحدود طيف غاما، ورصد الإشعاع في موقع العمل
const { test, expect } = require('@playwright/test');

test('الدرس الثاني: جدول ثابت غاما وأشرطته متطابقان، والإضافات منسوبة إلى الوكالة', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/lessons/02.html', { waitUntil: 'load' });

  const rows = page.locator('#gamma-constants tbody tr');
  await expect(rows).toHaveCount(7);
  const tableValues = (await page.locator('#gamma-constants tbody tr td:last-child').allInnerTexts()).map((t) => t.trim());
  const barValues = (await page.locator('.gamma-bars .gb-val').allInnerTexts()).map((t) => t.trim());
  expect(barValues).toEqual(tableValues);
  expect(tableValues[0]).toBe('360');
  // الأشرطة تكرار بصري للجدول: مخفية عن قارئ الشاشة، وأطولها للكوبالت‑60
  await expect(page.locator('.gamma-bars')).toHaveAttribute('aria-hidden', 'true');
  const widths = await page.locator('.gamma-bars .gb-bar').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
  expect(Math.max(...widths)).toBe(widths[0]);
  expect(widths[0] / widths[5]).toBeGreaterThan(50);

  const img = page.locator('#swipe-tests-fig img');
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.locator('#swipe-tests-fig .lesson-media-source')).toContainText('الوكالة الدولية للطاقة الذرية');

  for (const sel of ['#detects', '#spectrum', '#site-monitoring']) {
    await expect(page.locator(`${sel} .iaea-src a[href="../references#ref-iaea-nw-t-1-3"]`).first()).toBeVisible();
    expect(await page.locator(sel).innerText()).not.toContain('عمّان');
  }
  await expect(page.locator('#beyond-gamma-h')).toBeVisible();
  expect(errors).toEqual([]);
});
