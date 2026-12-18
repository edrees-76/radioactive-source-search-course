// صفحة المراجع: «حفظ كل المراجع للعمل دون اتصال» (save-docs.js + رسائل عامل الخدمة).
const { test, expect } = require('@playwright/test');

const NEVER_OPENED = 'assets/amman-workshop-pdfs/co-60-search-and-recovery-plan.pdf';

async function openWithServiceWorker(page) {
  await page.goto('/references.html');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((r) => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 5000); });
    }
  });
}

const fetchStatus = (page, url) => page.evaluate((u) => fetch(u).then((r) => r.status, () => 'network-error'), url);

test('حفظ كل المراجع ثم فتح ملف لم يُفتح من قبل دون اتصال، ثم حذف النسخ', async ({ page, context }) => {
  test.slow(); // نحو 64 MB من الملفات
  await openWithServiceWorker(page);
  const panel = page.locator('#docs-offline');
  const status = page.locator('#docs-offline-status');
  await expect(panel).toBeVisible();
  await expect(status).toContainText('لم يُحفظ أي مرجع بعد');
  await expect(page.locator('#docs-offline-clear')).toBeHidden();

  // قبل الحفظ: الملف غير متاح دون اتصال
  await context.setOffline(true);
  expect(await fetchStatus(page, NEVER_OPENED)).toBe('network-error');
  await context.setOffline(false);

  await page.locator('#docs-offline-save').click();
  await expect(status).toContainText('كل المراجع محفوظة', { timeout: 120_000 });
  await expect(page.locator('#docs-offline-save')).toBeHidden();
  await expect(page.locator('#docs-offline-progress')).toBeHidden();

  await context.setOffline(true);
  expect(await fetchStatus(page, NEVER_OPENED)).toBe(200);
  await context.setOffline(false);

  page.once('dialog', (d) => d.accept());
  await page.locator('#docs-offline-clear').click();
  await expect(status).toContainText('لم يُحفظ أي مرجع بعد');
  expect(await page.evaluate((u) => caches.match(new URL(u, location.href).href).then(Boolean), NEVER_OPENED)).toBe(false);
});

test('عامل الخدمة يرفض حفظ ما ليس PDF من الموقع نفسه', async ({ page }) => {
  await openWithServiceWorker(page);
  const result = await page.evaluate(() => new Promise((resolve) => {
    navigator.serviceWorker.addEventListener('message', function on(e) {
      if (e.data && e.data.type === 'docs:done') { navigator.serviceWorker.removeEventListener('message', on); resolve(e.data); }
    });
    navigator.serviceWorker.controller.postMessage({ type: 'docs:save', urls: ['https://example.com/x.pdf', 'home.html', 'assets/js/main.js'] });
  }));
  expect(result.total).toBe(0);
});
