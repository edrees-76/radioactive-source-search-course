/* محمّل عارض Radiagem 2000 مع SG-2R ثلاثي الأبعاد — يُحمّل المكتبة والنموذج عند الضغط على الزر فقط */
(function () {
  'use strict';

  var toggleBtn = document.querySelector('[data-radiagem-3d-toggle]');
  var panel = document.getElementById('radiagem-3d-panel');
  if (!toggleBtn || !panel) return;

  var stage = panel.querySelector('[data-radiagem-3d-stage]');
  var statusEl = panel.querySelector('[data-radiagem-3d-status]');
  var fallbackEl = panel.querySelector('[data-radiagem-3d-fallback]');
  var resetBtn = panel.querySelector('[data-radiagem-3d-reset]');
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
    if (labelsToggleBtn) labelsToggleBtn.hidden = true;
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

    loadingPromise = import('./radiagem-3d-viewer.js')
      .then(function (mod) {
        if (!mod || typeof mod.initRadiagemViewer !== 'function') {
          throw new Error('تعذر تهيئة وحدة العرض ثلاثي الأبعاد.');
        }
        return mod.initRadiagemViewer({
          stage: stage,
          resetBtn: resetBtn,
          labelsToggleBtn: labelsToggleBtn
        });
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
})();
