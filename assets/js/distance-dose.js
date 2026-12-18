/* الدرس الأول: شريط المسافة في صندوق «الزمن والمسافة والتدريع».
   دون JavaScript يبقى الجدول الثابت (1–4 أمتار) كاملًا؛ هنا نضيف شريطًا يبرز الصف المختار ويقرأ قيمته.
   القيم من مثال عرض «أساسيات الوقاية من الإشعاع»: 1 mSv/h على متر واحد، ومعدل الجرعة ∝ 1/d² لمصدر نقطي. */
(function () {
  'use strict';
  var root = document.querySelector('[data-dist-widget]');
  if (!root) return;
  var control = root.querySelector('.dist-control');
  var range = root.querySelector('#dist-range');
  var out = root.querySelector('#dist-readout');
  var rows = root.querySelectorAll('.dist-row');
  var WORDS = { 1: 'المرجع', 2: 'ربع القيمة', 3: 'نحو تُسع القيمة', 4: 'جزء من 16 من القيمة' };

  function fmt(v) { return v >= 0.1 ? String(Math.round(v * 100) / 100) : v.toFixed(3); }
  function update() {
    var d = Number(range.value);
    var rate = 1 / (d * d);
    range.setAttribute('aria-valuetext', d + ' متر');
    out.innerHTML = '';
    var b = document.createElement('bdi');
    b.dir = 'ltr';
    b.textContent = d + ' m → ' + fmt(rate) + ' mSv/h';
    out.appendChild(b);
    out.appendChild(document.createTextNode(' (' + WORDS[d] + ')'));
    for (var i = 0; i < rows.length; i++) {
      rows[i].classList.toggle('is-current', Number(rows[i].getAttribute('data-d')) === d);
    }
  }
  control.hidden = false;
  root.classList.add('is-interactive');
  range.addEventListener('input', update);
  update();
})();
