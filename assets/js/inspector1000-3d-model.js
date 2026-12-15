/* نموذج تعليمي توضيحي ثلاثي الأبعاد لجهاز InSpector 1000 (Canberra/Mirion) مع مجس يوديد الصوديوم المثبّت
   الشكل والنِّسب مأخوذة من صورة البطاقة ودليل الدورة (inspector-1000-guide.pdf ص 6 و12 و19):
   وجه بيج بحافة يمنى منحنية، مقبض داكن ثنائي اللون بلوحة أزرار رمادية، حزام يد، شاشة أفقية بإطار فاتح،
   مجس خلف الجانب الأيمن بغطاء أحمر، موصلات سفلية وكابل حلزوني. ما يظهر على الشاشة توضيحي محايد. */
import * as THREE from '../vendor/three.module.min.js';

var FRONT_Z = 0.25; // الوجه الأمامي البيج

function canvasTexture(c, aniso) {
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso || 4;
  return tex;
}

// شاشة توضيحية محايدة: طيف غاما عام وقراءة معدل عدّ
function createInspectorScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  var ctx = c.getContext('2d');
  var W = c.width;

  ctx.fillStyle = '#050706';
  ctx.fillRect(0, 0, W, c.height);

  ctx.fillStyle = '#d6dde2';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('50 cps', 12, 24);

  // طيف توضيحي باللون الأخضر (استمرارية متناقصة مع قمة كهروضوئية عامة)
  var x0 = 10, x1 = W - 10, base = 226, top = 34;
  ctx.beginPath();
  ctx.moveTo(x0, base);
  for (var x = x0; x <= x1; x += 2) {
    var t = (x - x0) / (x1 - x0);
    var cont = 0.10 + 0.55 * Math.exp(-t * 2.4) + 0.12 * Math.exp(-Math.pow((t - 0.20) / 0.06, 2));
    var edge = t < 0.47 ? 0.06 * (t / 0.47) : 0;
    var peak = 0.62 * Math.exp(-Math.pow((t - 0.55) / 0.022, 2));
    var n = ((Math.sin(x * 78.233) * 43758.5453) % 1) * 0.035;
    var v = Math.min(1, cont + edge + peak + n) * (t < 0.03 ? t / 0.03 : 1);
    ctx.lineTo(x, base - v * (base - top));
  }
  ctx.lineTo(x1, base);
  ctx.closePath();
  ctx.fillStyle = '#58bd3a';
  ctx.fill();

  ctx.strokeStyle = '#5e666e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 234);
  ctx.lineTo(W - 8, 234);
  ctx.stroke();

  // رمز الذرة
  ctx.strokeStyle = '#d8dee4';
  ctx.lineWidth = 2.5;
  [0.55, -0.55, Math.PI / 2].forEach(function (a) {
    ctx.beginPath();
    ctx.ellipse(52, 282, 26, 10, a, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(52, 282, 4, 0, Math.PI * 2);
  ctx.fill();

  // صندوق القراءة
  ctx.strokeStyle = '#e2e6ea';
  ctx.lineWidth = 3;
  ctx.strokeRect(112, 254, 350, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('42.71 cps', 287, 295);

  // شريط الحالة
  ctx.fillStyle = '#c8b43a';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Idle', 16, 362);
  ctx.fillStyle = '#d6c242';
  ctx.beginPath();
  ctx.moveTo(290, 346); ctx.lineTo(298, 346); ctx.lineTo(308, 338); ctx.lineTo(308, 366);
  ctx.lineTo(298, 358); ctx.lineTo(290, 358); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9fc4e8';
  ctx.beginPath();
  ctx.moveTo(326, 364); ctx.lineTo(337, 342); ctx.lineTo(348, 364); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d0d6dc';
  ctx.lineWidth = 2;
  ctx.strokeRect(362, 344, 46, 18);
  ctx.fillStyle = '#2f62c9';
  ctx.fillRect(365, 347, 40, 12);
  ctx.fillStyle = '#9aa8b8';
  ctx.beginPath();
  ctx.arc(434, 353, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#050706';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', 434, 358);

  return canvasTexture(c, 8);
}

// شعار الشركة كما يظهر على الجهاز: حرف A أحمر وكلمة CANBERRA
function createCanberraTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  var ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#c3242b';
  ctx.font = 'bold 58px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('A', 18, 62);
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('CANBERRA', 18, 104);
  return canvasTexture(c);
}

function createModelNameTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  var ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.textBaseline = 'alphabetic';
  var x = 8;
  var parts = [
    { t: 'I', f: 'bold 50px Georgia, serif', col: '#6e2a2e' },
    { t: 'N', f: 'bold 34px Georgia, serif', col: '#6e2a2e' },
    { t: 'S', f: 'bold 50px Georgia, serif', col: '#6e2a2e' },
    { t: 'PECTOR', f: 'bold 34px Georgia, serif', col: '#6e2a2e' },
    { t: ' 1000', f: 'italic bold 48px Arial, sans-serif', col: '#c3242b' }
  ];
  parts.forEach(function (p) {
    ctx.font = p.f;
    ctx.fillStyle = p.col;
    ctx.fillText(p.t, x, 66);
    x += ctx.measureText(p.t).width + 1;
  });
  return canvasTexture(c);
}

function createIconTexture(kind, bg, ring) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');
  var g = ctx.createRadialGradient(54, 50, 6, 64, 64, 64);
  g.addColorStop(0, bg[0]);
  g.addColorStop(1, bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  if (ring) {
    ctx.strokeStyle = ring;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#eef1f3';
  ctx.fillStyle = '#eef1f3';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  var s = 26;
  ctx.beginPath();
  if (kind === 'power') {
    ctx.arc(64, 68, 26, -Math.PI * 0.3, Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, 30);
    ctx.lineTo(64, 64);
    ctx.stroke();
  } else if (kind === 'home') {
    ctx.moveTo(36, 66); ctx.lineTo(64, 40); ctx.lineTo(92, 66);
    ctx.stroke();
    ctx.strokeRect(46, 64, 36, 26);
  } else if (kind) {
    var pts = {
      up: [[64, 64 - s], [64 + s, 64 + s * 0.6], [64 - s, 64 + s * 0.6]],
      down: [[64, 64 + s], [64 + s, 64 - s * 0.6], [64 - s, 64 - s * 0.6]],
      left: [[64 - s, 64], [64 + s * 0.6, 64 - s], [64 + s * 0.6, 64 + s]],
      right: [[64 + s, 64], [64 - s * 0.6, 64 - s], [64 - s * 0.6, 64 + s]]
    }[kind];
    ctx.lineWidth = 6;
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.stroke();
  }
  return canvasTexture(c);
}

function roundedRectShape(x0, y0, x1, y1, r) {
  var s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

function extrude(shape, zFront, depth, bevel, segs) {
  var geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segs || 3,
    curveSegments: 20
  });
  geo.translate(0, 0, zFront - depth + bevel);
  return geo;
}

// إضاءة تماس ساكنة على سطح الهيكل، من دون خرائط خارجية أو تمريرات رسم إضافية.
function shellFinish() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(130, 10, 340, 500);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#ddd9d1');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  ctx.shadowColor = '#433424a8';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#b6b0a7';
  ctx.beginPath();
  ctx.roundRect(192, 94, 192, 150, 14);
  ctx.fill();
  ctx.fillRect(0, 0, 162, 512);
  // حبيبات دقيقة ثابتة لتوضيح ملمس البلاستيك المطفي عند التكبير
  const pixels = ctx.getImageData(0, 0, 512, 512);
  let seed = 27;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const grain = (seed / 4294967296 - 0.5) * 10;
    for (let j = i; j < i + 3; j++) pixels.data[j] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  // هندسة البثق تستخدم موضعي X وY مباشرةً على الوجه الأمامي
  const tex = canvasTexture(c);
  tex.repeat.set(0.4, 0.4);
  tex.offset.set(0.5, 0.5);
  return tex;
}

function createInspectorUnit() {
  var unit = new THREE.Group();

  var beigeMat = new THREE.MeshStandardMaterial({ color: 0xf3ead9, roughness: 0.42, metalness: 0.04 });
  var gripDarkMat = new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.72, metalness: 0.05 });
  var gripGreyMat = new THREE.MeshStandardMaterial({ color: 0x606366, roughness: 0.75, metalness: 0.05 });
  var keypadMat = new THREE.MeshStandardMaterial({ color: 0x8b9295, roughness: 0.55, metalness: 0.06 });
  var frameMat = new THREE.MeshStandardMaterial({ color: 0xb9bbb8, roughness: 0.45, metalness: 0.08 });
  var blackMat = new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.6, metalness: 0.1 });
  var aluMat = new THREE.MeshStandardMaterial({ color: 0xcfd3d6, roughness: 0.37, metalness: 0.38 });
  var redCapMat = new THREE.MeshStandardMaterial({ color: 0xbb151a, roughness: 0.37, metalness: 0.02 });
  var strapMat = new THREE.MeshStandardMaterial({ color: 0x161719, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });

  // 1. الوجه البيج بحافته اليمنى المنتفخة وانحناءته السفلية
  var face = new THREE.Shape();
  face.moveTo(-0.52, 1.05);
  face.lineTo(0.60, 1.05);
  face.quadraticCurveTo(0.88, 1.05, 0.90, 0.78);
  face.quadraticCurveTo(0.96, 0.30, 0.90, -0.22);
  face.bezierCurveTo(0.86, -0.55, 0.64, -0.92, 0.30, -1.09);
  face.lineTo(-0.52, -1.09);
  face.closePath();
  const shell = beigeMat.clone();
  shell.map = shellFinish();
  const body = extrude(face, FRONT_Z, 0.50, 0.045);
  // تعيين إحداثيات موحّدة للظهر كي لا يتكرر ظل الشاشة عليه
  const uv = body.getAttribute('uv');
  const pos = body.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) < 0) uv.setXY(i, 0, 0);
  }
  unit.add(new THREE.Mesh(body, [shell, beigeMat]));

  // 2. المقبض الداكن (علوي أسود وسفلي رمادي) أعرض من الجسم ليشكّل مقبضًا خلفيًا
  var split = function (s, rev) {
    if (!rev) {
      s.quadraticCurveTo(-0.70, -0.16, -0.46, -0.72);
    } else {
      s.quadraticCurveTo(-0.70, -0.16, -0.955, -0.05);
    }
  };
  var gripUp = new THREE.Shape();
  gripUp.moveTo(-0.46, 1.06);
  gripUp.lineTo(-0.80, 1.05);
  gripUp.quadraticCurveTo(-0.97, 1.04, -0.975, 0.84);
  gripUp.lineTo(-0.955, -0.05);
  split(gripUp, false);
  gripUp.closePath();
  var gripLow = new THREE.Shape();
  gripLow.moveTo(-0.46, -0.72);
  split(gripLow, true);
  gripLow.quadraticCurveTo(-0.93, -0.50, -0.95, -0.86);
  gripLow.quadraticCurveTo(-0.95, -1.08, -0.76, -1.09);
  gripLow.lineTo(-0.46, -1.10);
  gripLow.closePath();
  unit.add(new THREE.Mesh(extrude(gripUp, FRONT_Z + 0.03, 0.66, 0.11, 5), gripDarkMat));
  unit.add(new THREE.Mesh(extrude(gripLow, FRONT_Z + 0.03, 0.66, 0.11, 5), gripGreyMat));

  // 3. لوحة الأزرار الرمادية المنحنية (دليل الدورة ص 6)
  var kp = new THREE.Shape();
  kp.moveTo(-0.62, 0.99);
  kp.lineTo(-0.47, 0.99);
  kp.quadraticCurveTo(-0.39, 0.40, -0.46, -0.42);
  kp.quadraticCurveTo(-0.49, -0.63, -0.60, -0.63);
  kp.quadraticCurveTo(-0.70, -0.62, -0.70, -0.45);
  kp.lineTo(-0.70, 0.91);
  kp.quadraticCurveTo(-0.70, 0.99, -0.62, 0.99);
  unit.add(new THREE.Mesh(extrude(kp, FRONT_Z + 0.06, 0.10, 0.015, 2), keypadMat));
  var kpFront = FRONT_Z + 0.06;

  var btnSideMat = new THREE.MeshStandardMaterial({ color: 0x6d7479, roughness: 0.5 });
  var greyBg = ['#8a9297', '#626a70'];
  [
    { x: -0.585, y: 0.865, r: 0.048, k: 'power', bg: greyBg, ring: '#b8c0c4' },
    { x: -0.560, y: 0.585, r: 0.084, k: null, bg: ['#7c8a84', '#5c6862'], ring: '#a9e2b4' },
    { x: -0.580, y: 0.41, r: 0.05, k: 'up', bg: greyBg, ring: '#b8c0c4' },
    { x: -0.643, y: 0.255, r: 0.05, k: 'left', bg: greyBg, ring: '#b8c0c4' },
    { x: -0.512, y: 0.255, r: 0.05, k: 'right', bg: greyBg, ring: '#b8c0c4' },
    { x: -0.580, y: 0.10, r: 0.05, k: 'down', bg: greyBg, ring: '#b8c0c4' },
    { x: -0.565, y: -0.12, r: 0.07, k: 'home', bg: greyBg, ring: '#b8c0c4' }
  ].forEach(function (b) {
    var side = new THREE.CylinderGeometry(b.r, b.r * 1.08, 0.022, 28, 1, true);
    side.rotateX(Math.PI / 2);
    var sm = new THREE.Mesh(side, btnSideMat);
    sm.position.set(b.x, b.y, kpFront + 0.011);
    unit.add(sm);
    var cap = new THREE.Mesh(
      new THREE.CircleGeometry(b.r, 28),
      new THREE.MeshStandardMaterial({ map: createIconTexture(b.k, b.bg, b.ring), roughness: 0.45 })
    );
    cap.position.set(b.x, b.y, kpFront + 0.022);
    unit.add(cap);
  });
  // مؤشر شحن البطارية الصغير
  var batLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.012), new THREE.MeshStandardMaterial({ color: 0x4d5559, roughness: 0.3 }));
  batLed.position.set(-0.585, 0.735, kpFront + 0.006);
  unit.add(batLed);

  // 4. الشاشة الأفقية بإطار رمادي فاتح مشطوف
  var frameOuter = roundedRectShape(-0.32, 0.08, 0.62, 0.81, 0.06);
  frameOuter.holes.push(roundedRectShape(-0.265, 0.135, 0.565, 0.755, 0.02));
  unit.add(new THREE.Mesh(extrude(frameOuter, FRONT_Z + 0.025, 0.06, 0.015, 2), frameMat));
  var screenBack = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.63), blackMat);
  screenBack.position.set(0.15, 0.445, FRONT_Z + 0.004);
  unit.add(screenBack);
  var screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.80, 0.60),
    new THREE.MeshStandardMaterial({
      color: 0x000000, emissive: 0xffffff, emissiveMap: createInspectorScreenTexture(),
      roughness: 0.12, metalness: 0
    })
  );
  screen.position.set(0.15, 0.445, FRONT_Z + 0.006);
  unit.add(screen);

  // 5. الشعار واسم الطراز
  var logo = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.15),
    new THREE.MeshStandardMaterial({ map: createCanberraTexture(), transparent: true, roughness: 0.5, depthWrite: false }));
  logo.position.set(0.66, 0.90, FRONT_Z + 0.046);
  unit.add(logo);
  var name = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.13),
    new THREE.MeshStandardMaterial({ map: createModelNameTexture(), transparent: true, roughness: 0.5, depthWrite: false }));
  name.position.set(0.31, -0.06, FRONT_Z + 0.046);
  unit.add(name);

  // 6. حزام اليد (شريط مسطّح) مع إبزيم
  var strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.93, 0.92, -0.04),
    new THREE.Vector3(-1.12, 0.80, -0.02),
    new THREE.Vector3(-1.27, 0.42, 0.0),
    new THREE.Vector3(-1.30, -0.08, 0.01),
    new THREE.Vector3(-1.22, -0.58, 0.0),
    new THREE.Vector3(-1.06, -0.90, -0.02),
    new THREE.Vector3(-0.92, -0.97, -0.04)
  ]);
  var strapShape = roundedRectShape(-0.009, -0.07, 0.009, 0.07, 0.004);
  var strapGeo = new THREE.ExtrudeGeometry(strapShape, { steps: 60, bevelEnabled: false, extrudePath: strapCurve });
  unit.add(new THREE.Mesh(strapGeo, strapMat));
  var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.15), new THREE.MeshStandardMaterial({ color: 0xc9cdd0, roughness: 0.4, metalness: 0.2 }));
  buckle.position.copy(strapCurve.getPoint(0.12));
  buckle.rotation.z = 0.45;
  unit.add(buckle);

  // 7. المجس: أنبوب ألمنيوم خلف الجانب الأيمن وغطاء أحمر علوي وموصل سفلي
  var probe = new THREE.Group();
  probe.position.set(0.66, 0, -0.16);
  var tubeProfile = [
    [0.0, -1.30], [0.045, -1.30], [0.045, -1.22], [0.062, -1.20], [0.062, -1.05], [0.12, -1.03],
    [0.19, -1.00], [0.205, -0.96], [0.205, 0.95], [0.0, 0.95]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  probe.add(new THREE.Mesh(new THREE.LatheGeometry(tubeProfile, 36), aluMat));
  var band = new THREE.Mesh(new THREE.CylinderGeometry(0.208, 0.208, 0.06, 36), new THREE.MeshStandardMaterial({ color: 0x8c9196, roughness: 0.4, metalness: 0.6 }));
  band.position.y = -0.90;
  probe.add(band);
  var boot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 16), blackMat);
  boot.position.y = -1.36;
  probe.add(boot);
  var capProfile = [
    [0.0, 0.0], [0.275, 0.0], [0.29, 0.03], [0.29, 0.62], [0.275, 0.68], [0.23, 0.70], [0.0, 0.70]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var cap = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 40), redCapMat);
  cap.position.y = 0.93;
  probe.add(cap);
  unit.add(probe);
  // حامل المجس على ظهر الجسم
  var mount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 0.08), gripDarkMat);
  mount.position.set(0.50, 0.15, -0.27);
  unit.add(mount);

  // 8. الموصل السفلي ومقبضا التثبيت الأسودان
  var conn = new THREE.Group();
  conn.position.set(-0.06, -1.09, 0.02);
  var cSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 20), aluMat);
  cSleeve.position.y = -0.07;
  conn.add(cSleeve);
  var cBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.12, 16), blackMat);
  cBoot.position.y = -0.19;
  conn.add(cBoot);
  unit.add(conn);
  var knobGeo = new THREE.SphereGeometry(0.065, 18, 12);
  knobGeo.scale(1, 1, 0.55);
  [-0.22, 0.10].forEach(function (kx) {
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 10), aluMat);
    stem.position.set(kx, -1.12, 0.04);
    unit.add(stem);
    var knob = new THREE.Mesh(knobGeo, blackMat);
    knob.position.set(kx, -1.19, 0.04);
    unit.add(knob);
  });

  // 9. الكابل الحلزوني بين الموصل السفلي وموصل المجس
  var basePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, -1.34, 0.02),
    new THREE.Vector3(-0.05, -1.62, 0.0),
    new THREE.Vector3(0.10, -1.86, -0.05),
    new THREE.Vector3(0.42, -1.86, -0.12),
    new THREE.Vector3(0.64, -1.62, -0.15),
    new THREE.Vector3(0.66, -1.40, -0.16)
  ]);
  var N = 700;
  var frames = basePath.computeFrenetFrames(N, false);
  var coilPts = [];
  for (var i = 0; i <= N; i++) {
    var t = i / N;
    var p = basePath.getPointAt(t);
    var env = Math.min(1, t / 0.06, (1 - t) / 0.06);
    var a = t * Math.PI * 2 * 30;
    var r = 0.042 * Math.max(0, env);
    p.addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r);
    coilPts.push(p);
  }
  var coil = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 900, 0.014, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.45, metalness: 0.1 })
  );
  unit.add(coil);

  // 10. الظهر (الشكل 102 من دليل Canberra): غطاء حجرة البطارية المغلق ببراغيه
  var backZ = FRONT_Z - 0.50;
  var cover = new THREE.Mesh(extrude(roundedRectShape(-0.36, -0.28, 0.40, 0.66, 0.05), backZ + 0.005, 0.03, 0.01, 2), beigeMat);
  unit.add(cover);
  var gasket = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.96, 0.01), blackMat);
  gasket.position.set(0.02, 0.19, backZ - 0.001);
  unit.add(gasket);
  var recess = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.012), new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.65 }));
  recess.position.set(0.02, 0.40, backZ - 0.03);
  unit.add(recess);
  var screwGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.014, 12);
  screwGeo.rotateX(Math.PI / 2);
  [[-0.30, 0.60], [0.02, 0.60], [0.34, 0.60], [-0.30, -0.22], [0.02, -0.22], [0.34, -0.22]].forEach(function (s) {
    var sc = new THREE.Mesh(screwGeo, aluMat);
    sc.position.set(s[0], s[1], backZ - 0.032);
    unit.add(sc);
  });

  return unit;
}

export function buildInspector1000Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var inspector = createInspectorUnit();
  assembly.add(inspector);

  // إحداثيات محلية ثابتة مع النموذج، وأوضاع مشاهدة مناسبة لكل جزء.
  const parts = [
    { id: 'screen', title: 'الشاشة', xyz: [0.49, 0.40, 0.26], yaw: -0.08,
      text: 'تعرض شاشة اللمس الطيف ومعدل العدّ. الرسم والقراءة هنا للتوضيح فقط.' },
    { id: 'keypad', title: 'لوحة الأزرار', xyz: [-0.62, 0.22, 0.34], yaw: 0.38,
      text: 'تقع أزرار الاتجاهات على المقبض، إلى يسار الشاشة عند النظر من الأمام.' },
    { id: 'probe', title: 'المجسّ', xyz: [0.74, 1.32, 0.12], yaw: -1.04,
      text: 'المجسّ هو الجزء الذي يرصد الإشعاع. يمتدّ خلف الجسم ويظهر غطاؤه الأحمر في الأعلى.' },
    { id: 'back-cover', title: 'الغطاء الخلفي', xyz: [0.02, 0.15, -0.29], yaw: -2.98,
      text: 'يغطي حجرة البطارية على ظهر الجهاز، ويظهر مغلقًا في هذا النموذج.' }
  ];
  const labelDefs = parts.map(function (part, i) {
    const anchor = new THREE.Object3D();
    anchor.position.set(...part.xyz);
    inspector.add(anchor);
    const rear = part.id === 'back-cover';
    return {
      id: part.id, part, anchor, parent: inspector,
      localNormal: new THREE.Vector3(0, 0, rear ? -1 : 1),
      minFacing: part.id === 'probe' ? 0.08 : 0.32,
      preferSide: i === 1 ? -1 : 1,
      offsetY: [18, 22, -16, 22][i],
      leader: createLeaderPair()
    };
  });

  return {
    assembly, labelDefs,
    fill: 0.98,
    defaultYaw: -0.35,
    defaultPitch: 0.14
  };
}
