/* نموذج تعليمي مبسّط ثلاثي الأبعاد لجهاز Radiagem 2000 مع مجس SG-2R */
import * as THREE from '../vendor/three.module.min.js';

function supportsWebGL(canvas) {
  try {
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

function createScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 280;
  var ctx = c.getContext('2d');

  // خلفية شاشة LCD الخضراء
  var grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#9bd63e');
  grad.addColorStop(1, '#6ea923');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // شريط علوي يحمل اسم الجهاز
  ctx.fillStyle = '#c8ced2';
  ctx.fillRect(0, 0, c.width, 44);
  ctx.fillStyle = '#182226';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADIAGEM', c.width / 2, 30);

  // قوس المقياس التناظري
  ctx.strokeStyle = '#162410';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(110, 265, 195, -Math.PI * 0.42, -Math.PI * 0.08);
  ctx.stroke();

  // علامات تدريج المقياس
  var ticks = 18;
  for (var i = 0; i <= ticks; i++) {
    var t = i / ticks;
    var ang = -Math.PI * 0.42 + t * (Math.PI * 0.34);
    var r1 = 182;
    var r2 = i % 6 === 0 ? 206 : 196;
    ctx.lineWidth = i % 6 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(110 + Math.cos(ang) * r1, 265 + Math.sin(ang) * r1);
    ctx.lineTo(110 + Math.cos(ang) * r2, 265 + Math.sin(ang) * r2);
    ctx.stroke();
  }

  // أرقام التدريج
  ctx.fillStyle = '#162410';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('1', 150, 175);
  ctx.fillText('10', 210, 128);
  ctx.fillText('100', 295, 102);
  ctx.fillText('1000', 385, 92);

  // رمز الإشعاع الصغير + القراءة الرقمية
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('γ  SG-2R', 325, 165);

  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('2.40', 360, 240);

  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('kcps', 372, 240);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildRadiagemBodyShape() {
  // شكل مريح بخصر جانبي مستوحى من صورة Radiagem 2000
  var s = new THREE.Shape();
  s.moveTo(-0.52, -0.96);
  s.quadraticCurveTo(-0.62, -0.96, -0.62, -0.82);
  s.lineTo(-0.56, -0.25);
  s.quadraticCurveTo(-0.46, 0.04, -0.58, 0.34);
  s.lineTo(-0.66, 0.78);
  s.quadraticCurveTo(-0.66, 0.98, -0.46, 0.98);
  s.lineTo(0.46, 0.98);
  s.quadraticCurveTo(0.66, 0.98, 0.66, 0.78);
  s.lineTo(0.58, 0.34);
  s.quadraticCurveTo(0.46, 0.04, 0.56, -0.25);
  s.lineTo(0.62, -0.82);
  s.quadraticCurveTo(0.62, -0.96, 0.52, -0.96);
  s.closePath();
  return s;
}

function createRadiagemUnit() {
  var unit = new THREE.Group();

  var shellMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d3,
    roughness: 0.45,
    metalness: 0.06
  });
  var darkMat = new THREE.MeshStandardMaterial({
    color: 0x263238,
    roughness: 0.5,
    metalness: 0.2
  });
  var keypadMat = new THREE.MeshStandardMaterial({
    color: 0xa2a7ad,
    roughness: 0.55,
    metalness: 0.08
  });
  var redBtnMat = new THREE.MeshStandardMaterial({
    color: 0xb72824,
    roughness: 0.4,
    metalness: 0.1
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c7,
    roughness: 0.28,
    metalness: 0.75
  });

  // هيكل الجهاز الرئيسي
  var bodyGeo = new THREE.ExtrudeGeometry(buildRadiagemBodyShape(), {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 4
  });
  bodyGeo.center();
  var bodyMesh = new THREE.Mesh(bodyGeo, shellMat);
  unit.add(bodyMesh);

  // إطار الشاشة
  var bezelGeo = new THREE.BoxGeometry(0.92, 0.52, 0.04);
  var bezelMesh = new THREE.Mesh(bezelGeo, darkMat);
  bezelMesh.position.set(0, 0.44, 0.23);
  unit.add(bezelMesh);

  // شاشة LCD
  var screenGeo = new THREE.PlaneGeometry(0.84, 0.45);
  var screenMat = new THREE.MeshStandardMaterial({
    map: createScreenTexture(),
    roughness: 0.25,
    metalness: 0.05,
    emissive: new THREE.Color(0x1f360a),
    emissiveIntensity: 0.35
  });
  var screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.44, 0.252);
  unit.add(screenMesh);

  // مؤشر LED الأحمر أعلى الشاشة
  var ledGeo = new THREE.SphereGeometry(0.032, 16, 16);
  var ledMesh = new THREE.Mesh(ledGeo, redBtnMat);
  ledMesh.position.set(0, 0.79, 0.24);
  unit.add(ledMesh);

  // لوحة الأزرار الرمادية
  var padGeo = new THREE.BoxGeometry(0.56, 0.76, 0.025);
  var padMesh = new THREE.Mesh(padGeo, keypadMat);
  padMesh.position.set(0, -0.28, 0.228);
  unit.add(padMesh);

  // 4 أزرار دائرية حمراء (التشغيل، LOG، الإضاءة، الصوت)
  var btnPositions = [
    [-0.12, -0.05],
    [0.12, -0.17],
    [-0.12, -0.29],
    [0.12, -0.41]
  ];
  var btnGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.025, 24);
  btnGeo.rotateX(Math.PI / 2);
  btnPositions.forEach(function (pos) {
    var btn = new THREE.Mesh(btnGeo, redBtnMat);
    btn.position.set(pos[0], pos[1], 0.245);
    unit.add(btn);
  });

  // موصل المجس السفلي
  var connGeo = new THREE.CylinderGeometry(0.075, 0.085, 0.2, 20);
  var connMesh = new THREE.Mesh(connGeo, metalMat);
  connMesh.position.set(0, -1.08, 0);
  unit.add(connMesh);

  // حلقة التعليق العلوية
  var loopGeo = new THREE.TorusGeometry(0.065, 0.016, 12, 24);
  var loopMesh = new THREE.Mesh(loopGeo, metalMat);
  loopMesh.position.set(0, 1.05, 0);
  unit.add(loopMesh);

  return unit;
}

function createSG2RProbe() {
  var probe = new THREE.Group();

  var whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1efe7,
    roughness: 0.38,
    metalness: 0.06
  });
  var collarMat = new THREE.MeshStandardMaterial({
    color: 0xe3e0d5,
    roughness: 0.44,
    metalness: 0.08
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c7,
    roughness: 0.28,
    metalness: 0.78
  });
  var redMat = new THREE.MeshStandardMaterial({
    color: 0xc62828,
    roughness: 0.4,
    metalness: 0.1
  });

  // رأس الكاشف العلوي الأوسع (بلورة يوديد الصوديوم NaI)
  var headGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.76, 32);
  var headMesh = new THREE.Mesh(headGeo, whiteMat);
  headMesh.position.y = 0.86;
  probe.add(headMesh);

  // غطاء علوي مستدير قليلًا
  var capGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.08, 32);
  var capMesh = new THREE.Mesh(capGeo, collarMat);
  capMesh.position.y = 1.28;
  probe.add(capMesh);

  // مخروط الانتقال من الرأس إلى المقبض
  var taperGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.16, 32);
  var taperMesh = new THREE.Mesh(taperGeo, whiteMat);
  taperMesh.position.y = 0.40;
  probe.add(taperMesh);

  // المقبض/الجسم الأسطواني الأوسط
  var shaftGeo = new THREE.CylinderGeometry(0.21, 0.21, 1.15, 32);
  var shaftMesh = new THREE.Mesh(shaftGeo, whiteMat);
  shaftMesh.position.y = -0.25;
  probe.add(shaftMesh);

  // طوق القاعدة السفلي البارز
  var flangeGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 32);
  var flangeMesh = new THREE.Mesh(flangeGeo, collarMat);
  flangeMesh.position.y = -0.88;
  probe.add(flangeMesh);

  // موصل معدني سفلي
  var plugGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.32, 20);
  var plugMesh = new THREE.Mesh(plugGeo, metalMat);
  plugMesh.position.y = -1.1;
  probe.add(plugMesh);

  // زر تمييز الطاقة الأحمر + مؤشر على جسم المجس (ص 22 من الدليل)
  var discBtnGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18);
  discBtnGeo.rotateX(Math.PI / 2);
  var discBtn = new THREE.Mesh(discBtnGeo, redMat);
  discBtn.position.set(0, -0.58, 0.21);
  probe.add(discBtn);

  return probe;
}

function createCableAndJunction() {
  var group = new THREE.Group();

  var cableMat = new THREE.MeshStandardMaterial({
    color: 0x767d84,
    roughness: 0.65,
    metalness: 0.15
  });
  var boxMat = new THREE.MeshStandardMaterial({
    color: 0xdcd9ce,
    roughness: 0.5,
    metalness: 0.08
  });

  // مسار منحني لكابل التوصيل بين الجهاز والمجس
  var curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.85, -0.82, 0.0),
    new THREE.Vector3(-0.98, -1.35, 0.12),
    new THREE.Vector3(-0.32, -1.68, 0.18),
    new THREE.Vector3(0.45, -1.58, 0.08),
    new THREE.Vector3(0.85, -1.32, -0.02),
    new THREE.Vector3(0.92, -1.16, 0.0)
  ]);

  var tubeGeo = new THREE.TubeGeometry(curve, 56, 0.032, 12, false);
  var tubeMesh = new THREE.Mesh(tubeGeo, cableMat);
  group.add(tubeMesh);

  // صندوق التوصيل المضمن الصغير قرب المجس
  var boxGeo = new THREE.BoxGeometry(0.24, 0.22, 0.14);
  var boxMesh = new THREE.Mesh(boxGeo, boxMat);
  boxMesh.position.set(0.52, -1.55, 0.07);
  boxMesh.rotation.z = 0.28;
  group.add(boxMesh);

  return group;
}

export function initRadiagemViewer(options) {
  var stage = options.stage;
  var resetBtn = options.resetBtn;
  var labelsToggleBtn = options.labelsToggleBtn;

  if (!stage) {
    return Promise.reject(new Error('Missing stage element'));
  }

  var canvas = stage.querySelector('canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    stage.prepend(canvas);
  }

  if (!supportsWebGL(canvas)) {
    return Promise.reject(new Error('WebGL not supported'));
  }

  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f1e8);

  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.05, 6.2);

  // إضاءة متوازنة لإبراز الحواف والشاشة
  var hemiLight = new THREE.HemisphereLight(0xffffff, 0xc9c2b2, 1.35);
  scene.add(hemiLight);

  var keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
  keyLight.position.set(3.5, 4.5, 5.0);
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0xd9eff0, 0.55);
  rimLight.position.set(-4.0, -1.5, -3.5);
  scene.add(rimLight);

  // تجميع النموذج الكامل
  var assembly = new THREE.Group();
  var radiagem = createRadiagemUnit();
  radiagem.position.set(-0.85, 0.32, 0);
  radiagem.rotation.z = 0.08;
  assembly.add(radiagem);

  var sg2r = createSG2RProbe();
  sg2r.position.set(0.92, 0.10, 0);
  assembly.add(sg2r);

  var cable = createCableAndJunction();
  assembly.add(cable);

  // توسيط التجميع عموديًا
  assembly.position.y = 0.18;
  scene.add(assembly);

  // نقاط مرجعية للتسميات العربية الثلاث (الشاشة، الجهاز، المجس) على سطح كل جزء
  var leadersSvg = stage.querySelector('[data-radiagem-3d-leaders]');
  var svgNS = 'http://www.w3.org/2000/svg';

  function createLeaderPair() {
    if (!leadersSvg) return { line: null, dot: null };
    var line = document.createElementNS(svgNS, 'line');
    line.setAttribute('class', 'radiagem-3d-line');
    var dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('class', 'radiagem-3d-dot');
    dot.setAttribute('r', '4');
    leadersSvg.appendChild(line);
    leadersSvg.appendChild(dot);
    return { line: line, dot: dot };
  }

  var labelDefs = [
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      offsetY: -46,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'device',
      el: stage.querySelector('[data-label-id="device"]'),
      anchor: new THREE.Object3D(),
      offsetY: 42,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'probe',
      el: stage.querySelector('[data-label-id="probe"]'),
      anchor: new THREE.Object3D(),
      offsetY: -22,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.set(0, 0.44, 0.27);
  radiagem.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, -0.35, 0.27);
  radiagem.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.set(0, 0.85, 0.33);
  sg2r.add(labelDefs[2].anchor);

  var DEFAULT_YAW = -0.22;
  var DEFAULT_PITCH = 0.12;
  var targetYaw = DEFAULT_YAW;
  var targetPitch = DEFAULT_PITCH;
  var currentYaw = DEFAULT_YAW;
  var currentPitch = DEFAULT_PITCH;

  assembly.rotation.y = currentYaw;
  assembly.rotation.x = currentPitch;

  // ضمان عدم إعاقة التمرير العمودي باللمس على الجوال
  canvas.style.touchAction = 'pan-y';

  var isDragging = false;
  var activePointerId = null;
  var lastX = 0;
  var lastY = 0;
  var dragPointerType = 'mouse';

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    activePointerId = e.pointerId;
    dragPointerType = e.pointerType || 'mouse';
    lastX = e.clientX;
    lastY = e.clientY;
    if (dragPointerType === 'mouse' && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  window.addEventListener('pointermove', function (e) {
    if (!isDragging || e.pointerId !== activePointerId) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    targetYaw += dx * 0.011;
    // عند اللمس نقتصر على التدوير الأفقي كي يبقى التمرير العمودي للصفحة سلسًا
    if (dragPointerType !== 'touch') {
      targetPitch = Math.max(-0.95, Math.min(0.95, targetPitch + dy * 0.009));
    }
  }, { passive: true });

  function endDrag(e) {
    if (e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
  }

  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });

  // التدوير بلوحة المفاتيح + إعادة المنظور
  stage.addEventListener('keydown', function (e) {
    var handled = true;
    if (e.key === 'ArrowLeft') {
      targetYaw -= 0.18;
    } else if (e.key === 'ArrowRight') {
      targetYaw += 0.18;
    } else if (e.key === 'ArrowUp') {
      targetPitch = Math.max(-0.95, targetPitch - 0.14);
    } else if (e.key === 'ArrowDown') {
      targetPitch = Math.min(0.95, targetPitch + 0.14);
    } else if (e.key === 'Home' || e.key === 'r' || e.key === 'R') {
      resetView();
    } else {
      handled = false;
    }
    if (handled) e.preventDefault();
  });

  function resetView() {
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetView);
  }

  var labelsVisible = true;
  if (labelsToggleBtn) {
    labelsToggleBtn.addEventListener('click', function () {
      labelsVisible = !labelsVisible;
      labelsToggleBtn.setAttribute('aria-pressed', labelsVisible ? 'true' : 'false');
      labelsToggleBtn.textContent = labelsVisible ? 'إخفاء التسميات' : 'إظهار التسميات';
      if (leadersSvg) leadersSvg.hidden = !labelsVisible;
      labelDefs.forEach(function (item) {
        if (item.el) item.el.hidden = !labelsVisible;
      });
    });
  }

  function resize() {
    var width = stage.clientWidth || 320;
    var height = stage.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // تقريب أو إبعاد طفيف حسب نسبة العرض لضمان ظهور الجهاز والمجس كاملين
    camera.position.z = width < 420 ? 7.2 : 6.0;
    camera.updateProjectionMatrix();
  }

  var projVec = new THREE.Vector3();
  function clampBox(box, w, h) {
    var padX = box.hw + 8;
    var padY = box.hh + 8;
    box.lx = Math.max(padX, Math.min(w - padX, box.lx));
    box.ly = Math.max(padY, Math.min(h - padY, box.ly));
  }

  function updateLabels() {
    if (!labelsVisible) return;
    var w = stage.clientWidth || 320;
    var h = stage.clientHeight || 300;
    var gap = 10;
    var boxes = [];

    for (var i = 0; i < labelDefs.length; i++) {
      var item = labelDefs[i];
      if (!item.el) continue;
      item.anchor.getWorldPosition(projVec);
      projVec.project(camera);

      var ax = (projVec.x * 0.5 + 0.5) * w;
      var ay = (-projVec.y * 0.5 + 0.5) * h;

      // إزاحة أولية قصيرة نحو الخارج لتبقى القراءات والأزرار مكشوفة
      var sideSign = Math.abs(ax - w * 0.5) > 16 ? (ax < w * 0.5 ? -1 : 1) : item.preferSide;
      var offsetX = (w < 420 ? 34 : 56) * sideSign;
      var hw = (item.el.offsetWidth || 92) * 0.5;
      var hh = (item.el.offsetHeight || 30) * 0.5;

      var box = {
        item: item,
        ax: ax,
        ay: ay,
        lx: ax + offsetX,
        ly: ay + item.offsetY,
        hw: hw,
        hh: hh
      };
      clampBox(box, w, h);
      boxes.push(box);
    }

    // فك أي تداخل بين التسميات مع إبقاء الإزاحة قريبة من الجزء المرتبط بها
    for (var pass = 0; pass < 12; pass++) {
      for (var a = 0; a < boxes.length; a++) {
        for (var b = a + 1; b < boxes.length; b++) {
          var b1 = boxes[a];
          var b2 = boxes[b];
          var dx = b2.lx - b1.lx;
          var dy = b2.ly - b1.ly;
          var minX = b1.hw + b2.hw + gap;
          var minY = b1.hh + b2.hh + gap;
          var overlapX = minX - Math.abs(dx);
          var overlapY = minY - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            if (overlapY <= overlapX + 18) {
              var pushY = overlapY * 0.5 + 1;
              if (dy >= 0) {
                b1.ly -= pushY;
                b2.ly += pushY;
              } else {
                b1.ly += pushY;
                b2.ly -= pushY;
              }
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
    }

    for (var k = 0; k < boxes.length; k++) {
      var cur = boxes[k];
      cur.item.el.style.left = cur.lx.toFixed(1) + 'px';
      cur.item.el.style.top = cur.ly.toFixed(1) + 'px';

      if (cur.item.leader && cur.item.leader.line && cur.item.leader.dot) {
        cur.item.leader.dot.setAttribute('cx', cur.ax.toFixed(1));
        cur.item.leader.dot.setAttribute('cy', cur.ay.toFixed(1));
        cur.item.leader.line.setAttribute('x1', cur.ax.toFixed(1));
        cur.item.leader.line.setAttribute('y1', cur.ay.toFixed(1));
        cur.item.leader.line.setAttribute('x2', cur.lx.toFixed(1));
        cur.item.leader.line.setAttribute('y2', cur.ly.toFixed(1));
      }
    }
  }

  var active = false;
  var rafId = 0;

  function tick() {
    if (!active) return;
    currentYaw += (targetYaw - currentYaw) * 0.16;
    currentPitch += (targetPitch - currentPitch) * 0.16;

    assembly.rotation.y = currentYaw;
    assembly.rotation.x = currentPitch;
    assembly.updateMatrixWorld(true);

    renderer.render(scene, camera);
    updateLabels();
    rafId = window.requestAnimationFrame(tick);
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

  resize();

  return {
    setActive: function (nextActive) {
      active = Boolean(nextActive);
      if (active) {
        resize();
        if (!rafId) rafId = window.requestAnimationFrame(tick);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    resetView: resetView
  };
}
