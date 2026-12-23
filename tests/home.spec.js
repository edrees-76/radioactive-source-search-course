// صفحة الدخول والرئيسية وشريط التنقل: السلوك الذي يعتمد على السكربت في التصميم الجديد.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, watchErrors } = require('./helpers/site');

const DEVICES = 9;

// عامل الخدمة يقدّم الملفات من مخزنه فيتجاوز page.route، وله اختباراته (sw-offline)
test.use({ serviceWorkers: 'block' });

// متصفح الاختبار يرسم بالمعالج، فهو كجهاز بلا كرت شاشة: لا يبدأ مشهد الدخول ولا النموذج وحده.
// هذه تجعل الصفحة تقرأ اسم كرت شاشة حقيقي (0x9246 = UNMASKED_RENDERER_WEBGL)
const fakeGpu = (page) => page.addInitScript(() => {
  const get = WebGL2RenderingContext.prototype.getParameter;
  WebGL2RenderingContext.prototype.getParameter = function (key) {
    return key === 0x9246 ? 'Test GPU' : get.call(this, key);
  };
});

test('معرض الأجهزة: كل زر يقبل الضغط ويبدّل الاسم والصورة والملف، والصورة تبقى إن تعذّر النموذج', async ({ page }) => {
  await page.route('**/device-3d-viewer.js', (route) => route.abort()); // كأن العارض لا يعمل على هذا الجهاز
  await page.goto('/home.html');
  const buttons = page.locator('.device-picker button');
  await expect(buttons).toHaveCount(DEVICES);
  const names = new Set();
  // من الآخر إلى الأول حتى يتبدّل المعروض في كل ضغطة
  for (let i = DEVICES - 1; i >= 0; i--) {
    const b = buttons.nth(i);
    await b.click(); // يفشل إن غطّت الزينة الزر
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.device-picker [aria-pressed="true"]')).toHaveCount(1);
    const name = (await b.textContent()).trim();
    names.add(name);
    await expect(page.locator('#device-name')).toHaveText(name);
    await expect(page.locator('#device-poster')).toHaveAttribute('alt', new RegExp(name.replace(/[+]/g, '\\+')));
    for (const [sel, attr] of [['#device-poster', 'src'], ['#device-doc', 'href']]) {
      const file = await page.locator(sel).getAttribute(attr);
      expect(fs.existsSync(path.join(ROOT, file)), `${name}: ${file}`).toBe(true);
    }
  }
  expect(names.size).toBe(DEVICES);
  await expect(page.locator('#device-spin')).toHaveText('دوّر الجهاز');
  await page.locator('#device-spin').click();
  await expect(page.locator('#device-spin')).toContainText('تعذّر');
  await expect(page.locator('#device-poster')).toBeVisible();
});

test('معرض الأجهزة: النموذج يظهر عند الوصول إليه، ويبقى نموذج واحد، ويُحرَّر خارج الشاشة', async ({ page }) => {
  test.setTimeout(90_000); // WebGL بالمعالج أبطأ من كرت الشاشة
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fakeGpu(page);
  const errors = await watchErrors(page);
  await page.goto('/home.html');
  await expect(page.locator('.device-stage')).toHaveCount(0); // لا شيء يُحمَّل قبل الوصول إلى المعرض
  await page.locator('#device-stand').scrollIntoViewIfNeeded();
  const canvas = page.locator('#device-stand canvas');
  await expect(canvas).toBeVisible({ timeout: 40_000 });
  await page.locator('[data-device="radeye"]').click();
  await expect(page.getByRole('application')).toHaveAttribute('aria-label', /RadEye/, { timeout: 40_000 });
  await expect(canvas).toHaveCount(1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(canvas).toHaveCount(0);
  await expect(page.locator('#device-poster')).toBeVisible();
  expect(errors).toEqual([]);
});

test('رحلة الدروس: «الدرس التالي» أول درس غير مكتمل، ولا يظهر بعد إكمالها كلها', async ({ page }) => {
  const visit = async (ids) => {
    await page.goto('/home.html');
    await page.evaluate((x) => localStorage.setItem('rss_completed_lessons', JSON.stringify(x)), ids);
    await page.reload();
  };
  await visit(['01', '03']);
  await expect(page.locator('.is-next')).toHaveCount(1);
  await expect(page.locator('.is-next')).toHaveAttribute('data-lesson-id', '02');
  await expect(page.locator('.is-completed')).toHaveCount(2);
  await expect(page.locator('#progress-bar')).toHaveAttribute('aria-valuenow', '2');
  await expect(page.locator('#progress-percent')).toHaveText('40%');
  await visit(['01', '02', '03', '04', '05']);
  await expect(page.locator('.is-next')).toHaveCount(0);
  await expect(page.locator('#progress-percent')).toHaveText('100%');
});

test('صفحة الدخول: القراءة ترتفع قرب المصدر وتظهر القاعدة، ولا حركة تلقائية مع «تقليل الحركة»', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await watchErrors(page);
  await page.goto('/index.html');
  const read = async () => Number(await page.locator('.gate-reading').textContent());
  await expect(page.locator('.gate-pause')).toHaveAttribute('aria-pressed', 'true');
  const far = await read();
  await page.waitForTimeout(600);
  expect(await read()).toBe(far);
  const src = await page.locator('.gate-source').boundingBox();
  const dev = await page.locator('.gate-device').evaluate((el) => el.offsetHeight);
  await page.mouse.move(src.x + src.width / 2 + 10, src.y + src.height / 2 + dev * 0.55);
  expect(await read()).toBeGreaterThan(far * 5);
  await expect(page.locator('.gate-hint')).toContainText('ابتعد');
  await page.getByRole('link', { name: 'دخول الموقع' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('البحث وتأمين');
  await expect(page).toHaveURL(/\/home/);
  expect(errors).toEqual([]);
});

// شاشة صغيرة في اختباري الحركة: رسم المشهد كاملًا بالمعالج قد يجمّد المتصفح ثواني طويلة
const devicePlace = (page) => page.locator('.gate-device').evaluate((el) => el.style.transform);

test('صفحة الدخول: بلا كرت شاشة يبدأ المشهد ساكنًا، والزر يشغّله ثم يوقفه', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 560 });
  await page.goto('/index.html');
  const pause = page.locator('.gate-pause');
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  const a = await devicePlace(page);
  await page.waitForTimeout(400);
  expect(await devicePlace(page)).toBe(a);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => devicePlace(page)).not.toBe(a);
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  const b = await devicePlace(page);
  await page.waitForTimeout(400);
  expect(await devicePlace(page)).toBe(b);
});

test('صفحة الدخول: بكرت شاشة يبدأ المشهد متحركًا', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 560 });
  await fakeGpu(page);
  await page.goto('/index.html');
  const a = await devicePlace(page);
  await expect.poll(() => devicePlace(page)).not.toBe(a);
  const pause = page.locator('.gate-pause');
  await expect(pause).toHaveAttribute('aria-pressed', 'false');
  await pause.click();
});

// على الورق لا لون ولا خلفية: بلا الشطب والكلمة يُقرأ التصرّف الخاطئ كأنه نصيحة
test('الطباعة: التصرّف الخاطئ مشطوب ومكتوب بجانبه أنه خاطئ', async ({ page }) => {
  await page.goto('/home.html');
  await page.emulateMedia({ media: 'print' });
  const wrong = page.locator('.wrong');
  await expect(wrong).toHaveCount(4);
  for (const item of await wrong.all()) {
    expect(await item.locator('svg').evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
    expect((await item.locator('.sr-only').boundingBox()).width).toBeGreaterThan(40);
  }
});

test('شريط التنقل: يصل إلى كل الأقسام، ويبرز القسم الظاهر في الرئيسية', async ({ page }) => {
  await page.goto('/lessons/02.html');
  const nav = page.locator('#site-nav');
  await expect(nav.getByRole('link', { name: 'الأجهزة' })).toHaveAttribute('href', '../home#devices');
  const training = nav.getByRole('button', { name: 'التدريب' });
  await training.click();
  await expect(nav.getByRole('link', { name: 'المعمل' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(training).toHaveAttribute('aria-expanded', 'false');
  await expect(training).toBeFocused();
  const hrefs = await nav.locator('a').evaluateAll((links) => links.map((a) => new URL(a.href).pathname.replace(/^\//, '')));
  for (const page_ of ['home', 'lessons/01', 'lessons/05', 'tools', 'scenarios', 'quiz', 'review', 'mind-map', 'references', 'glossary', 'pocket', 'help', 'search']) {
    expect(hrefs, page_).toContain(page_);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/device-3d-viewer.js', (route) => route.abort()); // لا حاجة إلى النموذج هنا
  await page.goto('/home.html#devices');
  await expect(nav.locator('.is-here')).toHaveText('الأجهزة');
  await page.evaluate(() => document.getElementById('training').scrollIntoView({ behavior: 'instant' }));
  await expect(nav.locator('.is-here > button')).toHaveText('التدريب');
});
