// إضافات الدرس الثالث من كتاب الوكالة (IAEA NW-T-1.3): محتوى الخطة، وخبرة كل دور، وتاريخ المكان
const { test, expect } = require('@playwright/test');

test('الدرس الثالث: قائمة الخطة وجدول الخبرات وفقرة تاريخ المكان ظاهرة ومنسوبة إلى الوكالة', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/lessons/03.html', { waitUntil: 'load' });

  await expect(page.locator('#why #plan-checklist > li')).toHaveCount(6);
  await expect(page.locator('#roles #expertise-table tbody tr')).toHaveCount(4);
  await expect(page.locator('#coord #history-h')).toBeVisible();
  await expect(page.locator('#coord a[href="../references#ref-records-in-search"]')).toHaveCount(1);

  for (const sel of ['#why', '#roles', '#coord']) {
    const src = page.locator(`${sel} .iaea-src a[href="../references#ref-iaea-nw-t-1-3"]`);
    await expect(src).toHaveCount(1);
    await expect(src).toBeVisible();
  }
  // لا تُذكر الورشة في إضافات الكتاب
  for (const sel of ['#plan-checklist', '#expertise-table', '#history-h']) {
    expect(await page.locator(sel).innerText()).not.toContain('عمّان');
  }
  // علامة التحقق مرسومة بـ CSS، لا نص يُقرأ
  const before = await page.locator('#plan-checklist li').first().evaluate((el) => getComputedStyle(el, '::before').content);
  expect(before).toBe('""');
  expect(errors).toEqual([]);
});
