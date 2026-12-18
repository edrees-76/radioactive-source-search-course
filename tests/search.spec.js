// البحث في الموقع وتلميحات المصطلحات.
const { test, expect } = require('@playwright/test');

test.describe('البحث في الموقع', () => {
  test('كلمة من الدرس تجد قسمها برابط صحيح وتُظلَّل', async ({ page }) => {
    await page.goto('/search.html');
    await page.locator('#site-search').fill('ممثل المنشأة');
    await expect(page.locator('.sr-item').first()).toBeVisible();
    await expect(page.locator('#sr-status')).toContainText('نتيج');
    await expect(page.locator('.sr-snippet mark').first()).toBeVisible();
    const hrefs = await page.locator('.sr-title').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(hrefs.some((h) => /^lessons\/03#/.test(h))).toBe(true);
  });

  test('البحث يتجاهل التشكيل والهمزات: «التلوث الاشعاعي» تجد بطاقة القاموس أولًا', async ({ page }) => {
    await page.goto('/search.html');
    await page.locator('#site-search').fill('التلوث الاشعاعي');
    const first = page.locator('.sr-item').first();
    await expect(first.locator('.sr-group')).toHaveText('القاموس');
    await expect(first.locator('a')).toHaveAttribute('href', 'glossary#contamination');
  });

  test('كلمتان: كل الكلمات مطلوبة', async ({ page }) => {
    await page.goto('/search.html');
    await page.locator('#site-search').fill('تلوث زززززز');
    await expect(page.locator('#sr-empty')).toBeVisible();
    await expect(page.locator('.sr-item')).toHaveCount(0);
  });

  test('?q= يملأ الحقل وينفّذ البحث، والنقر على نتيجة يفتح القسم', async ({ page }) => {
    await page.goto('/search.html?q=' + encodeURIComponent('معدل العد'));
    await expect(page.locator('#site-search')).toHaveValue('معدل العد');
    const link = page.locator('.sr-title').first();
    await expect(link).toBeVisible();
    await Promise.all([page.waitForURL(/#/), link.click()]);
  });

  test('رابط «بحث» في القائمة والتذييل على الصفحات', async ({ page }) => {
    for (const p of ['/home.html', '/lessons/01.html', '/glossary.html']) {
      await page.goto(p);
      expect(await page.locator('a[href$="search"]').count(), p).toBeGreaterThanOrEqual(2);
    }
  });
});

test.describe('تلميحات المصطلحات', () => {
  test('أول ظهور فقط يصير زرًّا، ويفتح تعريفًا ورابط القاموس', async ({ page }) => {
    await page.goto('/lessons/01.html');
    const tips = page.locator('.gl-tip');
    expect(await tips.count()).toBeGreaterThan(0);
    const ids = await tips.evaluateAll((b) => b.map((x) => x.getAttribute('data-tip')));
    expect(new Set(ids).size).toBe(ids.length);            // لا تكرار
    const first = tips.first();
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#gl-pop')).toBeVisible();
    await expect(page.locator('.gl-pop-link')).toHaveAttribute('href', /^\.\.\/glossary#/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#gl-pop')).toBeHidden();
    await expect(first).toBeFocused();
  });

  test('التلميح يُفتح بلوحة المفاتيح ويُغلق بالنقر خارجه', async ({ page }) => {
    await page.goto('/lessons/01.html');
    const first = page.locator('.gl-tip').first();
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#gl-pop')).toBeVisible();
    await page.locator('h1').click();
    await expect(page.locator('#gl-pop')).toBeHidden();
  });

  test('فتح التلميح بلوحة المفاتيح ينقل التركيز إلى النافذة، وTab التالي إلى رابط القاموس', async ({ page }) => {
    await page.goto('/lessons/01.html');
    const first = page.locator('.gl-tip').first();
    await first.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#gl-pop')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.gl-pop-link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#gl-pop')).toBeHidden();      // خرج التركيز فأُغلقت
  });

  test('الدروس لا تحمّل فهرس البحث الكامل', async ({ page }) => {
    const loaded = [];
    page.on('request', (r) => { if (/search-index\.js/.test(r.url())) loaded.push(r.url()); });
    await page.goto('/lessons/01.html');
    await expect(page.locator('.gl-tip').first()).toBeVisible();
    expect(loaded).toHaveLength(0);
  });

  test('لا تلميحات داخل العناوين والروابط', async ({ page }) => {
    for (const p of ['/lessons/01.html', '/lessons/02.html', '/lessons/04.html']) {
      await page.goto(p);
      expect(await page.locator('h1 .gl-tip, h2 .gl-tip, h3 .gl-tip, a .gl-tip, button .gl-tip').count(), p).toBe(0);
    }
  });
});

test('المساعدة تشرح الميزات الجديدة وروابطها تعمل', async ({ page }) => {
  await page.goto('/help.html');
  for (const id of ['lab', 'pocket', 'search']) await expect(page.locator('#' + id)).toBeVisible();
  // الروابط بلا امتداد كما في الصفحات (الخادم يخدمها كما يفعل Cloudflare)
  for (const href of ['tools', 'scenarios', 'review', 'pocket', 'search']) {
    const r = await page.request.get('/' + href);
    expect(r.ok(), href).toBe(true);
  }
});
