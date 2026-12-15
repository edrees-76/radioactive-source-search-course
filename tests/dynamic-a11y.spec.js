// فحوص الإتاحة (axe: WCAG 2 A + AA) للحالات الديناميكية التي لا تظهر عند تحميل الصفحة،
// مع فحوص لوحة المفاتيح للخيارات والتبويبات، وزر مسح التقدّم في صفحة المساعدة.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { watchErrors } = require('./helpers/site');

async function expectNoAxeViolations(page, label) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const summary = results.violations.map(
    (v) => `${v.id} (${v.nodes.length}): ${v.help} -> ${v.nodes[0].target.join(' ')}`
  );
  expect(summary, `axe WCAG violations: ${label}`).toEqual([]);
}

test('final quiz: result screen is accessible', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/quiz.html', { waitUntil: 'load' });
  const stage = page.locator('#fq-stage');

  for (let step = 0; step < 40; step++) {
    const radios = stage.locator('.fq-radio:not([disabled])');
    if (await radios.count()) {
      // نختار الإجابة الصحيحة من بنك الأسئلة
      const correct = await radios.first().evaluate((r) => {
        const q = window.FQ_BANK.find((item) => item.id === r.name);
        return String(q.correct);
      });
      await stage.locator(`.fq-radio[value="${correct}"]`).check();
    }
    const next = stage.locator('button').filter({ hasText: /تحقق|التالي|النتيجة|عرض/ });
    if ((await next.count()) === 0) break;
    await next.first().click();
  }
  await expect(stage.getByRole('button', { name: /أعد الاختبار/ })).toBeVisible();
  await expectNoAxeViolations(page, 'quiz result');
  expect(errors).toEqual([]);
});

test('final quiz: arrow keys move between options without rebuilding the card', async ({ page }) => {
  await page.goto('/quiz.html', { waitUntil: 'load' });
  const stage = page.locator('#fq-stage');
  const first = stage.locator('.fq-radio').first();
  await first.focus();
  await page.keyboard.press('Space');
  await expect(first).toBeChecked();
  const marker = await stage.locator('.fq-card').evaluate((c) => { c.dataset.marker = '1'; return true; });
  expect(marker).toBe(true);

  await page.keyboard.press('ArrowDown');
  const second = stage.locator('.fq-radio').nth(1);
  await expect(second).toBeChecked();
  await expect(second).toBeFocused();
  // البطاقة نفسها لم يُعَد بناؤها
  await expect(stage.locator('.fq-card[data-marker="1"]')).toHaveCount(1);
  await expect(stage.locator('.fq-option.is-selected')).toHaveCount(1);
  await expect(stage.locator('.fq-option').nth(1)).toHaveClass(/is-selected/);
});

test('glossary: filtered state is accessible and uses token search', async ({ page }) => {
  await page.goto('/glossary.html', { waitUntil: 'load' });
  const input = page.locator('#glossary-search');
  await input.fill('الجرعة المحيطي');
  await expect(page.locator('#ambient-dose-equivalent')).toBeVisible();
  // كلمتان غير متجاورتين في النص تُطابقان أيضًا
  await input.fill('مكافئ المحيطي');
  await expect(page.locator('#ambient-dose-equivalent')).toBeVisible();
  await expect(page.locator('#personal-dose-equivalent')).toBeHidden();
  await expectNoAxeViolations(page, 'glossary filtered');
});

test('references: filtered state is accessible', async ({ page }) => {
  await page.goto('/references.html', { waitUntil: 'load' });
  await page.locator('#ref-search-input').fill('PackEye');
  await page.waitForTimeout(300);
  await expectNoAxeViolations(page, 'references filtered');
});

test('lesson 2: open 3D panel and detector reader are accessible', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = await watchErrors(page);
  await page.goto('/lessons/02.html', { waitUntil: 'load' });

  const btn = page.locator('[data-radeye-3d-toggle]');
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  const panel = page.locator('#radeye-3d-panel');
  await expect(panel.locator('[data-device-3d-stage] canvas')).toBeVisible({ timeout: 30_000 });
  // الأزرار الثابتة متاحة بلوحة المفاتيح، والنقاط لها أسماء بلا تكرار في ترتيب Tab.
  await expect(panel.locator('[data-device-3d-fallback]')).toHaveClass(/sr-only/);
  const pin = panel.locator('.insp-point:visible').first();
  await expect(pin).toHaveAccessibleName('الشاشة');
  await expect(pin).toHaveAttribute('tabindex', '-1');
  const labels = panel.locator('[data-device-3d-labels-toggle]');
  await labels.click();
  await expect(panel.locator('.insp-point:visible, .device-3d-leaders line:visible, .device-3d-leaders circle:visible')).toHaveCount(0);
  const rear = panel.locator('[data-part="battery"]');
  await rear.press('Enter');
  await expect(rear).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('.device-3d-leaders')).toBeHidden();
  await labels.click();
  await expect(pin).toHaveAccessibleName('غطاء البطارية');
  await expect(panel.locator('.device-3d-leaders line:visible')).toHaveCount(1);
  await expectNoAxeViolations(page, 'open 3D panel');

  // اقرأ شاشة الكاشف: اختيار جهاز آخر
  const tabs = page.locator('#selector-groups [role="tab"]');
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expectNoAxeViolations(page, 'detector reader after selecting a device');
  expect(errors).toEqual([]);
});

test('lesson 2: detector tabs use roving tabindex and arrow keys', async ({ page }) => {
  await page.goto('/lessons/02.html', { waitUntil: 'load' });
  const tabs = page.locator('#selector-groups [role="tab"]');
  await expect(page.locator('#selector-groups [role="tab"][tabindex="0"]')).toHaveCount(1);
  await expect(tabs.first()).toHaveAttribute('tabindex', '0');
  await expect(tabs.first()).toHaveAttribute('aria-controls', 'reader-stage');

  await tabs.first().focus();
  await page.keyboard.press('ArrowLeft'); // في RTL: السهم الأيسر للتبويب التالي
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '0');
  await expect(tabs.first()).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.first()).toBeFocused();
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
});

test('lesson 5: simulation after one interaction is accessible', async ({ page }) => {
  await page.goto('/lessons/05.html', { waitUntil: 'load' });
  const sim = page.locator('#sim');
  await expect(sim).not.toHaveAttribute('aria-live', /.*/);
  await sim.locator('.sim-option').nth(1).click();
  await expect(sim.locator('.sim-feedback')).toBeVisible();
  await expect(page.locator('#sim-live')).toHaveText(/تصرف صحيح/);
  await expectNoAxeViolations(page, 'simulation after one answer');
});

test('help: clearing saved progress uses an in-page confirmation', async ({ page }) => {
  await page.goto('/help.html', { waitUntil: 'load' });
  await page.evaluate(() => {
    localStorage.setItem('rss_last_lesson', '03');
    localStorage.setItem('rss_completed_lessons', '["01","02"]');
    sessionStorage.setItem('rss_just_completed_id', '02');
    localStorage.setItem('other_site_key', 'keep');
  });
  const start = page.getByRole('button', { name: 'مسح التقدّم المحفوظ على هذا الجهاز' });
  await start.click();
  await expect(page.getByRole('button', { name: 'نعم، امسح التقدّم' })).toBeFocused();
  await expectNoAxeViolations(page, 'help reset confirm');
  await page.getByRole('button', { name: 'نعم، امسح التقدّم' }).click();
  await expect(page.locator('[data-progress-reset-msg]')).toHaveText('تم مسح التقدّم المحفوظ على هذا الجهاز.');
  const left = await page.evaluate(() => [
    localStorage.getItem('rss_last_lesson'),
    localStorage.getItem('rss_completed_lessons'),
    sessionStorage.getItem('rss_just_completed_id'),
    localStorage.getItem('other_site_key'),
  ]);
  expect(left).toEqual([null, null, null, 'keep']);
});
