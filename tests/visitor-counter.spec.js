// عدّاد الزيارات في الصفحة الرئيسية: يُعرض نصًّا (لا إطار) من ‎/counter/TOTAL.json‎،
// ويُظهر رسالة بديلة إذا تعذّر الوصول. خادم GoatCounter مُحاكى هنا (لا إنترنت في الفحوص).
const { test, expect } = require('@playwright/test');

const JSON_URL = 'https://radiation-course.goatcounter.com/counter/TOTAL.json';

async function mockCounter(page, fulfill) {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route(JSON_URL, fulfill);
}

test('يعرض العدد نصًّا منسّقًا دون إطار ودون بقاء «جارٍ التحميل»', async ({ page }) => {
  await mockCounter(page, (route) => route.fulfill({
    status: 200,
    headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
    body: '{"count_unique":"900", "count":"1 234"}',
  }));
  await page.goto('/home.html');
  const counter = page.locator('#visitor-counter');
  await expect(counter).toHaveText('عدد زيارات الموقع: 1,234');
  await expect(counter.locator('iframe')).toHaveCount(0);
});

test('عند تعذّر الوصول إلى العدّاد تظهر رسالة بديلة', async ({ page }) => {
  await mockCounter(page, (route) => route.abort());
  await page.goto('/home.html');
  await expect(page.locator('#visitor-counter')).toHaveText('عدد زيارات الموقع: غير متاح مؤقتًا');
});

test('دون اتصال لا يُطلب العدّاد وتظهر رسالة «دون اتصال»', async ({ page }) => {
  let requested = false;
  await mockCounter(page, (route) => { requested = true; return route.abort(); });
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => false }));
  await page.goto('/home.html');
  await expect(page.locator('#visitor-counter')).toHaveText('عدد زيارات الموقع: غير متاح دون اتصال');
  expect(requested).toBe(false);
});
