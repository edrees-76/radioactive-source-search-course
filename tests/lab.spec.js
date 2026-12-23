// فحص صفحة «المعمل»: محاكي العدّاد (الحركة، القراءة، الإعلان، المستويات) والحاسبتان.
// يستعمل ‎?debug=1‎ و‎?seed=‎ لقراءة موقع المصدر وجعل التجربة قابلة للتكرار.
const { test, expect } = require('@playwright/test');

const URL = '/tools.html?debug=1&seed=7';

// بلا حركة: الفحوص هنا للمنطق، ونبض الباحث المتواصل يثقل على محاكي الرسوم في الخوادم
test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function openLab(page, url = URL) {
  await page.goto(url, { waitUntil: 'load' });
  await expect(page.locator('#lab-app')).toBeVisible();
}

// ينقر خلية في الشبكة (الإحداثيات نسبية إلى العنصر فلا تتأثر بالتمرير)
async function clickCell(page, cell) {
  const box = await page.locator('#lab-canvas').boundingBox();
  await page.locator('#lab-canvas').click({
    position: { x: (cell.x + 0.5) * box.width / 10, y: (cell.y + 0.5) * box.height / 10 },
  });
}

test.describe('محاكي البحث بالعدّاد', () => {
  test('يتحرك الكاشف بالأسهم وبأزرار الشاشة ويُحتسب عدد الخطوات', async ({ page }) => {
    await openLab(page);
    const start = await page.evaluate(() => { const s = window.RSS_LAB.state(); return [s.x, s.y]; });
    expect(start).toEqual([0, 9]);

    await page.locator('#lab-grid').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await page.locator('.lab-key[data-dir="right"]').click();
    const s = await page.evaluate(() => { const s = window.RSS_LAB.state(); return { x: s.x, y: s.y, steps: s.steps }; });
    expect(s).toEqual({ x: 2, y: 8, steps: 3 });
    await expect(page.locator('#lab-steps')).toHaveText('3');
    await expect(page.locator('#lab-pos')).toHaveText('عمود 3، صف 9');
  });

  test('لا يخرج الكاشف من الشبكة', async ({ page }) => {
    await openLab(page);
    await page.locator('#lab-grid').focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowDown');
    const s = await page.evaluate(() => { const s = window.RSS_LAB.state(); return { x: s.x, y: s.y, steps: s.steps }; });
    expect(s).toEqual({ x: 0, y: 9, steps: 0 });
  });

  test('المعدل المتوقع يرتفع كلما اقتربنا من المصدر', async ({ page }) => {
    await openLab(page);
    const r = await page.evaluate(() => {
      const L = window.RSS_LAB, s = L.state().sources[0];
      return { at: L.rateAt(s.x, s.y), near: L.rateAt(Math.min(9, s.x + 1), s.y), far: L.rateAt(s.x < 5 ? 9 : 0, s.y < 5 ? 9 : 0) };
    });
    expect(r.at).toBeGreaterThan(r.near);
    expect(r.near).toBeGreaterThan(r.far);
    expect(r.far).toBeLessThan(5);
  });

  test('الإعلان الخاطئ يُحتسب، والصحيح ينهي التمرين ويحفظ أفضل نتيجة', async ({ page }) => {
    await openLab(page);
    // إعلان خاطئ من نقطة البداية (المصدر بعيد عنها بحكم التوليد)
    await page.locator('#lab-declare').click();
    await expect(page.locator('#lab-misses')).toHaveText('1');
    await expect(page.locator('#lab-feedback')).toContainText('واصل المسح');

    // الذهاب إلى المصدر بالنقر على خليته ثم الإعلان
    const src = await page.evaluate(() => window.RSS_LAB.state().sources[0]);
    await clickCell(page, src);
    await page.locator('#lab-declare').click();
    await expect(page.locator('#lab-feedback')).toContainText('وجدت المصدر');
    await expect(page.locator('#lab-declare')).toBeDisabled();
    const best = await page.evaluate(() => JSON.parse(localStorage.getItem('rss_lab_best')));
    expect(best[1]).toBeGreaterThanOrEqual(1);
  });

  test('المستوى الثالث فيه مصدران ولا ينتهي قبل إيجادهما معًا', async ({ page }) => {
    await openLab(page);
    await page.locator('.lab-level[data-level="3"]').click();
    const srcs = await page.evaluate(() => window.RSS_LAB.state().sources.map((s) => ({ x: s.x, y: s.y })));
    expect(srcs).toHaveLength(2);
    const goTo = (s) => clickCell(page, s);

    await goTo(srcs[0]);
    await page.locator('#lab-declare').click();
    await expect(page.locator('#lab-feedback')).toContainText('بقي مصدر واحد');
    await expect(page.locator('#lab-declare')).toBeEnabled();

    await goTo(srcs[1]);
    await page.locator('#lab-declare').click();
    await expect(page.locator('#lab-feedback')).toContainText('وجدت المصدرين');
  });

  test('عدد الخطوات في رسالة النجاح يوافق قواعد العدد في العربية', async ({ page }) => {
    await openLab(page);
    const out = await page.evaluate(() => [1, 2, 3, 9, 10, 11, 25, 100, 103, 150].map((n) =>
      window.RSS_LAB.countAr(n, 'خطوة واحدة', 'خطوتين', 'خطوات', 'خطوةً', 'خطوة')));
    expect(out).toEqual(['خطوة واحدة', 'خطوتين', '3 خطوات', '9 خطوات', '10 خطوات', '11 خطوةً',
      '25 خطوةً', '100 خطوة', '103 خطوات', '150 خطوةً']);
  });

  test('القراءة المعروضة تتبع النقرات، وزر الصوت يبدّل حالته', async ({ page }) => {
    await openLab(page);
    await page.evaluate(() => window.RSS_LAB.pushClicks(20));
    await expect(page.locator('#lab-reading')).not.toHaveText('0.0');
    const sound = page.locator('#lab-sound');
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
  });

  test('الخريطة محمّلة تحت الخلايا، ومفتاح الألوان يطابق النطاقات التي يلوّن بها المحاكي', async ({ page }) => {
    await openLab(page);
    const map = page.locator('.lab-map');
    await expect.poll(() => map.evaluate((i) => i.complete && i.naturalWidth)).toBe(600);
    const [m, c] = await Promise.all([map.boundingBox(), page.locator('#lab-canvas').boundingBox()]);
    expect(m).toEqual(c);                                  // كل خلية فوق متر واحد من الرسم

    const bands = await page.evaluate(() => window.RSS_LAB.bands.map((b) => ({ name: b.name, below: b.below === Infinity ? null : b.below })));
    const keys = await page.locator('.lab-legend li').evaluateAll((els) => els.map((li) => ({
      name: li.querySelector('strong').textContent, limits: li.querySelector('span').textContent.match(/\d+/g).map(Number),
    })));
    expect(keys.map((k) => k.name)).toEqual(bands.map((b) => b.name));
    expect(keys.map((k) => k.limits)).toEqual([[4], [4, 12], [12, 35], [35]]);
    expect(bands.map((b) => b.below)).toEqual([4, 12, 35, null]);

    // الشارة تتبع القراءة
    await page.evaluate(() => window.RSS_LAB.pushClicks(90));
    await expect(page.locator('#lab-band')).toHaveText('القراءة عالية جدًا');
    await expect(page.locator('#lab-app')).toHaveAttribute('data-band', '4');
  });

  test('اسم المكان يختفي حين تُسجَّل قراءة فوقه، ويعود مع تمرين جديد', async ({ page }) => {
    await openLab(page);
    const hidden = page.locator('.lab-places .is-under');
    await expect(hidden).toHaveCount(0);
    await clickCell(page, { x: 0, y: 7 });
    await expect(hidden).toHaveText(['البوابة']);
    await expect(hidden).toHaveCSS('opacity', '0');
    await page.locator('#lab-restart').click();
    await expect(hidden).toHaveCount(0);
  });

  test('بعد الاكتمال يظهر المصدر على الخريطة وينتقل الزر إلى المستوى التالي', async ({ page }) => {
    await openLab(page);
    const src = await page.evaluate(() => window.RSS_LAB.state().sources[0]);
    await clickCell(page, src);
    await page.locator('#lab-declare').click();
    const cell = await page.locator('#lab-canvas').boundingBox();
    const mark = await page.locator('.lab-source').boundingBox();
    expect(Math.round((mark.x - cell.x) / mark.width)).toBe(src.x);
    expect(Math.round((mark.y - cell.y) / mark.height)).toBe(src.y);

    await page.locator('#lab-next').click();
    await expect(page.locator('.lab-level[data-level="2"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.lab-source')).toHaveCount(0);
    await expect(page.locator('#lab-next')).toBeHidden();
    await expect(page.locator('#lab-declare')).toBeEnabled();
    await expect(page.locator('#lab-feedback')).toBeEmpty();
  });

  test('على الهاتف: القراءة والخريطة والأزرار في شاشة واحدة، والرسالة لا تغطي الباحث', async ({ page }) => {
    for (const [width, height] of [[375, 740], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await openLab(page);
      const box = (s) => page.locator(s).boundingBox();
      const top = (await box('.lab-display')).y;
      const end = await box('.lab-pad');
      const bar = await box('.site-header');
      expect(end.y + end.height - top, `ارتفاع لوحة اللعب عند ${width}`).toBeLessThanOrEqual(height - bar.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      for (const cell of [{ x: 1, y: 8 }, { x: 0, y: 3 }]) {        // النصف الأسفل ثم الأعلى
        await clickCell(page, cell);
        await page.locator('#lab-declare').click();
        const [msg, me, map] = [await box('#lab-feedback'), await box('#lab-me'), await box('#lab-grid')];
        expect(msg.y).toBeGreaterThan(map.y);
        expect(msg.y + msg.height).toBeLessThan(map.y + map.height);
        expect(msg.y >= me.y + me.height || msg.y + msg.height <= me.y, 'الرسالة بعيدة عن الباحث').toBe(true);
      }
      // الرسالة لا تمنع النقر على الخلايا تحتها، وتزول مع الحركة
      await clickCell(page, { x: 5, y: 8 });
      await expect(page.locator('#lab-pos')).toHaveText('عمود 6، صف 9');
      await expect(page.locator('#lab-feedback')).toBeEmpty();
    }
  });

  test('نتيجة متكررة بنفس البذرة (seed) للمستوى نفسه', async ({ page }) => {
    await openLab(page);
    const a = await page.evaluate(() => JSON.stringify(window.RSS_LAB.state().sources));
    await openLab(page);
    const b = await page.evaluate(() => JSON.stringify(window.RSS_LAB.state().sources));
    expect(a).toBe(b);
  });
});

test.describe('حاسبة المسافة والزمن والحجب', () => {
  test('التربيع العكسي: مضاعفة المسافة تقسم المعدل على أربعة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cd-r0', '100');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '2');
    await page.fill('#cd-t', '60');
    await expect(page.locator('#cd-out')).toContainText('25 µSv/h');
    await expect(page.locator('#cd-out')).toContainText('25 µSv');
  });

  test('الحاجب بسُمك عمر نصف واحد يخفّض المعدل إلى النصف', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cd-r0', '100');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '1');
    await page.selectOption('#cd-nuc', 'cs137');
    await page.selectOption('#cd-mat', 'lead');
    await page.fill('#cd-th', '0.65');
    await expect(page.locator('#cd-out')).toContainText('50% من الإشعاع');
  });

  test('وحدة mSv/h: 10 mSv/h لمدة ساعة تعطي 10 mSv وتُعرض بوحدة مناسبة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cd-unit', 'msv');
    await page.fill('#cd-r0', '10');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '1');
    await page.fill('#cd-t', '60');
    await expect(page.locator('#cd-out')).toContainText('10 mSv/h');
    await expect(page.locator('#cd-out')).toContainText('10 mSv');
  });

  test('مدخل بوحدة Sv/h (2 mSv/h) عند ضعف المسافة يُعرض بوحدة µSv مناسبة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cd-unit', 'sv');
    await page.fill('#cd-r0', '0.002');          // 2 mSv/h
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '2');
    await page.fill('#cd-t', '60');
    await expect(page.locator('#cd-out')).toContainText('500 µSv/h');
    await expect(page.locator('#cd-out')).toContainText('500 µSv');
  });

  test('وحدة nSv/h تُعرض كما هي حين تكون صغيرة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cd-unit', 'nsv');
    await page.fill('#cd-r0', '500');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '1');
    await expect(page.locator('#cd-out')).toContainText('500 nSv/h');
  });

  test('وحدة mrem/h: 100 mrem/h تعني 1 mSv/h ولا تُحوَّل إلى Sv', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cd-unit', 'mrem');
    await page.fill('#cd-r0', '100');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '1');
    await page.fill('#cd-t', '60');
    await expect(page.locator('#cd-out')).toContainText('100 mrem/h');
    await expect(page.locator('#cd-out')).toContainText('100 mrem');
    await expect(page.locator('#cd-out')).not.toContainText('Sv');
  });

  test('إدخال غير صالح يظهر كرسالة خطأ لا كنتيجة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cd-d', '0');
    await expect(page.locator('#cd-out')).toHaveClass(/is-error/);
    await expect(page.locator('#cd-out')).toContainText('أكبر من صفر');
    await page.fill('#cd-d0', '0');
    await expect(page.locator('#cd-out')).toHaveClass(/is-error/);
    await expect(page.locator('#cd-out')).toContainText('أكبر من صفر');
    await page.fill('#cd-d', '-3');
    await page.fill('#cd-d0', '1');
    await expect(page.locator('#cd-out')).toContainText('غير سالبة');
  });

  test('الحاجب من الحديد بسُمك HVL واحد يخفّض المعدل إلى النصف', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cd-r0', '100');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '1');
    await page.selectOption('#cd-nuc', 'cs137');
    await page.selectOption('#cd-mat', 'iron');
    await page.fill('#cd-th', '1.6');
    await expect(page.locator('#cd-out')).toContainText('الحديد');
    await expect(page.locator('#cd-out')).toContainText('50% من الإشعاع');
  });

  test('المدخلات المتطرفة غير المنتهية في حاسبة الجرعة تُرفض برسالة عربية ولا تُبقي أثرًا لنتيجة سابقة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cd-r0', '100');
    await page.fill('#cd-d0', '1');
    await page.fill('#cd-d', '2');
    await page.fill('#cd-t', '60');
    await expect(page.locator('#cd-out')).toContainText('25 µSv/h');

    await page.fill('#cd-r0', '1e300');
    await page.fill('#cd-d0', '1e10');
    await page.fill('#cd-d', '1e-10');
    await expect(page.locator('#cd-out')).toHaveClass(/is-error/);
    await expect(page.locator('#cd-out')).toContainText('غير منتهٍ');
    await expect(page.locator('#cd-out')).not.toContainText('25 µSv/h');
    await expect(page.locator('#cd-out')).not.toContainText('معدل الجرعة عند المسافة الجديدة');
  });
});

test.describe('حساب اضمحلال النشاط الإشعاعي', () => {
  test('بعد عمر نصف واحد يبقى 50%', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cc-nuc', 'ir192');
    await page.selectOption('#cc-u', 'd');
    await page.fill('#cc-a0', '200');
    await page.fill('#cc-t', '73.83');
    await expect(page.locator('#cc-out')).toContainText('50% من النشاط');
  });

  test('يضمحل السيزيوم-137 إلى النصف بعد نحو 30 سنة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cc-nuc', 'cs137');
    await page.selectOption('#cc-u', 'y');
    await page.fill('#cc-t', '30.17');
    await expect(page.locator('#cc-out')).toContainText('50% من النشاط');
  });

  test('يضمحل الأمريسيوم-241 إلى النصف بعد 432.2 سنة وفق ICRP 107', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cc-nuc', 'am241');
    await page.selectOption('#cc-u', 'y');
    await page.fill('#cc-t', '432.2');
    await expect(page.locator('#cc-out')).toContainText('50% من النشاط');
  });

  test('المدخلات المتطرفة غير المنتهية في حاسبة الاضمحلال تُرفض ولا تُبقي أثرًا لنتيجة سابقة', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.selectOption('#cc-nuc', 'cs137');
    await page.selectOption('#cc-u', 'y');
    await page.fill('#cc-t', '30.17');
    await expect(page.locator('#cc-out')).toContainText('50% من النشاط');

    await page.fill('#cc-t', '1e308');
    await expect(page.locator('#cc-out')).toHaveClass(/is-error/);
    await expect(page.locator('#cc-out')).toContainText('غير منتهٍ');
    await expect(page.locator('#cc-out')).not.toContainText('50% من النشاط');
    await expect(page.locator('#cc-out')).not.toContainText('عمر النصف:');
  });

  test('الإدخال السالب مرفوض', async ({ page }) => {
    await openLab(page, '/tools.html');
    await page.fill('#cc-t', '-1');
    await expect(page.locator('#cc-out')).toHaveClass(/is-error/);
  });
});
