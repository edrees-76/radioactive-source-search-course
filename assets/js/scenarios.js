/* سيناريوهات القرار المتفرعة: قائمة السيناريوهات، ثم عقدة بعد عقدة، ثم نتيجة وملخص للقرارات.
 * البيانات في scenarios-data.js. أفضل نتيجة لكل سيناريو تُحفظ محليًا في rss_scenarios. */
(function () {
  'use strict';

  var stage = document.getElementById('sc-stage');
  var liveEl = document.getElementById('sc-live');
  var DATA = window.SC_DATA;
  if (!stage || !liveEl || !DATA || !DATA.length) return;

  var STORE_KEY = 'rss_scenarios';
  var LETTERS = ['أ', 'ب', 'ج', 'د'];
  var TONE_LABEL = { good: 'قرار سليم', warn: 'مقبول ويحتاج تحسينًا', bad: 'قرار غير سليم' };
  var TONE_SCORE = { good: 1, warn: 0.5, bad: 0 };

  var state = null;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function announce(msg) {
    liveEl.textContent = '';
    setTimeout(function () { liveEl.textContent = msg; }, 50);
  }
  function readBest() {
    try { return JSON.parse(window.localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function writeBest(o) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(o)); } catch (e) { /* التخزين معطّل */ }
  }
  function find(id) { return DATA.filter(function (s) { return s.id === id; })[0]; }
  function focusHeading() {
    var h = stage.querySelector('[data-focus]');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); }
  }

  /* ---------- القائمة ---------- */
  function renderMenu(focus) {
    state = null;
    stage.innerHTML = '';
    var best = readBest();
    var list = el('ul', { class: 'sc-menu' });
    DATA.forEach(function (s) {
      var decisions = countDecisions(s);
      var b = best[s.id];
      var li = el('li', { class: 'sc-item' });
      li.appendChild(el('span', { class: 'sc-lesson', text: 'الدرس ' + ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][s.lesson] }));
      li.appendChild(el('h2', { class: 'sc-item-title', text: s.title }));
      li.appendChild(el('p', { text: s.blurb }));
      li.appendChild(el('p', { class: 'sc-item-meta', text: 'نحو ' + decisions + ' قرارات' + (typeof b === 'number' ? ' · أفضل نتيجة: ' + b + '%' : '') }));
      var btn = el('button', { type: 'button', class: 'btn btn-primary', 'data-start': s.id, text: 'ابدأ السيناريو' });
      btn.setAttribute('aria-label', 'ابدأ السيناريو: ' + s.title);
      btn.addEventListener('click', function () { start(s.id); });
      li.appendChild(btn);
      list.appendChild(li);
    });
    stage.appendChild(el('h2', { class: 'sc-menu-title', 'data-focus': '1', text: 'اختر سيناريو' }));
    stage.appendChild(list);
    if (focus) focusHeading();
  }
  // أطول مسار من بداية السيناريو (لعرض عدد القرارات التقريبي)
  function countDecisions(s) {
    var seen = {};
    function depth(id) {
      if (!s.nodes[id]) return 0;
      if (seen[id]) return 0;
      seen[id] = true;
      var m = 0;
      s.nodes[id].choices.forEach(function (c) { m = Math.max(m, depth(c.next)); });
      delete seen[id];
      return 1 + m;
    }
    return depth(s.start);
  }

  /* ---------- اللعب ---------- */
  function start(id) {
    var s = find(id);
    state = { s: s, node: s.start, picked: null, submitted: false, path: [], order: null };
    renderNode(true);
  }

  function renderNode(focus) {
    var s = state.s, node = s.nodes[state.node];
    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    card.appendChild(el('div', { class: 'fq-head' }, [
      el('div', { class: 'fq-head-top' }, [
        el('span', { class: 'fq-counter', text: s.title }),
        el('span', { class: 'fq-lesson-pill', text: 'القرار ' + (state.path.length + 1) })
      ])
    ]));
    var body = el('div', { class: 'fq-body' });
    body.appendChild(el('div', { class: 'sim-scene fq-scene', id: 'sc-scene' }, [
      el('p', { text: node.text, style: 'margin:0', 'data-focus': '1' })
    ]));

    var fs = el('fieldset', { class: 'fq-fieldset', 'aria-describedby': 'sc-scene' });
    fs.appendChild(el('legend', { class: 'fq-question', text: 'ما قرارك؟' }));
    var opts = el('div', { class: 'fq-options' });
    node.choices.forEach(function (c, i) {
      var chosen = state.picked === i;
      var cls = 'fq-option' + (chosen ? ' is-selected' : '');
      if (state.submitted) cls += c.tone === 'good' ? ' is-correct' : (chosen ? (c.tone === 'warn' ? ' is-warn' : ' is-wrong') : '');
      var id = 'sc-opt-' + i;
      var label = el('label', { class: cls, 'for': id });
      var radio = el('input', { type: 'radio', name: 'sc-choice', id: id, value: String(i), class: 'fq-radio' });
      if (chosen) radio.checked = true;
      if (state.submitted) radio.disabled = true;
      radio.addEventListener('change', function () {
        if (state.submitted) return;
        state.picked = i;
        Array.prototype.forEach.call(opts.querySelectorAll('.fq-option'), function (l) {
          var r = l.querySelector('.fq-radio');
          l.classList.toggle('is-selected', !!(r && r.checked));
        });
        var v = body.querySelector('.sc-validation');
        if (v) v.parentNode.removeChild(v);
      });
      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[i] || String(i + 1) }));
      label.appendChild(el('span', { class: 'fq-opt-text', text: c.text }));
      if (state.submitted && chosen) label.appendChild(el('span', { class: 'fq-tag ' + (c.tone === 'good' ? 'is-ok' : (c.tone === 'warn' ? 'is-warn' : 'is-no')), text: 'اختيارك' }));
      opts.appendChild(label);
    });
    fs.appendChild(opts);
    body.appendChild(fs);

    if (!state.submitted) {
      var btn = el('button', { type: 'button', class: 'btn btn-primary', id: 'sc-decide', text: 'قرّر' });
      btn.addEventListener('click', function () {
        if (state.picked === null) {
          if (!body.querySelector('.sc-validation')) {
            body.insertBefore(el('p', { class: 'sim-feedback no sc-validation', role: 'status', text: 'اختر قرارًا أولًا ثم اضغط «قرّر».' }), btn.parentNode);
          }
          announce('اختر قرارًا أولًا.');
          return;
        }
        state.submitted = true;
        var c = node.choices[state.picked];
        state.path.push({ text: node.text, choice: c.text, tone: c.tone });
        renderNode(false);
        var fb = stage.querySelector('.sc-feedback');
        if (fb) { fb.setAttribute('tabindex', '-1'); fb.focus(); }
        announce(TONE_LABEL[c.tone] + '. ' + c.feedback);
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [btn]));
    } else {
      var c2 = node.choices[state.picked];
      var fb = el('div', { class: 'sim-feedback sc-feedback ' + (c2.tone === 'good' ? 'ok' : (c2.tone === 'warn' ? 'warn' : 'no')), role: 'status' });
      fb.appendChild(el('div', { class: 'verdict', text: TONE_LABEL[c2.tone] }));
      fb.appendChild(el('p', { text: c2.feedback }));
      if (c2.href) fb.appendChild(el('p', { class: 'fq-review-row' }, [el('a', { class: 'fq-review-link', href: c2.href, text: 'راجع: ' + c2.hrefLabel })]));
      body.appendChild(fb);
      var nextBtn = el('button', { type: 'button', class: 'btn btn-primary', id: 'sc-next', text: s.ends[c2.next] ? 'عرض النتيجة' : 'القرار التالي' });
      nextBtn.addEventListener('click', function () {
        if (s.ends[c2.next]) { renderEnd(c2.next); return; }
        state.node = c2.next; state.picked = null; state.submitted = false;
        renderNode(true);
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [nextBtn]));
    }
    card.appendChild(body);
    stage.appendChild(card);
    if (focus) focusHeading();
  }

  /* ---------- النهاية ---------- */
  function renderEnd(endId) {
    var s = state.s, end = s.ends[endId];
    var total = state.path.length;
    var sum = state.path.reduce(function (a, p) { return a + TONE_SCORE[p.tone]; }, 0);
    var pct = Math.round(sum / total * 100);
    var verdict = pct >= 85 ? 'ممتاز' : (pct >= 60 ? 'جيد' : 'يحتاج إلى إعادة');
    var endTitle = end.title;
    var endText = end.text;
    if (pct < 60) {
      endTitle = pct === 0
        ? 'انتهى السيناريو — لم تتحقق القرارات السليمة (يحتاج إلى إعادة)'
        : 'انتهى السيناريو — القرارات تحتاج إلى مراجعة وإعادة';
      endText = pct === 0
        ? 'انتهى السيناريو عند 0%، وتحتاج القرارات إلى مراجعة وإعادة؛ ولا يعني انتهاء السيناريو أن الإجراءات أُنجزت بنجاح.'
        : 'انتهى السيناريو بنتيجة تستوجب الإعادة، وتحتاج القرارات إلى مراجعة قبل الاعتماد عليها؛ ولا يعني انتهاء السيناريو أن الإجراءات أُنجزت بنجاح.';
      if (endId !== 'e_done') {
        endText += ' ' + end.text;
      }
    } else if (pct < 85) {
      if (endId === 'e_done') {
        endTitle = end.title + ' — مع قرارات تحتاج إلى مراجعة';
      }
      endText = end.text + ' راجع القرارات المعلَّمة أدناه لتحسين سلامة الإجراءات.';
    }
    var best = readBest();
    if (typeof best[s.id] !== 'number' || pct > best[s.id]) { best[s.id] = pct; writeBest(best); }

    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    card.appendChild(el('div', { class: 'fq-head' }, [el('div', { class: 'fq-head-top' }, [
      el('span', { class: 'fq-counter', text: 'نهاية السيناريو' }),
      el('span', { class: 'fq-lesson-pill', text: s.title })
    ])]));
    var body = el('div', { class: 'fq-body' });
    body.appendChild(el('h2', { class: 'sc-end-title', 'data-focus': '1', text: endTitle }));
    body.appendChild(el('p', { text: endText }));
    body.appendChild(el('p', { class: 'sc-score', text: 'سلامة قراراتك: ' + pct + '% · ' + verdict }));

    body.appendChild(el('h3', { text: 'قراراتك' }));
    var ol = el('ol', { class: 'sc-recap' });
    state.path.forEach(function (p) {
      ol.appendChild(el('li', {}, [
        el('span', { class: 'sc-recap-q', text: p.text }),
        el('span', { class: 'sc-recap-a', text: 'قرارك: ' + p.choice }),
        el('span', { class: 'sc-tone sc-tone-' + p.tone, text: TONE_LABEL[p.tone] })
      ]));
    });
    body.appendChild(ol);

    var again = el('button', { type: 'button', class: 'btn btn-primary', text: 'أعد السيناريو' });
    again.addEventListener('click', function () { start(s.id); });
    var menu = el('button', { type: 'button', class: 'btn btn-outline', text: 'سيناريو آخر' });
    menu.addEventListener('click', function () { renderMenu(true); });
    body.appendChild(el('div', { class: 'sim-actions' }, [again, menu]));
    card.appendChild(body);
    stage.appendChild(card);
    announce('انتهى السيناريو. سلامة قراراتك ' + pct + ' بالمئة، ' + verdict + '.');
    focusHeading();
  }

  if (/[?&]debug=1/.test(window.location.search)) {
    window.RSS_SC = { state: function () { return state; } };
  }
  renderMenu(false);
})();
