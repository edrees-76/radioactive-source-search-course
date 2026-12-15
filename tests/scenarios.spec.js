// فحص سيناريوهات القرار في المتصفح: المسار الأمثل والمسارات الخاطئة والحفظ والتحقق من الاختيار.
const { test, expect } = require('@playwright/test');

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
    await expect(page.locator('.sc-feedback a.fq-review-link')).toHaveAttribute('href', 'lessons/04.html#secure');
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
