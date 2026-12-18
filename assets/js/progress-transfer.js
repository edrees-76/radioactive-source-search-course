/* الصفحة الرئيسية: «نقل تقدّمك إلى جهاز آخر».
   التقدّم محفوظ في localStorage فقط؛ هنا يُنزَّل ملف JSON صغير بقيمه، ويُستورد على
   جهاز آخر بعد التحقق منه. لا خادم ولا إرسال لأي بيانات خارج الجهاز. */
(function () {
  'use strict';
  var box = document.getElementById('progress-transfer');
  if (!box) return;
  var exportBtn = document.getElementById('progress-export');
  var importBtn = document.getElementById('progress-import-btn');
  var input = document.getElementById('progress-import');
  var statusEl = document.getElementById('progress-transfer-status');

  var APP = 'rss-course-progress';
  var VERSION = 1;
  var MAX_FILE = 200 * 1024;        // ملف التقدّم الحقيقي بضعة كيلوبايتات
  var MAX_VALUE = 100 * 1024;

  /* المفاتيح المنقولة وكيف نتحقق من كل قيمة قبل كتابتها */
  function isJsonObject(v) {
    try { var o = JSON.parse(v); return !!o && typeof o === 'object' && !Array.isArray(o); } catch (e) { return false; }
  }
  var KEYS = {
    rss_completed_lessons: function (v) {
      try {
        var a = JSON.parse(v);
        return Array.isArray(a) && a.every(function (x) { return /^0[1-5]$/.test(String(x)); });
      } catch (e) { return false; }
    },
    rss_last_lesson: function (v) { return /^0[1-5]$/.test(v); },
    rss_review: isJsonObject,
    rss_lab_best: isJsonObject,
    rss_scenarios: isJsonObject,
    rss_pocket_phone: function (v) { return /^[0-9+\-\s]{1,40}$/.test(v); }
  };

  function storage() {
    try {
      var p = '__rss_transfer_probe__';
      window.localStorage.setItem(p, '1');
      window.localStorage.removeItem(p);
      return window.localStorage;
    } catch (e) { return null; }
  }
  var ls = storage();
  if (!ls || !window.Blob || !window.FileReader || !window.URL || !URL.createObjectURL) return;

  function say(text) { statusEl.textContent = text; }

  function today() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  exportBtn.addEventListener('click', function () {
    var data = {};
    var n = 0;
    Object.keys(KEYS).forEach(function (k) {
      var v = ls.getItem(k);
      if (v !== null) { data[k] = v; n++; }
    });
    if (!n) { say('لا يوجد تقدّم محفوظ على هذا الجهاز بعد.'); return; }
    var file = JSON.stringify({ app: APP, version: VERSION, exported: new Date().toISOString(), data: data }, null, 1);
    var url = URL.createObjectURL(new Blob([file], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = 'rss-progress-' + today() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    say('نُزّل ملف التقدّم. افتحه من هذا القسم على الجهاز الآخر.');
  });

  /* يعيد {data} صالحًا أو نص الخطأ */
  function validate(text) {
    var o;
    try { o = JSON.parse(text); } catch (e) { return 'الملف ليس ملف تقدّم صالحًا.'; }
    if (!o || o.app !== APP || !o.data || typeof o.data !== 'object') return 'الملف ليس ملف تقدّم من هذا الموقع.';
    if (o.version !== VERSION) return 'إصدار ملف التقدّم غير مدعوم.';
    var clean = {};
    var keys = Object.keys(o.data);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], v = o.data[k];
      if (!KEYS.hasOwnProperty(k)) continue;                    // مفاتيح غير معروفة تُتجاهل
      if (typeof v !== 'string' || v.length > MAX_VALUE || !KEYS[k](v)) return 'في الملف بيانات تالفة، فلم يُستورد شيء.';
      clean[k] = v;
    }
    if (!Object.keys(clean).length) return 'لا يحتوي الملف على أي تقدّم.';
    return { data: clean };
  }

  importBtn.addEventListener('click', function () { input.click(); });

  input.addEventListener('change', function () {
    var f = input.files && input.files[0];
    input.value = '';
    if (!f) return;
    if (f.size > MAX_FILE) { say('الملف أكبر من أن يكون ملف تقدّم.'); return; }
    var reader = new FileReader();
    reader.onerror = function () { say('تعذّرت قراءة الملف.'); };
    reader.onload = function () {
      var res = validate(String(reader.result || ''));
      if (typeof res === 'string') { say(res); return; }
      if (!window.confirm('سيحلّ التقدّم في الملف محلّ التقدّم الحالي على هذا الجهاز. هل تريد المتابعة؟')) {
        say('أُلغي الاستيراد.');
        return;
      }
      try {
        // استبدال كامل: ما ليس في الملف من هذه المفاتيح يُحذف، حتى يطابق الجهاز الملف
        Object.keys(KEYS).forEach(function (k) {
          if (res.data.hasOwnProperty(k)) ls.setItem(k, res.data[k]); else ls.removeItem(k);
        });
      } catch (e) {
        say('تعذّر حفظ التقدّم على هذا الجهاز.');
        return;
      }
      say('تم استيراد التقدّم. جارٍ تحديث الصفحة…');
      setTimeout(function () { window.location.reload(); }, 600);
    };
    reader.readAsText(f);
  });

  box.hidden = false;
})();
