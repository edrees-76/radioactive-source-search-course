// فحص سيناريوهات القرار في المتصفح: المسار الأمثل والمسارات الخاطئة والحفظ والتحقق من الاختيار،
// والمشهد المصوّر: صورته، وزر الرجوع، والاستئناف بعد زيارة الدرس، وإتاحته في الوضعين.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

// بلا حركة: الفحوص هنا للمنطق، ومحاكي الرسوم في الخوادم يتوقف ثوانيَ عند كل مؤثر جديد. للحركة اختبارها أدناه.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function decide(page, index) {
  await page.locator(`label[for="sc-opt-${index}"]`).click();
  await page.locator('#sc-decide').click();
}
async function next(page) { await page.locator('#sc-next').click(); }

test.describe('سيناريوهات القرار', () => {
  test('القائمة تعرض ثلاثة سيناريوهات', async ({ page }) => {
    await page.goto('/scenarios.html');
    await expect(page.locator('.sc-item')).toHaveCount(3);
  });

  test('المسار الأمثل في «قبل أن تنطلق» ينتهي بـ 100% وممتاز', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    await decide(page, 1); await expect(page.locator('.sc-feedback')).toContainText('قرار سليم'); await next(page);   // تنسيق مكتوب مسبق
    await decide(page, 1); await next(page);   // ممثل المنشأة
    await decide(page, 1); await next(page);   // مسؤول السلامة
    await decide(page, 0); await expect(page.locator('#sc-next')).toHaveText('عرض النتيجة'); await next(page);   // كيف يتواصلون ومتى يتوقفون
    await expect(page.locator('.sc-end-title')).toHaveText('اكتمل التخطيط');
    await expect(page.locator('.sc-score')).toContainText('100%');
    await expect(page.locator('.sc-score')).toContainText('ممتاز');
    await expect(page.locator('.sc-recap li')).toHaveCount(4);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('rss_scenarios')).plan)).toBe(100);
  });

  test('قرار سيئ يفتح فرعًا آخر، وتصرف سيئ ثانٍ ينهي المهمة مبكرًا', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    await decide(page, 0);                                  // ننطلق دون تخطيط (سيئ)
    await expect(page.locator('.sc-feedback')).toContainText('قرار غير سليم');
    await next(page);
    await expect(page.locator('#sc-scene')).toContainText('لا توجد خرائط');   // فرع الاسترداد
    await decide(page, 1);                                  // ندخل بلا تصريح (سيئ)
    await next(page);
    await expect(page.locator('.sc-end-title')).toContainText('انتهى السيناريو');
    await expect(page.locator('.sc-end-title')).toContainText('يحتاج إلى إعادة');
    await expect(page.locator('.fq-body')).toContainText('الدخول بلا تصريح أوقف المهمة');
    await expect(page.locator('.sc-score')).toContainText('0%');
    await expect(page.locator('.sc-score')).toContainText('يحتاج إلى إعادة');
  });

  test('التعافي: بعد قرار سيئ يمكن إكمال المسار، ولا تُحتسب النتيجة كاملة', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    await decide(page, 0); await next(page);     // سيئ
    await decide(page, 0); await next(page);     // نوقف المسح ونتصل بالمنشأة (سليم)
    await decide(page, 1); await next(page);     // ممثل المنشأة
    await decide(page, 1); await next(page);     // مسؤول السلامة
    await decide(page, 0); await next(page);     // التواصل
    await expect(page.locator('.sc-end-title')).toHaveText('اكتمل التخطيط — مع قرارات تحتاج إلى مراجعة');
    await expect(page.locator('.sc-score')).toContainText('80%');       // 4 من 5
    await expect(page.locator('.sc-tone-bad')).toHaveCount(1);
  });

  test('«قرّر» بدون اختيار يعطي تنبيهًا ولا ينتقل', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="found"]').click();
    await page.locator('#sc-decide').click();
    await expect(page.locator('.sc-validation')).toBeVisible();
    await expect(page.locator('#sc-scene')).toContainText('ارتفعت القراءة');
  });

  test('نقل الجسم ينهي سيناريو «عُثر على مصدر» بنهاية خاصة', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="found"]').click();
    await decide(page, 2);
    await expect(page.locator('.sc-feedback a.fq-review-link')).toHaveAttribute('href', 'lessons/04#secure');
    await next(page);
    await expect(page.locator('.sc-end-title')).toContainText('انتهى السيناريو');
    await expect(page.locator('.fq-body')).toContainText('نقل الجسم يخالف مبدأ التأمين');
  });

  test('«أعد السيناريو» و«سيناريو آخر»', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="none"]').click();
    await decide(page, 0); await next(page);
    await decide(page, 0); await next(page);
    await decide(page, 0); await next(page);
    await expect(page.locator('.sc-end-title')).toBeVisible();
    await page.getByRole('button', { name: 'سيناريو آخر' }).click();
    await expect(page.locator('.sc-item')).toHaveCount(3);
    await expect(page.locator('.sc-item').nth(1)).toContainText('أفضل نتيجة: 100%');
  });
});

test.describe('المشهد المصوّر', () => {
  test('كل قرار له صورته، ولا تبقى الصورة السابقة تحتها', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="found"]').click();
    const photo = page.locator('.scn-photo img');
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute('data-photo', 'found');
    await decide(page, 1); await next(page);
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute('data-photo', 'yard');
    expect(await photo.evaluate((i) => i.decode().then(() => i.naturalWidth > 0))).toBe(true);
    await decide(page, 0); await next(page);
    await decide(page, 0); await next(page);
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute('data-photo', 'sign');
    await expect(page.locator('.scn-credit a')).toContainText('CC BY 2.0');   // الترخيص يشترط ذكر المصدر
  });

  test('مع الحركة: صورة البطاقة تتّسع، ثم تحلّ صورة القرار التالي محلها', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      window.moved = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) { window.moved.push(this.className); return animate.apply(this, args); };
    });
    await page.goto('/scenarios.html');
    await page.locator('[data-start="found"]').click();
    expect(await page.evaluate(() => window.moved)).toContain('scn-photo');
    await decide(page, 1); await next(page);
    const photo = page.locator('.scn-photo img');
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute('data-photo', 'yard');
    await expect(photo).toHaveCSS('opacity', '1');
  });

  test('المشهد يملأ الشاشة، والعنوان الرئيسي يبقى لقارئ الشاشة', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="none"]').click();
    const box = await page.locator('.scn').boundingBox();
    expect(box.y).toBe(0);
    expect(box.width).toBe(await page.evaluate(() => document.documentElement.clientWidth));
    expect(box.height).toBeGreaterThanOrEqual(page.viewportSize().height);
    await expect(page.getByRole('heading', { level: 1, name: 'سيناريوهات القرار' })).toHaveCount(1);
    await expect(page.getByRole('group', { name: 'ما قرارك؟' })).toBeVisible();   // السؤال عنوان القرارات
  });

  test('التعليل يظهر أسفل القرارات ولا يحرّكها', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    const top = () => page.locator('.scn-options').evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
    const before = await top();
    await decide(page, 2);
    await expect(page.locator('.sc-feedback')).toContainText('مقبول ويحتاج تحسينًا');
    expect(await top()).toBe(before);
  });

  test('زر الرجوع في المتصفح وزر الإغلاق يعيدان القائمة إلى موضعها', async ({ page }) => {
    await page.goto('/home.html');
    await page.goto('/scenarios.html');
    await page.evaluate(() => window.scrollTo(0, 120));
    await page.locator('[data-start="none"]').click();
    await expect(page.locator('.scn')).toBeVisible();
    await page.goBack();
    await expect(page.locator('.sc-item')).toHaveCount(3);
    await expect(page.locator('[data-start="none"]')).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(120);
    await page.locator('[data-start="plan"]').click();
    await page.getByRole('button', { name: 'العودة إلى قائمة السيناريوهات' }).click();
    await expect(page.locator('.sc-item')).toHaveCount(3);
    await page.goBack();
    await expect(page).toHaveURL(/home/);   // لا خطوات زائدة في السجل
  });

  test('رابط «انتقل إلى المحتوى» ينقل التركيز داخل المشهد ولا يغلقه', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sc-scene')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#sc-opt-0')).toBeFocused();
    await page.goBack();
    await expect(page.locator('.sc-item')).toHaveCount(3);
  });

  test('بعد فتح رابط «راجع» والرجوع يستأنف السيناريو من القرار التالي', async ({ page }) => {
    await page.goto('/scenarios.html');
    await page.locator('[data-start="plan"]').click();
    await decide(page, 1);
    await page.locator('.fq-review-link').click();
    await expect(page).toHaveURL(/lessons\/03#coord/);
    await page.goBack();
    // المتصفح يعيد الصفحة كما كانت، أو يحمّلها من جديد فيُستأنف السيناريو
    if (await page.locator('#sc-next').count()) await next(page);
    await expect(page.locator('.scn-step')).toContainText('القرار 2');
    await expect(page.locator('.scn-marks .is-good')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('.scn-step')).toContainText('القرار 2');
    await page.goto('/scenarios.html');
    await expect(page.locator('.sc-item')).toHaveCount(3);
  });

  for (const theme of ['light', 'dark']) {
    test(`المشهد والتعليل والنتيجة سليمة الإتاحة على الجوال (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 740 });
      await page.addInitScript((t) => localStorage.setItem('rss_theme', t), theme);
      await page.goto('/scenarios.html');
      const check = async (label) => {
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`), label).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${label}: تجاوز أفقي`).toBeLessThanOrEqual(0);
      };
      await check('القائمة');
      await page.locator('[data-start="found"]').click();
      await check('الموقف');
      await decide(page, 2);
      await check('التعليل');
      await next(page);
      await check('النتيجة');
    });
  }
});
