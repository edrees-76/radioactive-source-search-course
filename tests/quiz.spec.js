// الاختبار النهائي من البداية للنهاية: نجيب عن كل الأسئلة حتى شاشة النتيجة.
// لا نفترض عدد الأسئلة ولا ترتيب الخيارات (قد يصبح الاختبار عشوائيًا من بنك أسئلة لاحقًا):
// نكرر "اختر خيارًا ← تحقق ← التالي" حتى يختفي زر المتابعة، ثم نتأكد من وجود زر "أعد الاختبار".
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers/site');

// نصوص أزرار المتابعة: "تحقق من إجابتي" / "السؤال التالي" / "عرض النتيجة"
const CONTINUE = /تحقق|التالي|النتيجة|عرض/;
const MAX_STEPS = 200; // حد أمان ضد الحلقة اللانهائية

test('final quiz reaches the result screen', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/quiz.html', { waitUntil: 'load' });

  const stage = page.locator('#fq-stage');
  await expect(stage.locator('button').first()).toBeVisible();

  let answered = 0;
  let finished = false;
  for (let step = 0; step < MAX_STEPS; step++) {
    const radio = stage.locator('.fq-radio:not([disabled])');
    if (await radio.count()) {
      await radio.first().check();
      answered++;
    }
    const next = stage.locator('button').filter({ hasText: CONTINUE });
    if ((await next.count()) === 0) {
      finished = true;
      break;
    }
    await next.first().click();
  }

  expect(finished, 'quiz never ended').toBe(true);
  expect(answered, 'questions answered').toBeGreaterThan(0);
  await expect(stage.getByRole('button', { name: /أعد الاختبار/ })).toBeVisible();
  expect(errors, 'page/console/network errors').toEqual([]);
});
