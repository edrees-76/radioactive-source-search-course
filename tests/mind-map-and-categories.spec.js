// فحوص خريطة الدورة الذهنية (mind-map.html) وتدريب تصنيف المصادر (source-categories.js)
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers/site');

test('خريطة الدورة الذهنية تغطي الدروس الخمسة والمراجعة الذكية والأدوات دون أخطاء', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/mind-map.html', { waitUntil: 'load' });

  const cards = page.locator('[data-map-card]');
  await expect(cards).toHaveCount(8);

  const firstDelay = await cards.first().evaluate((el) => el.style.getPropertyValue('--map-delay'));
  expect(firstDelay).toBe('0ms');
  const secondDelay = await cards.nth(1).evaluate((el) => el.style.getPropertyValue('--map-delay'));
  expect(secondDelay).toBe('45ms');

  const expectedLinks = [
    'lessons/01#units',
    'lessons/01#orphan',
    'lessons/01#quantities-visual',
    'lessons/02#task-device-match',
    'lessons/02#gamma-visibility-h',
    'lessons/02#beyond-gamma-h',
    'lessons/03#plan-contents-h',
    'lessons/03#history-h',
    'lessons/05#why-report',
    'lessons/05#after-report',
    'lessons/03',
    'lessons/04',
    'lessons/05',
    'tools#lab-dose',
    'scenarios',
    'pocket',
    'review',
    'quiz',
    'glossary',
    'references',
    'help',
  ];

  for (const href of expectedLinks) {
    await expect(page.locator(`.map-branches a[href="${href}"]`)).toHaveCount(1);
  }

  expect(errors).toEqual([]);
});

test('تدريب تصنيف المصادر (source-categories.js) يتنقل بين الخطوات ويقيّم الاختيارات', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/lessons/01.html', { waitUntil: 'load' });

  const root = page.locator('.sc-lesson');
  await root.scrollIntoViewIfNeeded();

  const steps = root.locator('.sc-step');
  const backBtn = root.locator('[data-back]');
  const nextBtn = root.locator('[data-next]');

  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toBeVisible();
  await expect(steps.nth(1)).toBeHidden();
  await expect(backBtn).toBeDisabled();
  await expect(nextBtn).toHaveText('احسب النسبة');

  await nextBtn.click();
  await expect(steps.nth(1)).toBeVisible();
  await expect(backBtn).toBeEnabled();
  await expect(nextBtn).toHaveText('حدّد الفئة');

  await nextBtn.click();
  await expect(steps.nth(2)).toBeVisible();
  await expect(nextBtn).toHaveText('أعد المثال');

  await backBtn.click();
  await expect(steps.nth(1)).toBeVisible();

  const quiz = root.locator('.sc-quiz');
  await expect(quiz).toBeVisible();

  const firstQ = quiz.locator('.sc-question').first();
  const answerIdx = Number(await firstQ.getAttribute('data-answer'));
  const correctBtn = firstQ.locator('button').nth(answerIdx);
  await correctBtn.click();

  await expect(correctBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(firstQ.locator('[role="status"] strong')).toContainText('إجابة صحيحة');

  await quiz.locator('[data-again]').click();
  await expect(correctBtn).toHaveAttribute('aria-pressed', 'false');
  await expect(firstQ.locator('[role="status"] strong')).toHaveText('');

  expect(errors).toEqual([]);
});
