/* ==========================================================
   تكبير الصور بملء الشاشة
   - زر «تكبير» فوق كل صورة أو رسم تعليمي داخل figure (والصورة نفسها قابلة للنقر).
   - عارض بملء الشاشة: زر «إغلاق» كبير، تكبير حتى 4×، تمرير بالإصبع،
     قرص الإصبعين الأصلي، نقر مزدوج، زر الرجوع في الهاتف يغلق العارض.
   - لا مكتبات ولا طلبات إضافية: يعرض الصورة المحمّلة نفسها فيعمل دون إنترنت.
   ========================================================== */
(function () {
  'use strict';

  var SELECTOR = 'figure img, figure svg[role="img"]';
  /* الرسوم المضمّنة (SVG) تُنسخ إلى العارض، فلا تُنسخ إلا رسوم لا تعتمد على
     أنماط تخص حاويتها: بطاقات التعرّض، وأشكال القاموس، وأشكال الدروس. */
  var SVG_FIGURES = '.exposure-card, .gl-figure, .lesson-media-figure, [data-zoomable]';
  var EXCLUDED = 'header, footer, nav, button, a, .device-img, [data-no-zoom], .iz-overlay';
  var MAX_ZOOM = 4;
  var ZOOM_STEP = 1.5;
  var DOUBLE_TAP_ZOOM = 2.5;
  var HINT_KEY = 'rss_iz_rotate_hint';
  var LEGACY_HINT_KEY = 'iz-rotate-hint';

  var ICON_ZOOM =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/><path d="M10.5 7.5v6M7.5 10.5h6"/></svg>';
  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<path d="M5 5l14 14M19 5 5 19"/></svg>';
  var ICON_PLUS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
  var ICON_MINUS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg>';

  var ui = null; /* عناصر العارض (تُبنى عند أول فتح) */
  var current = null; /* حالة الصورة المفتوحة */
  var isOpen = false;
  var backPending = false;
  var pushed = false;
  var inertNodes = [];
  var hintShown = false;
  var hintTimer = 0;

  /* ---------------- مساعدات ---------------- */
  function tag(el) {
    return el.tagName.toLowerCase();
  }

  function textOf(id) {
    var n = id ? document.getElementById(id) : null;
    return n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function labelOf(el) {
    if (tag(el) === 'img') return (el.getAttribute('alt') || '').trim();
    var label = (el.getAttribute('aria-label') || '').trim();
    if (label) return label;
    var ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/);
    var parts = [];
    for (var i = 0; i < ids.length; i++) {
      var t = textOf(ids[i]);
      if (t) parts.push(t);
    }
    if (parts.length) return parts.join('. ');
    var title = el.querySelector('title');
    return title ? title.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function isEligible(el) {
    if (el.closest(EXCLUDED)) return false;
    var fig = el.closest('figure');
    if (!fig) return false;
    if (tag(el) === 'svg') {
      if (el.parentNode && el.parentNode.closest && el.parentNode.closest('svg')) return false;
      if (!fig.matches(SVG_FIGURES) && !el.closest('[data-zoomable]')) return false;
    }
    return labelOf(el) !== '';
  }

  function captionOf(el, fallback) {
    var fig = el.closest('figure');
    var cap = fig && fig.querySelector('figcaption, .gl-figcap');
    var text = cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '';
    return text || fallback;
  }

  function sourceOf(el) {
    return el.currentSrc || el.getAttribute('src') || el.getAttribute('data-src') || '';
  }

  function el(name, attrs, html) {
    var node = document.createElement(name);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    if (html) node.innerHTML = html;
    return node;
  }

  /* ---------------- زر التكبير على الصورة ---------------- */
  function decorate(media) {
    if (media.__iz) return;
    if (!isEligible(media)) return;
    var fig = media.closest('figure');
    media.__iz = true;

    if (window.getComputedStyle(fig).position === 'static') fig.classList.add('iz-host');
    media.classList.add('iz-zoomable');

    var btn = el('button', { type: 'button', class: 'iz-btn' },
      ICON_ZOOM + '<span class="iz-btn-text">تكبير</span>');
    btn.setAttribute('aria-label', 'تكبير الصورة: ' + labelOf(media));
    fig.appendChild(btn);

    function place() {
      var r = media.getBoundingClientRect();
      var f = fig.getBoundingClientRect();
      if (!r.width || !r.height) {
        btn.removeAttribute('data-ready');
        return;
      }
      btn.style.top = Math.round(r.top - f.top + 6) + 'px';
      btn.style.left = Math.round(r.left - f.left + 6) + 'px';
      btn.classList.toggle('iz-compact', r.width < 420);
      btn.setAttribute('data-ready', '');
    }
    place();
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(place);
      ro.observe(media);
      ro.observe(fig);
    } else {
      window.addEventListener('resize', place);
    }
    media.addEventListener('load', place);
    window.addEventListener('load', place);

    btn.addEventListener('click', function () {
      openViewer(media, btn);
    });
    media.addEventListener('click', function () {
      openViewer(media, btn);
    });
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches(SELECTOR)) decorate(root);
    var list = root.querySelectorAll ? root.querySelectorAll(SELECTOR) : [];
    for (var i = 0; i < list.length; i++) decorate(list[i]);
  }

  /* ---------------- بناء العارض ---------------- */
  function buildUi() {
    var overlay = el('div', {
      class: 'iz-overlay',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'iz-title',
      dir: 'rtl',
      hidden: ''
    });
    var top = el('div', { class: 'iz-top' });
    var close = el('button', { type: 'button', class: 'iz-close' }, ICON_CLOSE + '<span>إغلاق</span>');
    close.setAttribute('aria-label', 'إغلاق الصورة المكبّرة');
    var title = el('p', { class: 'iz-title', id: 'iz-title' });
    top.appendChild(close);
    top.appendChild(title);

    var stage = el('div', { class: 'iz-stage', dir: 'ltr', tabindex: '0' });
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', 'الصورة المكبّرة. استخدم الأسهم أو اللمس للتحريك');

    var tools = el('div', { class: 'iz-tools', dir: 'ltr' });
    var zoomOut = el('button', { type: 'button', class: 'iz-tool', 'aria-label': 'تصغير' }, ICON_MINUS);
    var level = el('span', { class: 'iz-level', 'aria-hidden': 'true' }, '100%');
    var zoomIn = el('button', { type: 'button', class: 'iz-tool', 'aria-label': 'تكبير أكثر' }, ICON_PLUS);
    var fill = el('button', { type: 'button', class: 'iz-tool' }, '<span>ملء العرض</span>');
    tools.appendChild(zoomOut);
    tools.appendChild(level);
    tools.appendChild(zoomIn);
    tools.appendChild(fill);

    var hint = el('p', { class: 'iz-hint', role: 'status', hidden: '' });
    var live = el('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });

    overlay.appendChild(top);
    overlay.appendChild(stage);
    overlay.appendChild(tools);
    overlay.appendChild(hint);
    overlay.appendChild(live);
    document.body.appendChild(overlay);

    ui = {
      overlay: overlay, close: close, title: title, stage: stage, tools: tools,
      zoomOut: zoomOut, zoomIn: zoomIn, fill: fill, level: level, hint: hint, live: live
    };

    close.addEventListener('click', requestClose);
    zoomIn.addEventListener('click', function () { zoomBy(ZOOM_STEP); });
    zoomOut.addEventListener('click', function () { zoomBy(1 / ZOOM_STEP); });
    fill.addEventListener('click', toggleFill);
    overlay.addEventListener('keydown', onKeydown);
    bindPointer(stage);
    window.addEventListener('resize', function () { if (isOpen) layout(); });
    window.addEventListener('orientationchange', function () { if (isOpen) setTimeout(layout, 250); });
    window.addEventListener('popstate', function () {
      /* رجوع برمجي ناتج عن إغلاقنا بالزر: لا يُغلق عارضًا فُتح بعده مباشرة */
      if (backPending) { backPending = false; return; }
      if (isOpen) {
        pushed = false;
        finish();
      }
    });
  }

  /* ---------------- الفتح والإغلاق ---------------- */
  function cloneMedia(src) {
    var node;
    if (tag(src) === 'svg') {
      node = src.cloneNode(true);
      var withId = node.querySelectorAll('[id]');
      var label = labelOf(src);
      for (var i = 0; i < withId.length; i++) withId[i].removeAttribute('id');
      node.removeAttribute('id');
      node.removeAttribute('aria-labelledby');
      node.setAttribute('aria-label', label);
      node.setAttribute('role', 'img');
      node.removeAttribute('class');
      node.setAttribute('class', 'iz-media ' + (src.getAttribute('class') || ''));
      node.removeAttribute('width');
      node.removeAttribute('height');
    } else {
      node = new Image();
      node.alt = src.getAttribute('alt') || '';
      node.decoding = 'async';
      node.draggable = false;
      node.src = sourceOf(src);
      node.className = 'iz-media';
    }
    return node;
  }

  function ratioOf(src, node) {
    if (tag(src) === 'svg') {
      var vb = src.viewBox && src.viewBox.baseVal;
      if (vb && vb.width && vb.height) return vb.width / vb.height;
    } else if (src.naturalWidth && src.naturalHeight) {
      return src.naturalWidth / src.naturalHeight;
    }
    var r = src.getBoundingClientRect();
    return r.width && r.height ? r.width / r.height : 4 / 3;
  }

  function openViewer(src, trigger) {
    if (isOpen) return;
    if (!ui) buildUi();
    isOpen = true;

    var node = cloneMedia(src);
    var label = labelOf(src);
    current = {
      trigger: trigger,
      node: node,
      ratio: ratioOf(src, node),
      zoom: 1,
      fitW: 0,
      fitH: 0,
      fillZoom: 1,
      filled: false,
      lastTap: null
    };

    ui.title.textContent = captionOf(src, label);
    ui.stage.innerHTML = '';
    ui.stage.appendChild(node);
    ui.stage.classList.remove('is-zoomed');
    ui.overlay.hidden = false;
    document.documentElement.classList.add('iz-lock');
    setInert(true);

    try {
      history.pushState({ izOpen: true }, '');
      pushed = true;
    } catch (e) {
      pushed = false;
    }

    layout();
    ui.stage.scrollLeft = 0;
    ui.stage.scrollTop = 0;
    ui.close.focus();
    maybeHint();

    if (node.tagName === 'IMG' && !node.complete) {
      node.addEventListener('load', function () {
        if (!isOpen || current.node !== node) return;
        if (node.naturalWidth && node.naturalHeight) current.ratio = node.naturalWidth / node.naturalHeight;
        layout();
      });
    }
  }

  function requestClose() {
    if (!isOpen) return;
    var hadEntry = pushed;
    pushed = false;
    finish();
    if (hadEntry) {
      backPending = true;
      setTimeout(function () { backPending = false; }, 800);
      try { history.back(); } catch (e) { backPending = false; }
    }
  }

  function finish() {
    if (!isOpen) return;
    isOpen = false;
    clearTimeout(hintTimer);
    ui.hint.hidden = true;
    ui.overlay.hidden = true;
    ui.stage.innerHTML = '';
    document.documentElement.classList.remove('iz-lock');
    setInert(false);
    var trigger = current && current.trigger;
    current = null;
    if (trigger && document.body.contains(trigger)) {
      try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
    }
  }

  /* تعطيل بقية الصفحة لقارئات الشاشة ولوحة المفاتيح أثناء فتح العارض */
  function setInert(on) {
    var i;
    if (on) {
      inertNodes = [];
      var kids = document.body.children;
      for (i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (k === ui.overlay || k.tagName === 'SCRIPT' || k.hasAttribute('inert')) continue;
        k.setAttribute('inert', '');
        inertNodes.push(k);
      }
    } else {
      for (i = 0; i < inertNodes.length; i++) inertNodes[i].removeAttribute('inert');
      inertNodes = [];
    }
  }

  /* ---------------- القياس والتكبير ---------------- */
  function layout() {
    if (!isOpen || !current) return;
    var sw = ui.stage.clientWidth;
    var sh = ui.stage.clientHeight;
    var ratio = current.ratio;
    current.fitW = Math.max(40, Math.min(sw, sh * ratio));
    current.fitH = current.fitW / ratio;
    current.fillZoom = Math.min(MAX_ZOOM, Math.max(1, sw / current.fitW));
    ui.fill.hidden = current.fillZoom < 1.08;
    apply(current.zoom);
  }

  function apply(z) {
    current.zoom = Math.min(MAX_ZOOM, Math.max(1, z));
    var w = current.fitW * current.zoom;
    current.node.style.width = Math.round(w) + 'px';
    current.node.style.height = Math.round(w / current.ratio) + 'px';
    ui.zoomOut.disabled = current.zoom <= 1.001;
    ui.zoomIn.disabled = current.zoom >= MAX_ZOOM - 0.001;
    ui.level.textContent = Math.round(current.zoom * 100) + '%';
    ui.stage.classList.toggle('is-zoomed', current.zoom > 1.001);
    current.filled = current.fillZoom >= 1.08 && Math.abs(current.zoom - current.fillZoom) < 0.02;
    ui.fill.firstChild.textContent = current.filled ? 'ملاءمة الشاشة' : 'ملء العرض';
  }

  /* يغيّر التكبير مع إبقاء النقطة (x,y) من الشاشة تحت الإصبع نفسه */
  function zoomAt(z, x, y) {
    var before = current.node.getBoundingClientRect();
    var fx = before.width ? Math.min(1, Math.max(0, (x - before.left) / before.width)) : 0.5;
    var fy = before.height ? Math.min(1, Math.max(0, (y - before.top) / before.height)) : 0.5;
    apply(z);
    var after = current.node.getBoundingClientRect();
    ui.stage.scrollLeft += after.left + fx * after.width - x;
    ui.stage.scrollTop += after.top + fy * after.height - y;
    announce();
  }

  function zoomBy(factor) {
    var r = ui.stage.getBoundingClientRect();
    zoomAt(current.zoom * factor, r.left + r.width / 2, r.top + r.height / 2);
  }

  function toggleFill() {
    var r = ui.stage.getBoundingClientRect();
    var target = current.filled ? 1 : current.fillZoom;
    zoomAt(target, r.left + r.width / 2, r.top + r.height / 2);
    if (target > 1) ui.stage.scrollTop = 0;
  }

  function announce() {
    ui.live.textContent = 'التكبير ' + Math.round(current.zoom * 100) + ' بالمئة';
  }

  /* ---------------- تلميح تدوير الهاتف (مرة واحدة) ---------------- */
  function maybeHint() {
    if (hintShown || !current) return;
    var seen = false;
    try { seen = sessionStorage.getItem(HINT_KEY) === '1' || sessionStorage.getItem(LEGACY_HINT_KEY) === '1'; } catch (e) { /* تجاهل */ }
    if (seen) { hintShown = true; return; }
    var portrait = window.innerHeight > window.innerWidth;
    if (!(portrait && window.innerWidth <= 768 && current.ratio >= 1.4)) return;
    hintShown = true;
    try { sessionStorage.setItem(HINT_KEY, '1'); } catch (e) { /* تجاهل */ }
    ui.hint.textContent = 'أدر الهاتف أفقيًا لعرض أوضح';
    ui.hint.hidden = false;
    hintTimer = setTimeout(function () { ui.hint.hidden = true; }, 4500);
  }

  /* ---------------- لوحة المفاتيح ---------------- */
  function onKeydown(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      requestClose();
      return;
    }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(ZOOM_STEP); return; }
    if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1 / ZOOM_STEP); return; }
    if (e.key === '0') { e.preventDefault(); var r = ui.stage.getBoundingClientRect(); zoomAt(1, r.left + r.width / 2, r.top + r.height / 2); return; }
    if (e.key !== 'Tab') return;
    /* حصر التركيز داخل العارض */
    var items = [ui.close, ui.stage, ui.zoomOut, ui.zoomIn, ui.fill].filter(function (n) {
      return !n.disabled && !n.hidden;
    });
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    else if (items.indexOf(active) === -1) { e.preventDefault(); first.focus(); }
  }

  /* ---------------- اللمس والمؤشر: نقر مزدوج، إغلاق بالنقر على الخلفية، سحب الفأرة ---------------- */
  function bindPointer(stage) {
    var down = null;
    var pointers = 0;
    var multi = false;

    stage.addEventListener('pointerdown', function (e) {
      pointers++;
      if (pointers > 1) multi = true;
      down = {
        x: e.clientX, y: e.clientY, t: Date.now(), type: e.pointerType,
        sl: stage.scrollLeft, st: stage.scrollTop, moved: false
      };
    });

    stage.addEventListener('pointermove', function (e) {
      if (!down || multi) return;
      var dx = e.clientX - down.x;
      var dy = e.clientY - down.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) down.moved = true;
      /* سحب الفأرة للتحريك (اللمس يتحرك أصلاً بالتمرير) */
      if (down.type === 'mouse' && e.buttons === 1 && current && current.zoom > 1.001) {
        stage.scrollLeft = down.sl - dx;
        stage.scrollTop = down.st - dy;
        stage.classList.add('is-panning');
      }
    });

    function end(e, cancelled) {
      pointers = Math.max(0, pointers - 1);
      stage.classList.remove('is-panning');
      var d = down;
      if (pointers === 0) down = null;
      var wasMulti = multi;
      if (pointers === 0) multi = false;
      if (cancelled || !d || wasMulti || d.moved || !current) return;
      if (Date.now() - d.t > 500) return;

      var onMedia = current.node.contains(e.target) || e.target === current.node;
      if (!onMedia) {
        requestClose(); /* نقرة على الخلفية الفارغة */
        return;
      }
      var now = Date.now();
      var last = current.lastTap;
      if (last && now - last.t < 320 && Math.abs(e.clientX - last.x) < 32 && Math.abs(e.clientY - last.y) < 32) {
        current.lastTap = null;
        zoomAt(current.zoom > 1.2 ? 1 : DOUBLE_TAP_ZOOM, e.clientX, e.clientY);
      } else {
        current.lastTap = { t: now, x: e.clientX, y: e.clientY };
      }
    }
    stage.addEventListener('pointerup', function (e) { end(e, false); });
    stage.addEventListener('pointercancel', function (e) { end(e, true); });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  /* ---------------- التشغيل ---------------- */
  function init() {
    scan(document.body);
    if (window.MutationObserver) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () {
          pending = false;
          scan(document.body);
        }, 120);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
