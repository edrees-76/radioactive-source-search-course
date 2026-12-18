/* ورقة مراجعة قابلة للطباعة لكل درس.
 * يضيف زرّين في قسم «خلاصة للمراجعة»: طباعة ورقة المراجعة (عنوان الدرس وهدفه ورسمه الرئيسي وخلاصته)
 * وطباعة الدرس كاملًا. الورقة تُبنى من نسخ عن محتوى الصفحة نفسها، فلا نص مكرّر يُصان يدويًا.
 * الرسم الرئيسي هو العنصر الذي عليه الوسم data-print-figure. */
(function () {
  'use strict';
  var summary = document.getElementById('summary');
  if (!summary || typeof window.print !== 'function') return;

  var root = document.documentElement;
  var sheet = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function cleanup() {
    root.classList.remove('print-sheet');
    if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
    sheet = null;
  }

  function buildSheet() {
    var h1 = document.querySelector('.lesson-head h1');
    var badge = document.querySelector('.lesson-head .badge');
    var goal = document.querySelector('.lesson-body .box-goal');
    var figureHost = document.querySelector('[data-print-figure]');
    var list = summary.querySelector('ul, ol');

    var s = el('div', 'print-sheet-page');
    s.id = 'print-sheet';
    s.setAttribute('dir', 'rtl');
    s.appendChild(el('p', 'ps-course', 'البحث وتأمين المصادر المشعة — ورقة مراجعة'));
    if (badge) s.appendChild(el('p', 'ps-badge', badge.textContent.trim()));
    if (h1) s.appendChild(el('h1', 'ps-title', h1.textContent.trim()));
    if (goal) {
      var g = goal.cloneNode(true);
      g.removeAttribute('id');
      s.appendChild(g);
    }
    // الرسم الرئيسي: مخطط HTML كامل (data-print-diagram) إن وُجد، وإلا أول صورة
    var diagram = figureHost && figureHost.querySelector('[data-print-diagram]');
    var img = !diagram && figureHost && figureHost.querySelector('img');
    if (diagram || img) {
      var fig = el('figure', 'ps-figure');
      var copy;
      if (diagram) {
        copy = diagram.cloneNode(true);
        // لا معرّفات مكررة في الصفحة، والصور تُحمَّل فورًا للطباعة
        [copy].concat([].slice.call(copy.querySelectorAll('[id], [aria-labelledby], img'))).forEach(function (n) {
          n.removeAttribute('id');
          n.removeAttribute('aria-labelledby');
          if (n.tagName === 'IMG') n.removeAttribute('loading');
        });
      } else {
        copy = img.cloneNode(false);
        copy.removeAttribute('loading');
        copy.removeAttribute('class');
        copy.removeAttribute('id');
      }
      fig.appendChild(copy);
      var cap = figureHost.querySelector('figcaption');
      if (cap) fig.appendChild(el('figcaption', '', cap.textContent.trim()));
      s.appendChild(fig);
    }
    var h = el('h2', 'ps-summary-title', 'خلاصة للمراجعة');
    s.appendChild(h);
    if (list) s.appendChild(list.cloneNode(true));
    var foot = el('p', 'ps-foot');
    foot.textContent = 'مركز القياسات الإشعاعية والتدريب — مؤسسة الطاقة الذرية. موقع تعليمي لمتدربي الدورة؛ في أي موقف حقيقي اتبع تعليمات الجهة المختصة. ' + location.href.split('#')[0];
    s.appendChild(foot);
    return s;
  }

  function doPrint(mode) {
    cleanup();
    if (mode === 'sheet') {
      sheet = buildSheet();
      document.body.appendChild(sheet);
      root.classList.add('print-sheet');
    }
    window.print();
    // المتصفحات التي تحجب الصفحة أثناء المعاينة تعود إلى هنا بعد الإغلاق؛ والأخرى تنظّف عند afterprint
    if (!('onafterprint' in window)) setTimeout(cleanup, 1500);
  }
  window.addEventListener('afterprint', cleanup);

  var actions = el('p', 'print-actions');
  var b1 = el('button', 'btn btn-outline', 'طباعة ورقة المراجعة');
  var b2 = el('button', 'btn btn-outline', 'طباعة الدرس كاملًا');
  b1.type = 'button'; b2.type = 'button';
  b1.addEventListener('click', function () { doPrint('sheet'); });
  b2.addEventListener('click', function () { doPrint('full'); });
  actions.appendChild(b1);
  actions.appendChild(b2);
  summary.appendChild(actions);
})();
