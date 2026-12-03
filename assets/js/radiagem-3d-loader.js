/* محمّل العارض ثلاثي الأبعاد للأجهزة — يُحمّل المكتبة والنموذج المطلوب عند الضغط على الزر فقط */
(function () {
  'use strict';

  function setupPanelViewer(config) {
    var toggleBtn = document.querySelector(config.toggleSelector);
    var panel = document.getElementById(config.panelId);
    if (!toggleBtn || !panel) return;

    var stage = panel.querySelector('[data-radiagem-3d-stage]');
    var statusEl = panel.querySelector('[data-radiagem-3d-status]');
    var fallbackEl = panel.querySelector('[data-radiagem-3d-fallback]');
    var resetBtn = panel.querySelector('[data-radiagem-3d-reset]');
    var surfaceBtn = panel.querySelector('[data-radiagem-3d-surface]');
    var labelsToggleBtn = panel.querySelector('[data-radiagem-3d-labels-toggle]');
    var closeBtn = panel.querySelector('[data-radiagem-3d-close]');

    var viewerApi = null;
    var loadingPromise = null;
    var loadFailed = false;

    function setStatus(text, isError) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.hidden = !text;
      statusEl.classList.toggle('is-error', Boolean(isError));
    }

    function showFallback(reason) {
      loadFailed = true;
      if (stage) stage.hidden = true;
      if (resetBtn) resetBtn.hidden = true;
      if (surfaceBtn) surfaceBtn.hidden = true;
      if (labelsToggleBtn) labelsToggleBtn.hidden = true;
      panel.querySelectorAll('[data-tele-sttc-mode]').forEach(function (btn) {
        btn.hidden = true;
      });
      if (fallbackEl) fallbackEl.hidden = false;
      setStatus(reason || 'تعذّر تشغيل النموذج ثلاثي الأبعاد في هذا المتصفح؛ تبقى الصورة والتسميات التوضيحية متاحة أدناه.', true);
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
          if (fallbackEl) fallbackEl.hidden = true;
          api.setActive(isPanelOpen());
          return api;
        })
        .catch(function () {
          showFallback('تعذّر تشغيل النموذج ثلاثي الأبعاد في هذا المتصفح؛ تبقى الصورة والتسميات التوضيحية متاحة أدناه.');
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
        setExpanded(false);
        toggleBtn.focus({ preventScroll: true });
      });
    }
  }

  setupPanelViewer({
    toggleSelector: '[data-radiagem-3d-toggle]',
    panelId: 'radiagem-3d-panel',
    loadViewer: function (opts) {
      return import('./radiagem-3d-viewer.js').then(function (mod) {
        if (!mod || typeof mod.initRadiagemViewer !== 'function') {
          throw new Error('تعذر تهيئة وحدة العرض ثلاثي الأبعاد.');
        }
        return mod.initRadiagemViewer(opts);
      });
    }
  });

  setupPanelViewer({
    toggleSelector: '[data-radeye-3d-toggle]',
    panelId: 'radeye-3d-panel',
    loadViewer: function (opts) {
      return Promise.all([
        import('./radiagem-3d-viewer.js'),
        import('./radeye-3d-model.js')
      ]).then(function (mods) {
        var viewerMod = mods[0];
        var modelMod = mods[1];
        if (!viewerMod || typeof viewerMod.initDevice3DViewer !== 'function' || !modelMod || typeof modelMod.buildRadeyeModel !== 'function') {
          throw new Error('تعذر تهيئة نموذج RadEye PRD-ER ثلاثي الأبعاد.');
        }
        return viewerMod.initDevice3DViewer({
          stage: opts.stage,
          resetBtn: opts.resetBtn,
          surfaceBtn: opts.surfaceBtn,
          labelsToggleBtn: opts.labelsToggleBtn,
          buildModel: modelMod.buildRadeyeModel
        });
      });
    }
  });

  function setupProbeViewer(toggleSelector, panelId, modelPath, exportName, errMsg) {
    setupPanelViewer({
      toggleSelector: toggleSelector,
      panelId: panelId,
      loadViewer: function (opts) {
        return Promise.all([
          import('./radiagem-3d-viewer.js'),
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
