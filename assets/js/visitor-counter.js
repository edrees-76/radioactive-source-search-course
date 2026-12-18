/* عدّاد الزيارات في الصفحة الرئيسية (GoatCounter: دون ملفات تعريف ارتباط).
   - تسجيل الزيارة: الإصدار الثابت count.v4.js مع بصمة سلامة (SRI)؛ إن تغيّر محتواه
     على خادمهم يرفض المتصفح تشغيله، فلا يعمل في الموقع إلا الكود الذي راجعناه.
   - عرض العدد: يُقرأ من ‎/counter/TOTAL.json‎ ويُكتب نصًّا بخط الموقع، بدل إطار
     (iframe) من موقعهم لا يمكن تنسيقه ويبقى بجواره نص «جارٍ التحميل».
   عند تحديث الإصدار: احسب البصمة الجديدة بـ
     curl -s https://gc.zgo.at/count.vN.js | openssl dgst -sha384 -binary | openssl base64 -A
   وحدّث النطاقات في سياسة CSP لكل الصفحات إن تغيّرت. */
(function () {
  'use strict';
  var COUNTER_SRC = 'https://gc.zgo.at/count.v4.js';
  var COUNTER_SRI = 'sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+';
  var SITE = 'https://radiation-course.goatcounter.com';
  var LABEL = 'عدد زيارات الموقع: ';

  var el = document.getElementById('visitor-counter');
  if (!el) return;
  var started = false;

  function show(text) { el.textContent = LABEL + text; }

  /* «1,234» أو «1 234» بحسب إعدادات الموقع لديهم: نستخرج الأرقام ونعيد تنسيقها */
  function formatCount(raw) {
    var n = parseInt(String(raw).replace(/[^0-9]/g, ''), 10);
    return isFinite(n) ? n.toLocaleString('en-US') : null;
  }

  function recordVisit() {
    var script = document.createElement('script');
    script.async = true;
    script.src = COUNTER_SRC;
    script.integrity = COUNTER_SRI;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-goatcounter', SITE + '/count');
    document.head.appendChild(script);
  }

  function showTotal() {
    if (!window.fetch) { show('غير متاح'); return; }
    fetch(SITE + '/counter/TOTAL.json', { credentials: 'omit' })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (data) {
        var text = data && formatCount(data.count);
        show(text || 'غير متاح مؤقتًا');
      })
      .catch(function () { show('غير متاح مؤقتًا'); });
  }

  function start() {
    if (started) return;
    if (!navigator.onLine) { show('غير متاح دون اتصال'); return; }
    started = true;
    recordVisit();
    showTotal();
  }

  start();
  window.addEventListener('online', start);
})();
