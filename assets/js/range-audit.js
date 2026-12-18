/* الدرس الثاني: فتح «ملاحظات التدقيق» عند الضغط على علامة «يختلف عن نشرة المصنّع»
   أو عند فتح الصفحة برابط داخلها. (كان سكربتًا مضمَّنًا؛ نُقل إلى ملف لتسمح به CSP.) */
(function () {
  'use strict';
  var d = document.getElementById('range-audit');
  if (!d) return;
  function openForHash() {
    var id = '';
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { return; }
    var t = id && document.getElementById(id);
    if (t && d.contains(t)) { d.open = true; t.scrollIntoView(); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.range-warn, a.range-unverified');
    if (a) d.open = true;
  });
  window.addEventListener('hashchange', openForHash);
  openForHash();
})();
