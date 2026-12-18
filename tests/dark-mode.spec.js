// الوضع الداكن: زر التبديل، حفظ الاختيار، اتباع إعداد الجهاز، تباين axe، وبقاء الطباعة فاتحة.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const PAGES = ['home.html', 'lessons/01.html', 'lessons/02.html', 'lessons/03.html', 'lessons/04.html', 'lessons/05.html',
  'quiz.html', 'tools.html', 'glossary.html', 'review.html', 'scenarios.html', 'pocket.html', 'search.html',
  'help.html', 'references.html', 'mind-map.html', 'offline.html'];
const theme = (page) => page.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.themePref]);

test('ضغطة واحدة تبدّل بين الفاتح والداكن، والاختيار يُحفظ بين الصفحات', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/home.html');
  expect(await theme(page)).toEqual(['light', 'auto']);
  await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('.theme-toggle').click();
  expect(await theme(page)).toEqual(['dark', 'dark']);
  await page.goto('/lessons/01.html');
  expect(await theme(page)).toEqual(['dark', 'dark']);
  await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.theme-toggle').click();
  expect(await theme(page)).toEqual(['light', 'light']);
  await page.locator('.theme-toggle').click();
  expect(await theme(page)).toEqual(['dark', 'dark']);
});

test('الجهاز على الداكن: ضغطة واحدة تعيد الفاتح', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/home.html');
  expect(await theme(page)).toEqual(['dark', 'auto']);
  await page.locator('.theme-toggle').click();
  expect(await theme(page)).toEqual(['light', 'light']);
});

test('«تابع من حيث توقفت» مقروء على الأصفر في الوضع الداكن', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('rss_theme', 'dark'); localStorage.setItem('rss_last_lesson', '05'); });
  await page.goto('/home.html');
  await expect(page.locator('#resume-link')).toBeVisible();
  expect(await page.locator('#resume-link strong').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(10, 46, 59)');
});

test('التلقائي يتبع إعداد الجهاز', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/home.html');
  expect(await theme(page)).toEqual(['dark', 'auto']);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(() => theme(page)).toEqual(['light', 'auto']);
});

test('الطباعة فاتحة حتى في الوضع الداكن', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rss_theme', 'dark'));
  await page.goto('/lessons/01.html');
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(await bg()).toBe('rgb(13, 23, 27)');
  await page.emulateMedia({ media: 'print' });
  expect(await bg()).not.toBe('rgb(13, 23, 27)');
});

for (const mode of ['dark', 'light']) {
  test(`تباين الألوان (axe) في الوضع ${mode === 'dark' ? 'الداكن' : 'الفاتح'}`, async ({ page }) => {
    test.setTimeout(240000);
    await page.addInitScript((t) => localStorage.setItem('rss_theme', t), mode);
    const bad = [];
    for (const pg of PAGES) {
      await page.goto('/' + pg, { waitUntil: 'load' });
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
      const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      for (const v of r.violations) bad.push(`${pg}: ${v.nodes.length} × ${v.nodes[0].target.join(' ')}`);
    }
    expect(bad).toEqual([]);
  });
}
