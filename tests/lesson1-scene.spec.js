// مشهد «أين تختبئ المصادر؟» في الدرس الأول: الكشف والعدّاد ولوحة المفاتيح، والرابط من نتائج البحث،
// وموضع الشرح على الهاتف، والطباعة، وإيقاف JavaScript، والإتاحة في الوضعين الفاتح والداكن.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { watchErrors, isLocal } = require('./helpers/site');

const PLACES = ['hs-store', 'hs-factory', 'hs-scrap', 'hs-clinic', 'hs-roof', 'hs-road'];
const place = (page, id) => page.locator('#' + id);
const text = (page, id) => page.locator(`#${id}-text`);
const opened = (page) => page.locator('.hs-text:visible');

test.use({ serviceWorkers: 'block' });

async function openLesson(page) {
  const errors = await watchErrors(page);
  await page.goto('/lessons/01.html', { waitUntil: 'load' });
  return errors;
}

test('كل مكان يكشف ما فيه ويفتح شرحه وحده، والعدّاد يحسب المكان مرة واحدة', async ({ page }) => {
  const errors = await openLesson(page);
  const count = page.locator('.hs-count');
  expect(await page.locator('.hs-place').evaluateAll((all) => all.map((b) => b.id))).toEqual(PLACES);
  await expect(opened(page)).toHaveCount(0);
  await expect(count).toHaveText('كشفت 0 من 6');

  for (const [i, id] of PLACES.entries()) {
    await place(page, id).click();
    await expect(opened(page)).toHaveCount(1);
    await expect(text(page, id)).toBeVisible();
    await expect(place(page, id)).toHaveAttribute('aria-expanded', 'true');
    await expect(count).toHaveText(`كشفت ${i + 1} من 6`);
    // سطر المصدر يقول إن رقم الصفحة مكتوب مع كل مكان
    await expect(text(page, id)).toContainText(/\(ص \d+\)/);
  }
  await expect(page.locator('.hs-end')).toContainText('لا تلمس الجسم ولا تنقله');

  // الضغط مرة أخرى يطوي الشرح، والمكان يبقى مكشوفًا ولا يُحسب ثانية
  await place(page, 'hs-road').click();
  await expect(opened(page)).toHaveCount(0);
  await expect(place(page, 'hs-road')).toHaveClass(/is-found/);
  await place(page, 'hs-store').click();
  await expect(count).toHaveText('كشفت 6 من 6');
  expect(errors).toEqual([]);
});

test('لوحة المفاتيح: Enter وSpace يفتحان الشرح ويطويانه، وTab ينتقل إلى المكان التالي', async ({ page }) => {
  await openLesson(page);
  await place(page, 'hs-store').focus();
  await page.keyboard.press('Enter');
  await expect(text(page, 'hs-store')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(text(page, 'hs-store')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(place(page, 'hs-factory')).toBeFocused();
  expect(await place(page, 'hs-factory').evaluate((b) => getComputedStyle(b).outlineStyle)).toBe('solid');
});

test('خط المسح يمر مرة واحدة عند الوصول إلى المشهد، ويتوقف عند أول ضغطة', async ({ page }) => {
  await openLesson(page);
  const root = page.locator('#hidden-sources');
  const scene = page.locator('.hs-scene');
  await expect(root).not.toHaveClass(/is-scanning/);
  await scene.scrollIntoViewIfNeeded();
  await expect(root).toHaveClass(/is-scanning/);
  await place(page, 'hs-store').click();
  await expect(root).not.toHaveClass(/is-scanning/);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(scene).not.toBeInViewport();
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toBeInViewport({ ratio: 0.9 });
  await expect(root).not.toHaveClass(/is-scanning/);
});

test('نتيجة البحث عن مكان تصل إليه وشرحه مفتوح', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/search.html?q=' + encodeURIComponent('صواعق'), { waitUntil: 'load' });
  await page.locator('.sr-title', { hasText: 'قضيب صواعق مشع' }).click();
  await expect(page).toHaveURL(/lessons\/01(\.html)?#hs-roof$/);
  await expect(place(page, 'hs-roof')).toHaveAttribute('aria-expanded', 'true');
  await expect(text(page, 'hs-roof')).toBeInViewport({ ratio: 0.95 });
  // المكان نفسه تحت الشريط العلوي لا خلفه
  const header = await page.locator('.site-header').evaluate((h) => h.getBoundingClientRect().bottom);
  expect(await place(page, 'hs-roof').evaluate((b) => b.getBoundingClientRect().top)).toBeGreaterThanOrEqual(header - 1);
  expect(errors).toEqual([]);
});

test('الهاتف: الشرح تحت صف المكان نفسه، والمكان المضغوط لا يقفز حين يُطوى شرح فوقه', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await openLesson(page);
  for (const id of PLACES) {
    await place(page, id).click();
    const box = await page.evaluate((id) => {
      const r = (el) => el.getBoundingClientRect();
      const t = r(document.getElementById(id + '-text'));
      return { gap: t.top - r(document.getElementById(id)).bottom, narrower: r(document.querySelector('.hs-scene')).width - t.width };
    }, id);
    expect(Math.abs(box.gap), id).toBeLessThan(2);
    expect(Math.abs(box.narrower), id).toBeLessThan(2);
  }

  await place(page, 'hs-store').click();
  const jump = await page.evaluate(() => {
    // Chrome يثبّت الموضع بنفسه حين يتغيّر ما فوقه، وSafari لا يفعل: نوقف التثبيت لنختبر تعويض الصفحة
    document.documentElement.style.overflowAnchor = 'none';
    const btn = document.getElementById('hs-roof');
    window.scrollBy({ top: btn.getBoundingClientRect().top - 100, behavior: 'instant' });
    const before = btn.getBoundingClientRect().top;
    btn.click();
    return Math.abs(btn.getBoundingClientRect().top - before);
  });
  expect(jump).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('الطباعة وإيقاف JavaScript: نصوص الأماكن الستة كلها ظاهرة', async ({ page, browser }) => {
  await openLesson(page);
  await page.emulateMedia({ media: 'print' });
  for (const id of PLACES) await expect(text(page, id)).toBeVisible();
  await expect(page.locator('.hs-count')).toBeHidden();

  const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' });
  const plain = await context.newPage();
  await plain.route((url) => !isLocal(url.href), (route) => route.abort());
  await plain.goto(page.url(), { waitUntil: 'load' });
  for (const id of PLACES) await expect(text(plain, id)).toBeVisible();
  await expect(plain.locator('.hs-count')).toBeHidden();
  await context.close();
});

for (const colorScheme of ['light', 'dark']) {
  test(`الإتاحة (axe) والأماكن كلها مكشوفة: ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await openLesson(page);
    for (const id of PLACES) await place(page, id).click();
    const { violations } = await new AxeBuilder({ page }).include('#hidden-sources').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`)).toEqual([]);
  });
}
