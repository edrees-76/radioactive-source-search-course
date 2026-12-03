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

function createKeypadTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 350;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#a2a7ad';
  ctx.fillRect(0, 0, c.width, c.height);

  // فتحات السماعة الصغيرة أسفل الأزرار
  ctx.fillStyle = '#4f565d';
  var dots = [
    [128, 252],
    [114, 264],
    [142, 264],
    [128, 276],
    [128, 264]
  ];
  dots.forEach(function (d) {
    ctx.beginPath();
    ctx.arc(d[0], d[1], 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // شعار الشركة أسفل لوحة المفاتيح (كما في صورة الجهاز ودليل 03d ص 6)
  ctx.fillStyle = '#b72824';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CANBERRA', c.width / 2, 326);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackPlateTexture() {
  var c = document.createElement('canvas');
  c.width = 360;
  c.height = 240;
  var ctx = c.getContext('2d');

  // لوحة بيانات خلفية تقريبية (تمثيل توضيحي)
  ctx.fillStyle = '#252c32';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#9aa3ab';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = '#eef2f5';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADIAGEM 2000', c.width / 2, 54);

  ctx.fillStyle = '#c4ccd3';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('CANBERRA / MIRION', c.width / 2, 86);

  ctx.strokeStyle = '#4e5861';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 106);
  ctx.lineTo(c.width - 28, 106);
  ctx.stroke();

  ctx.fillStyle = '#dce2e8';
  ctx.font = '15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('TYPE: RADIAGEM 2000', 30, 138);
  ctx.fillText('POWER: 2 x AA (LR6)', 30, 166);
  ctx.fillText('CE   IP65   GM + CSP', 30, 194);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProbeCollarTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#b9c1c8';
  ctx.fillRect(0, 0, c.width, c.height);

  // بيانات القاعدة المعدنية للمجس (دليل 03d ص 12-13)
  ctx.fillStyle = '#222a30';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SG-2R   CE', 18, 42);
  ctx.font = '15px monospace';
  ctx.fillText('NaI(Tl) GAMMA', 18, 72);

  // رمز الإشعاع المثلثي المصغر
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.moveTo(212, 24);
  ctx.lineTo(238, 70);
  ctx.lineTo(186, 70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#181c20';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#181c20';
  ctx.beginPath();
  ctx.arc(212, 54, 5, 0, Math.PI * 2);
  ctx.fill();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  var backShellMat = new THREE.MeshStandardMaterial({
    color: 0xd9d3c3,
    roughness: 0.5,
    metalness: 0.06
  });
  var darkMat = new THREE.MeshStandardMaterial({
    color: 0x263238,
    roughness: 0.5,
    metalness: 0.2
  });
  var keypadMat = new THREE.MeshStandardMaterial({
    map: createKeypadTexture(),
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

  // --- الواجهة الأمامية ---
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

  // علامة مركز أنبوب G.M على الجانب العلوي الأيسر (دليل 03d ص 6)
  var gmBarH = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.012), darkMat);
  gmBarH.position.set(-0.52, 0.74, 0.232);
  unit.add(gmBarH);
  var gmBarV = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.09, 0.012), darkMat);
  gmBarV.position.set(-0.52, 0.74, 0.232);
  unit.add(gmBarV);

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

  // --- الظهر (تمثيل توضيحي لحجرة البطارية المذكورة في وثيقة 59275-14 ودليل 03d ص 6؛ شكل الغطاء والمثبتات تقريبي) ---
  // لوحة المواصفات الخلفية العلوية
  var backPlateMat = new THREE.MeshStandardMaterial({
    map: createBackPlateTexture(),
    roughness: 0.42,
    metalness: 0.12
  });
  var backPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.44), backPlateMat);
  backPlate.position.set(0, 0.44, -0.235);
  backPlate.rotation.y = Math.PI;
  unit.add(backPlate);

  // مشبك/موضع التعليق الخلفي العلوي
  var clipBase = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.05), darkMat);
  clipBase.position.set(0, 0.78, -0.245);
  unit.add(clipBase);

  // غطاء حجرة البطارية البارز أسفل الظهر (دليل 03d ص 6: مكون البطارية)
  var battCover = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.075), backShellMat);
  battCover.position.set(0, -0.34, -0.255);
  unit.add(battCover);

  // لوحة معدنية صغيرة على غطاء البطارية + برغي تثبيت
  var battBadge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.015), metalMat);
  battBadge.position.set(0, -0.14, -0.295);
  unit.add(battBadge);

  var battLatch = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 20), darkMat);
  battLatch.rotation.x = Math.PI / 2;
  battLatch.position.set(0, -0.58, -0.295);
  unit.add(battLatch);

  // 4 تجاويف براغي في زوايا الظهر
  var screwGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.015, 14);
  screwGeo.rotateX(Math.PI / 2);
  [[-0.46, 0.80], [0.46, 0.80], [-0.46, -0.78], [0.46, -0.78]].forEach(function (p) {
    var sc = new THREE.Mesh(screwGeo, darkMat);
    sc.position.set(p[0], p[1], -0.232);
    unit.add(sc);
  });

  // --- موصل المجس السفلي (دليل 03d ص 6 وص 20) ---
  var socketWell = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.06, 24), darkMat);
  socketWell.position.set(0, -0.99, 0);
  unit.add(socketWell);

  var connGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.18, 20);
  var connMesh = new THREE.Mesh(connGeo, metalMat);
  connMesh.position.set(0, -1.08, 0);
  unit.add(connMesh);

  // النقطة الحمراء لمحاذاة موصل المجس (ص 6 وص 20)
  var alignDot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), redBtnMat);
  alignDot.position.set(0, -1.02, 0.095);
  unit.add(alignDot);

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
  var darkMat = new THREE.MeshStandardMaterial({
    color: 0x2a3338,
    roughness: 0.5,
    metalness: 0.18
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

  // أضلاع طولية بارزة حول رأس الكاشف (دليل 03d ص 12-13)
  var headRibGeo = new THREE.BoxGeometry(0.028, 0.70, 0.032);
  for (var i = 0; i < 12; i++) {
    var ang = (i / 12) * Math.PI * 2;
    var rib = new THREE.Mesh(headRibGeo, collarMat);
    rib.position.set(Math.sin(ang) * 0.315, 0.86, Math.cos(ang) * 0.315);
    rib.rotation.y = ang;
    probe.add(rib);
  }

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

  // أضلاع مسك طولية على مقبض المجس
  var shaftRibGeo = new THREE.BoxGeometry(0.022, 0.62, 0.022);
  for (var j = 0; j < 8; j++) {
    var sAng = (j / 8) * Math.PI * 2;
    var sRib = new THREE.Mesh(shaftRibGeo, collarMat);
    sRib.position.set(Math.sin(sAng) * 0.205, 0.0, Math.cos(sAng) * 0.205);
    sRib.rotation.y = sAng;
    probe.add(sRib);
  }

  // لوحة زر تمييز الطاقة الأحمر + مؤشر LED على جسم المجس (دليل 03d ص 12 وص 22)
  var switchPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.03), darkMat);
  switchPanel.position.set(0, -0.58, 0.202);
  probe.add(switchPanel);

  var discBtnGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.032, 18);
  discBtnGeo.rotateX(Math.PI / 2);
  var discBtn = new THREE.Mesh(discBtnGeo, redMat);
  discBtn.position.set(0, -0.60, 0.216);
  probe.add(discBtn);

  var discLed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), redMat);
  discLed.position.set(0, -0.51, 0.218);
  probe.add(discLed);

  // طوق القاعدة السفلي البارز
  var flangeGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 32);
  var flangeMesh = new THREE.Mesh(flangeGeo, collarMat);
  flangeMesh.position.y = -0.88;
  probe.add(flangeMesh);

  // قاعدة الموصل المعدنية السفلية مع علامة التوجيه الحمراء وبطاقة الموديل (ص 12)
  var baseCollarGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.14, 28);
  var baseCollarMat = new THREE.MeshStandardMaterial({
    map: createProbeCollarTexture(),
    roughness: 0.32,
    metalness: 0.65
  });
  var baseCollar = new THREE.Mesh(baseCollarGeo, baseCollarMat);
  baseCollar.position.y = -1.00;
  probe.add(baseCollar);

  var probeDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), redMat);
  probeDot.position.set(0, -1.00, 0.192);
  probe.add(probeDot);

  // موصل معدني سفلي (Fischer plug)
  var plugGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.24, 20);
  var plugMesh = new THREE.Mesh(plugGeo, metalMat);
  plugMesh.position.y = -1.16;
  probe.add(plugMesh);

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
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c7,
    roughness: 0.3,
    metalness: 0.72
  });

  // مسار منحني لكابل التوصيل بين موصل Radiagem السفلي وموصل SG-2R السفلي
  var curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.76, -0.78, 0.0),
    new THREE.Vector3(-0.82, -1.30, 0.10),
    new THREE.Vector3(-0.26, -1.66, 0.16),
    new THREE.Vector3(0.45, -1.56, 0.08),
    new THREE.Vector3(0.86, -1.32, 0.02),
    new THREE.Vector3(0.92, -1.16, 0.0)
  ]);

  var tubeGeo = new THREE.TubeGeometry(curve, 56, 0.032, 12, false);
  var tubeMesh = new THREE.Mesh(tubeGeo, cableMat);
  group.add(tubeMesh);

  // غلاف قفل معدني عند وصلة الجهاز والمجس (ص 20)
  var bootGeo = new THREE.CylinderGeometry(0.052, 0.048, 0.12, 16);
  var bootLeft = new THREE.Mesh(bootGeo, metalMat);
  bootLeft.position.set(-0.76, -0.82, 0.0);
  bootLeft.rotation.z = 0.08;
  group.add(bootLeft);

  var bootRight = new THREE.Mesh(bootGeo, metalMat);
  bootRight.position.set(0.92, -1.16, 0.0);
  group.add(bootRight);

  // صندوق التوصيل المضمن الصغير قرب المجس
  var boxGeo = new THREE.BoxGeometry(0.24, 0.22, 0.14);
  var boxMesh = new THREE.Mesh(boxGeo, boxMat);
  boxMesh.position.set(0.52, -1.55, 0.07);
  boxMesh.rotation.z = 0.28;
  group.add(boxMesh);

  return group;
}

export function initDevice3DViewer(options) {
  var stage = options.stage;
  var resetBtn = options.resetBtn;
  var surfaceBtn = options.surfaceBtn;
  var labelsToggleBtn = options.labelsToggleBtn;
  var buildSceneModel = options.buildModel;

  if (!stage) {
    return Promise.reject(new Error('Missing stage element'));
  }
  if (typeof buildSceneModel !== 'function') {
    return Promise.reject(new Error('Missing model builder'));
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

  // إضاءة متوازنة لإبراز الواجهة والظهر والجانبين
  var hemiLight = new THREE.HemisphereLight(0xffffff, 0xc9c2b2, 1.35);
  scene.add(hemiLight);

  var keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(3.5, 4.5, 5.0);
  scene.add(keyLight);

  var backFillLight = new THREE.DirectionalLight(0xfff8ec, 0.85);
  backFillLight.position.set(-3.0, 2.5, -5.0);
  scene.add(backFillLight);

  var rimLight = new THREE.DirectionalLight(0xd9eff0, 0.45);
  rimLight.position.set(4.0, -1.5, -3.0);
  scene.add(rimLight);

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

  var modelSpec = buildSceneModel(stage, createLeaderPair, options);
  var assembly = modelSpec.assembly;
  scene.add(assembly);

  var labelDefs = modelSpec.labelDefs || [];
  var DEFAULT_YAW = typeof modelSpec.defaultYaw === 'number' ? modelSpec.defaultYaw : -0.22;
  var DEFAULT_PITCH = typeof modelSpec.defaultPitch === 'number' ? modelSpec.defaultPitch : 0.12;
  var MIN_PITCH = typeof modelSpec.minPitch === 'number' ? modelSpec.minPitch : -0.95;
  var MAX_PITCH = typeof modelSpec.maxPitch === 'number' ? modelSpec.maxPitch : 0.95;
  var BOTTOM_VIEW_YAW = typeof modelSpec.bottomViewYaw === 'number' ? modelSpec.bottomViewYaw : 0;
  var BOTTOM_VIEW_PITCH = typeof modelSpec.bottomViewPitch === 'number' ? modelSpec.bottomViewPitch : -Math.PI / 2;
  var getCameraZ = typeof modelSpec.getCameraZ === 'function'
    ? modelSpec.getCameraZ
    : function (width) { return width < 420 ? 7.2 : 6.0; };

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
      targetPitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, targetPitch + dy * 0.009));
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
      targetPitch = Math.max(MIN_PITCH, targetPitch - 0.14);
    } else if (e.key === 'ArrowDown') {
      targetPitch = Math.min(MAX_PITCH, targetPitch + 0.14);
    } else if (e.key === 'Home' || e.key === 'r' || e.key === 'R') {
      resetView();
    } else {
      handled = false;
    }
    if (handled) e.preventDefault();
  });

  function normalizeAngle(rad) {
    var twoPi = Math.PI * 2;
    var a = ((rad % twoPi) + twoPi) % twoPi;
    return a > Math.PI ? a - twoPi : a;
  }

  function resetView() {
    currentYaw = normalizeAngle(currentYaw);
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
  }

  function viewSurface() {
    currentYaw = normalizeAngle(currentYaw);
    targetYaw = BOTTOM_VIEW_YAW;
    targetPitch = BOTTOM_VIEW_PITCH;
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
      if (leadersSvg) leadersSvg.hidden = !labelsVisible;
      labelDefs.forEach(function (item) {
        if (item.el && !labelsVisible) item.el.hidden = true;
      });
    });
  }

  function resize() {
    var width = stage.clientWidth || 320;
    var height = stage.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // تقريب أو إبعاد طفيف حسب نسبة العرض لضمان ظهور الجهاز كاملًا
    camera.position.z = getCameraZ(width);
    camera.updateProjectionMatrix();
  }

  var projVec = new THREE.Vector3();
  var worldAnchor = new THREE.Vector3();
  var worldNormal = new THREE.Vector3();
  var toCam = new THREE.Vector3();
  var camLocal = new THREE.Vector3();
  var normalQuat = new THREE.Quaternion();

  function setItemHidden(item, hidden) {
    if (item.el) item.el.hidden = hidden;
    var disp = hidden ? 'none' : '';
    if (item.leader && item.leader.line) item.leader.line.style.display = disp;
    if (item.leader && item.leader.dot) item.leader.dot.style.display = disp;
  }

  function updateDynamicAnchors() {
    for (var i = 0; i < labelDefs.length; i++) {
      var item = labelDefs[i];
      if (!item.trackSurface || !item.parent) continue;

      camLocal.copy(camera.position);
      item.parent.worldToLocal(camLocal);

      if (item.trackSurface === 'cylinder') {
        var len = Math.hypot(camLocal.x, camLocal.z) || 1;
        item.anchor.position.set((camLocal.x / len) * 0.32, 0.85, (camLocal.z / len) * 0.32);
      } else if (item.trackSurface === 'box') {
        var bLen = Math.hypot(camLocal.x, camLocal.z) || 1;
        var nx = camLocal.x / bLen;
        var nz = camLocal.z / bLen;
        // عندما يكون الظهر مواجهًا نضع نقطة الجهاز أعلى قليلًا لتفادي التداخل مع حجرة البطارية
        var yPos = nz < -0.3 ? 0.44 : -0.32;
        item.offsetY = nz < -0.3 ? -42 : 44;
        var ax = Math.abs(nx) > 0.72 ? Math.sign(nx) * 0.56 : nx * 0.25;
        var az = Math.abs(nz) > 0.35 ? Math.sign(nz) * 0.26 : nz * 0.24;
        item.anchor.position.set(ax, yPos, az);
      }
    }
  }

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

    updateDynamicAnchors();

    for (var i = 0; i < labelDefs.length; i++) {
      var item = labelDefs[i];
      if (!item.el) continue;

      item.anchor.getWorldPosition(worldAnchor);

      if (item.localNormal && item.parent) {
        item.parent.getWorldQuaternion(normalQuat);
        worldNormal.copy(item.localNormal).applyQuaternion(normalQuat).normalize();
        toCam.copy(camera.position).sub(worldAnchor).normalize();
        if (worldNormal.dot(toCam) < (item.minFacing || 0.1)) {
          setItemHidden(item, true);
          continue;
        }
      }

      setItemHidden(item, false);
      projVec.copy(worldAnchor).project(camera);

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
    if (typeof modelSpec.onFrame === 'function') {
      modelSpec.onFrame();
    }
    var desiredZ = getCameraZ(stage.clientWidth || 320);
    if (Math.abs(desiredZ - camera.position.z) > 0.005) {
      camera.position.z += (desiredZ - camera.position.z) * 0.16;
    }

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
    resetView: resetView,
    viewSurface: viewSurface
  };
}

function buildRadiagemModel(stage, createLeaderPair) {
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

  var labelDefs = [
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.14,
      offsetY: -46,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'device',
      el: stage.querySelector('[data-label-id="device"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      trackSurface: 'box',
      offsetY: 44,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'battery',
      el: stage.querySelector('[data-label-id="battery"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.18,
      offsetY: 36,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'probe',
      el: stage.querySelector('[data-label-id="probe"]'),
      anchor: new THREE.Object3D(),
      parent: sg2r,
      trackSurface: 'cylinder',
      offsetY: -22,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.set(0, 0.44, 0.27);
  radiagem.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, -0.32, 0.27);
  radiagem.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.set(0, -0.34, -0.30);
  radiagem.add(labelDefs[2].anchor);

  labelDefs[3].anchor.position.set(0, 0.85, 0.33);
  sg2r.add(labelDefs[3].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.22,
    defaultPitch: 0.12,
    getCameraZ: function (width) {
      return width < 420 ? 7.2 : 6.0;
    }
  };
}

export function initRadiagemViewer(options) {
  return initDevice3DViewer({
    stage: options.stage,
    resetBtn: options.resetBtn,
    labelsToggleBtn: options.labelsToggleBtn,
    buildModel: buildRadiagemModel
  });
}
