// محطات الدروس في رأس كل درس: تصل إلى الدروس الخمسة، وتبرز الدرس المفتوح، وتُعلِّم ما اكتمل.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers/site');

const IDS = ['01', '02', '03', '04', '05'];
test.use({ serviceWorkers: 'block' });

test('محطات الدروس: كل درس يبرز محطته، واسمها عنوان الصفحة التي تفتحها', async ({ page }) => {
  const names = {};
  for (const id of IDS) {
    await page.goto(`/lessons/${id}.html`, { waitUntil: 'domcontentloaded' });
    const steps = page.locator('.lesson-steps a');
    expect(await steps.evaluateAll((links) => links.map((a) => new URL(a.href).pathname))).toEqual(IDS.map((n) => `/lessons/${n}`));
    await expect(page.locator('.lesson-steps [aria-current="page"]')).toHaveCount(1);
    await expect(steps.nth(IDS.indexOf(id))).toHaveAttribute('aria-current', 'page');
    names[id] = await steps.locator('span').allTextContents();
    expect((await page.locator('h1').textContent()).trim()).toBe(names[id][IDS.indexOf(id)]);
  }
  for (const id of IDS) expect(names[id]).toEqual(names['01']);
});

test('محطات الدروس: زر «أكملت الدرس» يعلّم محطته ويلغيها، والعلامة مقروءة لا لون فقط', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/lessons/03.html');
  await page.evaluate(() => localStorage.setItem('rss_completed_lessons', JSON.stringify(['01'])));
  await page.reload();
  const nav = page.getByRole('navigation', { name: 'دروس الدورة' });
  await expect(nav.getByRole('link', { name: /مكتمل/ })).toHaveCount(1);
  await expect(nav.getByRole('link', { name: /المصادر المشعة اليتيمة.*مكتمل/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'أكملت الدرس' }).click();
  await expect(nav.getByRole('link', { name: /الاستعداد والتخطيط.*مكتمل/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'إلغاء تحديد الاكتمال' }).click();
  await expect(nav.getByRole('link', { name: /مكتمل/ })).toHaveCount(1);
  expect(errors).toEqual([]);
});
