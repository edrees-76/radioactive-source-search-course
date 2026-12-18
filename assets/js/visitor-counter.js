/* عدّاد الزيارات في الصفحة الرئيسية (GoatCounter: دون ملفات تعريف ارتباط).
   يُحمَّل الإصدار الثابت count.v4.js مع بصمة سلامة (SRI): إن تغيّر محتواه على
   خادمهم يرفض المتصفح تشغيله، فلا يعمل في الموقع إلا الكود الذي راجعناه.
   عند تحديث الإصدار: احسب البصمة الجديدة بـ
     curl -s https://gc.zgo.at/count.vN.js | openssl dgst -sha384 -binary | openssl base64 -A
   وحدّث النطاقات في سياسة CSP لكل الصفحات إن تغيّرت. */
(function () {
  'use strict';
  var COUNTER_SRC = 'https://gc.zgo.at/count.v4.js';
  var COUNTER_SRI = 'sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+';
  var ENDPOINT = 'https://radiation-course.goatcounter.com/count';

  var el = document.getElementById('visitor-counter');
  if (!el) return;
  var loaded = false;

  function showFallback(text) {
    el.textContent = text;
  }

  function loadCounter() {
    if (loaded || !navigator.onLine) {
      if (!navigator.onLine) showFallback('عدد زيارات الموقع: غير متاح دون اتصال');
      return;
    }
    loaded = true;
    var script = document.createElement('script');
    script.async = true;
    script.src = COUNTER_SRC;
    script.integrity = COUNTER_SRI;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-goatcounter', ENDPOINT);
    script.onload = function () {
      var tries = 0;
      var timer = setInterval(function () {
        if (window.goatcounter && typeof window.goatcounter.visit_count === 'function') {
          clearInterval(timer);
          window.goatcounter.visit_count({ path: 'TOTAL', append: '#visitor-counter', no_branding: true });
        } else if (++tries > 40) {
          clearInterval(timer);
          showFallback('عدد زيارات الموقع: غير متاح مؤقتًا');
        }
      }, 100);
    };
    script.onerror = function () {
      showFallback('عدد زيارات الموقع: غير متاح مؤقتًا');
    };
    document.head.appendChild(script);
  }

  loadCounter();
  window.addEventListener('online', loadCounter, { once: true });
})();
