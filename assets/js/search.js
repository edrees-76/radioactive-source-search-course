/* البحث وتأمين المصادر المشعة — البحث في الموقع كله (دون اتصال، من الفهرس المولَّد) */
(function () {
  'use strict';
  var INDEX = window.SEARCH_INDEX || [];
  var input = document.getElementById('site-search');
  var form = document.getElementById('site-search-form');
  var list = document.getElementById('sr-list');
  var status = document.getElementById('sr-status');
  var empty = document.getElementById('sr-empty');
  if (!input || !list) return;

  var DIAC = /[ً-ٰٟـ]/;
  function foldChar(c) {
    if (DIAC.test(c)) return '';
    if ('أإآٱ'.indexOf(c) > -1) return 'ا';
    if (c === 'ى') return 'ي';
    if (c === 'ة') return 'ه';
    return c.toLowerCase();
  }
  // يعيد النص المطبَّع مع خريطة تعيد كل حرف إلى موضعه في الأصل (لأجل التظليل)
  function fold(str) {
    var out = '', map = [];
    for (var i = 0; i < str.length; i++) {
      var f = foldChar(str.charAt(i));
      if (f) { out += f; map.push(i); }
    }
    return { s: out, map: map };
  }
  function norm(str) { return fold(str).s.replace(/\s+/g, ' ').trim(); }

  var prepared = INDEX.map(function (e) {
    return { e: e, t: norm(e.t), x: fold(e.x) };
  });

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function score(p, tokens) {
    var s = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var inTitle = p.t.indexOf(t) > -1;
      var at = p.x.s.indexOf(t);
      if (!inTitle && at < 0) return 0;          // كل الكلمات مطلوبة
      if (inTitle) s += 10;
      if (at > -1) s += 2;
    }
    if (p.e.k) s += 4;                           // بطاقات القاموس أولًا
    if (p.t === tokens.join(' ')) s += 8;
    return s;
  }

  function snippet(p, tokens) {
    var x = p.e.x;
    var at = -1;
    for (var i = 0; i < tokens.length && at < 0; i++) at = p.x.s.indexOf(tokens[i]);
    var from = 0;
    if (at > -1) from = Math.max(0, p.x.map[at] - 50);
    var piece = x.slice(from, from + 170);
    if (from > 0) piece = '… ' + piece;
    if (from + 170 < x.length) piece += ' …';
    // تظليل الكلمات في المقتطف
    var f = fold(piece);
    var marks = [];
    tokens.forEach(function (t) {
      var pos = 0;
      while ((pos = f.s.indexOf(t, pos)) > -1) {
        marks.push([f.map[pos], f.map[pos + t.length - 1] + 1]);
        pos += t.length;
      }
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var html = '', last = 0;
    marks.forEach(function (m) {
      if (m[0] < last) return;
      html += esc(piece.slice(last, m[0])) + '<mark>' + esc(piece.slice(m[0], m[1])) + '</mark>';
      last = m[1];
    });
    return html + esc(piece.slice(last));
  }

  function plural(n) {
    if (n === 1) return 'نتيجة واحدة';
    if (n === 2) return 'نتيجتان';
    if (n <= 10) return n + ' نتائج';
    return n + ' نتيجة';
  }

  var MAX = 30;
  function run(q) {
    var tokens = norm(q).split(' ').filter(function (t) { return t.length > 0; });
    list.innerHTML = '';
    empty.hidden = true;
    if (!tokens.length) { status.textContent = ''; return; }
    var hits = [];
    prepared.forEach(function (p) {
      var sc = score(p, tokens);
      if (sc) hits.push({ p: p, sc: sc });
    });
    hits.sort(function (a, b) { return b.sc - a.sc; });
    if (!hits.length) {
      status.textContent = 'لا توجد نتائج';
      empty.hidden = false;
      return;
    }
    var shown = hits.slice(0, MAX);
    status.textContent = plural(hits.length) + (hits.length > MAX ? ' (تُعرض أفضل ' + MAX + ')' : '');
    shown.forEach(function (h) {
      var e = h.p.e;
      var li = document.createElement('li');
      li.className = 'sr-item';
      var href = e.p + (e.a ? '#' + e.a : '');
      li.innerHTML =
        '<span class="sr-group">' + esc(e.g) + '</span>' +
        '<a class="sr-title" href="' + esc(href) + '">' + esc(e.t) + '</a>' +
        '<p class="sr-snippet">' + snippet(h.p, tokens) + '</p>';
      list.appendChild(li);
    });
  }

  function setUrl(q) {
    try {
      var u = new URL(location.href);
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      history.replaceState(null, '', u.toString());
    } catch (e) { /* لا شيء */ }
  }

  var timer;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { run(input.value); setUrl(input.value.trim()); }, 120);
  });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); run(input.value); setUrl(input.value.trim()); });

  var q0 = '';
  try { q0 = new URL(location.href).searchParams.get('q') || ''; } catch (e) { /* لا شيء */ }
  if (q0) { input.value = q0; run(q0); }
  else input.focus();
})();
