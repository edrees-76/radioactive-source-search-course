/* محمّل العارض ثلاثي الأبعاد للأجهزة — يُحمّل المكتبة والنموذج المطلوب عند الضغط على الزر فقط */
(function () {
  'use strict';

  function setupPanelViewer(config) {
    var toggleBtn = document.querySelector(config.toggleSelector);
    var panel = document.getElementById(config.panelId);
    if (!toggleBtn || !panel) return;

    var stage = panel.querySelector('[data-device-3d-stage]');
    var statusEl = panel.querySelector('[data-device-3d-status]');
    var fallbackEl = panel.querySelector('[data-device-3d-fallback]');
    var resetBtn = panel.querySelector('[data-device-3d-reset]');
    var surfaceBtn = panel.querySelector('[data-device-3d-surface]');
    var labelsToggleBtn = panel.querySelector('[data-device-3d-labels-toggle]');
    var closeBtn = panel.querySelector('[data-device-3d-close]');

    var fallbackImg = fallbackEl ? fallbackEl.querySelector('.device-3d-fallback-img') : null;
    var legendList = fallbackEl ? fallbackEl.querySelector('.device-3d-legend') : null;

    var viewerApi = null;
    var loadingPromise = null;
    var loadFailed = false; // دائم فقط عند غياب دعم WebGL

    var NO_WEBGL_MSG = 'تعذّر تشغيل النموذج ثلاثي الأبعاد في هذا المتصفح؛ تبقى الصورة والتسميات التوضيحية متاحة أدناه.';
    var RETRY_MSG = 'تعذّر تحميل النموذج ثلاثي الأبعاد الآن؛ تبقى الصورة والتسميات التوضيحية متاحة أدناه. أغلق العارض وأعد فتحه للمحاولة مرة أخرى.';

    // عند عمل العارض تبقى قائمة الأجزاء متاحة لقارئ الشاشة فقط (بديلًا نصيًا للتسميات المرئية)
    function setLegendScreenReaderOnly(srOnly) {
      if (!fallbackEl) return;
      fallbackEl.hidden = false;
      fallbackEl.classList.toggle('sr-only', srOnly);
      if (fallbackImg) fallbackImg.hidden = srOnly;
      if (legendList) {
        if (srOnly) legendList.setAttribute('aria-label', 'أجزاء الجهاز الموضّحة في النموذج');
        else legendList.removeAttribute('aria-label');
      }
    }

    function setStatus(text, isError) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.hidden = !text;
      statusEl.classList.toggle('is-error', Boolean(isError));
    }

    function showFallback(reason, permanent) {
      if (permanent) loadFailed = true;
      if (stage) stage.hidden = true;
      setToolsHidden(true);
      setLegendScreenReaderOnly(false);
      setStatus(reason || NO_WEBGL_MSG, true);
    }

    // تُخفى أدوات العارض عند الفشل، وتُعاد بعد نجاح محاولة لاحقة
    var toolsHiddenByFallback = [];
    function setToolsHidden(hidden) {
      if (!hidden) {
        toolsHiddenByFallback.forEach(function (btn) { btn.hidden = false; });
        toolsHiddenByFallback = [];
        return;
      }
      [resetBtn, surfaceBtn, labelsToggleBtn]
        .concat(Array.prototype.slice.call(panel.querySelectorAll('.device-3d-tool, [data-tele-sttc-mode]')))
        .forEach(function (btn) {
          if (btn && !btn.hidden) {
            btn.hidden = true;
            toolsHiddenByFallback.push(btn);
          }
        });
    }

    function isPanelOpen() {
      return !panel.hidden && toggleBtn.getAttribute('aria-expanded') === 'true';
    }

    function ensureViewerLoaded() {
      if (viewerApi) {
        viewerApi.setActive(isPanelOpen());
        return Promise.resolve(viewerApi);
      }
      if (loadFailed) {
        return Promise.resolve(null);
      }
      if (loadingPromise) return loadingPromise;

      setStatus('جاري تحميل النموذج ثلاثي الأبعاد…', false);

      loadingPromise = config.loadViewer({
        stage: stage,
        resetBtn: resetBtn,
        surfaceBtn: surfaceBtn,
        labelsToggleBtn: labelsToggleBtn,
        panel: panel
      })
        .then(function (api) {
          viewerApi = api;
          setStatus('', false);
          if (stage) stage.hidden = false;
          setToolsHidden(false);
          setLegendScreenReaderOnly(true);
          api.setActive(isPanelOpen());
          return api;
        })
        .catch(function (err) {
          var noWebGL = Boolean(err && err.message === 'WebGL not supported');
          // أخطاء التحميل (مثل انقطاع الشبكة) مؤقتة: نسمح بإعادة المحاولة عند إعادة فتح اللوحة
          if (!noWebGL) loadingPromise = null;
          showFallback(noWebGL ? NO_WEBGL_MSG : RETRY_MSG, noWebGL);
          return null;
        });

      return loadingPromise;
    }

    function setExpanded(expanded) {
      toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      panel.hidden = !expanded;

      if (expanded) {
        ensureViewerLoaded().then(function () {
          if (isPanelOpen() && stage && !stage.hidden) {
            stage.focus({ preventScroll: true });
          }
        });
      } else if (viewerApi) {
        viewerApi.setActive(false);
      }
    }

    toggleBtn.addEventListener('click', function () {
      var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setExpanded(!isOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        var inFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
        setExpanded(false);
        if (!inFullscreen) {
          toggleBtn.focus({ preventScroll: true });
          return;
        }
        // الخروج من ملء الشاشة غير متزامن: نعيد التركيز إلى زر الفتح بعد انتهائه
        var done = false;
        function refocus() {
          if (done) return;
          done = true;
          document.removeEventListener('fullscreenchange', refocus);
          document.removeEventListener('webkitfullscreenchange', refocus);
          toggleBtn.focus({ preventScroll: true });
        }
        document.addEventListener('fullscreenchange', refocus);
        document.addEventListener('webkitfullscreenchange', refocus);
        setTimeout(refocus, 600);
      });
    }
  }

  function setupProbeViewer(toggleSelector, panelId, modelPath, exportName, errMsg) {
    setupPanelViewer({
      toggleSelector: toggleSelector,
      panelId: panelId,
      loadViewer: function (opts) {
        return Promise.all([
          import('./device-3d-viewer.js'),
          import(modelPath)
        ]).then(function (mods) {
          var viewerMod = mods[0];
          var modelMod = mods[1];
          if (!viewerMod || typeof viewerMod.initDevice3DViewer !== 'function' || !modelMod || typeof modelMod[exportName] !== 'function') {
            throw new Error(errMsg);
          }
          return viewerMod.initDevice3DViewer({
            stage: opts.stage,
            resetBtn: opts.resetBtn,
            surfaceBtn: opts.surfaceBtn,
            labelsToggleBtn: opts.labelsToggleBtn,
            panel: opts.panel,
            buildModel: modelMod[exportName]
          });
        });
      }
    });
  }

  // كل جهاز = العارض المشترك + وحدة نموذج خاصة به (انظر وصف الواجهة أعلى device-3d-viewer.js)
  setupProbeViewer(
    '[data-radiagem-3d-toggle]',
    'radiagem-3d-panel',
    './radiagem-3d-model.js',
    'buildRadiagemModel',
    'تعذر تهيئة وحدة العرض ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-radeye-3d-toggle]',
    'radeye-3d-panel',
    './radeye-3d-model.js',
    'buildRadeyeModel',
    'تعذر تهيئة نموذج RadEye PRD-ER ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-sabg15-3d-toggle]',
    'sabg15-3d-panel',
    './sabg15-3d-model.js',
    'buildSabg15Model',
    'تعذر تهيئة نموذج SABG-15+ ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-sab100-3d-toggle]',
    'sab100-3d-panel',
    './sab100-3d-model.js',
    'buildSab100Model',
    'تعذر تهيئة نموذج SAB-100 ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-inspector1000-3d-toggle]',
    'inspector1000-3d-panel',
    './inspector1000-3d-model.js',
    'buildInspector1000Model',
    'تعذر تهيئة نموذج Inspector 1000 ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-tele-sttc-3d-toggle]',
    'tele-sttc-3d-panel',
    './tele-sttc-3d-model.js',
    'buildTeleSttcModel',
    'تعذر تهيئة نموذج Tele-STTC ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-spir-ace-3d-toggle]',
    'spir-ace-3d-panel',
    './spir-ace-3d-model.js',
    'buildSpirAceModel',
    'تعذر تهيئة نموذج SPIR-Ace ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-packeye-3d-toggle]',
    'packeye-3d-panel',
    './packeye-3d-model.js',
    'buildPackeyeModel',
    'تعذر تهيئة نموذج PackEye FHT1377 ثلاثي الأبعاد.'
  );

  setupProbeViewer(
    '[data-radiagem-2000-3d-toggle]',
    'radiagem-2000-3d-panel',
    './radiagem-2000-3d-model.js',
    'buildRadiagem2000Model',
    'تعذر تهيئة نموذج Radiagem 2000 ثلاثي الأبعاد.'
  );
})();
