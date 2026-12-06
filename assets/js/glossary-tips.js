/* البحث وتأمين المصادر المشعة — تلميحات المصطلحات داخل الدروس
   أول ظهور لكل مصطلح في نص الدرس يصير زرًّا يفتح تعريفًا قصيرًا ورابطًا إلى القاموس. */
(function () {
  'use strict';
  var TIPS = window.GL_TIPS || [];
  var root = document.querySelector('main article') || document.querySelector('main');
  if (!TIPS.length || !root) return;

  var prefix = /\/lessons\//.test(location.pathname) ? '../' : '';
  var DIAC = '[\\u064B-\\u065F\\u0670\\u0640]*';
  var CLASS = { 'ا': '[اأإآٱ]', 'ي': '[يى]', 'ه': '[هة]' };

  function pattern(form) {
    var out = '';
    form.replace(/[ً-ٰٟـ]/g, '').split('').forEach(function (c) {
      if (c === ' ') { out += '\\s+'; return; }
      out += (CLASS[c] || c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) + DIAC;
    });
    return out;
  }
  // الأطول أولًا حتى لا يلتهم «الطيف» ما هو أطول منه
  var rules = [];
  TIPS.forEach(function (t) {
    t.forms.forEach(function (f) { rules.push({ tip: t, re: new RegExp('(^|[^\\u0600-\\u06FF])(' + pattern(f) + ')(?![\\u0600-\\u06FF])'), len: f.length }); });
  });
  rules.sort(function (a, b) { return b.len - a.len; });

  var SKIP = 'h1,h2,h3,h4,h5,h6,a,button,svg,script,style,textarea,input,select,label,figcaption,summary,.pager,.gl-tip,[data-no-tip],[role="dialog"],.breadcrumb,.badge,.callout-title,.fq-question';
  var done = {};

  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue || n.nodeValue.length < 3) return NodeFilter.FILTER_REJECT;
      var el = n.parentElement;
      if (!el || el.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  var count = 0;
  nodes.forEach(function (node) {
    var again = true;
    while (again) {
      again = false;
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (done[r.tip.id]) continue;
        var m = r.re.exec(node.nodeValue);
        if (!m) continue;
        var start = m.index + m[1].length;
        var word = m[2];
        var after = node.splitText(start);
        var rest = after.splitText(word.length);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gl-tip';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('data-tip', r.tip.id);
        btn.textContent = word;
        after.parentNode.replaceChild(btn, after);
        done[r.tip.id] = true;
        count++;
        node = rest;            // تابع بقية العقدة للمصطلحات الأخرى
        again = true;
        break;
      }
    }
  });
  if (!count) return;

  var pop = document.createElement('div');
  pop.className = 'gl-pop';
  pop.id = 'gl-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('tabindex', '-1');
  pop.setAttribute('aria-label', 'تعريف مصطلح');
  pop.hidden = true;
  pop.innerHTML = '<strong class="gl-pop-term"></strong><p class="gl-pop-def"></p><a class="gl-pop-link" href="#">اقرأ المزيد في القاموس ←</a>';
  document.body.appendChild(pop);
  var popTerm = pop.querySelector('.gl-pop-term');
  var popDef = pop.querySelector('.gl-pop-def');
  var popLink = pop.querySelector('.gl-pop-link');
  var current = null;

  function byId(id) { for (var i = 0; i < TIPS.length; i++) if (TIPS[i].id === id) return TIPS[i]; return null; }

  function place(btn) {
    var r = btn.getBoundingClientRect();
    var w = Math.min(320, document.documentElement.clientWidth - 16);
    pop.style.width = w + 'px';
    var left = r.left + window.scrollX + r.width / 2 - w / 2;
    var maxLeft = window.scrollX + document.documentElement.clientWidth - w - 8;
    left = Math.max(window.scrollX + 8, Math.min(left, maxLeft));
    pop.style.left = left + 'px';
    var top = r.bottom + window.scrollY + 8;
    pop.style.top = top + 'px';
    var ph = pop.offsetHeight;
    if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) pop.style.top = (r.top + window.scrollY - ph - 8) + 'px';
  }

  function close(focusBack) {
    if (!current) return;
    current.setAttribute('aria-expanded', 'false');
    current.removeAttribute('aria-controls');
    pop.hidden = true;
    var b = current;
    current = null;
    if (focusBack) b.focus();
  }

  function open(btn, viaKeyboard) {
    var t = byId(btn.getAttribute('data-tip'));
    if (!t) return;
    if (current) close(false);
    popTerm.textContent = t.term;
    popDef.textContent = t.def;
    popLink.setAttribute('href', prefix + 'glossary.html#' + t.id);
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-controls', 'gl-pop');
    pop.hidden = false;
    current = btn;
    place(btn);
    // فتح بلوحة المفاتيح (Enter/Space) يصل تفاعل click بعدد 0: ننقل التركيز إلى النافذة ليكون Tab التالي على رابط القاموس
    if (viaKeyboard) pop.focus();
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest && ev.target.closest('.gl-tip');
    if (btn) { if (btn === current) close(false); else open(btn, ev.detail === 0); return; }
    if (current && !pop.contains(ev.target)) close(false);
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && current) close(true); });
  // إذا غادر التركيز النافذة (إلى خارج الزر والنافذة أو خارج الصفحة) أُغلقت
  pop.addEventListener('focusout', function (ev) {
    var to = ev.relatedTarget;
    if (current && to !== current && !(to && pop.contains(to))) close(false);
  });
  window.addEventListener('resize', function () { if (current) place(current); });
})();
