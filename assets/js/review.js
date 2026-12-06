/* المراجعة الذكية: نظام صناديق ليتنر فوق بنك أسئلة الاختبار الختامي (window.FQ_BANK).
 * كل سؤال له صندوق 0–5. الإجابة الصحيحة ترفعه فيتباعد موعده، والخاطئة تعيده إلى الصندوق 0 ليُعاد اليوم.
 * الحالة في localStorage تحت المفتاح rss_review: { معرّف_السؤال: { box, due (رقم اليوم), n } } */
(function () {
  'use strict';

  var stage = document.getElementById('rv-stage');
  var liveEl = document.getElementById('rv-live');
  var BANK = window.FQ_BANK;
  if (!stage || !liveEl || !BANK || !BANK.length) return;

  var KEY = 'rss_review';
  var INTERVALS = [0, 1, 3, 7, 14, 30];   // أيام حتى المراجعة التالية بحسب الصندوق
  var MASTERED_BOX = 4;
  var MAX_SESSION = 10;
  var MAX_NEW = 5;
  var LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];

  var store = null;       // الحالة المحمّلة
  var session = null;

  function today() {
    var d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  }
  function load() {
    try {
      var o = JSON.parse(window.localStorage.getItem(KEY));
      if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
      Object.keys(o).forEach(function (k) {
        var c = o[k];
        if (!c || typeof c.box !== 'number' || typeof c.due !== 'number' || c.box < 0 || c.box > 5 || !isFinite(c.due)) delete o[k];
      });
      return o;
    } catch (e) { return {}; }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch (e) { return false; }
  }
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
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function focusFirst() {
    var h = stage.querySelector('[data-focus]');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }

  /* ---------- الإحصاء ---------- */
  function stats() {
    var t = today(), s = { fresh: 0, learning: 0, mastered: 0, due: 0, next: null };
    BANK.forEach(function (q) {
      var c = store[q.id];
      if (!c) { s.fresh++; return; }
      if (c.box >= MASTERED_BOX) s.mastered++; else s.learning++;
      if (c.due <= t) s.due++;
      else if (s.next === null || c.due < s.next) s.next = c.due;
    });
    return s;
  }
  function buildQueue() {
    var t = today();
    var due = BANK.filter(function (q) { return store[q.id] && store[q.id].due <= t; })
      .sort(function (a, b) { return store[a.id].box - store[b.id].box; });
    var fresh = shuffle(BANK.filter(function (q) { return !store[q.id]; })).slice(0, MAX_NEW);
    return due.concat(fresh).slice(0, MAX_SESSION);
  }

  /* ---------- الشاشة الرئيسية ---------- */
  function renderHome(focus) {
    store = load();
    session = null;
    var s = stats();
    var queue = buildQueue();
    stage.innerHTML = '';

    stage.appendChild(el('h2', { class: 'rv-title', 'data-focus': '1', text: 'مراجعة اليوم' }));
    var grid = el('dl', { class: 'rv-stats' });
    [['مستحقة اليوم', s.due], ['جديدة', s.fresh], ['قيد التعلّم', s.learning], ['متقنة', s.mastered]].forEach(function (p) {
      grid.appendChild(el('div', {}, [el('dt', { text: p[0] }), el('dd', { text: String(p[1]) })]));
    });
    stage.appendChild(grid);

    if (queue.length) {
      stage.appendChild(el('p', { text: 'في مراجعة اليوم ' + queue.length + (queue.length === 1 ? ' سؤال' : queue.length === 2 ? ' سؤالان' : queue.length <= 10 ? ' أسئلة' : ' سؤالًا') + (s.due ? ' (منها ' + Math.min(s.due, queue.length) + ' مستحقة)' : ' جديدة') + '. الأسئلة التي تخطئ فيها تعود إليك في الجلسة نفسها مرة واحدة، ثم تتباعد مواعيدها كلما أصبت.' }));
      var btn = el('button', { type: 'button', class: 'btn btn-primary', id: 'rv-start', text: 'ابدأ المراجعة' });
      btn.addEventListener('click', function () { startSession(queue); });
      stage.appendChild(el('div', { class: 'sim-actions' }, [btn]));
    } else {
      var days = s.next === null ? null : s.next - today();
      stage.appendChild(el('p', { class: 'rv-done', text: s.next === null
        ? 'أتممت كل الأسئلة.'
        : 'لا توجد أسئلة مستحقة الآن. ' + (days === 1 ? 'موعد المراجعة التالية غدًا.' : 'موعد المراجعة التالية بعد ' + days + (days === 2 ? ' يومين' : days <= 10 ? ' أيام' : ' يومًا') + '.') }));
    }

    var reset = el('button', { type: 'button', class: 'btn btn-outline rv-reset', text: 'مسح سجل المراجعة' });
    reset.addEventListener('click', function () {
      if (!window.confirm('سيُمسح سجل المراجعة المحفوظ على هذا الجهاز. هل تريد المتابعة؟')) return;
      store = {};
      try { window.localStorage.removeItem(KEY); } catch (e) { /* لا شيء */ }
      renderHome(true);
      announce('تم مسح سجل المراجعة.');
    });
    stage.appendChild(el('div', { class: 'sim-actions rv-reset-row' }, [reset]));
    if (focus) focusFirst();
  }

  /* ---------- الجلسة ---------- */
  function startSession(queue) {
    session = { queue: queue.slice(), i: 0, right: 0, wrong: 0, retried: {}, selected: null, submitted: false, order: null };
    renderQuestion(true);
  }
  function current() { return session.queue[session.i]; }

  function renderQuestion(focus) {
    var q = current();
    if (!session.order) session.order = shuffle(q.options.map(function (_, i) { return i; }));
    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    card.appendChild(el('div', { class: 'fq-head' }, [el('div', { class: 'fq-head-top' }, [
      el('span', { class: 'fq-counter', text: 'السؤال ' + (session.i + 1) + ' من ' + session.queue.length }),
      el('span', { class: 'fq-lesson-pill', text: q.lessonLabel })
    ])]));
    var body = el('div', { class: 'fq-body' });
    if (q.scenario) body.appendChild(el('div', { class: 'sim-scene fq-scene', id: 'rv-scenario' }, [el('p', { text: 'الموقف: ' + q.scenario, style: 'margin:0' })]));
    if (q.hasChart && window.FQ_buildChartFigure) body.appendChild(window.FQ_buildChartFigure(q, el));
    var fs = el('fieldset', q.scenario ? { class: 'fq-fieldset', 'aria-describedby': 'rv-scenario' } : { class: 'fq-fieldset' });
    fs.appendChild(el('legend', { class: 'fq-question', text: q.question, 'data-focus': '1' }));
    var opts = el('div', { class: 'fq-options' });
    session.order.forEach(function (orig, pos) {
      var isSel = session.selected === orig, isOk = orig === q.correct;
      var cls = 'fq-option' + (isSel ? ' is-selected' : '');
      if (session.submitted) { if (isOk) cls += ' is-correct'; else if (isSel) cls += ' is-wrong'; }
      var id = q.id + '-rv-' + pos;
      var label = el('label', { class: cls, 'for': id });
      var radio = el('input', { type: 'radio', name: q.id + '-rv', id: id, value: String(orig), class: 'fq-radio' });
      if (isSel) radio.checked = true;
      if (session.submitted) radio.disabled = true;
      radio.addEventListener('change', function () {
        if (session.submitted) return;
        session.selected = orig;
        Array.prototype.forEach.call(opts.querySelectorAll('.fq-option'), function (l) {
          var r = l.querySelector('.fq-radio');
          l.classList.toggle('is-selected', !!(r && r.checked));
        });
        var v = body.querySelector('.rv-validation');
        if (v) v.parentNode.removeChild(v);
      });
      label.appendChild(radio);
      label.appendChild(el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[pos] || String(pos + 1) }));
      label.appendChild(el('span', { class: 'fq-opt-text', text: q.options[orig] }));
      if (session.submitted) {
        if (isOk) label.appendChild(el('span', { class: 'fq-tag is-ok', text: 'الإجابة الصحيحة' }));
        else if (isSel) label.appendChild(el('span', { class: 'fq-tag is-no', text: 'اختيارك' }));
      }
      opts.appendChild(label);
    });
    fs.appendChild(opts);
    body.appendChild(fs);

    if (!session.submitted) {
      var check = el('button', { type: 'button', class: 'btn btn-primary', id: 'rv-check', text: 'تحقق من إجابتي' });
      check.addEventListener('click', function () {
        if (session.selected === null) {
          if (!body.querySelector('.rv-validation')) {
            body.insertBefore(el('p', { class: 'sim-feedback no rv-validation', role: 'status', text: 'اختر إجابة أولًا ثم اضغط «تحقق من إجابتي».' }), check.parentNode);
          }
          announce('اختر إجابة أولًا.');
          return;
        }
        grade(q);
        renderQuestion(false);
        var fb = stage.querySelector('.rv-feedback');
        if (fb) { fb.setAttribute('tabindex', '-1'); fb.focus(); }
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [check]));
    } else {
      var ok = session.selected === q.correct;
      var fb = el('div', { class: 'sim-feedback rv-feedback ' + (ok ? 'ok' : 'no'), role: 'status' });
      fb.appendChild(el('div', { class: 'verdict', text: ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة' }));
      fb.appendChild(el('p', { class: 'fq-correct-line' }, [el('strong', { text: 'الإجابة الصحيحة: ' }), document.createTextNode(q.options[q.correct])]));
      fb.appendChild(el('p', { text: q.explain }));
      if (!ok && q.wrongReasons && q.wrongReasons[session.selected]) {
        fb.appendChild(el('p', { class: 'fq-why-wrong' }, [el('strong', { text: 'لماذا لا يدعم نص السؤال اختيارك: ' }), document.createTextNode(q.wrongReasons[session.selected])]));
      }
      var c = store[q.id];
      fb.appendChild(el('p', { class: 'rv-next-due', text: c.due <= today() ? 'ستعود إليك هذه المسألة اليوم.' : (c.due - today() === 1 ? 'تعود إليك غدًا.' : 'تعود إليك بعد ' + (c.due - today()) + ((c.due - today()) === 2 ? ' يومين' : (c.due - today()) <= 10 ? ' أيام' : ' يومًا') + '.') }));
      fb.appendChild(el('p', { class: 'fq-review-row' }, [el('a', { class: 'fq-review-link', href: q.reviewHref, text: q.reviewLabel })]));
      body.appendChild(fb);
      var last = session.i === session.queue.length - 1;
      var next = el('button', { type: 'button', class: 'btn btn-primary', id: 'rv-next', text: last ? 'عرض النتيجة' : 'السؤال التالي' });
      next.addEventListener('click', function () {
        session.i++; session.selected = null; session.submitted = false; session.order = null;
        if (session.i < session.queue.length) renderQuestion(true); else renderResult();
      });
      body.appendChild(el('div', { class: 'sim-actions' }, [next]));
    }
    card.appendChild(body);
    stage.appendChild(card);
    if (focus) focusFirst();
  }

  function grade(q) {
    var ok = session.selected === q.correct;
    var c = store[q.id] || { box: 0, due: today(), n: 0 };
    var retry = !!session.retried[q.id];
    c.n = (c.n || 0) + 1;
    if (ok) {
      session.right++;
      // الإصابة بعد خطأ في الجلسة نفسها: صندوق واحد فقط ويعود غدًا
      c.box = retry ? 1 : Math.min(INTERVALS.length - 1, c.box + 1);
    } else {
      session.wrong++;
      c.box = 0;
      if (!retry) { session.retried[q.id] = true; session.queue.push(q); }   // مرة واحدة في الجلسة
    }
    c.due = today() + INTERVALS[c.box];
    store[q.id] = c;
    session.submitted = true;
    if (!save()) announce('تعذّر حفظ سجل المراجعة في هذا المتصفح.');
  }

  function renderResult() {
    stage.innerHTML = '';
    var card = el('div', { class: 'fq-card' });
    card.appendChild(el('div', { class: 'fq-head' }, [el('div', { class: 'fq-head-top' }, [
      el('span', { class: 'fq-counter', text: 'انتهت مراجعة اليوم' })
    ])]));
    var body = el('div', { class: 'fq-body' });
    body.appendChild(el('h2', { class: 'rv-title', 'data-focus': '1', text: 'أحسنت، أتممت مراجعة اليوم' }));
    body.appendChild(el('p', { text: 'إجابات صحيحة: ' + session.right + ' · إجابات خاطئة: ' + session.wrong + '.' }));
    var s = stats();
    body.appendChild(el('p', { text: 'متقنة الآن: ' + s.mastered + ' من ' + BANK.length + ' سؤالًا.' }));
    var again = el('button', { type: 'button', class: 'btn btn-primary', text: 'العودة إلى المراجعة' });
    again.addEventListener('click', function () { renderHome(true); });
    body.appendChild(el('div', { class: 'sim-actions' }, [again]));
    card.appendChild(body);
    stage.appendChild(card);
    announce('انتهت مراجعة اليوم. صحيحة ' + session.right + ' وخاطئة ' + session.wrong + '.');
    focusFirst();
  }

  if (/[?&]debug=1/.test(window.location.search)) {
    window.RSS_RV = { store: function () { return store; }, today: today };
  }
  renderHome(false);
})();
