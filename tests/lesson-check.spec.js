// «اختبر فهمك لهذا الدرس» في نهاية كل درس (lesson-check.js).
const { test, expect } = require('@playwright/test');

// يجيب عن السؤال الحالي: صحيحًا أو خطأً، بقراءة الإجابة من البنك
async function answer(page, correct) {
  const app = page.locator('#lesson-check-app');
  const legend = (await app.locator('.fq-question').textContent()).trim();
  const q = await page.evaluate((text) => window.FQ_BANK.find((b) => b.question === text), legend);
  const pick = correct ? q.correct : [0, 1, 2].find((i) => i !== q.correct);
  await app.locator(`.fq-radio[value="${pick}"]`).check();
  await app.locator('.lc-check').click();
  await expect(app.locator('.lc-feedback')).toBeFocused();
  return q;
}

for (const n of [1, 2, 3, 4, 5]) {
  test(`الدرس ${n}: ثلاثة أسئلة من الدرس نفسه، والخطأ يدخل المراجعة الذكية`, async ({ page }) => {
    await page.goto(`/lessons/0${n}.html`);
    const app = page.locator('#lesson-check-app');
    await expect(app.locator('.fq-counter')).toHaveText('السؤال 1 من 3');

    // التحقق دون اختيار يطلب اختيارًا
    await app.locator('.lc-check').click();
    await expect(app.locator('.lc-validation')).toBeVisible();

    const q1 = await answer(page, false);
    expect(q1.lesson).toBe(n);
    await expect(app.locator('.lc-feedback')).toContainText('إجابة غير صحيحة');
    // رابط المراجعة داخل الدرس نفسه يكون مرساة محلية
    const href = await app.locator('.fq-review-link').getAttribute('href');
    expect(href.startsWith('#') || href.startsWith('0')).toBe(true);
    if (href.startsWith('#') && href.length > 1) expect(await page.locator(href).count()).toBe(1);

    await app.locator('.lc-next').click();
    const q2 = await answer(page, true);
    await expect(app.locator('.lc-feedback')).toContainText('إجابة صحيحة');
    await app.locator('.lc-next').click();
    const q3 = await answer(page, true);
    expect(new Set([q1.id, q2.id, q3.id]).size).toBe(3);
    await app.locator('.lc-next').click();

    await expect(app.locator('.lc-result-title')).toHaveText('أجبت إجابة صحيحة عن سؤالين من 3.');
    const review = await page.evaluate(() => JSON.parse(localStorage.getItem('rss_review')));
    expect(Object.keys(review)).toEqual([q1.id]);
    expect(review[q1.id].box).toBe(0);

    // جولة جديدة تبدأ من السؤال الأول
    await app.locator('.lc-again').click();
    await expect(app.locator('.fq-counter')).toHaveText('السؤال 1 من 3');
  });
}

test('النشاط مخفي في طباعة الدرس', async ({ page }) => {
  await page.goto('/lessons/01.html');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#lesson-check')).toBeHidden();
});
