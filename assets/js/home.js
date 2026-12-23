/* الصفحة الرئيسية: معرض الأجهزة، ورسوم بطاقات التدريب، وإبراز القسم الحالي في الشريط.
   المعرض يعرض صورة خفيفة أولًا (scripts/render-device-images.mjs). three.js والنموذج يُحمَّلان عند
   ظهور المعرض على حاسوب بكرت شاشة، وعند ضغط «دوّر الجهاز» على غيره؛ وإن تعذّر ذلك تبقى الصورة. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- معرض الأجهزة ---------- */
  var DEVICES = {
    'radeye': ['RadEye PRD-ER', 'كاشف إشعاع شخصي يُرتدى طوال البحث، وينبّه حامله عند ارتفاع مستويات الإشعاع.', 'radeye-prd-er', 'radeye', 'buildRadeyeModel'],
    'packeye': ['PackEye', 'حقيبة ظهر للبحث الواسع عن مصادر غاما والنيوترونات.', 'packeye', 'packeye', 'buildPackeyeModel'],
    'radiagem-2000': ['Radiagem 2000', 'جهاز محمول لقياس معدل الجرعة والمسح، ويعمل مع مجسات خارجية.', 'radiagem-2000', 'radiagem-2000', 'buildRadiagem2000Model'],
    'spir-ace': ['SPIR-Ace', 'جهاز تحديد النظائر المستخدم في الدورة، يحلل طيف غاما ليقترح نوع النظير.', 'spir-ace', 'spir-ace', 'buildSpirAceModel'],
    'inspector-1000': ['Inspector 1000', 'محلل طيف محمول يعرض طيف غاما ويساعد على تحديد النظير.', 'inspector-1000', 'inspector1000', 'buildInspector1000Model'],
    'sg-2r': ['SG-2R', 'مجس غاما عالي الحساسية بكاشف يوديد الصوديوم، يُستخدم مع Radiagem 2000.', 'sg-2r', 'radiagem', 'buildRadiagemModel'],
    'sabg-15': ['SABG-15+', 'مجس لرصد تلوث الأسطح بألفا وبيتا وغاما.', 'sabg-15-plus', 'sabg15', 'buildSabg15Model'],
    'sab-100': ['SAB-100', 'مجس ألفا وبيتا بمساحة سطح كبيرة لرصد التلوث.', 'sab-100', 'sab100', 'buildSab100Model'],
    'tele-sttc': ['Tele-STTC', 'مجس غاما على عمود تلسكوبي، يتيح القياس مع زيادة المسافة عن المصدر.', 'tele-sttc', 'tele-sttc', 'buildTeleSttcModel']
  };

  function initGallery() {
    var stand = document.getElementById('device-stand');
    var poster = document.getElementById('device-poster');
    var spin = document.getElementById('device-spin');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.device-picker button'));
    if (!stand || !poster || !spin || !buttons.length) return;

    var spinText = spin.querySelector('span');
    var current = 'inspector-1000';
    var shown = null;           // النموذج المعروض الآن
    var cache = {};             // جهاز ← وعد بالنموذج
    var want3d = false;
    var failed = false;

    function setSpin(text, disabled) {
      spinText.textContent = text;
      spin.disabled = disabled;
    }

    function hide3d() {
      stand.classList.remove('is-3d');
      if (!shown) return;
      shown.api.setActive(false);
      shown.stage.remove();
      shown = null;
    }

    function load(id) {
      if (cache[id]) return cache[id];
      var stage = document.createElement('div');
      stage.className = 'device-stage';
      stage.tabIndex = 0;
      stage.setAttribute('role', 'application');
      stage.setAttribute('aria-label', 'نموذج ثلاثي الأبعاد لجهاز ' + DEVICES[id][0] + '. مفاتيح الأسهم للتدوير، و+ و− للتكبير والتصغير');
      cache[id] = Promise.all([
        import('./device-3d-viewer.js'),
        import('./' + DEVICES[id][3] + '-3d-model.js')
      ]).then(function (m) {
        stage.style.visibility = 'hidden';
        stand.append(stage);    // العارض يحتاج مقاس المسرح عند البناء
        return m[0].initDevice3DViewer({ stage: stage, panel: stage, bare: true, buildModel: m[1][DEVICES[id][4]] });
      }).then(function (api) {
        stage.remove();
        stage.style.visibility = '';
        return { api: api, stage: stage };
      });
      cache[id].catch(function () { stage.remove(); delete cache[id]; });
      return cache[id];
    }

    function show3d() {
      var id = current;
      if (failed || (shown && shown.id === id)) return;
      setSpin('جارٍ تحميل النموذج…', true);
      load(id).then(function (item) {
        if (id !== current) return;
        hide3d();
        stand.append(item.stage);
        item.api.setActive(true);
        shown = { id: id, api: item.api, stage: item.stage };
        stand.classList.add('is-3d');
        setSpin('اسحب الجهاز لتدويره', true);
        // لفتة قصيرة تبيّن أنه يدور
        if (!reduced.matches) {
          item.api.view(item.api.defaultYaw - 0.8, item.api.defaultPitch + 0.06);
          window.setTimeout(function () { if (shown && shown.id === id) item.api.view(item.api.defaultYaw, item.api.defaultPitch); }, 620);
        }
      }).catch(function () {
        if (id !== current) return;
        failed = true;
        setSpin('تعذّر عرض النموذج على هذا الجهاز؛ تبقى الصورة', true);
      });
    }

    function select(id) {
      if (id === current) return;
      current = id;
      hide3d();
      var d = DEVICES[id];
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-device') === id)); });
      document.getElementById('device-name').firstElementChild.textContent = d[0];
      document.getElementById('device-text').textContent = d[1];
      document.getElementById('device-doc').href = 'assets/docs/' + d[2] + '.pdf';
      poster.src = 'assets/img/devices-3d/' + id + '.webp';
      poster.alt = 'جهاز ' + d[0] + ' بهيئته الكاملة';
      stand.classList.remove('is-swapping');
      void stand.offsetWidth;
      stand.classList.add('is-swapping');
      if (want3d) show3d();
      else setSpin('دوّر الجهاز', false);
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        select(b.getAttribute('data-device'));
        b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
      });
    });
    spin.hidden = false;
    spin.addEventListener('click', function () { want3d = true; show3d(); });

    // الحاسوب بفأرة وكرت شاشة: يُحمَّل النموذج وحده عند ظهور المعرض. خارج الشاشة يُحرَّر سياق الرسم
    var saveData = navigator.connection && navigator.connection.saveData;
    var auto = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !saveData;
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      var visible = entries[entries.length - 1].isIntersecting;
      if (visible && auto && !want3d) want3d = auto = window.hasGpu();
      if (visible && want3d) show3d();
      else if (!visible && shown) {
        hide3d();
        setSpin('دوّر الجهاز', false);
      }
    }, { threshold: 0.15 }).observe(stand);
  }

  /* ---------- رسوم البطاقات: مرة عند الظهور، ومرة عند كل مرور ---------- */
  function initArt() {
    var cards = document.querySelectorAll('.train-card');
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    function play(card) {
      card.classList.remove('is-live');
      void card.offsetWidth;
      card.classList.add('is-live');
    }
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        play(e.target);
      });
    }, { threshold: 0.55 });
    Array.prototype.forEach.call(cards, function (card) {
      seen.observe(card);
      card.addEventListener('mouseenter', function () { play(card); });
    });
  }

  /* ---------- القسم الحالي في الشريط ---------- */
  function initSpy() {
    var nav = document.getElementById('site-nav');
    if (!nav || !('IntersectionObserver' in window)) return;
    var map = {
      'progress-path': nav.querySelector('[aria-controls="nav-lessons"]'),
      'devices': nav.querySelector('a[href$="#devices"]'),
      'training': nav.querySelector('[aria-controls="nav-training"]')
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        map[e.target.id].parentElement.classList.toggle('is-here', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section && map[id]) spy.observe(section);
    });
  }

  initGallery();
  initArt();
  initSpy();
})();
