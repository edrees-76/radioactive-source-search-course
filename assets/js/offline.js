/* صفحة «لا يوجد اتصال» (offline.html): يحوّل إليها عامل الخدمة عند فتح صفحة
   غير محفوظة دون إنترنت، ويمرّر مسارها في ‎?from=‎. يُعيد هذا الملف توجيه زر
   «إعادة المحاولة» إلى تلك الصفحة، ويقبل مسارات الموقع نفسه فقط. */
(function () {
  'use strict';
  var retry = document.getElementById('offline-retry');
  var box = document.getElementById('offline-from');
  var label = document.getElementById('offline-path');
  if (!retry) return;

  var from = '';
  try { from = new URL(window.location.href).searchParams.get('from') || ''; } catch (e) { return; }
  // مسار مطلق من الموقع نفسه فقط: يبدأ بـ «/» وليس «//» (رابط لموقع آخر)
  if (!/^\/(?!\/)/.test(from)) return;
  var target;
  try { target = new URL(from, window.location.origin); } catch (e) { return; }
  if (target.origin !== window.location.origin) return;

  retry.href = target.pathname + target.search + target.hash;
  if (box && label) {
    var shown = target.pathname;
    try { shown = decodeURIComponent(shown); } catch (e) { /* ترميز تالف: يُعرض كما هو */ }
    label.textContent = shown;
    box.hidden = false;
  }
  // عند عودة الاتصال: إعادة المحاولة تلقائيًا بعد لحظة، فالشبكة قد لا تكون جاهزة
  // لحظة إطلاق الحدث، وفشل الطلب حينها يعيد الصفحة نفسها دون حدث «online» آخر
  window.addEventListener('online', function () {
    setTimeout(function () { window.location.href = retry.href; }, 1000);
  });
})();
