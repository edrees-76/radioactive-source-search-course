// فحص «بطاقة الجيب»: حفظ رقم الجهة محليًا، زر الاتصال، الطباعة، وواجهة التثبيت لأندرويد وآيفون.
const { test, expect } = require('@playwright/test');

test.describe('بطاقة الجيب', () => {
  test('فيها القواعد الأربع وقسم البلاغ وقسم «لا تفعل»', async ({ page }) => {
    await page.goto('/pocket.html');
    await expect(page.locator('.pk-rules li')).toHaveCount(4);
    await expect(page.locator('#pk-say-h')).toBeVisible();
    await expect(page.locator('#pk-dont-h')).toBeVisible();
  });

  test('رقم الجهة يُحفظ على الجهاز ويظهر زر الاتصال tel', async ({ page }) => {
    await page.goto('/pocket.html');
    const input = page.locator('#pk-phone-input');
    const call = page.locator('#pk-call');
    await expect(call).toBeHidden();
    await input.fill('091 000 0000');
    await expect(call).toBeVisible();
    await expect(call).toHaveAttribute('href', 'tel:0910000000');
    await input.blur();
    await expect(page.locator('#pk-phone-msg')).toContainText('تم حفظ الرقم');
    expect(await page.evaluate(() => localStorage.getItem('rss_pocket_phone'))).toBe('091 000 0000');

    await page.reload();
    await expect(input).toHaveValue('091 000 0000');
    await expect(call).toHaveAttribute('href', 'tel:0910000000');
  });

  test('رقم قصير أو حروف: لا يظهر زر الاتصال ولا يُحفظ', async ({ page }) => {
    await page.goto('/pocket.html');
    await page.locator('#pk-phone-input').fill('abc12');
    await page.locator('#pk-phone-input').blur();
    await expect(page.locator('#pk-call')).toBeHidden();
    await expect(page.locator('#pk-phone-msg')).toContainText('قصير');
    expect(await page.evaluate(() => localStorage.getItem('rss_pocket_phone'))).toBeNull();
  });

  test('الطباعة تضيف سطر الرقم ثم تزيله وتعزل الرقم البادئ بـ + بوسم bdi LTR', async ({ page }) => {
    await page.addInitScript(() => {
      window.__printed = [];
      window.__printedBdi = [];
      window.print = () => {
        const el = document.querySelector('.pk-print-phone');
        window.__printed.push(el?.textContent || '');
        const bdi = el?.querySelector('bdi');
        window.__printedBdi.push(bdi ? { dir: bdi.getAttribute('dir'), text: bdi.textContent } : null);
      };
    });
    await page.goto('/pocket.html');
    await page.locator('#pk-phone-input').fill('+218910000000');
    await page.locator('#pk-print').click();
    expect(await page.evaluate(() => window.__printed)).toEqual(['الجهة المختصة: +218910000000']);
    expect(await page.evaluate(() => window.__printedBdi)).toEqual([{ dir: 'ltr', text: '+218910000000' }]);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('.pk-print-phone')).toHaveCount(0);
  });

  test('زر التثبيت يظهر عند beforeinstallprompt (أندرويد) ويستدعي prompt', async ({ page }) => {
    await page.goto('/pocket.html');
    await expect(page.locator('#pk-install')).toBeHidden();
    await page.evaluate(() => {
      const e = new Event('beforeinstallprompt', { cancelable: true });
      e.prompt = () => { window.__prompted = true; };
      e.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(e);
    });
    await expect(page.locator('#pk-install')).toBeVisible();
    await page.locator('#pk-install').click();
    expect(await page.evaluate(() => window.__prompted)).toBe(true);
    await expect(page.locator('#pk-install')).toBeHidden();
    await expect(page.locator('#pk-install-status')).toContainText('جارٍ تثبيت');
  });
});

test.describe('تعليمات التثبيت بحسب الجهاز', () => {
  const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
  const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';

  test('آيفون: تظهر خطوات Safari فقط', async ({ browser }) => {
    const ctx = await browser.newContext({ userAgent: IOS });
    const page = await ctx.newPage();
    await page.goto('/pocket.html');
    await expect(page.locator('#pk-howto-ios')).toBeVisible();
    await expect(page.locator('#pk-howto-android')).toBeHidden();
    await expect(page.locator('#pk-install-status')).toContainText('آيفون');
    await ctx.close();
  });

  test('أندرويد: تظهر خطوات Chrome فقط', async ({ browser }) => {
    const ctx = await browser.newContext({ userAgent: ANDROID });
    const page = await ctx.newPage();
    await page.goto('/pocket.html');
    await expect(page.locator('#pk-howto-android')).toBeVisible();
    await expect(page.locator('#pk-howto-ios')).toBeHidden();
    await ctx.close();
  });

  test('سطح المكتب: تظهر الخطوات للجهازين', async ({ page }) => {
    await page.goto('/pocket.html');
    await expect(page.locator('#pk-howto-android')).toBeVisible();
    await expect(page.locator('#pk-howto-ios')).toBeVisible();
  });

  test('مسح الحقل يحذف الرقم المحفوظ، والأرقام الهندية تُحوَّل إلى لاتينية', async ({ page }) => {
    await page.goto('/pocket.html');
    const input = page.locator('#pk-phone-input');
    await input.fill('٠٩١ ٠٠٠ ٠٠٠٠');
    await input.blur();
    expect(await page.evaluate(() => localStorage.getItem('rss_pocket_phone'))).toBe('091 000 0000');
    await expect(page.locator('#pk-call')).toHaveAttribute('href', 'tel:0910000000');
    await input.fill('');
    await input.blur();
    await expect(page.locator('#pk-phone-msg')).toContainText('لم يُحفظ رقم');
    expect(await page.evaluate(() => localStorage.getItem('rss_pocket_phone'))).toBeNull();
    await page.reload();
    await expect(input).toHaveValue('');
  });
});
