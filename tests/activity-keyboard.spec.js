// نشاط «ما الجهاز الأنسب لهذه المهمة؟» (الدرس الثاني) بلوحة المفاتيح فقط:
// بقاء التركيز داخل النشاط بعد كل إجراء، ونتيجة نصية لا تعتمد على اللون، وإعلان الملخص،
// وصفر مخالفات axe (WCAG 2 A/AA) قبل التحقق وبعده.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { watchErrors } = require('./helpers/site');

// مفتاح العنصر المركَّز داخل النشاط، أو OUTSIDE:<وسم> إن خرج التركيز منه
const focusedKey = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    if (a && a.closest && a.closest('#tm-app')) return a.getAttribute('data-key');
    return 'OUTSIDE:' + (a ? a.tagName : 'none');
  });

// ينتقل بالمفتاح Tab أو Shift+Tab (حسب ترتيب العناصر في DOM) إلى العنصر ذي المفتاح المطلوب
async function tabTo(page, key) {
  const order = await page.evaluate(() => [...document.querySelectorAll('#tm-app [data-key]')].map((e) => e.getAttribute('data-key')));
  const target = order.indexOf(key);
  if (target === -1) throw new Error(`لا يوجد عنصر بالمفتاح ${key}`);
  for (let i = 0; i < 40; i++) {
    const current = await focusedKey(page);
    if (current === key) return;
    const at = order.indexOf(current);
    await page.keyboard.press(at !== -1 && at > target ? 'Shift+Tab' : 'Tab');
  }
  throw new Error(`لم يصل التركيز إلى ${key}؛ الحالي: ${await focusedKey(page)}`);
}

async function axeViolations(page) {
  const results = await new AxeBuilder({ page }).include('#tm-app').withTags(['wcag2a', 'wcag2aa']).analyze();
  return results.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help} -> ${v.nodes[0].target.join(' ')}`);
}

const pressed = (page, id) => page.locator(`#tm-app [data-key="dev:${id}"]`);

test.describe('نشاط مطابقة الأجهزة بلوحة المفاتيح', () => {
  test('سيناريو كامل: التركيز لا يغادر النشاط والنتيجة نصية', async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto('/lessons/02.html#task-device-match', { waitUntil: 'load' });
    await page.waitForSelector('#tm-app .tm-device-btn');

    // بنية ARIA: أزرار داخل مجموعة، لا أدوار tab ولا status مُنشأة ديناميكيًا
    await expect(page.locator('#tm-app [role="tab"], #tm-app [role="tablist"]')).toHaveCount(0);
    await expect(page.locator('#tm-stage [role="status"]')).toHaveCount(0);
    await expect(page.locator('#tm-live')).toHaveAttribute('role', 'status');
    expect(await axeViolations(page), 'axe قبل التحقق').toEqual([]);

    // اختيار المهمة 4 (التعرّف على النظير) بـ Enter
    await page.locator('#tm-app [data-key="sc:3"]').focus();
    await page.keyboard.press('Enter');
    expect(await focusedKey(page)).toBe('sc:3');
    await expect(page.locator('#tm-app [data-key="sc:3"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#tm-live')).toContainText('تم اختيار 4. التعرّف على النظير');

    // اختيار جهاز خاطئ (PackEye) ثم الصحيح (I-1000/SPIR-Ace) بـ Space، ويبقى التركيز على الزر نفسه
    await tabTo(page, 'dev:packeye');
    await page.keyboard.press('Space');
    expect(await focusedKey(page)).toBe('dev:packeye');
    await expect(pressed(page, 'packeye')).toHaveAttribute('aria-pressed', 'true');
    await tabTo(page, 'dev:i1000-spir');
    await page.keyboard.press('Space');
    expect(await focusedKey(page)).toBe('dev:i1000-spir');
    await expect(pressed(page, 'i1000-spir')).toHaveAttribute('aria-pressed', 'true');

    // تحقق بـ Enter: يبقى التركيز على زر «تحقق»، والنتيجة نصية على كل زر
    await tabTo(page, 'check');
    await page.keyboard.press('Enter');
    expect(await focusedKey(page)).toBe('check');
    await expect(pressed(page, 'packeye')).toContainText('غير مطابق');
    await expect(pressed(page, 'i1000-spir')).toContainText('مطابق');
    await expect(pressed(page, 'i1000-spir')).not.toContainText('غير مطابق');
    await expect(page.locator('#tm-live')).toContainText('أصبت 1 من 1');
    await expect(page.locator('#tm-live')).toContainText('غير مطابق: PackEye');
    await expect(page.locator('#tm-app .tm-feedback.is-warn')).toHaveCount(1);
    await expect(page.locator('#tm-stage [role="status"]')).toHaveCount(0);
    expect(await axeViolations(page), 'axe بعد التحقق').toEqual([]);

    // تغيير الاختيار بعد التحقق يمسح النتيجة ويُبقي التركيز على الجهاز نفسه
    await tabTo(page, 'dev:packeye');
    await page.keyboard.press('Space');
    expect(await focusedKey(page)).toBe('dev:packeye');
    await expect(page.locator('#tm-app .tm-feedback')).toHaveCount(0);
    await expect(pressed(page, 'packeye')).toHaveAttribute('aria-pressed', 'false');

    // الآن الاختيار صحيح تمامًا (I-1000 فقط)
    await tabTo(page, 'check');
    await page.keyboard.press('Enter');
    await expect(page.locator('#tm-app .tm-feedback.is-ok')).toHaveCount(1);
    await expect(page.locator('#tm-live')).toContainText('إجابة مطابقة تمامًا');
    expect(await axeViolations(page), 'axe بعد الإجابة الصحيحة').toEqual([]);

    expect(errors, 'page/console/network errors').toEqual([]);
  });

  test('جهاز مطلوب لم يُختر يُعلَّم بنص، وتغيير المهمة وإعادة التعيين يصفّران الاختيار', async ({ page }) => {
    await page.goto('/lessons/02.html#task-device-match', { waitUntil: 'load' });
    await page.waitForSelector('#tm-app .tm-device-btn');

    // المهمة 2 (النيوترونات): المطلوب PackEye وI-1000؛ نختار PackEye فقط
    await page.locator('#tm-app [data-key="sc:1"]').focus();
    await page.keyboard.press('Enter');
    await tabTo(page, 'dev:packeye');
    await page.keyboard.press('Space');
    await tabTo(page, 'check');
    await page.keyboard.press('Enter');
    expect(await focusedKey(page)).toBe('check');
    await expect(pressed(page, 'packeye')).toContainText('مطابق');
    await expect(pressed(page, 'i1000-spir')).toContainText('مطلوب لم تختره');
    await expect(page.locator('#tm-live')).toContainText('أصبت 1 من 2');
    await expect(page.locator('#tm-live')).toContainText('مطلوب لم تختره: I-1000/SPIR-Ace');

    // تغيير المهمة يصفّر الاختيار والنتيجة ويبقي التركيز على زر المهمة
    await page.locator('#tm-app [data-key="sc:4"]').focus();
    await page.keyboard.press('Enter');
    expect(await focusedKey(page)).toBe('sc:4');
    await expect(page.locator('#tm-app .tm-device-btn[aria-pressed="true"]')).toHaveCount(0);
    await expect(page.locator('#tm-app .tm-feedback, #tm-app .tm-mark')).toHaveCount(0);
    await expect(page.locator('#tm-app [data-key="sc:4"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#tm-app [data-key="sc:1"]')).not.toHaveAttribute('aria-current', 'true');

    // إعادة التعيين بعد اختيار + تحقق: يبقى التركيز على «إعادة تعيين» وتُمسح النتيجة
    await tabTo(page, 'dev:sab-100');
    await page.keyboard.press('Space');
    await tabTo(page, 'check');
    await page.keyboard.press('Enter');
    await expect(page.locator('#tm-app .tm-feedback')).toHaveCount(1);
    await tabTo(page, 'reset');
    await page.keyboard.press('Enter');
    expect(await focusedKey(page)).toBe('reset');
    await expect(page.locator('#tm-app .tm-feedback')).toHaveCount(0);
    await expect(page.locator('#tm-app .tm-device-btn[aria-pressed="true"]')).toHaveCount(0);
    await expect(page.locator('#tm-live')).toContainText('تم مسح الاختيارات');
  });
});
