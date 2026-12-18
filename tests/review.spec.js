// فحص «المراجعة الذكية»: صناديق ليتنر، وتغذية الاختبار الختامي لها.
const { test, expect } = require('@playwright/test');

// يجيب عن السؤال المعروض: صحيحًا أو خطأ، ويعيد معرّفه
async function answer(page, correct) {
  const info = await page.evaluate(() => {
    const text = document.querySelector('.fq-question').textContent;
    const q = window.FQ_BANK.filter((b) => b.question === text)[0];
    return { id: q.id, right: q.options[q.correct], wrong: q.options.filter((_, i) => i !== q.correct)[0] };
  });
  const want = correct ? info.right : info.wrong;
  await page.locator('.fq-option', { hasText: want }).first().click();
  await page.locator('#rv-check').click();
  return info.id;
}

test.describe('المراجعة الذكية', () => {
  test('البداية: كل الأسئلة جديدة ويُعرض خمسة منها', async ({ page }) => {
    await page.goto('/review.html?debug=1');
    await expect(page.locator('.rv-stats')).toContainText('جديدة');
    await expect(page.locator('.rv-stats div').nth(1).locator('dd')).toHaveText(String(await page.evaluate(() => window.FQ_BANK.length)));
    await expect(page.locator('#rv-start')).toBeVisible();
    await expect(page.locator('#review-app')).toContainText('5 أسئلة');
  });

  test('الإجابة الصحيحة ترفع الصندوق ويتأخر الموعد إلى الغد', async ({ page }) => {
    await page.goto('/review.html?debug=1');
    await page.locator('#rv-start').click();
    const id = await answer(page, true);
    await expect(page.locator('.rv-feedback')).toContainText('إجابة صحيحة');
    await expect(page.locator('.rv-next-due')).toContainText('غدًا');
    const rec = await page.evaluate((i) => ({ r: JSON.parse(localStorage.getItem('rss_review'))[i], t: window.RSS_RV.today() }), id);
    expect(rec.r.box).toBe(1);
    expect(rec.r.due).toBe(rec.t + 1);
  });

  test('الإجابة الخاطئة تعيد السؤال في الجلسة مرة واحدة فقط، ثم الصحيحة تضعه في الصندوق 1', async ({ page }) => {
    await page.goto('/review.html?debug=1');
    await page.locator('#rv-start').click();
    const id = await answer(page, false);
    await expect(page.locator('.rv-feedback')).toContainText('إجابة غير صحيحة');
    await expect(page.locator('.rv-feedback')).toContainText('اليوم');
    await page.locator('#rv-next').click();
    // أجب عن بقية الأسئلة بشكل صحيح حتى يعود السؤال المخطئ في آخر الجلسة
    let seenAgain = false;
    for (let guard = 0; guard < 12; guard++) {
      if (await page.locator('.rv-title', { hasText: 'أحسنت' }).count()) break;
      const same = await page.evaluate((i) => {
        const text = document.querySelector('.fq-question').textContent;
        return window.FQ_BANK.filter((b) => b.question === text)[0].id === i;
      }, id);
      if (same) seenAgain = true;
      await answer(page, true);
      await page.locator('#rv-next').click();
    }
    expect(seenAgain).toBe(true);
    await expect(page.locator('.rv-title')).toContainText('أحسنت');
    const rec = await page.evaluate((i) => JSON.parse(localStorage.getItem('rss_review'))[i], id);
    expect(rec.box).toBe(1);
  });

  test('بعد إنهاء الجلسة لا تُعاد الأسئلة المحلولة قبل موعدها', async ({ page }) => {
    await page.goto('/review.html?debug=1');
    await page.locator('#rv-start').click();
    for (let guard = 0; guard < 12; guard++) {
      if (await page.locator('.rv-title', { hasText: 'أحسنت' }).count()) break;
      await answer(page, true);
      await page.locator('#rv-next').click();
    }
    await page.getByRole('button', { name: 'العودة إلى المراجعة' }).click();
    // خمسة أسئلة تأجلت إلى الغد، وتبقى خمسة عشر جديدة فتُعرض خمسة أخرى
    await expect(page.locator('.rv-stats div').nth(0).locator('dd')).toHaveText('0');
    await expect(page.locator('.rv-stats div').nth(2).locator('dd')).toHaveText('5');
  });

  test('الاختبار الختامي: الأسئلة الخاطئة تدخل المراجعة الذكية', async ({ page }) => {
    await page.goto('/quiz.html');
    for (let i = 0; i < 10; i++) {
      const wrong = await page.evaluate(() => {
        const text = document.querySelector('.fq-question').textContent;
        const q = window.FQ_BANK.filter((b) => b.question === text)[0];
        return q.options.filter((_, k) => k !== q.correct)[0];
      });
      await page.locator('.fq-option', { hasText: wrong }).first().click();
      await page.locator('#fq-check-btn').click();
      await page.locator('#fq-next-btn').click();
    }
    await expect(page.locator('#fq-smart-review-link')).toBeVisible();
    const store = await page.evaluate(() => JSON.parse(localStorage.getItem('rss_review')));
    expect(Object.keys(store)).toHaveLength(10);
    expect(Object.values(store).every((c) => c.box === 0)).toBe(true);

    await page.locator('#fq-smart-review-link').click();
    await expect(page).toHaveURL(/\/review(\.html)?$/);
    await expect(page.locator('.rv-stats div').nth(0).locator('dd')).toHaveText('10');   // مستحقة اليوم
  });

  test('مسح سجل المراجعة يعيد كل شيء جديدًا', async ({ page }) => {
    await page.goto('/review.html?debug=1');
    await page.evaluate(() => localStorage.setItem('rss_review', JSON.stringify({ q1: { box: 2, due: 99999, n: 3 } })));
    await page.reload();
    await expect(page.locator('.rv-stats div').nth(3).locator('dd')).toHaveText('0');
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'مسح سجل المراجعة' }).click();
    await expect(page.locator('.rv-stats div').nth(1).locator('dd')).toHaveText(String(await page.evaluate(() => window.FQ_BANK.length)));
    expect(await page.evaluate(() => localStorage.getItem('rss_review'))).toBeNull();
  });

  test('سؤال الرسم (q2) يعرض الرسم داخل المراجعة الذكية', async ({ page }) => {
    await page.addInitScript(() => {
      const d = new Date();
      const today = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
      localStorage.setItem('rss_review', JSON.stringify({ q2: { box: 1, due: today - 1, n: 1 } }));
    });
    await page.goto('/review.html?debug=1');
    await page.locator('#rv-start').click();
    await expect(page.locator('.fq-question')).toContainText('الرسم');
    await expect(page.locator('.fq-chart-card')).toBeVisible();
  });

  test('سجل مراجعة تالف (مصفوفة أو صندوق خارج النطاق) لا يكسر الصفحة', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('rss_review', JSON.stringify({ q1: { box: 99, due: 1 }, q3: 'x' })));
    await page.goto('/review.html?debug=1');
    await expect(page.locator('.rv-stats div').nth(1).locator('dd')).toHaveText(String(await page.evaluate(() => window.FQ_BANK.length)));
  });
});
