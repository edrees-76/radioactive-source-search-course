/* المظهر الفاتح أو الداكن.
   يُحمَّل متزامنًا في <head> قبل ملفات الأنماط، فيضبط data-theme على <html> قبل أول رسم،
   فلا تظهر ومضة بيضاء في الوضع الداكن. يحفظ اختيار المستخدم في rss_theme:
   'light' أو 'dark'؛ وغيابه يعني «تلقائي» يتبع إعداد الجهاز ويتغيّر معه.
   الزر .theme-toggle في رأس الصفحة يدور: تلقائي ← داكن ← فاتح ← تلقائي. */
(function () {
  'use strict';
  var KEY = 'rss_theme';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var pref = 'auto';
  try {
    var saved = window.localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') pref = saved;
  } catch (e) { /* التخزين معطّل: يبقى تلقائيًا */ }

  var LABELS = { auto: 'تلقائي', dark: 'داكن', light: 'فاتح' };
  var NEXT = { auto: 'dark', dark: 'light', light: 'auto' };

  function resolved() {
    if (pref !== 'auto') return pref;
    return mq && mq.matches ? 'dark' : 'light';
  }

  function syncButtons() {
    var btns = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.setAttribute('data-pref', pref);
      b.setAttribute('aria-label', 'المظهر: ' + LABELS[pref] + '. اضغط للتبديل إلى ' + LABELS[NEXT[pref]]);
      b.setAttribute('title', 'المظهر: ' + LABELS[pref]);
      var t = b.querySelector('.theme-toggle-text');
      if (t) t.textContent = LABELS[pref];
    }
  }

  function apply() {
    root.setAttribute('data-theme', resolved());
    root.setAttribute('data-theme-pref', pref);
    syncButtons();
  }

  apply();

  if (mq) {
    var onChange = function () { if (pref === 'auto') apply(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function setPref(next) {
    pref = next;
    try {
      if (next === 'auto') window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, next);
    } catch (e) { /* يبقى الاختيار لهذه الصفحة فقط */ }
    apply();
  }

  // تغيّر الاختيار في لسان آخر من الموقع
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    pref = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'auto';
    apply();
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.theme-toggle');
    if (b) setPref(NEXT[pref]);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncButtons);
  else syncButtons();

  window.rssTheme = { get: function () { return pref; }, set: setPref };
}());
