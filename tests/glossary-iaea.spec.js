// مصطلحات كتاب الوكالة في القاموس: ثابت غاما، وإشعاع الصدم، واختبار المسحة، وكاشف الهيليوم‑3
const { test, expect } = require('@playwright/test');

const NEW = {
  'gamma-constant': 'lessons/02#gamma-visibility-h',
  bremsstrahlung: 'lessons/02#gamma-visibility-h',
  'swipe-test': 'lessons/02#swipe-h',
  'he3-detector': 'lessons/02#beyond-gamma-h',
};

test('القاموس: المجموعة السابعة بمصطلحاتها الأربعة وروابطها إلى الدرس الثاني', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/glossary.html', { waitUntil: 'load' });

  await expect(page.locator('[data-gl-card]')).toHaveCount(17);
  await expect(page.locator('[data-gl-pair]')).toHaveCount(7);
  await expect(page.locator('#glossary-count')).toHaveText('عرض 17 من 17 مصطلحًا');

  for (const [id, href] of Object.entries(NEW)) {
    const card = page.locator(`#pair-7-h ~ .gl-cards #${id}, section[aria-labelledby="pair-7-h"] #${id}`).first();
    await expect(card).toBeVisible();
    await expect(card.locator('a.gl-lesson-link')).toHaveAttribute('href', href);
    expect(await card.innerText()).not.toContain('عمّان');
  }

  // البحث يجد المصطلح الجديد باسمه الإنجليزي
  await page.fill('#glossary-search', 'Bremsstrahlung');
  await expect(page.locator('#bremsstrahlung')).toBeVisible();
  await expect(page.locator('#glossary-count')).toHaveText('عرض مصطلح واحد من 17');
  expect(errors).toEqual([]);
});

test('القاموس: روابط المصطلحات الجديدة تصل إلى عناوين موجودة في الدرس الثاني', async ({ page }) => {
  await page.goto('/lessons/02.html', { waitUntil: 'load' });
  for (const href of new Set(Object.values(NEW))) {
    await expect(page.locator('#' + href.split('#')[1])).toHaveCount(1);
  }
  // أول ظهور لـ«ثابت غاما» و«إشعاع الصدم» في الدرس صار تلميحًا يفتح تعريف القاموس
  for (const id of ['gamma-constant', 'bremsstrahlung']) {
    await expect(page.locator(`.gl-tip[data-tip="${id}"]`)).toHaveCount(1);
  }
});
