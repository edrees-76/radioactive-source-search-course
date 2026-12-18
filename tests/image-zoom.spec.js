// فحص تكبير الصور بملء الشاشة (assets/js/image-zoom.js):
// أزرار «تكبير» على الصور المؤهلة فقط، وعارض بملء الشاشة بزر إغلاق ظاهر،
// والإغلاق بالزر وESC وزر الرجوع، وعودة التركيز، وقفل التمرير، وإتاحة العارض (axe).
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { watchErrors } = require('./helpers/site');

const LESSON = '/lessons/01.html';
// صورة SVG مؤهلة للتكبير في الدرس الأول (كانت دورة حياة المصدر قبل تحويلها إلى مخطط HTML)
const LIFECYCLE = 'figure:has(img[src*="industrial-gauge"])';

test.describe('هاتف 375×740', () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });

  test('أزرار التكبير للصور المؤهلة فقط وبأسماء عربية', async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto(LESSON, { waitUntil: 'load' });

    const buttons = page.locator('.iz-btn');
    await expect(buttons.first()).toBeVisible();
    const n = await buttons.count();
    expect(n, 'صور مؤهلة في الدرس الأول').toBeGreaterThanOrEqual(5);
    for (let i = 0; i < n; i++) {
      const label = await buttons.nth(i).getAttribute('aria-label');
      expect(label).toMatch(/^تكبير الصورة: .+/);
      const box = await buttons.nth(i).boundingBox();
      if (box) {
        expect(box.width, 'عرض هدف اللمس').toBeGreaterThanOrEqual(44);
        expect(box.height, 'ارتفاع هدف اللمس').toBeGreaterThanOrEqual(44);
      }
    }
    // لا زر على الشعارات والصور الزخرفية (alt فارغ) ولا داخل الترويسة والتذييل
    expect(await page.locator('header .iz-btn, footer .iz-btn').count()).toBe(0);
    expect(await page.locator('img[alt=""].iz-zoomable').count()).toBe(0);
    expect(await page.locator('.footer-org img.iz-zoomable').count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test('الفتح والإغلاق بالزر وESC وزر الرجوع مع عودة التركيز وقفل التمرير', async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto(LESSON, { waitUntil: 'load' });
    const url = page.url();
    const overlay = page.locator('.iz-overlay');
    const trigger = page.locator(`${LIFECYCLE} .iz-btn`);
    await trigger.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);

    // فتح
    await trigger.click();
    await expect(overlay).toBeVisible();
    await expect(overlay).toHaveAttribute('role', 'dialog');
    await expect(overlay).toHaveAttribute('aria-modal', 'true');

    // زر الإغلاق داخل الشاشة وكبير وعليه التركيز
    const closeBtn = page.locator('.iz-close');
    const cb = await closeBtn.boundingBox();
    expect(cb.x).toBeGreaterThanOrEqual(0);
    expect(cb.y).toBeGreaterThanOrEqual(0);
    expect(cb.x + cb.width).toBeLessThanOrEqual(375);
    expect(cb.height).toBeGreaterThanOrEqual(48);
    await expect(closeBtn).toBeFocused();
    await expect(closeBtn).toContainText('إغلاق');

    // الصورة تملأ عرض الشاشة تقريبًا ولا تتجاوز ارتفاعها
    const mb = await page.locator('.iz-media').boundingBox();
    expect(mb.width).toBeGreaterThanOrEqual(375 * 0.95);
    expect(mb.width).toBeLessThanOrEqual(375 + 1);

    // قفل تمرير الصفحة خلف العارض
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);

    // الإغلاق بالزر → يعود التركيز إلى زر التكبير ويعود التمرير
    await closeBtn.click();
    await expect(overlay).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
    expect(page.url()).toBe(url);

    // الإغلاق بـ ESC
    await trigger.click();
    await expect(overlay).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(overlay).toBeHidden();
    await expect(trigger).toBeFocused();

    // زر الرجوع يغلق العارض ويبقى المستخدم في الصفحة نفسها
    await trigger.click();
    await expect(overlay).toBeVisible();
    await page.goBack();
    await expect(overlay).toBeHidden();
    expect(page.url()).toBe(url);
    await expect(page.locator('h1').first()).toBeVisible();

    // لا يتراكم سجل التصفح بعد فتح وإغلاق متكرر بالزر
    const before = await page.evaluate(() => history.length);
    await trigger.click();
    await page.locator('.iz-close').click();
    await expect(overlay).toBeHidden();
    await expect.poll(() => page.evaluate(() => history.length)).toBeLessThanOrEqual(before + 1);
    await page.goBack().catch(() => {});
    expect(errors).toEqual([]);
  });

  test('التكبير بالأزرار والنقر المزدوج والنقر على الخلفية للإغلاق', async ({ page }) => {
    await page.goto(LESSON, { waitUntil: 'load' });
    const trigger = page.locator(`${LIFECYCLE} .iz-btn`);
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const level = page.locator('.iz-level');
    await expect(level).toHaveText('100%');
    await expect(page.locator('.iz-tool[aria-label="تصغير"]')).toBeDisabled();

    const w0 = (await page.locator('.iz-media').boundingBox()).width;
    await page.locator('.iz-tool[aria-label="تكبير أكثر"]').click();
    await expect(level).toHaveText('150%');
    const w1 = (await page.locator('.iz-media').boundingBox()).width;
    expect(w1).toBeGreaterThan(w0 * 1.4);
    await page.locator('.iz-tool[aria-label="تصغير"]').click();
    await expect(level).toHaveText('100%');

    // النقر المزدوج: 2.5× ثم عودة
    const stage = await page.locator('.iz-stage').boundingBox();
    const cx = stage.x + stage.width / 2;
    const cy = stage.y + stage.height / 2;
    await page.touchscreen.tap(cx, cy);
    await page.touchscreen.tap(cx, cy);
    await expect(level).toHaveText('250%');
    await page.touchscreen.tap(cx, cy);
    await page.touchscreen.tap(cx, cy);
    await expect(level).toHaveText('100%');

    // نقرة على الخلفية الفارغة فوق الصورة تغلق العارض
    await page.touchscreen.tap(stage.x + 20, stage.y + 6);
    await expect(page.locator('.iz-overlay')).toBeHidden();
  });

  test('الرسم المضمّن (SVG) يُكبَّر دون تكرار id وبتسمية نصية', async ({ page }) => {
    await page.goto(LESSON, { waitUntil: 'load' });
    const trigger = page.locator('.exposure-card--irradiation .iz-btn');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const svg = page.locator('.iz-overlay svg.iz-media');
    await expect(svg).toBeVisible();
    expect(await svg.getAttribute('aria-label')).toMatch(/.+/);
    const dup = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((n) => n.id);
      return ids.filter((id, i) => ids.indexOf(id) !== i);
    });
    expect(dup, 'معرّفات مكررة').toEqual([]);
  });

  test('إتاحة العارض مفتوحًا (axe WCAG A/AA)', async ({ page }) => {
    await page.goto(LESSON, { waitUntil: 'load' });
    const trigger = page.locator(`${LIFECYCLE} .iz-btn`);
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.locator('.iz-overlay')).toBeVisible();
    const results = await new AxeBuilder({ page }).include('.iz-overlay').withTags(['wcag2a', 'wcag2aa']).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.help} -> ${v.nodes[0].target.join(' ')}`);
    expect(summary).toEqual([]);
    // لقطة للمراجعة البصرية (تُهمل في CI)
    await page.screenshot({ path: '/tmp/review/zoom-mobile-open.png' });
  });

  test('الصورة الميدانية (webp) والصور المؤجلة في الدرس الخامس', async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto('/lessons/05.html', { waitUntil: 'load' });
    const trigger = page.locator('figure:has(img[src*="scrapyard-team"]) .iz-btn');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.locator('.iz-overlay img.iz-media')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.iz-overlay')).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe('حاسوب 1366', () => {
  test.use({ viewport: { width: 1366, height: 850 } });

  test('الزر يظهر عند التمرير ويعمل بالنقر على الصورة ولوحة المفاتيح', async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto(LESSON, { waitUntil: 'load' });
    const fig = page.locator(LIFECYCLE);
    const btn = fig.locator('.iz-btn');
    await fig.scrollIntoViewIfNeeded();
    await fig.locator('img').hover();
    await expect(btn).toBeVisible();

    // لوحة المفاتيح: التركيز على الزر ثم Enter
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.iz-overlay')).toBeVisible();
    await expect(page.locator('.iz-close')).toBeFocused();
    // حصر التركيز: Tab دورة كاملة لا تخرج من العارض
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement.closest('.iz-overlay'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.iz-overlay')).toBeHidden();

    // النقر على الصورة نفسها
    await fig.locator('img').click();
    await expect(page.locator('.iz-overlay')).toBeVisible();
    await page.locator('.iz-close').click();
    await expect(page.locator('.iz-overlay')).toBeHidden();
    expect(errors).toEqual([]);
  });
});
