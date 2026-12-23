// ورقة المراجعة القابلة للطباعة (assets/js/print-sheet.js):
// زران في قسم الخلاصة، والورقة تُبنى عند الطلب وحدها تظهر في وسائط الطباعة، وتختفي بعد الطباعة.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers/site');

const LESSONS = ['01', '02', '03', '04', '05'];
const HAS_FIGURE = new Set(['01', '02', '03', '04']);

for (const n of LESSONS) {
  test(`الدرس ${n}: ورقة المراجعة تحتوي العنوان والهدف والخلاصة${HAS_FIGURE.has(n) ? ' والرسم' : ''}`, async ({ page }) => {
    const errors = await watchErrors(page);
    await page.goto(`/lessons/${n}.html`, { waitUntil: 'load' });

    await expect(page.getByRole('button', { name: 'طباعة ورقة المراجعة' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'طباعة الدرس كاملًا' })).toHaveCount(1);
    // في وسائط الطباعة يُخفى الزر، فنصل إليه بالمحدّد لا بالدور
    const btn = page.locator('.print-actions button').first();

    // نستبدل window.print بدالة تلتقط حالة الصفحة لحظة الطباعة في وسائط الطباعة
    await page.evaluate(() => {
      window.__snap = null;
      window.print = () => {
        const s = document.getElementById('print-sheet');
        const visible = (e) => !!e && getComputedStyle(e).display !== 'none';
        window.__snap = {
          hasSheet: !!s,
          sheetVisible: visible(s),
          headerVisible: visible(document.querySelector('.site-header')),
          mainVisible: visible(document.querySelector('main')),
          title: s && s.querySelector('.ps-title') && s.querySelector('.ps-title').textContent,
          hasGoal: !!(s && s.querySelector('.box-goal')),
          figure: !!(s && s.querySelector('.ps-figure > img, .ps-figure > [data-print-diagram]')),
          diagram: !!(s && s.querySelector('.ps-figure > [data-print-diagram]')),
          // للصورة نصها البديل، وللمخطط نصه المكتوب
          figureAlt: !s ? '' : s.querySelector('.ps-figure > img') ? s.querySelector('.ps-figure > img').alt : (s.querySelector('.ps-figure > [data-print-diagram]') || { textContent: '' }).textContent.trim(),
          dupIds: [].slice.call(document.querySelectorAll('[id]')).map(function (e) { return e.id; }).filter(function (id, i, a) { return a.indexOf(id) !== i; }).length,
          items: s ? s.querySelectorAll('ul li, ol li').length : 0,
          buttonsInSheet: s ? s.querySelectorAll('button').length : 0,
        };
      };
    });
    await page.emulateMedia({ media: 'print' });
    await btn.evaluate((b) => b.click());
    const snap = await page.evaluate(() => window.__snap);

    expect(snap.hasSheet).toBe(true);
    expect(snap.sheetVisible, 'الورقة ظاهرة في وسائط الطباعة').toBe(true);
    expect(snap.headerVisible, 'رأس الموقع مخفي').toBe(false);
    expect(snap.mainVisible, 'نص الدرس الكامل مخفي في الورقة').toBe(false);
    expect((snap.title || '').length).toBeGreaterThan(3);
    expect(snap.hasGoal).toBe(true);
    expect(snap.items).toBeGreaterThanOrEqual(3);
    expect(snap.buttonsInSheet).toBe(0);
    if (HAS_FIGURE.has(n)) {
      expect(snap.figure, 'الرسم الرئيسي ضمن الورقة').toBe(true);
      expect(snap.figureAlt.length, 'نص بديل للرسم').toBeGreaterThan(30);
      expect(snap.dupIds, 'لا معرّفات مكررة بعد نسخ الرسم').toBe(0);
      if (n !== '01') expect(snap.diagram, 'مخطط HTML كامل لا صورة منه').toBe(true);
    }

    // بعد الطباعة تُزال الورقة ويعود كل شيء (المتصفح الحقيقي يطلق afterprint؛ نحاكيه لأن print() مستبدلة)
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('#print-sheet')).toHaveCount(0, { timeout: 5000 });
    expect(await page.evaluate(() => document.documentElement.classList.contains('print-sheet'))).toBe(false);
    expect(errors, 'أخطاء في وحدة التحكم').toEqual([]);
  });
}

test('طباعة الدرس كاملًا تخفي الأزرار والأنشطة وتُبقي النص', async ({ page }) => {
  await page.goto('/lessons/03.html', { waitUntil: 'load' });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-actions')).toBeHidden();
  await expect(page.locator('.wyk-widget').first()).toBeHidden();
  await expect(page.locator('.lesson-complete-box')).toBeHidden();
  await expect(page.locator('.lesson-body h2').first()).toBeVisible();
  await expect(page.locator('#print-sheet')).toHaveCount(0);
});

// ورقة المراجعة صفحة A4 واحدة لكل درس (page.pdf متاح في Chromium فقط)
test('ورقة المراجعة لكل درس تُطبع في صفحة A4 واحدة', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'page.pdf في Chromium فقط');
  test.setTimeout(90000);
  for (const n of LESSONS) {
    await page.goto(`/lessons/${n}.html`, { waitUntil: 'load' });
    await page.evaluate(() => { window.print = () => {}; });
    await page.locator('.print-actions button').first().evaluate((b) => b.click());
    await page.evaluate(() => Promise.all([...document.querySelectorAll('#print-sheet img')].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    const margin = '10mm'; // هوامش المتصفح المعتادة
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: margin, bottom: margin, left: margin, right: margin } });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    expect(pages, `الدرس ${n}`).toBe(1);
  }
});
