/* العارض المشترك ثلاثي الأبعاد لأجهزة الدرس 2 (three.js r160 محلي، دون أدوات بناء)

   واجهة وحدة النموذج (كل ملف assets/js/<device>-3d-model.js):
     export function buildXxxModel(stage, createLeaderPair, options) → modelSpec
       stage            : عنصر [data-device-3d-stage] (فيه عناصر التسميات [data-label-id])
       createLeaderPair : دالة تُنشئ خط الدليل ونقطته في SVG ← { line, dot }
       options          : { panel, requestRender() } — استدعِ requestRender() عند تغيير
                          النموذج من خارج العارض (مثل أزرار «مطوي/ممدود»)
     modelSpec = {
       assembly      : THREE.Object3D (إلزامي) — النموذج كاملًا؛ يوسّطه العارض ويضبط الكاميرا تلقائيًا
       labelDefs     : [{ id, el, anchor: Object3D (ابن parent), parent,
                          localNormal?: Vector3 (يُخفى إن لم يواجه الكاميرا), minFacing?: 0.1,
                          offsetY: بكسل, preferSide: -1|1, leader: createLeaderPair() }]
       defaultYaw, defaultPitch, minPitch, maxPitch     (راديان؛ اختيارية)
       bottomViewYaw, bottomViewPitch                    (لزر «عرض سطح القياس»؛ اختيارية)
       fill?         : نسبة ملء المسرح (افتراضيًا 0.8)
       onFrame?()    : يُستدعى كل إطار أثناء الحركة؛ يُعيد true ما دام النموذج يتحرك
                       (يبقي الرسم مستمرًا ويعيد ضبط الإطار، مثل تمديد Tele-STTC)
       updateAnchors?(camera) : لتحريك نقاط التسميات حسب موضع الكاميرا قبل رسمها
     }
   ملاحظة: getCameraZ القديمة لم تعد مستخدمة؛ المسافة تُحسب من صندوق إحاطة النموذج. */
import * as THREE from '../vendor/three.module.min.js';

// يُفحص الدعم على لوحة مؤقتة كي لا تُقفَل خصائص سياق اللوحة الحقيقية قبل إنشاء WebGLRenderer
function supportsWebGL() {
  try {
    var probe = document.createElement('canvas');
    var gl = window.WebGLRenderingContext &&
      (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'));
    if (!gl) return false;
    // تحرير سياق الفحص فورًا حتى لا يُحتسب ضمن حد السياقات النشطة في المتصفح
    var lose = gl.getExtension && gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (e) {
    return false;
  }
}

var CONTEXT_LOST_MSG = 'تعذّر عرض النموذج مؤقتًا. أغلق العارض وأعد فتحه.';

// ظل تلامس ناعم رخيص: مستوى بتدرّج شعاعي بدل خرائط الظل
function createContactShadow() {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');
  var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(30, 36, 40, 0.34)');
  g.addColorStop(0.35, 'rgba(30, 36, 40, 0.18)');
  g.addColorStop(0.7, 'rgba(30, 36, 40, 0.05)');
  g.addColorStop(1, 'rgba(30, 36, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    toneMapped: false
  });
  var geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  var mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1;
  return mesh;
}

function fullscreenSupported(el) {
  var doc = document;
  var enabled = doc.fullscreenEnabled || doc.webkitFullscreenEnabled;
  return Boolean(enabled && (el.requestFullscreen || el.webkitRequestFullscreen));
}

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function makeToolButton(text, attr) {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-outline device-3d-tool';
  btn.setAttribute(attr, '');
  btn.textContent = text;
  return btn;
}

export function initDevice3DViewer(options) {
  var stage = options.stage;
  var resetBtn = options.resetBtn;
  var surfaceBtn = options.surfaceBtn;
  var labelsToggleBtn = options.labelsToggleBtn;
  var buildSceneModel = options.buildModel;
  var panel = options.panel || (stage ? stage.closest('.device-3d-panel') : null);

  if (!stage) {
    return Promise.reject(new Error('Missing stage element'));
  }
  if (typeof buildSceneModel !== 'function') {
    return Promise.reject(new Error('Missing model builder'));
  }

  if (!supportsWebGL()) {
    return Promise.reject(new Error('WebGL not supported'));
  }

  var statusEl = panel ? panel.querySelector('[data-device-3d-status]') : null;

  function setViewerStatus(text) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.hidden = !text;
    statusEl.classList.toggle('is-error', Boolean(text));
  }

  // ===== اللوحة والعارض =====
  // يُحرَّر سياق WebGL عند إغلاق اللوحة (المتصفحات تحدّ عدد السياقات النشطة، خاصة على الجوال)،
  // ويُنشأ عارض جديد على لوحة جديدة عند إعادة الفتح، مع إبقاء المشهد والنموذج في الذاكرة.
  var canvas = stage.querySelector('canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    stage.prepend(canvas);
  }
  var renderer = null;
  var contextLost = false;

  function onContextLost(e) {
    if (e.target !== canvas) return; // لوحة قديمة حُرِّر سياقها عمدًا
    e.preventDefault();
    contextLost = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    setViewerStatus(CONTEXT_LOST_MSG);
  }

  function onContextRestored(e) {
    if (e.target !== canvas) return;
    contextLost = false;
    setViewerStatus('');
    if (active) {
      resize();
      requestRender();
    }
  }

  function bindCanvas(c) {
    // ضمان عدم إعاقة التمرير العمودي باللمس على الجوال
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', onCanvasPointerDown);
    c.addEventListener('webglcontextlost', onContextLost, false);
    c.addEventListener('webglcontextrestored', onContextRestored, false);
  }

  function createRenderer() {
    var r = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    return r;
  }

  function releaseRenderer() {
    if (!renderer) return;
    var oldCanvas = canvas;
    var r = renderer;
    var alreadyLost = contextLost;
    renderer = null;
    contextLost = false;
    // لوحة جديدة تحل محل القديمة؛ فسياق القديمة لا يمكن إعادة إنشائه بعد فقده عمدًا
    canvas = document.createElement('canvas');
    bindCanvas(canvas);
    oldCanvas.replaceWith(canvas);
    oldCanvas.removeEventListener('pointerdown', onCanvasPointerDown);
    try {
      r.dispose();
      if (!alreadyLost) r.forceContextLoss();
    } catch (err) {}
  }

  function ensureRenderer() {
    if (renderer) return true;
    try {
      renderer = createRenderer();
      return true;
    } catch (err) {
      renderer = null;
      setViewerStatus(CONTEXT_LOST_MSG);
      return false;
    }
  }

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f1e8);

  // الكاميرا مرفوعة قليلًا لرؤية ظل الأرضية؛ ويُطرح هذا الارتفاع من ميل النموذج فيبقى المنظور كما كان
  var CAM_ELEV = 0.22;
  var camera = new THREE.PerspectiveCamera(36, 1, 0.05, 100);

  // إضاءة استوديو ناعمة: سماء/أرض + رئيسي + تعبئة + حافة
  var hemiLight = new THREE.HemisphereLight(0xfdfbf5, 0xb9b2a2, 1.25);
  scene.add(hemiLight);

  var keyLight = new THREE.DirectionalLight(0xfff6e8, 1.9);
  keyLight.position.set(3.5, 5.0, 5.5);
  scene.add(keyLight);

  var fillLight = new THREE.DirectionalLight(0xe8f1ff, 0.75);
  fillLight.position.set(-5.0, 1.5, 3.5);
  scene.add(fillLight);

  var backFillLight = new THREE.DirectionalLight(0xfff8ec, 0.7);
  backFillLight.position.set(-3.0, 2.5, -5.0);
  scene.add(backFillLight);

  var rimLight = new THREE.DirectionalLight(0xdff2f3, 0.85);
  rimLight.position.set(4.0, 1.0, -4.5);
  scene.add(rimLight);

  var shadow = createContactShadow();
  scene.add(shadow);

  var leadersSvg = stage.querySelector('[data-device-3d-leaders]');
  var svgNS = 'http://www.w3.org/2000/svg';

  function createLeaderPair() {
    if (!leadersSvg) return { line: null, dot: null };
    var line = document.createElementNS(svgNS, 'line');
    line.setAttribute('class', 'device-3d-line');
    var dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('class', 'device-3d-dot');
    dot.setAttribute('r', '4');
    leadersSvg.appendChild(line);
    leadersSvg.appendChild(dot);
    return { line: line, dot: dot };
  }

  var modelOptions = {
    panel: panel,
    stage: stage,
    requestRender: function () { requestRender(); }
  };
  var modelSpec = buildSceneModel(stage, createLeaderPair, modelOptions);

  // التسميات المرئية فوق المسرح تكرار بصري؛ وقائمة الأجزاء النصية في اللوحة هي البديل لقارئ الشاشة
  stage.querySelectorAll('.device-3d-pin, [data-label-id]').forEach(function (pin) {
    pin.setAttribute('aria-hidden', 'true');
  });
  var assembly = modelSpec.assembly;

  // pivot يدور حول مركز النموذج؛ centerer يزيح النموذج كي يقع مركز صندوقه في الأصل
  var pivot = new THREE.Group();
  var centerer = new THREE.Group();
  centerer.add(assembly);
  pivot.add(centerer);
  scene.add(pivot);

  // options.bare: النموذج وحده بلا تسميات ولا قائمة أجزاء (معرض الأجهزة في الصفحة الرئيسية)
  var bare = Boolean(options.bare);
  var labelDefs = bare ? [] : (modelSpec.labelDefs || []);
  var DEFAULT_YAW = typeof modelSpec.defaultYaw === 'number' ? modelSpec.defaultYaw : -0.22;
  var DEFAULT_PITCH = typeof modelSpec.defaultPitch === 'number' ? modelSpec.defaultPitch : 0.12;
  var MIN_PITCH = typeof modelSpec.minPitch === 'number' ? modelSpec.minPitch : -0.95;
  var MAX_PITCH = typeof modelSpec.maxPitch === 'number' ? modelSpec.maxPitch : 0.95;
  var BOTTOM_VIEW_YAW = typeof modelSpec.bottomViewYaw === 'number' ? modelSpec.bottomViewYaw : 0;
  var BOTTOM_VIEW_PITCH = typeof modelSpec.bottomViewPitch === 'number' ? modelSpec.bottomViewPitch : -Math.PI / 2;
  var FILL = typeof modelSpec.fill === 'number' ? modelSpec.fill : 0.94;
  // إذا فُعّل «عرض سطح القياس» دون minPitch صريح، نوسّع حد الميل كي لا يقفز المنظور عند السحب بعده
  if (surfaceBtn && typeof modelSpec.minPitch !== 'number') {
    MIN_PITCH = Math.min(MIN_PITCH, BOTTOM_VIEW_PITCH);
  }

  var MIN_ZOOM = 0.4;   // أقرب مسافة = 40% من مسافة الإطار المضبوط
  var MAX_ZOOM = 2.2;   // أبعد مسافة
  var ZOOM_STEP = 1.25;

  var targetYaw = DEFAULT_YAW;
  var targetPitch = DEFAULT_PITCH;
  var currentYaw = DEFAULT_YAW;
  var currentPitch = DEFAULT_PITCH;
  var targetZoom = 1;
  var currentZoom = 1;

  // ===== الضبط التلقائي للإطار =====
  var localBox = new THREE.Box3();
  var boxSize = new THREE.Vector3();
  var boxCenter = new THREE.Vector3();
  var corners = [];
  for (var ci = 0; ci < 8; ci++) corners.push(new THREE.Vector3());
  var tmpVec = new THREE.Vector3();
  var tmpEuler = new THREE.Euler();
  var tmpMat = new THREE.Matrix4();
  var fitDistance = 6;
  var fitRadius = 1;

  function measureModel() {
    // صندوق الإحاطة في فضاء pivot دون دوران (لا يتغير مع تدوير المستخدم)
    pivot.rotation.set(0, 0, 0);
    centerer.position.set(0, 0, 0);
    pivot.updateMatrixWorld(true);
    localBox.setFromObject(assembly);
    if (localBox.isEmpty()) localBox.set(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
    localBox.getCenter(boxCenter);
    localBox.getSize(boxSize);
    centerer.position.copy(boxCenter).negate();
    var hx = boxSize.x / 2;
    var hy = boxSize.y / 2;
    var hz = boxSize.z / 2;
    var i = 0;
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) {
        for (var sz = -1; sz <= 1; sz += 2) {
          corners[i++].set(sx * hx, sy * hy, sz * hz);
        }
      }
    }
    fitRadius = Math.max(0.05, Math.sqrt(hx * hx + hy * hy + hz * hz));
    applyRotation();
  }

  // المسافة التي تجعل النموذج (بمنظوره الافتراضي) يملأ نحو FILL من المسرح بأي نسبة عرض/ارتفاع
  function computeFitDistance() {
    var tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    var tanH = tanV * camera.aspect;
    tmpEuler.set(DEFAULT_PITCH, DEFAULT_YAW, 0, 'XYZ');
    tmpMat.makeRotationFromEuler(tmpEuler);
    var d = 0;
    for (var i = 0; i < 8; i++) {
      tmpVec.copy(corners[i]).applyMatrix4(tmpMat);
      d = Math.max(
        d,
        tmpVec.z + Math.abs(tmpVec.x) / (tanH * FILL),
        tmpVec.z + Math.abs(tmpVec.y) / (tanV * FILL)
      );
    }
    // حد أدنى كي يبقى النموذج داخل المسرح تقريبًا عند تدويره في أي اتجاه
    var sphereD = fitRadius / Math.sin(Math.atan(Math.min(tanV, tanH))) * 0.62;
    return Math.max(d, sphereD, fitRadius * 1.2);
  }

  function updateCamera() {
    var dist = fitDistance * currentZoom;
    camera.position.set(0, Math.sin(CAM_ELEV) * dist, Math.cos(CAM_ELEV) * dist);
    camera.lookAt(0, 0, 0);
    camera.near = Math.max(0.01, dist - fitRadius * 3);
    camera.far = dist + fitRadius * 4;
    camera.updateProjectionMatrix();
  }

  function applyRotation() {
    pivot.rotation.set(currentPitch - CAM_ELEV, currentYaw, 0, 'XYZ');
    pivot.updateMatrixWorld(true);
  }

  // يوضع الظل تحت أدنى نقطة للنموذج في وضعه الحالي، بحجم بصمته على الأرض
  function updateShadow() {
    tmpMat.makeRotationFromEuler(pivot.rotation);
    var minY = Infinity;
    var minX = Infinity;
    var maxX = -Infinity;
    var minZ = Infinity;
    var maxZ = -Infinity;
    for (var i = 0; i < 8; i++) {
      tmpVec.copy(corners[i]).applyMatrix4(tmpMat);
      if (tmpVec.y < minY) minY = tmpVec.y;
      if (tmpVec.x < minX) minX = tmpVec.x;
      if (tmpVec.x > maxX) maxX = tmpVec.x;
      if (tmpVec.z < minZ) minZ = tmpVec.z;
      if (tmpVec.z > maxZ) maxZ = tmpVec.z;
    }
    shadow.position.set((minX + maxX) / 2, minY - fitRadius * 0.01, (minZ + maxZ) / 2);
    shadow.scale.set((maxX - minX) * 1.1 + fitRadius * 0.15, 1, (maxZ - minZ) * 1.1 + fitRadius * 0.15);
  }

  function refit() {
    measureModel();
    fitDistance = computeFitDistance();
  }

  // ===== التفاعل =====
  var isDragging = false;
  var activePointerId = null;
  var lastX = 0;
  var lastY = 0;
  var dragPointerType = 'mouse';
  var touchPoints = new Map();
  var pinchStartDist = 0;
  var pinchStartZoom = 1;

  function clampZoom(z) {
    return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
  }

  function setZoom(z) {
    targetZoom = clampZoom(z);
    updateZoomButtons();
    requestRender();
  }

  function touchDistance() {
    var pts = Array.from(touchPoints.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  function onCanvasPointerDown(e) {
    if (e.pointerType === 'touch') {
      touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchPoints.size === 2) {
        // إصبعان: تكبير/تصغير بدل التدوير
        isDragging = false;
        activePointerId = null;
        pinchStartDist = touchDistance();
        pinchStartZoom = targetZoom;
        return;
      }
    }
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    activePointerId = e.pointerId;
    dragPointerType = e.pointerType || 'mouse';
    lastX = e.clientX;
    lastY = e.clientY;
    if (dragPointerType === 'mouse' && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (touchPoints.has(e.pointerId)) {
      touchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchPoints.size >= 2 && pinchStartDist > 0) {
        var dist = touchDistance();
        if (dist > 0) setZoom(pinchStartZoom * (pinchStartDist / dist));
        return;
      }
    }
    if (!isDragging || e.pointerId !== activePointerId) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    targetYaw += dx * 0.011;
    // عند اللمس نقتصر على التدوير الأفقي كي يبقى التمرير العمودي للصفحة سلسًا
    if (dragPointerType !== 'touch') {
      targetPitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, targetPitch + dy * 0.009));
    }
    requestRender();
  }, { passive: true });

  function endDrag(e) {
    if (touchPoints.has(e.pointerId)) {
      touchPoints.delete(e.pointerId);
      if (touchPoints.size < 2) pinchStartDist = 0;
    }
    if (e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
  }

  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });

  // عجلة الفأرة: لا نلتقطها إلا والمؤشر فوق المسرح وهو مُركَّز عليه (أو قرص اللوحة اللمسية ctrl+عجلة)،
  // وإلا يبقى تمرير الصفحة طبيعيًا
  // لا تُفعَّل العجلة بمجرد فتح العارض (فهو يأخذ التركيز تلقائيًا)، بل بعد أن يضغط المستخدم على المسرح؛
  // ولا نمنع تمرير الصفحة إلا إذا تغيّر التكبير فعلًا (فعند الحد الأقصى/الأدنى تعود الصفحة للتمرير)
  var wheelArmed = false;
  stage.addEventListener('pointerdown', function () { wheelArmed = true; }, { passive: true });
  stage.addEventListener('focusout', function (e) {
    if (!stage.contains(e.relatedTarget)) wheelArmed = false;
  });
  stage.addEventListener('wheel', function (e) {
    if (!wheelArmed || !stage.contains(document.activeElement)) return;
    var delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 16;
    else if (e.deltaMode === 2) delta *= 400;
    var k = e.ctrlKey ? 0.01 : 0.0015;
    delta = Math.max(-120, Math.min(120, delta));
    var next = clampZoom(targetZoom * Math.exp(delta * k));
    if (Math.abs(next - targetZoom) < 1e-4) return;
    e.preventDefault();
    setZoom(next);
  }, { passive: false });

  // التدوير بلوحة المفاتيح + التكبير + إعادة المنظور
  stage.addEventListener('keydown', function (e) {
    // اختصارات المتصفح (تكبير الصفحة، إعادة التحميل...) تبقى للمتصفح
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var handled = true;
    if (e.key === 'ArrowLeft') {
      targetYaw -= 0.18;
    } else if (e.key === 'ArrowRight') {
      targetYaw += 0.18;
    } else if (e.key === 'ArrowUp') {
      targetPitch = Math.max(MIN_PITCH, targetPitch - 0.14);
    } else if (e.key === 'ArrowDown') {
      targetPitch = Math.min(MAX_PITCH, targetPitch + 0.14);
    } else if (e.key === '+' || e.key === '=' || e.key === 'Add') {
      zoomIn();
    } else if (e.key === '-' || e.key === '_' || e.key === '−' || e.key === 'Subtract') {
      zoomOut();
    } else if (e.key === 'Home' || e.key === 'r' || e.key === 'R') {
      resetView();
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
      requestRender();
    }
  });

  function normalizeAngle(rad) {
    var twoPi = Math.PI * 2;
    var a = ((rad % twoPi) + twoPi) % twoPi;
    return a > Math.PI ? a - twoPi : a;
  }

  function focusPart(yaw, pitch) {
    targetYaw = currentYaw + normalizeAngle(yaw - currentYaw);
    targetPitch = pitch;
    setZoom(1);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      currentYaw = targetYaw;
      currentPitch = targetPitch;
      currentZoom = targetZoom;
    }
    requestRender();
  }

  function resetView() {
    if (resetStudio) {
      resetStudio();
      focusPart(DEFAULT_YAW, DEFAULT_PITCH);
      return;
    }
    currentYaw = normalizeAngle(currentYaw);
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
    setZoom(1);
  }

  function viewSurface() {
    const surface = panel.querySelector('[data-part="surface"]');
    if (surface) surface.click();
    else focusPart(BOTTOM_VIEW_YAW, BOTTOM_VIEW_PITCH);
  }

  function zoomIn() { setZoom(targetZoom / ZOOM_STEP); }
  function zoomOut() { setZoom(targetZoom * ZOOM_STEP); }

  // ===== أزرار التكبير والتصغير وملء الشاشة (تُضاف بجانب «إعادة المنظور») =====
  var btnHost = resetBtn ? resetBtn.parentNode : null;
  var zoomInBtn = null;
  var zoomOutBtn = null;
  var fsBtn = null;

  if (btnHost) {
    zoomInBtn = makeToolButton('تكبير', 'data-device-3d-zoom-in');
    zoomOutBtn = makeToolButton('تصغير', 'data-device-3d-zoom-out');
    resetBtn.after(zoomInBtn, zoomOutBtn);
    zoomInBtn.addEventListener('click', zoomIn);
    zoomOutBtn.addEventListener('click', zoomOut);

    if (panel && fullscreenSupported(panel)) {
      fsBtn = makeToolButton('ملء الشاشة', 'data-device-3d-fullscreen');
      fsBtn.setAttribute('aria-pressed', 'false');
      btnHost.appendChild(fsBtn);
      fsBtn.addEventListener('click', toggleFullscreen);
      document.addEventListener('fullscreenchange', onFullscreenChange);
      document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    }
  }

  function updateZoomButtons() {
    // نُبقي الزرين قابلين للتركيز ونعلن بلوغ الحد عبر aria-disabled
    if (zoomInBtn) zoomInBtn.setAttribute('aria-disabled', targetZoom <= MIN_ZOOM + 1e-3 ? 'true' : 'false');
    if (zoomOutBtn) zoomOutBtn.setAttribute('aria-disabled', targetZoom >= MAX_ZOOM - 1e-3 ? 'true' : 'false');
  }

  function isPanelFullscreen() {
    return Boolean(panel) && getFullscreenElement() === panel;
  }

  function toggleFullscreen() {
    if (!panel) return;
    var p;
    try {
      if (isPanelFullscreen()) {
        p = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen && document.webkitExitFullscreen());
      } else {
        p = panel.requestFullscreen ? panel.requestFullscreen() : panel.webkitRequestFullscreen();
      }
    } catch (err) {
      p = null;
    }
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }

  function onFullscreenChange() {
    var on = isPanelFullscreen();
    if (panel) panel.classList.toggle('is-fullscreen', on);
    if (fsBtn) {
      fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (on) stage.focus({ preventScroll: true });
    resize();
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetView);
  }
  if (surfaceBtn) {
    surfaceBtn.addEventListener('click', viewSurface);
  }

  var labelsVisible = true;
  if (labelsToggleBtn) {
    labelsToggleBtn.addEventListener('click', function () {
      labelsVisible = !labelsVisible;
      labelsToggleBtn.setAttribute('aria-pressed', labelsVisible ? 'true' : 'false');
      labelsToggleBtn.textContent = labelsVisible ? 'إخفاء التسميات' : 'إظهار التسميات';
      if (leadersSvg) leadersSvg.toggleAttribute('hidden', !labelsVisible);
      labelDefs.forEach(function (item) {
        if (item.el && !labelsVisible) item.el.hidden = true;
      });
      requestRender();
    });
  }

  var stageW = 320;
  var stageH = 300;

  function resize() {
    stageW = stage.clientWidth || 320;
    stageH = stage.clientHeight || 300;
    if (renderer) renderer.setSize(stageW, stageH, false);
    camera.aspect = stageW / stageH;
    stage.classList.toggle('is-compact', stageW < 480);
    fitDistance = computeFitDistance();
    updateCamera();
    requestRender();
  }

  // ===== التسميات =====
  var projVec = new THREE.Vector3();
  var worldAnchor = new THREE.Vector3();
  var worldNormal = new THREE.Vector3();
  var toCam = new THREE.Vector3();
  var normalQuat = new THREE.Quaternion();
  var pivotWorld = new THREE.Vector3();

  function setItemHidden(item, hidden) {
    if (item.el) item.el.hidden = hidden;
    var disp = hidden ? 'none' : '';
    if (item.leader && item.leader.line) item.leader.line.style.display = disp;
    if (item.leader && item.leader.dot) item.leader.dot.style.display = disp;
  }

  function clampBox(box, w, h) {
    var pad = 6;
    var padX = Math.min(box.hw + pad, w / 2);
    var padY = Math.min(box.hh + pad, h / 2);
    box.lx = Math.max(padX, Math.min(w - padX, box.lx));
    box.ly = Math.max(padY, Math.min(h - padY, box.ly));
  }

  function updateLabels() {
    if (!labelsVisible) return;
    var w = stageW;
    var h = stageH;
    var compact = w < 480;
    var gap = compact ? 6 : 10;
    var boxes = [];

    if (typeof modelSpec.updateAnchors === 'function') {
      modelSpec.updateAnchors(camera);
    }
    pivot.getWorldPosition(pivotWorld);

    for (var i = 0; i < labelDefs.length; i++) {
      var item = labelDefs[i];
      if (!item.el) continue;

      item.anchor.getWorldPosition(worldAnchor);
      toCam.copy(camera.position).sub(worldAnchor).normalize();

      if (item.localNormal && item.parent) {
        item.parent.getWorldQuaternion(normalQuat);
        worldNormal.copy(item.localNormal).applyQuaternion(normalQuat).normalize();
        if (worldNormal.dot(toCam) < (item.minFacing || 0.1)) {
          setItemHidden(item, true);
          continue;
        }
      } else {
        // دون اتجاه سطح محدد: نُخفي التسمية إن كانت نقطتها في الجهة البعيدة بوضوح عن الكاميرا
        worldNormal.copy(worldAnchor).sub(pivotWorld);
        var len = worldNormal.length();
        if (len > fitRadius * 0.35 && worldNormal.dot(toCam) / len < -0.55) {
          setItemHidden(item, true);
          continue;
        }
      }

      setItemHidden(item, false);
      projVec.copy(worldAnchor).project(camera);
      if (projVec.z > 1 || projVec.x < -1.05 || projVec.x > 1.05 || projVec.y < -1.05 || projVec.y > 1.05) {
        // النقطة خارج المسرح (بعد التكبير): لا نعرض تسمية معلّقة في الفراغ
        setItemHidden(item, true);
        continue;
      }

      var ax = (projVec.x * 0.5 + 0.5) * w;
      var ay = (-projVec.y * 0.5 + 0.5) * h;

      // إزاحة أولية قصيرة نحو الخارج لتبقى القراءات والأزرار مكشوفة
      var sideSign = Math.abs(ax - w * 0.5) > 16 ? (ax < w * 0.5 ? -1 : 1) : (item.preferSide || 1);
      var offsetX = (item.preferSide || sideSign) * Math.min(110, w * 0.22);
      var offsetY = (item.offsetY || 0) * (compact ? 0.7 : 1);
      if (item.id === 'surface') offsetY = Math.max(78, offsetY);
      if (item.id === 'device-holder') offsetY = 76;
      var hw = (item.el.offsetWidth || 92) * 0.5;
      var hh = (item.el.offsetHeight || 30) * 0.5;

      var box = {
        item: item,
        ax: ax,
        ay: ay,
        lx: ax + offsetX,
        ly: ay + offsetY,
        hw: hw,
        hh: hh
      };
      clampBox(box, w, h);
      boxes.push(box);
    }

    // فك التداخل بين التسميات: دفع متبادل على المحور الأقل تداخلًا مع إبقائها داخل المسرح
    for (var pass = 0; pass < 24; pass++) {
      var moved = false;
      for (var a = 0; a < boxes.length; a++) {
        for (var b = a + 1; b < boxes.length; b++) {
          var b1 = boxes[a];
          var b2 = boxes[b];
          var dx = b2.lx - b1.lx;
          var dy = b2.ly - b1.ly;
          var overlapX = b1.hw + b2.hw + gap - Math.abs(dx);
          var overlapY = b1.hh + b2.hh + gap - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            moved = true;
            if (overlapY <= overlapX + 18) {
              var pushY = overlapY * 0.5 + 1;
              var dirY = dy === 0 ? (b1.ay <= b2.ay ? 1 : -1) : Math.sign(dy);
              b1.ly -= dirY * pushY;
              b2.ly += dirY * pushY;
            } else {
              var pushX = overlapX * 0.5 + 1;
              var dirX = dx === 0 ? (b1.item.preferSide <= b2.item.preferSide ? 1 : -1) : Math.sign(dx);
              b1.lx -= dirX * pushX;
              b2.lx += dirX * pushX;
            }
            clampBox(b1, w, h);
            clampBox(b2, w, h);
          }
        }
      }
      if (!moved) break;
    }

    for (var k = 0; k < boxes.length; k++) {
      var cur = boxes[k];
      cur.item.el.style.left = cur.lx.toFixed(1) + 'px';
      cur.item.el.style.top = cur.ly.toFixed(1) + 'px';

      if (cur.item.leader && cur.item.leader.line && cur.item.leader.dot) {
        // لا نحجب العلامة الحمراء الصغيرة على واجهة Radiagem.
        if (cur.item.id === 'led') cur.item.leader.dot.style.fill = '#d4212b';
        cur.item.leader.dot.setAttribute('cx', cur.ax.toFixed(1));
        cur.item.leader.dot.setAttribute('cy', cur.ay.toFixed(1));
        cur.item.leader.line.setAttribute('x1', cur.ax.toFixed(1));
        cur.item.leader.line.setAttribute('y1', cur.ay.toFixed(1));
        cur.item.leader.line.setAttribute('x2', cur.lx.toFixed(1));
        cur.item.leader.line.setAttribute('y2', cur.ly.toFixed(1));
      }
    }
  }

  // ===== الرسم عند الطلب فقط =====
  var active = false;
  var rafId = 0;

  function requestRender() {
    if (active && renderer && !contextLost && !rafId) rafId = window.requestAnimationFrame(tick);
  }

  function approach(cur, target, k, eps) {
    var d = target - cur;
    return Math.abs(d) < eps ? target : cur + d * k;
  }

  function tick() {
    rafId = 0;
    if (!active || !renderer || contextLost) return;

    var modelMoving = false;
    if (typeof modelSpec.onFrame === 'function') {
      modelMoving = modelSpec.onFrame() === true;
      if (modelMoving) refit();
    }

    currentYaw = approach(currentYaw, targetYaw, 0.16, 1e-4);
    currentPitch = approach(currentPitch, targetPitch, 0.16, 1e-4);
    currentZoom = approach(currentZoom, targetZoom, 0.2, 1e-4);

    applyRotation();
    updateShadow();
    updateCamera();

    renderer.render(scene, camera);
    updateLabels();

    var moving = modelMoving || isDragging || touchPoints.size > 0 ||
      currentYaw !== targetYaw || currentPitch !== targetPitch || currentZoom !== targetZoom;
    if (moving) rafId = window.requestAnimationFrame(tick);
  }

  if (typeof ResizeObserver === 'function') {
    var ro = new ResizeObserver(function () {
      if (active) resize();
    });
    ro.observe(stage);
  } else {
    window.addEventListener('resize', function () {
      if (active) resize();
    });
  }

  bindCanvas(canvas);
  renderer = createRenderer();

  // منظور لكل تسمية: دوران أفقي وميل بالراديان.
  const partAngles = {
    screen: [-0.08, 0.08], battery: [-3.02, 0.12], keypad: [0.22, 0.18],
    led: [0.08, 0.36], 'probe-port': [-2.78, 0.78],
    device: [0.14, 0.18], probe: [-0.43, 0.12],
    'pack-body': [-0.2, 0.18], 'front-straps': [-0.56, 0.08],
    cable: [0.14, 0.28], 'indicator-unit': [0.32, 0.36], 'back-surface': [3.04, 0.1],
    detector: [0.26, 0.48], buttons: [0.22, 0.13], leds: [-0.25, 0.16],
    surface: [BOTTOM_VIEW_YAW, BOTTOM_VIEW_PITCH], head: [-0.34, 0.8],
    'mode-button': [-0.36, 0.72], handle: [-0.21, 0.24], connector: [-0.69, 0.24],
    'probe-head': [0.28, 0.26], 'device-holder': [-0.22, 0.3]
  };

  function setupStudio(view) {
    // نعتمد أسماء الأجزاء الموجودة في الدرس وإحداثيات كل نموذج.
    const descriptions = new Map();
    panel.querySelectorAll('.device-3d-legend li').forEach(function (row) {
      const name = row.querySelector('strong');
      if (!name) return;
      const key = name.textContent.trim().replace(/[:：]$/, '');
      descriptions.set(key, row.textContent.slice(name.textContent.length).trim());
    });
    const parts = labelDefs.map(function (item) {
      if (item.part) return item.part;
      const title = item.el.querySelector('strong').textContent.trim();
      const text = descriptions.get(title) || item.el.querySelector('small').textContent.trim();
      const angles = partAngles[item.id] || [DEFAULT_YAW, DEFAULT_PITCH];
      return { id: item.id, title, text, yaw: angles[0], pitch: angles[1] };
    });
    const studio = document.createElement('div');
    studio.className = 'insp-studio';
    stage.before(studio);
    studio.appendChild(stage);
    stage.querySelectorAll('[data-label-id]').forEach(el => el.remove());
    const list = document.createElement('div');
    list.className = 'insp-parts';
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'أجزاء الجهاز');
    list.innerHTML = '<strong>استكشف أجزاء الجهاز</strong><div class="insp-keys"></div><p role="status" aria-atomic="true"></p>';
    studio.appendChild(list);
    const info = list.querySelector('p');
    const buttons = parts.map(function (part, i) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.part = part.id;
      const number = document.createElement('span');
      number.textContent = String(i + 1);
      button.append(number, part.title);
      list.querySelector('.insp-keys').appendChild(button);
      const el = document.createElement('button');
      el.className = 'insp-point';
      el.type = 'button';
      el.tabIndex = -1; // أزرار القائمة الثابتة هي مسار لوحة المفاتيح
      el.textContent = String(i + 1);
      el.setAttribute('aria-label', part.title);
      el.title = part.title;
      el.hidden = true;
      const pin = labelDefs[i].el = el;
      stage.appendChild(pin);
      function select() {
        highlight(i);
        view(part.yaw, part.pitch ?? 0.08);
      }
      pin.addEventListener('click', select);
      button.addEventListener('click', select);
      return button;
    });

    function highlight(index) {
      buttons.forEach(function (b, i) {
        b.setAttribute('aria-pressed', String(index === i));
        labelDefs[i].el.setAttribute('aria-pressed', String(index === i));
        labelDefs[i].leader.line.classList.toggle('insp-active', index === i);
      });
      info.textContent = parts[index].text;
    }
    const initial = parts[0].id === 'surface' ? 1 : 0;
    highlight(initial);
    return () => highlight(initial);
  }

  var resetStudio;
  if (labelDefs.length || bare) {
    scene.background = null;
    hemiLight.intensity = 1.02;
    keyLight.position.set(-3.8, 5.2, 4.3);
    keyLight.intensity = 2.55;
    fillLight.position.set(5, 1, 2);
    fillLight.intensity = 0.52;
    rimLight.intensity = 2.6;
    if (!bare) resetStudio = setupStudio(focusPart);
  }
  refit();
  updateZoomButtons();
  resize();

  return {
    setActive: function (nextActive) {
      active = Boolean(nextActive);
      if (active) {
        if (!ensureRenderer()) return;
        if (!contextLost) setViewerStatus('');
        resize();
        requestRender();
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (isPanelFullscreen()) toggleFullscreen();
        releaseRenderer();
      }
    },
    resetView: resetView,
    view: focusPart,
    defaultYaw: DEFAULT_YAW,
    defaultPitch: DEFAULT_PITCH,
    viewSurface: viewSurface,
    zoomIn: zoomIn,
    zoomOut: zoomOut,
    requestRender: requestRender
  };
}
