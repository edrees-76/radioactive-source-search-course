// أدوات مشتركة بين ملفات الفحص.
const fs = require('fs');
const path = require('path');

// جذر الموقع (المجلد الذي فيه index.html)
const ROOT = path.resolve(__dirname, '..', '..');

// كل صفحات الموقع: ملفات html في الجذر + مجلد lessons
// (تُكتشف تلقائيًا؛ أي صفحة جديدة تدخل الفحص دون تعديل هذا الملف)
function listPages() {
  const top = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  const lessons = fs
    .readdirSync(path.join(ROOT, 'lessons'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `lessons/${f}`);
  return [...top, ...lessons].sort();
}

// هل الرابط يشير إلى خادمنا المحلي؟ (أي شيء آخر = موقع خارجي)
function isLocal(url) {
  try {
    const host = new URL(url).hostname;
    return host === '127.0.0.1' || host === 'localhost';
  } catch {
    return true; // data:, blob: ... تعتبر محلية
  }
}

// يمنع الطلبات الخارجية (مثل خطوط Google) حتى لا تعتمد الفحوص على الإنترنت،
// ويجمع كل أخطاء الصفحة المحلية في مصفوفة واحدة نتحقق أنها فارغة في النهاية.
async function watchErrors(page) {
  const errors = [];
  await page.route((url) => !isLocal(url.href), (route) => route.abort());

  page.on('pageerror', (err) => errors.push(`PAGE ERROR: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    // أخطاء تحميل الموارد الخارجية المحجوبة متوقعة ونتجاهلها
    if (!isLocal(msg.location().url || page.url())) return;
    errors.push(`CONSOLE ERROR: ${msg.text()}`);
  });
  page.on('requestfailed', (req) => {
    if (isLocal(req.url())) errors.push(`REQUEST FAILED: ${req.url()} (${req.failure()?.errorText})`);
  });
  page.on('response', (res) => {
    if (isLocal(res.url()) && res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`);
  });
  return errors;
}

// رابط داخلي بلا امتداد (lessons/01) ← ملفه (lessons/01.html)؛ والملفات الأخرى كما هي
function pageFile(href) {
  const p = href.split('#')[0].split('?')[0];
  return /\.[a-z0-9]+$/i.test(p) ? p : p + '.html';
}

module.exports = { ROOT, listPages, isLocal, watchErrors, pageFile };
