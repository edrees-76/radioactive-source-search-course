/* تسجيل عامل الخدمة للعمل دون إنترنت في صفحة الغلاف (index.html)؛
   بقية الصفحات تسجّله عبر main.js. ملف مستقل لا سكربت مضمَّن، لتسمح به
   سياسة أمان المحتوى (CSP) دون 'unsafe-inline'. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
  });
})();
