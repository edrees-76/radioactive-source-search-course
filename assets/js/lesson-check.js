/* «اختبر فهمك لهذا الدرس»: ثلاثة أسئلة قصيرة في نهاية كل درس من بنك الاختبار
   الختامي (quiz-bank.js)، بلا درجة تُحفظ. الأسئلة الخاطئة تدخل «المراجعة الذكية»
   (rss_review) كما في الاختبار الختامي. سؤال الرسم يحتاج quiz-chart.js في الصفحة. */
(function () {
  'use strict';
  var section = document.getElementById('lesson-check');
  var stage = document.getElementById('lesson-check-app');
  var liveEl = document.getElementById('lesson-check-live');
  var BANK = window.FQ_BANK;
  if (!section || !stage || !liveEl || !Array.isArray(BANK)) return;

  var LESSON = Number(section.getAttribute('data-lesson'));
  var POOL = BANK.filter(function (q) { return q.lesson === LESSON; });
  var PER_ROUND = 3;
  var LETTERS = ['أ', 'ب', 'ج', 'د'];
  if (POOL.length < PER_ROUND) return;

  var round = null;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function announce(msg) {
    liveEl.textContent = '';
    setTimeout(function () { liveEl.textContent = msg; }, 50);
  }
  function focusEl(node) {
    if (!node) return;
    node.setAttribute('tabindex', '-1');
    node.focus({ preventScroll: false });
  }

  /* روابط البنك نسبية إلى جذر الموقع (lessons/0N.html#x)؛ نحن داخل lessons/ */
  function localHref(href) {
    var m = /^lessons\/(0\d)\.html(#.*)?$/.exec(href);
    if (m && Number(m[1]) === LESSON) return m[2] || '#';
    if (m) return m[1] + '.html' + (m[2] || '');
    return '../' + href;
  }

  /* مثل seedReview في quiz.js: الخطأ يعيد السؤال إلى الصندوق الأول ويُستحق اليوم */
  function seedReview(id) {
    try {
      var raw = window.localStorage.getItem('rss_review');
      var saved = raw ? JSON.parse(raw) : {};
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
      var d = new Date();
      var day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
      var prev = saved[id] || {};
      saved[id] = { box: 0, due: day, n: prev.n || 0 };
      window.localStorage.setItem('rss_review', JSON.stringify(saved));
    } catch (e) { /* التخزين معطّل: لا يتأثر النشاط */ }
  }

  function startRound(focus) {
    // تجنّب تكرار أسئلة الجولة السابقة ما أمكن
    var prevIds = round ? round.qs.map(function (q) { return q.id; }) : [];
    var fresh = shuffle(POOL.filter(function (q) { return prevIds.indexOf(q.id) === -1; }));
    var qs = fresh.slice(0, PER_ROUND);
    if (qs.length < PER_ROUND) qs = qs.concat(shuffle(POOL.filter(function (q) { return qs.indexOf(q) === -1; })).slice(0, PER_ROUND - qs.length));
    round = { qs: qs, i: 0, right: 0, selected: null, submitted: false, order: null };
    renderQuestion(focus);
  }

  function renderQuestion(focus) {
    var q = round.qs[round.i];
    if (!round.order) round.order = shuffle(q.options.map(function (_, i) { return i; }));
    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    card.appendChild(el('div', { class: 'fq-head' }, [el('div', { class: 'fq-head-top' }, [
      el('span', { class: 'fq-counter', text: 'السؤال ' + (round.i + 1) + ' من ' + round.qs.length })
    ])]));
    var body = el('div', { class: 'fq-body' });
    var sceneId = 'lc-scenario-' + q.id;
    if (q.scenario) body.appendChild(el('div', { class: 'sim-scene fq-scene', id: sceneId }, [el('p', { text: 'الموقف: ' + q.scenario, style: 'margin:0' })]));
    if (q.hasChart && window.FQ_buildChartFigure) body.appendChild(window.FQ_buildChartFigure(q, el));
    var fs = el('fieldset', q.scenario ? { class: 'fq-fieldset', 'aria-describedby': sceneId } : { class: 'fq-fieldset' });
    var legend = el('legend', { class: 'fq-question', text: q.question });
    fs.appendChild(legend);
    var opts = el('div', { class: 'fq-options' });
    round.order.forEach(function (orig, pos) {
      var isSel = round.selected === orig, isOk = orig === q.correct;
      var cls = 'fq-option' + (isSel ? ' is-selected' : '');
      if (round.submitted) { if (isOk) cls += ' is-correct'; else if (isSel) cls += ' is-wrong'; }
      var id = 'lc-' + q.id + '-' + pos;
      var label = el('label', { class: cls, 'for': id });
      var radio = el('input', { type: 'radio', name: 'lc-' + q.id, id: id, value: String(orig), class: 'fq-radio' });
      if (isSel) radio.checked = true;
      if (round.submitted) radio.disabled = true;
      radio.addEventListener('change', function () {
        if (round.submitted) return;
        round.selected = orig;
        Array.prototype.forEach.call(opts.querySelectorAll('.fq-option'), function (l) {
          var r = l.querySelector('.fq-radio');
          l.classList.toggle('is-selected', !!(r && r.checked));
        });
        var v = body.querySelector('.lc-validation');
        if (v) v.parentNode.removeChild(v);
      });
      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[pos] || String(pos + 1) }));
      label.appendChild(el('span', { class: 'fq-opt-text', text: q.options[orig] }));
      if (round.submitted) {
        if (isOk) label.appendChild(el('span', { class: 'fq-tag is-ok', text: 'الإجابة الصحيحة' }));
        else if (isSel) label.appendChild(el('span', { class: 'fq-tag is-no', text: 'اختيارك' }));
      }
      opts.appendChild(label);
    });
    fs.appendChild(opts);
    body.appendChild(fs);

    if (!round.submitted) {
      var check = el('button', { type: 'button', class: 'btn btn-primary lc-check', text: 'تحقق من إجابتي' });
      check.addEventListener('click', function () {
        if (round.selected === null) {
          if (!body.querySelector('.lc-validation')) {
            body.insertBefore(el('p', { class: 'sim-feedback no lc-validation', role: 'status', text: 'اختر إجابة أولًا ثم اضغط «تحقق من إجابتي».' }), check.parentNode);
          }
          announce('اختر إجابة أولًا.');
          return;
        }
        round.submitted = true;
        if (round.selected === q.correct) round.right++; else seedReview(q.id);
        renderQuestion(false);
        focusEl(stage.querySelector('.lc-feedback'));
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [check]));
    } else {
      var ok = round.selected === q.correct;
      var fb = el('div', { class: 'sim-feedback lc-feedback ' + (ok ? 'ok' : 'no'), role: 'status' });
      fb.appendChild(el('div', { class: 'verdict', text: ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة' }));
      if (!ok) fb.appendChild(el('p', { class: 'fq-correct-line' }, [el('strong', { text: 'الإجابة الصحيحة: ' }), document.createTextNode(q.options[q.correct])]));
      fb.appendChild(el('p', { text: q.explain }));
      if (!ok && q.wrongReasons && q.wrongReasons[round.selected]) {
        fb.appendChild(el('p', { class: 'fq-why-wrong' }, [el('strong', { text: 'لماذا لا يدعم نص السؤال اختيارك: ' }), document.createTextNode(q.wrongReasons[round.selected])]));
      }
      if (!ok) fb.appendChild(el('p', { text: 'أُضيف هذا السؤال إلى «المراجعة الذكية» لتعود إليه.' }));
      fb.appendChild(el('p', { class: 'fq-review-row' }, [el('a', { class: 'fq-review-link', href: localHref(q.reviewHref), text: q.reviewLabel })]));
      body.appendChild(fb);
      var last = round.i === round.qs.length - 1;
      var next = el('button', { type: 'button', class: 'btn btn-primary lc-next', text: last ? 'عرض النتيجة' : 'السؤال التالي' });
      next.addEventListener('click', function () {
        round.i++; round.selected = null; round.submitted = false; round.order = null;
        if (round.i < round.qs.length) { renderQuestion(true); focusEl(stage.querySelector('.fq-question')); }
        else renderResult();
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [next]));
    }
    card.appendChild(body);
    stage.appendChild(card);
  }

  function resultText(right, total) {
    if (right === total) return 'أجبت إجابة صحيحة عن الأسئلة ' + (total === 3 ? 'الثلاثة' : 'كلها') + '.';
    if (right === 0) return 'لم تُصب في أي سؤال هذه المرة.';
    return 'أجبت إجابة صحيحة عن ' + (right === 1 ? 'سؤال واحد' : right === 2 ? 'سؤالين' : right + ' أسئلة') + ' من ' + total + '.';
  }

  function renderResult() {
    var total = round.qs.length;
    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    var body = el('div', { class: 'fq-body' });
    var title = el('h3', { class: 'lc-result-title', text: resultText(round.right, total) });
    body.appendChild(title);
    body.appendChild(el('p', {
      text: round.right === total
        ? 'أحسنت. يمكنك تجربة أسئلة أخرى من هذا الدرس، أو متابعة الدرس التالي.'
        : 'راجع الأقسام المرتبطة بالأسئلة التي أخطأت فيها؛ وقد أُضيفت إلى «المراجعة الذكية».'
    }));
    var again = el('button', { type: 'button', class: 'btn btn-primary lc-again', text: 'أسئلة أخرى' });
    again.addEventListener('click', function () { startRound(false); focusEl(stage.querySelector('.fq-question')); });
    var links = [again];
    if (round.right < total) links.push(el('a', { class: 'btn btn-outline', href: '../review.html', text: 'المراجعة الذكية' }));
    body.appendChild(el('div', { class: 'sim-actions' }, links));
    card.appendChild(body);
    stage.appendChild(card);
    focusEl(title);
    announce(resultText(round.right, total));
  }

  startRound(false);
})();
