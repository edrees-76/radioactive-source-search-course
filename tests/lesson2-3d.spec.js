// الدرس 2: فتح كل عارض ثلاثي الأبعاد والتأكد أنه يعمل دون رسالة خطأ.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers/site');

// أي زر يحمل سمة على شكل data-<اسم الجهاز>-3d-toggle
// (يشمل data-device-3d-toggle المستقبلية وأي جهاز جديد تلقائيًا)
// عدد العارضات المتوقع في الدرس 2 حاليًا (9). عند إضافة جهاز جديد حدّث هذا الرقم.
const EXPECTED_VIEWERS = 9;

test('lesson 2: every 3D viewer opens without error', async ({ page }) => {
  test.setTimeout(120_000); // WebGL بالمعالج أبطأ من كرت الشاشة
  const errors = await watchErrors(page);
  await page.goto('/lessons/02.html', { waitUntil: 'load' });

  // نجمع أسماء سمات أزرار التبديل الموجودة في الصفحة
  const toggleAttrs = await page.evaluate(() => {
    const names = new Set();
    for (const el of document.querySelectorAll('button, [role="button"]')) {
      for (const a of el.getAttributeNames()) if (/^data-[\w-]+-3d-toggle$/.test(a)) names.add(a);
    }
    return [...names];
  });
  expect(toggleAttrs.length, `3D toggles found: ${toggleAttrs.join(', ')}`).toBe(EXPECTED_VIEWERS);

  for (const attr of toggleAttrs) {
    await test.step(attr, async () => {
      const btn = page.locator(`[${attr}]`).first();
      const panel = page.locator(`#${await btn.getAttribute('aria-controls')}`);
      const status = panel.locator('[data-radiagem-3d-status]');
      const canvas = panel.locator('[data-radiagem-3d-stage] canvas');

      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'true');

      // ننتظر انتهاء التحميل: إما ظهور اللوحة (canvas) أو رسالة خطأ
      const errorStatus = panel.locator('[data-radiagem-3d-status].is-error');
      await expect(canvas.or(errorStatus).first()).toBeVisible({ timeout: 30_000 });
      await expect(errorStatus, `${attr}: error status shown: ${await status.textContent()}`).toBeHidden();
      await expect(canvas, `${attr}: 3D canvas visible`).toBeVisible();
      const ctxOk = await canvas.evaluate((c) => {
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        return !!gl && !gl.isContextLost() && c.width > 0 && c.height > 0;
      });
      expect(ctxOk, `${attr}: WebGL context alive`).toBe(true);

      // صورة للوحة في تقرير الفحص (مفيدة عند المراجعة)
      await test.info().attach(`${attr}.png`, { body: await panel.screenshot(), contentType: 'image/png' });

      await btn.click(); // إغلاق اللوحة قبل الانتقال للجهاز التالي
      await expect(btn).toHaveAttribute('aria-expanded', 'false');
    });
  }

  expect(errors, 'page/console/network errors').toEqual([]);
});
