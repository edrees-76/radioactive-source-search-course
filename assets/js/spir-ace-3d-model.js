/* نموذج تعليمي توضيحي ثلاثي الأبعاد لجهاز SPIR-Ace لتحديد النظائر المشعة (Mirion)
   الأبعاد تقريبية (≈ 206 × 153 × 57 مم، وحدة النموذج ≈ 100 مم) والشكل مستند إلى صورة البطاقة:
   عمود أيسر مقوّس يحمل أسطوانة الكاشف، حزوز طولية، لوح أيمن بالزرين والمؤشرات والشاشة،
   وواقيات مطاطية في الزوايا الأربع. ما يظهر على الشاشة قراءة وطيف توضيحيان محايدان. */
import * as THREE from '../vendor/three.module.min.js';

var BODY_X0 = -0.70;   // الحافة اليسرى (العمود المقوّس)
var BODY_X1 = 0.70;    // الحافة اليمنى
var BODY_ZH = 0.27;    // نصف السماكة
var BODY_YH = 0.85;    // نصف الارتفاع (دون رأس الكاشف)
var SPINE_X = BODY_X0 + BODY_ZH; // محور العمود المقوّس ورأس الكاشف

function canvasTexture(c, aniso) {
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso || 4;
  return tex;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// شاشة توضيحية محايدة: قراءة غاما/نيوترون وطيف خلفية عام (دون إنذارات أو إعدادات)
function createSpirAceScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 480;
  c.height = 656;
  var ctx = c.getContext('2d');
  var W = c.width;

  ctx.fillStyle = '#121820';
  ctx.fillRect(0, 0, W, c.height);

  // شريط الحالة
  ctx.fillStyle = '#1a1f26';
  ctx.fillRect(0, 0, W, 30);
  ctx.fillStyle = '#aab3bd';
  ctx.font = '16px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPIR-Ace', 12, 21);
  ctx.textAlign = 'right';
  ctx.fillText('10:24', W - 54, 21);
  ctx.strokeStyle = '#aab3bd';
  ctx.lineWidth = 2;
  ctx.strokeRect(W - 44, 9, 30, 14);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(W - 41, 12, 22, 8);
  ctx.fillStyle = '#aab3bd';
  ctx.fillRect(W - 13, 13, 3, 6);

  // شريط العنوان (محايد)
  ctx.fillStyle = '#3b4a5c';
  ctx.fillRect(8, 36, W - 16, 40);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Measurement', W / 2, 64);

  // قراءتا G و N
  ctx.fillStyle = '#141a21';
  ctx.fillRect(8, 82, W - 16, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('G', 22, 132);
  ctx.fillText('N', 22, 184);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Arial, sans-serif';
  ctx.fillText('0.12', W - 104, 136);
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('0.00', W - 104, 186);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = '#aab3bd';
  ctx.textAlign = 'left';
  ctx.fillText('µSv/h', W - 96, 132);
  ctx.fillText('cps', W - 96, 184);

  // شريط فاصل وتبويبات
  ctx.fillStyle = '#8b939c';
  ctx.fillRect(8, 206, W - 16, 30);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Spectrum  ·  Live 60 s', W / 2, 227);

  // منطقة الطيف
  var px = 20, py = 248, pw = W - 40, ph = 300;
  ctx.fillStyle = '#0c1219';
  ctx.fillRect(8, py - 6, W - 16, ph + 52);
  ctx.strokeStyle = '#26303d';
  ctx.lineWidth = 1;
  for (var g = 0; g <= 4; g++) {
    var gy = py + (ph * g) / 4;
    ctx.beginPath();
    ctx.moveTo(px, gy);
    ctx.lineTo(px + pw, gy);
    ctx.stroke();
  }
  for (var gx = 0; gx <= 3; gx++) {
    var xx = px + (pw * gx) / 3;
    ctx.beginPath();
    ctx.moveTo(xx, py);
    ctx.lineTo(xx, py + ph);
    ctx.stroke();
  }
  // طيف خلفية توضيحي: استمرارية متناقصة مع قمم عامة
  function spec(t) {
    var e = t * 3000;
    var cont = Math.exp(-e / 420) * 0.78 + Math.exp(-e / 1500) * 0.16 + 0.03;
    var bump = Math.exp(-Math.pow((e - 90) / 40, 2)) * 0.18;
    var p1 = Math.exp(-Math.pow((e - 610) / 28, 2)) * 0.22;
    var p2 = Math.exp(-Math.pow((e - 1460) / 40, 2)) * 0.16;
    var p3 = Math.exp(-Math.pow((e - 2610) / 55, 2)) * 0.07;
    var low = e < 30 ? e / 30 : 1;
    return Math.min(1, (cont + bump + p1 + p2 + p3) * low);
  }
  ctx.beginPath();
  ctx.moveTo(px, py + ph);
  for (var i = 0; i <= pw; i += 2) {
    var t = i / pw;
    var noise = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    var v = spec(t) * (1 + noise * 0.06);
    ctx.lineTo(px + i, py + ph - Math.max(0, v) * (ph - 10));
  }
  ctx.lineTo(px + pw, py + ph);
  ctx.closePath();
  var grad = ctx.createLinearGradient(0, py, 0, py + ph);
  grad.addColorStop(0, '#5fd0ff');
  grad.addColorStop(1, '#1590b0');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ['0', '1000', '2000', '3000 keV'].forEach(function (lbl, k) {
    ctx.fillText(lbl, Math.min(px + (pw * k) / 3, W - 46), py + ph + 20);
  });
  ctx.textAlign = 'left';
  ctx.fillText('counts', px + 4, py + 18);

  // شريط سفلي
  ctx.fillStyle = '#1a1f26';
  ctx.fillRect(0, c.height - 58, W, 58);
  ctx.fillStyle = '#d1d5db';
  ctx.font = '17px Arial, sans-serif';
  ctx.textAlign = 'center';
  ['Trend', 'Spectrum', 'Radar'].forEach(function (lbl, k) {
    var cx = W * (k + 0.5) / 3;
    if (k === 1) {
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 62, c.height - 48, 124, 38, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = '#9ca3af';
    }
    ctx.fillText(lbl, cx, c.height - 23);
  });

  return canvasTexture(c, 8);
}

// نص الجانب المقوّس: MIRION و SPIR-Ace عموديًا (كما في صورة البطاقة)
function createSpineBrandingTexture() {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 1024;
  var ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.save();
  ctx.translate(64, 300);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#a9afb6';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('M I R I O N', 0, 12);
  ctx.restore();

  ctx.save();
  ctx.translate(64, 700);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#6f757d';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPIR-Ace', 0, 22);
  ctx.restore();

  return canvasTexture(c);
}

function createButtonTexture(kind) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  var ctx = c.getContext('2d');
  var g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#3a3f45');
  g.addColorStop(1, '#25292e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#c4cad1';
  ctx.fillStyle = '#c4cad1';
  ctx.lineWidth = 5;
  if (kind === 'power') {
    ctx.beginPath();
    ctx.arc(64, 43, 17, -Math.PI * 0.28, Math.PI * 1.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, 20);
    ctx.lineTo(64, 42);
    ctx.stroke();
  } else {
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Acq', 64, 51);
  }
  return canvasTexture(c);
}

function createLedLabelTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  var ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#9aa1a9';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('G', 46, 42);
  ctx.fillText('N', 46, 106);
  ctx.fillText('GPS', 166, 106);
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

// مقطع أفقي (منظر علوي) بزاويتين يسريين نصف قطرهما rL ويمنيين rR، يُبثق رأسيًا بارتفاع h
function sectionGeometry(x0, x1, zh, rL, rR, h, bevel) {
  var b = bevel;
  var a0 = x0 + b, a1 = x1 - b, z = zh - b;
  var l = Math.min(rL, z) - b * 0.5, r = Math.max(rR - b, 0.004);
  var s = new THREE.Shape();
  s.moveTo(a0 + l, -z);
  s.lineTo(a1 - r, -z);
  s.quadraticCurveTo(a1, -z, a1, -z + r);
  s.lineTo(a1, z - r);
  s.quadraticCurveTo(a1, z, a1 - r, z);
  s.lineTo(a0 + l, z);
  s.absarc(a0 + l, z - l, l, Math.PI / 2, Math.PI, false);
  s.lineTo(a0, -z + l);
  s.absarc(a0 + l, -z + l, l, Math.PI, Math.PI * 1.5, false);
  var geo = new THREE.ExtrudeGeometry(s, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 18
  });
  geo.rotateX(-Math.PI / 2);         // (x, s, d) → (x, d, -s)
  geo.translate(0, -(h - 2 * b) / 2, 0);
  return geo;
}

function createSpirAceUnit() {
  var unit = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.68, metalness: 0.08 });
  var panelMat = new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 0.6, metalness: 0.08 });
  var rubberMat = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.86, metalness: 0.02 });
  var headMat = new THREE.MeshStandardMaterial({ color: 0x1c1e21, roughness: 0.55, metalness: 0.1 });
  var capTopMat = new THREE.MeshStandardMaterial({ color: 0x8d9298, roughness: 0.5, metalness: 0.1 });
  var slotMat = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.9, metalness: 0 });
  var metalMat = new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.35, metalness: 0.75 });
  var bezelMat = new THREE.MeshPhysicalMaterial({ color: 0x08090b, roughness: 0.18, metalness: 0.0, clearcoat: 0.8, clearcoatRoughness: 0.15 });

  var front = BODY_ZH;

  // 1. الهيكل: مقطع بعمود أيسر نصف دائري (يضم الكاشف) وزوايا يمنى صغيرة
  var body = new THREE.Mesh(
    sectionGeometry(BODY_X0, BODY_X1, BODY_ZH, BODY_ZH, 0.07, BODY_YH * 2, 0.035),
    bodyMat
  );
  unit.add(body);

  // 2. الحزوز الطولية على الجزء الأمامي من العمود المقوّس
  var ribGeo = new THREE.CylinderGeometry(0.013, 0.013, 1.32, 8);
  var ribAngles = [-0.62, -0.46, -0.30, -0.14];
  ribAngles.forEach(function (th) {
    var rib = new THREE.Mesh(ribGeo, bodyMat);
    rib.position.set(SPINE_X + Math.sin(th) * (BODY_ZH - 0.004), -0.02, Math.cos(th) * (BODY_ZH - 0.004));
    unit.add(rib);
  });
  [-0.40, -0.345].forEach(function (rx) {
    var rib = new THREE.Mesh(ribGeo, bodyMat);
    rib.position.set(rx, -0.02, front - 0.003);
    unit.add(rib);
  });

  // 3. نص MIRION و SPIR-Ace على سطح العمود المقوّس (المواجه للأمام-اليسار)
  var brand = new THREE.Mesh(
    new THREE.CylinderGeometry(BODY_ZH + 0.002, BODY_ZH + 0.002, 1.30, 16, 1, true, -1.38, 0.58),
    new THREE.MeshStandardMaterial({
      map: createSpineBrandingTexture(), transparent: true, roughness: 0.7, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2
    })
  );
  brand.position.set(SPINE_X, -0.06, 0);
  unit.add(brand);

  // 4. اللوح الأيمن البارز قليلًا (الأزرار والمؤشرات والشاشة)
  var panelGeo = new THREE.ExtrudeGeometry(roundedRectShape(-0.27, -0.80, 0.60, 0.80, 0.05), {
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6
  });
  var panel = new THREE.Mesh(panelGeo, panelMat);
  panel.position.z = front - 0.006;
  unit.add(panel);
  var panelFront = front + 0.012;

  // فتحتا السماعة يسار الزرين
  [0.71, 0.60].forEach(function (sy) {
    var slot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.01), slotMat);
    slot.position.set(-0.19, sy, panelFront + 0.001);
    unit.add(slot);
  });

  // 5. زرّا التحكم المطاطيان
  var btnGeo = new THREE.ExtrudeGeometry(roundedRectShape(-0.085, -0.052, 0.085, 0.052, 0.02), {
    depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 4
  });
  var btnSideMat = new THREE.MeshStandardMaterial({ color: 0x24282d, roughness: 0.7 });
  [{ y: 0.705, kind: 'power' }, { y: 0.575, kind: 'acq' }].forEach(function (b) {
    var btn = new THREE.Mesh(btnGeo, btnSideMat);
    btn.position.set(-0.04, b.y, panelFront - 0.004);
    unit.add(btn);
    var face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.098),
      new THREE.MeshStandardMaterial({ map: createButtonTexture(b.kind), roughness: 0.6 })
    );
    face.position.set(-0.04, b.y, panelFront + 0.0245);
    unit.add(face);
  });

  // 6. مؤشرات LED (أحمر/أخضر في الصف العلوي، أزرق ومؤشر GPS في الصف السفلي)
  var ledGeo = new THREE.SphereGeometry(0.019, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  ledGeo.rotateX(Math.PI / 2);
  [
    { x: 0.12, y: 0.71, c: 0xef4444, e: 0x7f1d1d },
    { x: 0.30, y: 0.71, c: 0x22c55e, e: 0x14532d },
    { x: 0.12, y: 0.585, c: 0x3b82f6, e: 0x1e3a8a },
    { x: 0.30, y: 0.585, c: 0x5b6169, e: 0x000000 }
  ].forEach(function (l) {
    var led = new THREE.Mesh(ledGeo, new THREE.MeshStandardMaterial({
      color: l.c, emissive: l.e, emissiveIntensity: 0.9, roughness: 0.2
    }));
    led.position.set(l.x, l.y, panelFront);
    unit.add(led);
  });
  var ledLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.18),
    new THREE.MeshBasicMaterial({ map: createLedLabelTexture(), transparent: true, depthWrite: false })
  );
  ledLbl.position.set(0.20, 0.645, panelFront + 0.001);
  unit.add(ledLbl);

  // 7. الشاشة: إطار أسود لامع غائر قليلًا مع زجاج يعكس الضوء
  var bezelGeo = new THREE.ExtrudeGeometry(roundedRectShape(-0.205, -0.765, 0.555, 0.43, 0.035), {
    depth: 0.004, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 1, curveSegments: 4
  });
  var bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.z = panelFront - 0.002;
  unit.add(bezel);
  var screenTex = createSpirAceScreenTexture();
  var screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.875),
    new THREE.MeshStandardMaterial({
      color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex,
      roughness: 0.12, metalness: 0.0
    })
  );
  screen.position.set(0.175, -0.175, panelFront + 0.0075);
  unit.add(screen);

  // 8. رأس الكاشف الأسطواني فوق العمود الأيسر (نفس المحور)
  var top = BODY_YH;
  var headProfile = [
    [0.0, 0.0], [0.262, 0.0], [0.262, 0.04], [0.274, 0.05], [0.274, 0.15], [0.262, 0.16],
    [0.262, 0.175], [0.286, 0.185], [0.286, 0.34], [0.278, 0.355], [0.238, 0.358],
    [0.228, 0.348], [0.0, 0.348]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var head = new THREE.Mesh(new THREE.LatheGeometry(headProfile, 40), headMat);
  head.position.set(SPINE_X, top - 0.02, 0);
  unit.add(head);
  var headTop = new THREE.Mesh(new THREE.CircleGeometry(0.226, 36), capTopMat);
  headTop.rotation.x = -Math.PI / 2;
  headTop.position.set(SPINE_X, top - 0.02 + 0.349, 0);
  unit.add(headTop);

  // 9. الواقيات المطاطية في الزوايا الأربع (تلتف حول الأمام والخلف والجوانب)
  var bumperL = sectionGeometry(BODY_X0 - 0.035, -0.36, BODY_ZH + 0.035, BODY_ZH + 0.035, 0.03, 0.24, 0.03);
  var bumperR = sectionGeometry(0.50, BODY_X1 + 0.035, BODY_ZH + 0.035, 0.03, 0.08, 0.24, 0.03);
  var screwGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.012, 14);
  screwGeo.rotateX(Math.PI / 2);
  var screwHeadGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.014, 6);
  screwHeadGeo.rotateX(Math.PI / 2);
  [
    { g: bumperL, y: top - 0.10, sx: -0.43 },
    { g: bumperL, y: -top + 0.09, sx: -0.43 },
    { g: bumperR, y: top - 0.09, sx: 0.635 },
    { g: bumperR, y: -top + 0.09, sx: 0.635 }
  ].forEach(function (b) {
    var bm = new THREE.Mesh(b.g, rubberMat);
    bm.position.y = b.y;
    unit.add(bm);
    var sc = new THREE.Mesh(screwGeo, metalMat);
    sc.position.set(b.sx, b.y + (b.y > 0 ? 0.03 : -0.03), BODY_ZH + 0.036);
    unit.add(sc);
    var scBack = sc.clone();
    scBack.position.z = -BODY_ZH - 0.036;
    unit.add(scBack);
  });

  // 10. فتحتا تثبيت حزام اليد على الجانب الأيسر
  [0.30, -0.42].forEach(function (sy) {
    var s = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.20, 0.07), slotMat);
    s.position.set(BODY_X0 - 0.001, sy, 0);
    unit.add(s);
  });

  // 11. غطاء منفذ صغير أسفل الجهاز
  var port = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.12), rubberMat);
  port.position.set(0.12, -top - 0.005, 0);
  unit.add(port);

  // 12. الظهر: لوح مسطّح مبسّط (لا توجد صورة خلفية موثّقة للطراز)
  var backPlate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(-0.30, -0.62, 0.52, 0.62, 0.06), {
      depth: 0.006, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.01, bevelSegments: 2, curveSegments: 6
    }),
    panelMat
  );
  backPlate.rotation.y = Math.PI;
  backPlate.position.set(0.22, 0, -BODY_ZH + 0.004);
  unit.add(backPlate);

  return unit;
}

export function buildSpirAceModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var spirAce = createSpirAceUnit();
  assembly.add(spirAce);

  function def(id, normal, minFacing, offsetY, side) {
    return {
      id: id,
      el: stage.querySelector('[data-label-id="' + id + '"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: normal,
      minFacing: minFacing,
      offsetY: offsetY,
      preferSide: side,
      leader: createLeaderPair()
    };
  }

  var labelDefs = [
    def('detector', new THREE.Vector3(0, 0.45, 0.89), 0.14, -36, -1),
    def('buttons', new THREE.Vector3(0, 0, 1), 0.2, -54, -1),
    def('leds', new THREE.Vector3(0, 0, 1), 0.2, -44, 1),
    def('screen', new THREE.Vector3(0, 0, 1), 0.2, 42, 1),
    def('back-surface', new THREE.Vector3(0, 0, -1), 0.25, 16, 1)
  ];

  labelDefs[0].anchor.position.set(SPINE_X, BODY_YH + 0.22, 0.29); // رأس الكاشف
  labelDefs[1].anchor.position.set(-0.04, 0.64, 0.31);              // زرّا التحكم
  labelDefs[2].anchor.position.set(0.21, 0.65, 0.29);               // مؤشرات LED
  labelDefs[3].anchor.position.set(0.175, -0.12, 0.30);             // الشاشة
  labelDefs[4].anchor.position.set(0.10, 0.0, -0.285);              // الظهر المبسّط
  labelDefs.forEach(function (d) { spirAce.add(d.anchor); });

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: 0.55,
    defaultPitch: 0.18
  };
}
