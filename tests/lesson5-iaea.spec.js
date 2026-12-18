// إضافات الدرس الخامس من كتاب الوكالة (IAEA NW-T-1.3): «لماذا يهمّ بلاغك؟» و«ماذا يحدث بعد بلاغك؟»
const { test, expect } = require('@playwright/test');

test('الدرس الخامس: قسما الكتاب ظاهران، في الفهرس، وصورهما محمّلة ومنسوبة إلى الوكالة', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/lessons/05.html', { waitUntil: 'load' });

  for (const id of ['why-report', 'after-report']) {
    const sec = page.locator(`#${id}`);
    await expect(sec).toBeVisible();
    await expect(page.locator(`.lesson-aside .toc a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`.toc-mobile .toc a[href="#${id}"]`)).toHaveCount(1);
    await expect(sec.locator('.iaea-src a[href="../references#ref-iaea-nw-t-1-3"]')).toHaveCount(1);
    // لا تُذكر الورشة في إضافات الكتاب
    expect(await sec.innerText()).not.toContain('عمّان');
  }

  // ترتيب الأقسام: «لماذا يهمّ بلاغك؟» قبل المحاكاة، و«ماذا يحدث بعد بلاغك؟» قبل «اختبر فهمك»
  const order = await page.evaluate(() =>
    ['intro', 'why-report', 'simulation', 'after-report', 'lesson-check'].map((id) => {
      const el = document.getElementById(id);
      return el.getBoundingClientRect().top + window.scrollY;
    }));
  expect([...order].sort((a, b) => a - b)).toEqual(order);

  const imgs = page.locator('#scrap-looks img');
  await expect(imgs).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const img = imgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    expect((await img.getAttribute('alt')).length).toBeGreaterThan(10);
  }
  await expect(page.locator('#scrap-looks .lesson-media-source')).toHaveCount(3);
  for (const t of await page.locator('#scrap-looks .lesson-media-source').allInnerTexts()) {
    expect(t).toContain('الوكالة الدولية للطاقة الذرية');
  }

  await expect(page.locator('#after-report-flow > li')).toHaveCount(3);
  await page.locator('#after-report-flow a[href="04#post-handover"]').click();
  await expect(page).toHaveURL(/\/lessons\/04(\.html)?#post-handover$/);
  await expect(page.locator('#post-handover')).toBeVisible();
  expect(errors).toEqual([]);
});
