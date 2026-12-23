/* سيناريوهات القرار المتفرعة: قائمة السيناريوهات، ثم عقدة بعد عقدة، ثم نتيجة وملخص للقرارات.
 * كل موقف مشهد بملء الشاشة: صورة من صور الموقع، ووصف الموقف، والقرارات فوقها. زر الرجوع في
 * الهاتف أو المتصفح يعيد من المشهد إلى القائمة، لا إلى الصفحة السابقة.
 * البيانات في scenarios-data.js. أفضل نتيجة لكل سيناريو تُحفظ محليًا في rss_scenarios. */
(function () {
  'use strict';

  var stage = document.getElementById('sc-stage');
  var liveEl = document.getElementById('sc-live');
  var DATA = window.SC_DATA;
  if (!stage || !liveEl || !DATA || !DATA.length) return;
  var main = document.getElementById('main');
  var calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  var STORE_KEY = 'rss_scenarios';
  var LETTERS = ['أ', 'ب', 'ج', 'د'];
  var TONE_LABEL = { good: 'قرار سليم', warn: 'مقبول ويحتاج تحسينًا', bad: 'قرار غير سليم' };
  var TONE_SCORE = { good: 1, warn: 0.5, bad: 0 };

  var ICONS = {
    exit: '<path d="M6 6l12 12M18 6 6 18"/>',
    good: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    warn: '<path d="M12 5.5v8M12 18v.1"/>',
    bad: '<path d="M7 7l10 10M17 7 7 17"/>'
  };

  var state = null;
  var pushed = false;   // هل في سجل المتصفح خطوة للمشهد المفتوح؟
  var menuY = 0;        // موضع القائمة قبل فتح المشهد، للعودة إليه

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
  function icon(name) {
    var s = el('span', { class: 'scn-icon', 'aria-hidden': 'true' });
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return s;
  }
  function find(id) { return DATA.filter(function (s) { return s.id === id; })[0]; }
  function focusHeading() {
    var h = stage.querySelector('[data-focus]');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function toTop() { window.scrollTo({ top: 0, behavior: 'instant' }); }

  /* ---------- الصور ---------- */
  var FULL = '(max-width: 759px) 180vw, 100vw';   // عرض صورة المشهد (في الهاتف أعرض من الشاشة وتُقصّ)

  // ready: ملف محمّل من قبل (صورة البطاقة) يظهر في الحال، ثم تحلّ النسخة الكبيرة محله بعد تحميلها
  function photo(shot, sizes, ready) {
    var p = window.SC_PHOTOS[shot.photo];
    var img = el('img', { alt: '', width: p.w, height: p.h, decoding: ready ? 'sync' : 'async', draggable: 'false', 'data-photo': shot.photo });
    var widths = Object.keys(p.sizes);
    var load = function () {
      img.sizes = sizes;
      img.srcset = widths.map(function (w) { return 'assets/img/' + p.sizes[w] + ' ' + w + 'w'; }).join(', ');
      img.src = 'assets/img/' + p.sizes[widths[widths.length - 1]];
    };
    if (ready) { img.src = ready; setTimeout(load, 60); } else load();
    return img;
  }
  // التقريب transform وحده (لا موضع القص)، فتتحرك الكاميرا دون إعادة رسم الصورة في كل إطار
  function zoom(v) {
    return 'translate(' + (1 - v[0]) * v[1] + '%, ' + ((1 - v[0]) * v[2] + v[3]) + '%) scale(' + v[0] + ')';
  }
  function frame(img, shot, view) {
    var p = window.SC_PHOTOS[shot.photo];
    img.style.setProperty('--pos', p.pos);
    img.style.setProperty('--phone-pos', p.phonePos || p.pos);
    img.style.setProperty('--view', zoom(view || shot.view));
    img.style.setProperty('--phone-view', zoom(view || shot.phone || shot.view));
  }
  /* الصورة نفسها في الموقف التالي: تتحرك الكاميرا إلى لقطتها. صورة أخرى: تظهر فوق السابقة ثم تُحذف السابقة. */
  function setPhoto(box, shot, ready) {
    var old = box.querySelector('img:not(.is-old)');
    if (old && old.getAttribute('data-photo') === shot.photo) { frame(old, shot); return; }
    var img = photo(shot, FULL, ready);
    frame(img, shot);
    if (old) old.classList.add('is-old');
    if (old && !calm.matches) img.classList.add('is-coming');
    box.appendChild(img);
    if (!old) return;
    var shown = false;
    var show = function () {
      if (shown) return;
      shown = true;
      img.classList.remove('is-coming');
      setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, calm.matches ? 0 : 700);
    };
    setTimeout(show, 1500);
    if (img.decode) img.decode().then(show, show); else show();
  }
  /* صور بقية المواقف تُطلب بعد فتح المشهد حتى لا يتأخر ظهور أي منها */
  function preload(s) {
    setTimeout(function () {
      Object.keys(s.nodes).forEach(function (id) { photo(window.SC_SHOTS[s.nodes[id].shot], FULL); });
    }, 600);
  }

  /* ---------- القائمة ---------- */
  function renderMenu(lastId) {
    state = null;
    stage.innerHTML = '';
    main.classList.remove('is-playing');
    var best = readBest();
    var list = el('ul', { class: 'sc-menu' });
    DATA.forEach(function (s) {
      var decisions = longest(s, s.start);
      var b = best[s.id];
      var li = el('li', { class: 'sc-item' });
      var shot = window.SC_SHOTS[s.nodes[s.start].shot];
      var img = photo(shot, '(max-width: 760px) 94vw, 400px');
      frame(img, shot, shot.card);
      li.appendChild(el('div', { class: 'scn-cover' }, [img]));
      li.appendChild(el('span', { class: 'scn-tag', text: 'الدرس ' + ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][s.lesson] }));
      li.appendChild(el('h3', { class: 'sc-item-title', text: s.title }));
      li.appendChild(el('p', { text: s.blurb }));
      var meta = el('p', { class: 'sc-item-meta' }, [marks(decisions)]);
      meta.appendChild(document.createTextNode('نحو ' + decisions + ' قرارات' + (typeof b === 'number' ? ' · أفضل نتيجة: ' + b + '%' : '')));
      li.appendChild(meta);
      var btn = el('button', { type: 'button', class: 'btn btn-primary', 'data-start': s.id, text: 'ابدأ السيناريو' });
      btn.setAttribute('aria-label', 'ابدأ السيناريو: ' + s.title);
      btn.addEventListener('click', function () { start(s.id, li); });
      li.appendChild(btn);
      list.appendChild(li);
    });
    stage.appendChild(el('h2', { class: 'sr-only', text: 'السيناريوهات' }));
    stage.appendChild(list);
    if (lastId) {
      window.scrollTo({ top: menuY, behavior: 'instant' });
      stage.querySelector('[data-start="' + lastId + '"]').focus({ preventScroll: true });
    }
  }
  /* علامة لكل قرار: ما مضى بلون نتيجته، والحالي بارز، والباقي (أطول مسار ممكن من هنا) فارغ */
  function marks(left, past) {
    var box = el('span', { class: 'scn-marks', 'aria-hidden': 'true' });
    (past || []).forEach(function (p) { box.appendChild(el('i', { class: 'is-' + p.tone })); });
    for (var i = 0; i < left; i++) box.appendChild(el('i', past && i === 0 ? { class: 'is-now' } : {}));
    return box;
  }
  // أطول مسار من عقدة معيّنة إلى النهاية (لعرض عدد القرارات التقريبي)
  function longest(s, from) {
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
    return depth(from);
  }

  /* ---------- المشهد ---------- */
  function start(id, card) {
    var s = find(id);
    var from = card && !calm.matches ? card.getBoundingClientRect() : null;
    if (!pushed) {
      menuY = window.scrollY;
      try { window.history.pushState(null, ''); pushed = true; } catch (e) { /* يبقى زر الإغلاق */ }
    }
    open({ scenario: id, node: s.start, path: [] }, card && card.querySelector('img').currentSrc);
    preload(s);
    if (from) openFrom(from);
  }
  /* يفتح المشهد عند عقدة محفوظة: بداية السيناريو، أو حيث توقف المتدرب */
  function open(saved, ready) {
    var s = find(saved.scenario);
    state = { s: s, node: saved.node, picked: null, submitted: false, path: saved.path };
    stage.innerHTML = '';
    main.classList.add('is-playing');
    if (s.ends[saved.node]) renderEnd(saved.node); else renderNode(ready);
  }
  /* الموضع في سجل المتصفح: من يفتح رابط «راجع» ثم يرجع يجد القرار التالي، لا بداية السيناريو */
  function save(node) {
    if (!pushed) return;
    try { window.history.replaceState({ scenario: state.s.id, node: node, path: state.path }, ''); } catch (e) { /* تجاهل */ }
  }
  /* تتّسع صورة البطاقة حتى تملأ الشاشة */
  function openFrom(r) {
    var box = stage.querySelector('.scn-photo');
    if (!box.animate) return;
    var b = box.getBoundingClientRect();
    var inset = [r.top - b.top, b.right - r.right, b.bottom - r.bottom, r.left - b.left].map(function (v) { return Math.max(0, Math.round(v)) + 'px'; }).join(' ');
    box.animate([{ clipPath: 'inset(' + inset + ' round 24px)' }, { clipPath: 'inset(0px round 0px)' }], { duration: 560, easing: 'cubic-bezier(.3,.75,.2,1)' });
    [].forEach.call(stage.querySelectorAll('.scn-top, .scn-body'), function (n) {
      n.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 260, easing: 'ease-out', fill: 'backwards' });
    });
  }
  function leave() {
    if (pushed) window.history.back();   // popstate يعيد القائمة
    else renderMenu(state.s.id);
  }
  window.addEventListener('popstate', function (e) {
    if (pushed) { pushed = false; renderMenu(state.s.id); return; }
    if (e.state && find(e.state.scenario)) { pushed = true; open(e.state); }   // زر «التقدّم» في المتصفح
  });

  // «انتقل إلى المحتوى» داخل المشهد: يحرّك التركيز وحده. الانتقال المعتاد إلى ‎#main يُطلق popstate فيُغلق المشهد
  var skip = document.querySelector('.skip-link');
  if (skip) skip.addEventListener('click', function (e) {
    if (!state) return;
    e.preventDefault();
    focusHeading();
  });

  /* هيكل المشهد يبقى طوال السيناريو، ويتغيّر ما بداخله */
  function scene(shotName, isEnd, ready) {
    var sc = stage.querySelector('.scn');
    if (!sc) {
      sc = el('div', { class: 'scn' }, [
        el('div', { class: 'scn-photo', 'aria-hidden': 'true' }),
        el('div', { class: 'scn-top' }),
        el('div', { class: 'scn-view' }),
        el('div', { class: 'scn-panel' }, [el('div', { class: 'scn-body fq-body' }), el('p', { class: 'scn-credit' })])
      ]);
      stage.appendChild(sc);
    }
    sc.classList.toggle('is-end', !!isEnd);
    var shot = window.SC_SHOTS[shotName];
    setPhoto(sc.querySelector('.scn-photo'), shot, ready);

    var p = window.SC_PHOTOS[shot.photo];
    var credit = sc.querySelector('.scn-credit');
    credit.innerHTML = '';
    if (p.credit) credit.appendChild(p.href ? el('a', { href: p.href, target: '_blank', rel: 'noopener', text: p.credit }) : el('span', { text: p.credit }));

    var top = sc.querySelector('.scn-top');
    top.innerHTML = '';
    top.appendChild(el('p', { class: 'scn-tag', text: state.s.title }));
    var step = el('p', { class: 'scn-step' }, [marks(isEnd ? 0 : longest(state.s, state.node), state.path)]);
    step.appendChild(document.createTextNode(isEnd ? 'النتيجة' : 'القرار ' + (state.path.length + 1)));
    top.appendChild(step);
    var exit = el('button', { type: 'button', class: 'scn-exit', 'aria-label': 'العودة إلى قائمة السيناريوهات', title: 'العودة إلى قائمة السيناريوهات' }, [icon('exit')]);
    exit.addEventListener('click', leave);
    top.appendChild(exit);

    sc.querySelector('.scn-view').style.flex = '';
    var body = sc.querySelector('.scn-body');
    body.innerHTML = '';
    if (!calm.matches && body.animate && state.path.length) {
      body.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'ease-out' });
    }
    return sc;
  }

  function renderNode(ready) {
    var s = state.s, node = s.nodes[state.node];
    save(state.node);
    var sc = scene(node.shot, false, ready);
    var body = sc.querySelector('.scn-body');
    // السؤال في آخر النص يصير عنوان القرارات، فلا يتكرر «ما قرارك؟»
    var m = /^([\s\S]*[.؟!])\s+([^.؟!]+؟)$/.exec(node.text);
    if (m) body.appendChild(el('p', { class: 'scn-text', id: 'sc-scene', 'data-focus': '1', text: m[1] }));

    var fs = el('fieldset', m ? { class: 'fq-fieldset', 'aria-describedby': 'sc-scene' } : { class: 'fq-fieldset' });
    var legend = el('legend', { class: 'fq-question', text: m ? m[2] : node.text });
    if (!m) legend.setAttribute('data-focus', '1');
    fs.appendChild(legend);
    var opts = el('div', { class: 'fq-options scn-options', 'data-count': String(node.choices.length) });
    node.choices.forEach(function (c, i) {
      var id = 'sc-opt-' + i;
      var radio = el('input', { type: 'radio', name: 'sc-choice', id: id, value: String(i), class: 'fq-radio' });
      radio.addEventListener('change', function () {
        if (state.submitted) return;
        state.picked = i;
        [].forEach.call(opts.children, function (l, k) { l.classList.toggle('is-selected', k === i); });
        var v = body.querySelector('.sc-validation');
        if (v) v.parentNode.removeChild(v);
      });
      opts.appendChild(el('label', { class: 'fq-option', 'for': id }, [
        radio,
        el('span', { class: 'fq-letter', 'aria-hidden': 'true', text: LETTERS[i] || String(i + 1) }),
        el('span', { class: 'fq-opt-text', text: c.text })
      ]));
    });
    fs.appendChild(opts);
    body.appendChild(fs);

    var btn = el('button', { type: 'button', class: 'btn btn-primary', id: 'sc-decide', text: 'قرّر' });
    btn.addEventListener('click', function () {
      if (state.picked === null) {
        if (!body.querySelector('.sc-validation')) {
          body.insertBefore(el('p', { class: 'sim-feedback no sc-validation', role: 'status', text: 'اختر قرارًا أولًا ثم اضغط «قرّر».' }), btn.parentNode);
        }
        announce('اختر قرارًا أولًا.');
        return;
      }
      submit(sc, body, opts, node);
    });
    body.appendChild(el('div', { class: 'sim-actions' }, [btn]));
    toTop();
    focusHeading();
  }

  function submit(sc, body, opts, node) {
    var s = state.s, c = node.choices[state.picked];
    state.submitted = true;
    state.path.push({ text: node.text, choice: c.text, tone: c.tone });
    save(c.next);

    // تثبيت ارتفاع الصورة: التعليل يظهر أسفل القرارات ولا يدفعها إلى الأعلى
    var view = sc.querySelector('.scn-view');
    view.style.flex = '0 0 ' + view.offsetHeight + 'px';

    [].forEach.call(opts.children, function (label, i) {
      var ch = node.choices[i], chosen = i === state.picked;
      label.classList.remove('is-selected');
      if (ch.tone === 'good') label.classList.add('is-correct');
      else if (chosen) label.classList.add(ch.tone === 'warn' ? 'is-warn' : 'is-wrong');
      else label.classList.add('is-rest');
      label.querySelector('.fq-radio').disabled = true;
      if (chosen) label.appendChild(el('span', { class: 'fq-tag ' + (ch.tone === 'good' ? 'is-ok' : (ch.tone === 'warn' ? 'is-warn' : 'is-no')), text: 'اختيارك' }));
    });
    var step = sc.querySelector('.scn-step');
    step.replaceChild(marks(longest(s, c.next), state.path), step.firstChild);

    var fb = el('div', { class: 'sim-feedback sc-feedback ' + (c.tone === 'good' ? 'ok' : (c.tone === 'warn' ? 'warn' : 'no')), role: 'status', tabindex: '-1' }, [
      icon(c.tone),
      el('div', { class: 'verdict', text: TONE_LABEL[c.tone] }),
      el('p', { text: c.feedback })
    ]);
    if (c.href) fb.appendChild(el('p', { class: 'fq-review-row' }, [el('a', { class: 'fq-review-link', href: c.href, text: 'راجع: ' + c.hrefLabel })]));
    var nextBtn = el('button', { type: 'button', class: 'btn btn-primary', id: 'sc-next', text: s.ends[c.next] ? 'عرض النتيجة' : 'القرار التالي' });
    nextBtn.addEventListener('click', function () {
      if (s.ends[c.next]) { renderEnd(c.next); return; }
      state.node = c.next; state.picked = null; state.submitted = false;
      renderNode();
    });
    var after = el('div', { class: 'scn-after' }, [fb, el('div', { class: 'sim-actions' }, [nextBtn])]);
    body.replaceChild(after, body.querySelector('.sim-actions'));
    fb.focus({ preventScroll: true });
    after.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' });
    announce(TONE_LABEL[c.tone] + '. ' + c.feedback);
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

    var body = scene(end.shot, true).querySelector('.scn-body');
    var ring = el('span', { class: 'scn-ring' });
    ring.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="val" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="' + pct + ' 100"/></svg>';
    ring.appendChild(el('b', { text: pct + '%' }));
    body.appendChild(el('div', { class: 'scn-result scn-' + (pct >= 85 ? 'good' : (pct >= 60 ? 'warn' : 'bad')) }, [
      el('p', { class: 'sc-score' }, [ring, el('span', { text: 'سلامة قراراتك' }), el('strong', { text: verdict })]),
      el('div', {}, [
        el('h2', { class: 'sc-end-title', 'data-focus': '1', text: endTitle }),
        el('p', { text: endText })
      ])
    ]));

    var list = el('div', { class: 'scn-list' });
    list.appendChild(el('h3', { text: 'قراراتك' }));
    var ol = el('ol', { class: 'sc-recap' });
    state.path.forEach(function (p) {
      ol.appendChild(el('li', {}, [
        icon(p.tone),
        el('span', { class: 'sc-recap-q', text: p.text }),
        el('span', { class: 'sc-recap-a', text: 'قرارك: ' + p.choice }),
        el('span', { class: 'sc-tone sc-tone-' + p.tone, text: TONE_LABEL[p.tone] })
      ]));
    });
    list.appendChild(ol);
    body.appendChild(list);

    var again = el('button', { type: 'button', class: 'btn btn-primary', text: 'أعد السيناريو' });
    again.addEventListener('click', function () { start(s.id); });
    var menu = el('button', { type: 'button', class: 'btn btn-outline', text: 'سيناريو آخر' });
    menu.addEventListener('click', leave);
    body.appendChild(el('div', { class: 'sim-actions' }, [again, menu]));
    toTop();
    announce('انتهى السيناريو. سلامة قراراتك ' + pct + ' بالمئة، ' + verdict + '.');
    focusHeading();
  }

  if (/[?&]debug=1/.test(window.location.search)) {
    window.RSS_SC = { state: function () { return state; } };
  }
  // عودة من رابط درس أو إعادة تحميل: يُستأنف المشهد. أما فتح الصفحة من جديد فيبدأ بالقائمة
  var saved = window.history.state;
  var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (saved && find(saved.scenario) && nav && nav.type !== 'navigate') { pushed = true; open(saved); } else renderMenu();
})();
