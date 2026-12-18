// سياسة أمان المحتوى (CSP): موجودة في كل صفحة، ولا سكربتات مضمَّنة ولا معالجات أحداث في HTML
// (السياسة لا تسمح بـ 'unsafe-inline' للسكربتات، فأي سكربت مضمَّن جديد سيُحجب في المتصفح).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sha256 = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('base64');
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const { ROOT, listPages } = require('./helpers/site');

for (const page of listPages()) {
  test(`${page}: فيه CSP بلا سكربتات مضمَّنة`, () => {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    expect(m, 'لا توجد سياسة CSP').toBeTruthy();
    const policy = m[1];
    // يجب أن تسبق السياسة أي مورد تحمّله الصفحة
    expect(html.indexOf(m[0]), 'CSP بعد أول <link> أو <script>').toBeLessThan(
      Math.min(...['<link', '<script'].map((t) => (html.indexOf(t) === -1 ? Infinity : html.indexOf(t))))
    );
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    const scriptSrc = policy.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'));
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');

    // السكربت المضمَّن مسموح فقط إن كانت بصمته في سياسة الصفحة نفسها (404.html وحدها)
    const unhashed = [...html.matchAll(INLINE_SCRIPT)].filter((m2) => !scriptSrc.includes("'sha256-" + sha256(m2[1]) + "'"));
    expect(unhashed.map((m2) => m2[0].slice(0, 80)), 'سكربت مضمَّن بلا بصمة في CSP').toEqual([]);
    expect(html.match(/\son[a-z]+\s*=\s*["']/gi) || [], 'معالج أحداث مضمَّن').toEqual([]);
  });
}

test('السياسة نفسها في كل الصفحات', () => {
  // صفحة 404 تزيد بصمة سكربتها المضمَّن الوحيد فقط
  const policies = new Set(listPages().map((p) => {
    const m = fs.readFileSync(path.join(ROOT, p), 'utf8').match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
    return m && m[1].replace(/ 'sha256-[A-Za-z0-9+/=]+'/g, '');
  }));
  expect(policies.size).toBe(1);
});

test('سكربت عدّاد الزيارات الخارجي محمي ببصمة سلامة (SRI)', () => {
  const js = fs.readFileSync(path.join(ROOT, 'assets/js/visitor-counter.js'), 'utf8');
  expect(js).toMatch(/COUNTER_SRC = 'https:\/\/gc\.zgo\.at\/count\.v\d+\.js'/);
  expect(js).toMatch(/COUNTER_SRI = 'sha384-[A-Za-z0-9+/]{64}'/);
  expect(js).toContain('script.integrity = COUNTER_SRI');
  expect(js).toContain("script.crossOrigin = 'anonymous'");
});

test('_headers (Cloudflare Pages): يمنع العرض في إطار خارجي ولا يكرر سياسة الصفحات', () => {
  const text = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  const lines = text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
  expect(lines[0]).toBe('/*');
  const csp = lines.find((l) => l.trim().startsWith('Content-Security-Policy:'));
  // السياستان تُطبَّقان معًا، فرأس CSP هنا لا يحمل إلا frame-ancestors
  expect(csp.trim()).toBe("Content-Security-Policy: frame-ancestors 'self'");
  expect(text).toContain('X-Frame-Options: SAMEORIGIN');
  // العارض ثلاثي الأبعاد يستخدم ملء الشاشة
  expect(text).toMatch(/Permissions-Policy: .*fullscreen=\(self\)/);
});
