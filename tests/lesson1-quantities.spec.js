// فحوص الدرس الأول: صلاحية رابط الحاسبة والمراسي، دقة مثال الجرعة الفعّالة،
// وصول نتائج البحث إلى مواضعها، التفاعل بلوحة المفاتيح، والعرض المتجاوب.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, watchErrors } = require('./helpers/site');

const LESSON1_HTML = fs.readFileSync(path.join(ROOT, 'lessons', '01.html'), 'utf8');
const TOOLS_HTML = fs.readFileSync(path.join(ROOT, 'tools.html'), 'utf8');
const REFS_HTML = fs.readFileSync(path.join(ROOT, 'references.html'), 'utf8');

test('رابط الحاسبة في الدرس الأول يشير إلى ../tools.html#lab-dose والمراسي صالحة', () => {
  expect(LESSON1_HTML).not.toContain('02.html#dose-estimate-calc');
  expect(LESSON1_HTML).toContain('href="../tools.html#lab-dose"');
  expect(TOOLS_HTML).toContain('id="lab-dose"');

  // التحقق من وجود كل مرساة محلية مشار إليها في الدرس الأول
  const re = /\shref\s*=\s*"([^"#]*#[^"]+)"/gi;
  let m;
  while ((m = re.exec(LESSON1_HTML))) {
    const ref = m[1];
    if (/^https?:/i.test(ref)) continue;
    const [filePart, hash] = ref.split('#');
    const targetFile = filePart
      ? path.normalize(path.join(ROOT, 'lessons', filePart))
      : path.join(ROOT, 'lessons', '01.html');
    const targetHtml = fs.readFileSync(targetFile, 'utf8');
    expect(targetHtml.includes(`id="${hash}"`), `Missing anchor #${hash} in ${ref}`).toBe(true);
  }
});

test('بطاقة الجرعة الفعّالة لا تصف مثال µSv/h × الزمن بأنه E وتوضح قيد الشخص المرجعي مباشرة', () => {
  const effMatch = LESSON1_HTML.match(/<article class="qty-card is-eff"[\s\S]*?<\/article>/);
  expect(effMatch, 'Effective dose card not found').toBeTruthy();
  const effCard = effMatch[0];

  // لا يظهر مثال قراءة الجهاز بوحدة µSv/h * 30 دقيقة داخل بطاقة الجرعة الفعّالة
  expect(effCard).not.toContain('2 µSv/h');
  expect(effCard).not.toContain('30 دقيقة');

  // القيد الخاص بالشخص المرجعي ظاهر خارج <details class="qty-more">
  const beforeMore = effCard.split('<details class="qty-more">')[0];
  expect(beforeMore).toContain('الشخص المرجعي');
  expect(beforeMore).toContain('ليست تقييمًا مباشرًا لخطر فرد بعينه');
});

test('توحيد عنوان القسم وتعليمات التفاعل ومصادر التعرض والتلوث', () => {
  expect(LESSON1_HTML).toContain('<h2 id="quantities-visual-h">مراحل وكميات في تقييم الإشعاع</h2>');
  expect(LESSON1_HTML).not.toContain('مراحل أو كميات في تقييم الإشعاع');
  expect(LESSON1_HTML).toContain('اضغط على زر «ماذا تقيس؟ والمثال التمهيدي»');

  // إحالات GSR Part 3 في قسم التعرض مقابل التلوث تشير إلى ص368-370 المطبوعة (398-400 PDF)
  const expSec = LESSON1_HTML.match(/<div class="box box-info" id="exposure-vs-contamination">[\s\S]*?<\/section>/)[0];
  expect(expSec).toContain('368');
  expect(expSec).toContain('370');
  expect(expSec).toContain('398');
  expect(expSec).toContain('400');
  expect(expSec).not.toContain('ref-icrp-105');

  // ICRP 105 في سياقه الطبي فقط في references.html، وروابط PDF تشير إلى النطاقين الرسميين
  expect(REFS_HTML).toContain('id="ref-icrp-103"');
  expect(REFS_HTML).toContain('id="ref-icrp-105"');
  expect(REFS_HTML).toContain('href="https://www-pub.iaea.org/MTCD/publications/PDF/Pub1578a_web.pdf"');
  expect(REFS_HTML).toContain('href="https://www.icrp.org/docs/P105_Arabic.pdf"');
  expect(REFS_HTML).not.toContain('href="Pub1578a_web.pdf"');
  expect(REFS_HTML).not.toContain('href="P105_Arabic.pdf"');
});

test('نتائج البحث لبطاقات الكميات والمراجع تقود إلى مراسيها الصحيحة', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/search.html', { waitUntil: 'load' });

  const queries = [
    { q: 'الجرعة الفعّالة', expectedHref: 'lessons/01.html#qty-eff' },
    { q: 'النشاط الإشعاعي', expectedHref: 'lessons/01.html#qty-bq' },
    { q: 'ICRP Publication 103', expectedHref: 'references.html#ref-icrp-103' },
    { q: 'IAEA GSR Part 3', expectedHref: 'references.html#ref-iaea-gsr-part-3' },
  ];

  for (const { q, expectedHref } of queries) {
    await page.locator('#site-search').fill(q);
    await page.waitForTimeout(150);
    const link = page.locator(`a.sr-title[href="${expectedHref}"]`).first();
    await expect(link, `Expected search result for "${q}" -> ${expectedHref}`).toBeVisible();
  }

  // الانتقال الفعلي إلى مرساة الجرعة الفعّالة يتحقق من التمرير إلى الموضع لا أعلى الصفحة
  await page.goto('/lessons/01.html#qty-eff', { waitUntil: 'load' });
  await page.waitForTimeout(200);
  const scrollY = await page.evaluate(() => window.scrollY);
  expect(scrollY).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test('تفاعل بطاقات الكميات بلوحة المفاتيح يفتح الشرح ويحدث حالة ARIA', async ({ page }) => {
  const errors = await watchErrors(page);
  await page.goto('/lessons/01.html#quantities-visual', { waitUntil: 'load' });

  const firstBtn = page.locator('[data-qty-toggle]').first();
  await firstBtn.scrollIntoViewIfNeeded();
  await firstBtn.press('Enter');
  await expect(firstBtn).toHaveAttribute('aria-expanded', 'true');
  const panelId = await firstBtn.getAttribute('aria-controls');
  await expect(page.locator(`#${panelId}`)).toBeVisible();
  await expect(page.locator('#qty-live')).toContainText('تم فتح الشرح');

  await firstBtn.press('Space');
  await expect(firstBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator(`#${panelId}`)).toBeHidden();
  expect(errors).toEqual([]);
});

for (const vp of [
  { width: 320, height: 700 },
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) {
  test(`عرض قسم الكميات بلا قص أو تمرير أفقي عند ${vp.width}×${vp.height} (مع فتح الشروح)`, async ({ page }) => {
    const errors = await watchErrors(page);
    await page.setViewportSize(vp);
    await page.goto('/lessons/01.html#quantities-visual', { waitUntil: 'load' });

    // فتح جميع البطاقات ومستويات "اعرف المزيد"
    const buttons = page.locator('[data-qty-toggle]');
    const count = await buttons.count();
    expect(count).toBe(4);
    for (let i = 0; i < count; i++) {
      await buttons.nth(i).click();
    }
    await page.evaluate(() => {
      document.querySelectorAll('#quantities-visual details.qty-more').forEach((d) => { d.open = true; });
    });
    await page.waitForTimeout(200);

    const metrics = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const cards = [...document.querySelectorAll('.qty-card')].map((c) => {
        const r = c.getBoundingClientRect();
        return { id: c.id, left: r.left, right: r.right, width: r.width, height: r.height };
      });
      const clipped = cards.filter((c) => c.left < -1 || c.right > window.innerWidth + 1);
      return { overflow, clipped, cardCount: cards.length };
    });

    expect(metrics.overflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(1);
    expect(metrics.clipped, `Clipped cards at ${vp.width}x${vp.height}`).toEqual([]);
    expect(metrics.cardCount).toBe(4);
    expect(errors).toEqual([]);
  });
}
