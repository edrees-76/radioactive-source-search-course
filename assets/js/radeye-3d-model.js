/* نموذج تعليمي توضيحي ثلاثي الأبعاد لجهاز RadEye PRD-ER مع الغطاء الواقي المطاطي
   (ليس نسخة طبق الأصل). الأبعاد التقريبية من دليل 03a ص8: 9.6 × 6.1 × 3.1 سم
   المقياس: 1 وحدة = 5 سم ← العرض 1.22، الارتفاع 1.92، السماكة 0.62 */
import * as THREE from '../vendor/three.module.min.js';

var BOOT_W = 1.22;
var BOOT_H = 1.92;
var BOOT_D = 0.62;
var FRONT_Z = BOOT_D / 2;          // الوجه الأمامي للإطار المطاطي
var FACE_Z = FRONT_Z - 0.045;      // اللوحة الصفراء غائرة قليلًا داخل الإطار

function roundedRectShape(hw, hh, r) {
  var s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

// حدود اللوحة الأمامية الصفراء: جوانب مستقيمة، قمة مقوّسة، وزوايا سفلية مستديرة (كما في الصورة)
var FACE_HW = 0.485;
var FACE_TOP_SIDE = 0.60;
var FACE_TOP_MID = 0.715;
var FACE_BOTTOM = -0.835;

function faceOutline(inset) {
  var hw = FACE_HW - inset;
  var b = FACE_BOTTOM + inset;
  var ts = FACE_TOP_SIDE - inset;
  var tm = FACE_TOP_MID - inset;
  var s = new THREE.Shape();
  s.moveTo(-hw + 0.2, b);
  s.lineTo(hw - 0.2, b);
  s.quadraticCurveTo(hw, b, hw, b + 0.2);
  s.lineTo(hw, ts - 0.06);
  s.quadraticCurveTo(hw, ts + 0.02, hw - 0.09, ts + 0.04);
  s.quadraticCurveTo(0, tm + 0.04, -hw + 0.09, ts + 0.04);
  s.quadraticCurveTo(-hw, ts + 0.02, -hw, ts - 0.06);
  s.lineTo(-hw, b + 0.2);
  s.quadraticCurveTo(-hw, b, -hw + 0.2, b);
  return s;
}

// خريطة UV مستوية من الصندوق المحيط (لتطابق إحداثيات اللوحة مع رسم الـ canvas)
function planarUV(geo, minX, maxX, minY, maxY) {
  var pos = geo.attributes.position;
  var uv = new Float32Array(pos.count * 2);
  for (var i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - minX) / (maxX - minX);
    uv[i * 2 + 1] = (pos.getY(i) - minY) / (maxY - minY);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/* ---------- رسومات الـ canvas ---------- */

var FX0 = -FACE_HW, FX1 = FACE_HW, FY0 = FACE_BOTTOM, FY1 = FACE_TOP_MID + 0.05;
var FCW = 600, FCH = Math.round(600 * (FY1 - FY0) / (FX1 - FX0));
function fx(x) { return (x - FX0) / (FX1 - FX0) * FCW; }
function fy(y) { return (FY1 - y) / (FY1 - FY0) * FCH; }

function createFaceTexture() {
  var c = document.createElement('canvas');
  c.width = FCW;
  c.height = FCH;
  var ctx = c.getContext('2d');
  var k = FCW / (FX1 - FX0);   // بكسل لكل وحدة

  // اللون الأصفر المميز مع تظليل خفيف
  var g = ctx.createLinearGradient(0, 0, 0, FCH);
  g.addColorStop(0, '#f1dc1e');
  g.addColorStop(0.55, '#ecd40f');
  g.addColorStop(1, '#dcc20c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FCW, FCH);

  ctx.textAlign = 'center';
  // Thermo SCIENTIFIC (أحمر وأبيض بحدّ داكن كما يظهر على الجهاز)
  ctx.fillStyle = '#d4261c';
  ctx.font = 'bold ' + Math.round(0.125 * k) + 'px Arial, Helvetica, sans-serif';
  ctx.fillText('Thermo', fx(0.07), fy(0.58));
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 4;
  ctx.font = 'bold ' + Math.round(0.052 * k) + 'px Arial, Helvetica, sans-serif';
  var sci = 'S C I E N T I F I C';
  ctx.strokeText(sci, fx(0.07), fy(0.528));
  ctx.fillText(sci, fx(0.07), fy(0.528));

  // إطار الشاشة الرمادي الداكن (يُرسم أيضًا كجسم بارز)
  ctx.fillStyle = '#3b3d40';
  roundRect(ctx, fx(-0.405), fy(0.50), 0.81 * k, 0.50 * k, 0.07 * k);
  ctx.fill();

  ctx.fillStyle = '#16181a';
  // RADEYE PRD-ER (RadEye بحروف صغيرة مائلة ثم PRD-ER كبير مائل)
  ctx.font = 'italic bold ' + Math.round(0.07 * k) + 'px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('RADEYE', fx(-0.06), fy(-0.07));
  ctx.textAlign = 'left';
  ctx.font = 'italic bold ' + Math.round(0.112 * k) + 'px Arial, Helvetica, sans-serif';
  ctx.fillText('PRD-ER', fx(-0.045), fy(-0.07));
  ctx.textAlign = 'center';
  ctx.font = 'italic ' + Math.round(0.056 * k) + 'px Arial, Helvetica, sans-serif';
  ctx.fillText('Personal Radiation Detector', fx(0.02), fy(-0.165));
  ctx.textAlign = 'right';
  ctx.fillText('Extended Range', fx(0.36), fy(-0.24));

  // تسميات الأزرار
  ctx.textAlign = 'center';
  ctx.font = 'bold ' + Math.round(0.058 * k) + 'px Arial, Helvetica, sans-serif';
  ctx.fillText('Menu', fx(-0.30), fy(-0.385));
  ctx.fillText('Info', fx(0), fy(-0.31));
  ctx.fillText('On', fx(0.06), fy(-0.775));
  // رمز المفتاح بجانب On
  ctx.strokeStyle = '#16181a';
  ctx.lineWidth = 0.011 * k;
  ctx.beginPath();
  ctx.arc(fx(-0.095), fy(-0.758), 0.018 * k, 0, Math.PI * 2);
  ctx.moveTo(fx(-0.077), fy(-0.758));
  ctx.lineTo(fx(0.0), fy(-0.758));
  ctx.lineTo(fx(0.0), fy(-0.778));
  ctx.moveTo(fx(-0.025), fy(-0.758));
  ctx.lineTo(fx(-0.025), fy(-0.775));
  ctx.stroke();
  // رمز مكبر الصوت فوق الزر الأيمن
  var sx = fx(0.27), sy = fy(-0.355), u = 0.01 * k;
  ctx.fillStyle = '#16181a';
  ctx.beginPath();
  ctx.moveTo(sx - 3 * u, sy - 1.5 * u);
  ctx.lineTo(sx - 1 * u, sy - 1.5 * u);
  ctx.lineTo(sx + 1.5 * u, sy - 4 * u);
  ctx.lineTo(sx + 1.5 * u, sy + 4 * u);
  ctx.lineTo(sx - 1 * u, sy + 1.5 * u);
  ctx.lineTo(sx - 3 * u, sy + 1.5 * u);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 0.7 * u;
  for (var a = 1; a <= 2; a++) {
    ctx.beginPath();
    ctx.arc(sx + 1.5 * u, sy, (1.6 + a * 1.4) * u, -0.8, 0.8);
    ctx.stroke();
  }

  // حلقات داكنة رقيقة حول الأزرار (التجاويف)
  ctx.fillStyle = 'rgba(40, 36, 10, 0.55)';
  [[-0.29, -0.535, 0.142], [0.29, -0.535, 0.142], [0, -0.43, 0.098], [0, -0.64, 0.098]].forEach(function (b) {
    ctx.beginPath();
    ctx.arc(fx(b[0]), fy(b[1]), b[2] * k, 0, Math.PI * 2);
    ctx.fill();
  });

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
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

function createScreenTexture() {
  // شاشة LCD أحادية اللون بإضاءة خلفية رمادية مزرقة — قراءة توضيحية محايدة
  var c = document.createElement('canvas');
  c.width = 480;
  c.height = 276;
  var ctx = c.getContext('2d');
  var g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#c9d9de');
  g.addColorStop(1, '#adc3ca');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  var ink = '#1f2a2e';
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  // البطارية وعلامة النبض أعلى اليسار
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 16, 40, 18);
  ctx.fillRect(58, 21, 4, 8);
  for (var b = 0; b < 3; b++) ctx.fillRect(22 + b * 11, 20, 8, 10);
  ctx.beginPath();
  ctx.moveTo(78, 22);
  ctx.bezierCurveTo(70, 12, 62, 24, 78, 34);
  ctx.bezierCurveTo(94, 24, 86, 12, 78, 22);
  ctx.fill();

  // القراءة الرئيسية
  ctx.textAlign = 'right';
  ctx.font = 'bold 96px Arial, Helvetica, sans-serif';
  ctx.fillText('0.12', 330, 150);
  ctx.textAlign = 'left';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('µSv/h', 338, 148);

  // الشريط النسبي 1..9 والعلامات
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.textAlign = 'center';
  var nums = ['1', '3', '5', '7', '9'];
  for (var i = 0; i < nums.length; i++) {
    var nx = 60 + i * 92;
    ctx.fillText(nums[i], nx, 204);
  }
  ctx.fillRect(18, 214, 444, 3);
  for (var t = 0; t <= 10; t++) ctx.fillRect(18 + t * 44.2, 206, 2, 10);
  ctx.beginPath();
  ctx.moveTo(56, 220);
  ctx.lineTo(46, 236);
  ctx.lineTo(66, 236);
  ctx.closePath();
  ctx.fill();
  // مربع شبكي صغير أسفل اليسار
  for (var r = 0; r < 3; r++) {
    for (var q = 0; q < 4; q++) ctx.fillRect(18 + q * 9, 240 + r * 9, 6, 6);
  }

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createRearLabelTexture() {
  var c = document.createElement('canvas');
  c.width = 180;
  c.height = 420;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#d9dee2';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#8b939b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#1f252a';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RadEye PRD-ER', 0, -30);
  ctx.font = '17px Arial, sans-serif';
  ctx.fillText('Thermo Scientific', 0, 6);
  // أسطر نصية صغيرة غير مقروءة (بيانات الملصق)
  ctx.fillStyle = '#7d868e';
  for (var i = 0; i < 3; i++) ctx.fillRect(-150 + i * 8, 22 + i * 14, 300 - i * 30, 5);
  ctx.restore();
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArrowButton(dir, radius, capMat, iconMat) {
  // زر دائري بلون كريمي، مقبّب قليلًا، وعليه سهم أسود
  var grp = new THREE.Group();
  var pts = [];
  var h = 0.045;
  pts.push(new THREE.Vector2(0, 0));
  pts.push(new THREE.Vector2(radius * 1.0, 0));
  pts.push(new THREE.Vector2(radius * 1.0, h * 0.55));
  for (var i = 0; i <= 6; i++) {
    var a = i / 6 * Math.PI / 2;
    pts.push(new THREE.Vector2(radius * (0.78 + 0.22 * Math.cos(a)) , h * 0.55 + h * 0.3 * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(radius * 0.45, h * 0.95));
  pts.push(new THREE.Vector2(0, h));
  var geo = new THREE.LatheGeometry(pts, 36);
  geo.rotateX(Math.PI / 2);
  grp.add(new THREE.Mesh(geo, capMat));

  var s = radius * 0.42;
  var tri = new THREE.Shape();
  tri.moveTo(s, 0);
  tri.lineTo(-s * 0.65, s * 0.78);
  tri.lineTo(-s * 0.65, -s * 0.78);
  tri.closePath();
  var triMesh = new THREE.Mesh(new THREE.ShapeGeometry(tri), iconMat);
  triMesh.position.z = h + 0.002;
  triMesh.rotation.z = dir;
  grp.add(triMesh);
  return grp;
}

function createRadeyeUnit() {
  var unit = new THREE.Group();

  var bootMat = new THREE.MeshStandardMaterial({ color: 0x2b2826, roughness: 0.86, metalness: 0.0 });
  var bootDarkMat = new THREE.MeshStandardMaterial({ color: 0x161514, roughness: 0.92, metalness: 0.0 });
  var housingMat = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, roughness: 0.55, metalness: 0.08 });
  var bezelMat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.5, metalness: 0.05 });
  var faceMat = new THREE.MeshStandardMaterial({ map: createFaceTexture(), roughness: 0.42, metalness: 0.0 });
  var screenTex = createScreenTexture();
  var screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    roughness: 0.6,
    metalness: 0.0,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTex,
    emissiveIntensity: 0.22
  });
  var glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.0,
    transparent: true,
    opacity: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false
  });
  var btnMat = new THREE.MeshStandardMaterial({ color: 0xe3ddc8, roughness: 0.5, metalness: 0.0 });
  var iconMat = new THREE.MeshBasicMaterial({ color: 0x141414 });
  var ledMat = new THREE.MeshPhysicalMaterial({
    color: 0xb9ab95,
    roughness: 0.15,
    metalness: 0.0,
    transmission: 0.0,
    transparent: true,
    opacity: 0.92,
    clearcoat: 1.0,
    emissive: new THREE.Color(0x4a3010),
    emissiveIntensity: 0.25
  });
  var metalMat = new THREE.MeshStandardMaterial({ color: 0xa8b0b6, roughness: 0.35, metalness: 0.8 });

  // 1) جسم الغطاء المطاطي: صندوق مستدير الحواف بالأبعاد الحقيقية
  var coreDepth = (FACE_Z - 0.03) - (-BOOT_D / 2) - 0.16;
  var coreGeo = new THREE.ExtrudeGeometry(roundedRectShape(BOOT_W / 2 - 0.08, BOOT_H / 2 - 0.08, 0.2), {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 6,
    curveSegments: 10
  });
  coreGeo.translate(0, 0, -BOOT_D / 2 + 0.08);
  unit.add(new THREE.Mesh(coreGeo, bootMat));

  // الإطار الأمامي المطاطي البارز (حلقة حول اللوحة الصفراء)
  var rimShape = roundedRectShape(BOOT_W / 2 - 0.05, BOOT_H / 2 - 0.05, 0.22);
  rimShape.holes.push(faceOutline(-0.035)); // يعوّض تمدد الحافة المشطوفة إلى داخل الفتحة
  var rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 14
  });
  rimGeo.translate(0, 0, FRONT_Z - 0.09 + 0.035);
  unit.add(new THREE.Mesh(rimGeo, bootMat));

  // قنوات طولية داكنة على جانبي الإطار الأمامي (كما في صورة الجهاز)
  [-1, 1].forEach(function (side) {
    var slotGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.018, 0.40, 0.017), {
      depth: 0.01, bevelEnabled: false, curveSegments: 6
    });
    var slot = new THREE.Mesh(slotGeo, bootDarkMat);
    slot.position.set(side * 0.548, 0.0, FRONT_Z - 0.003);
    unit.add(slot);
    // أضلاع جانبية بارزة على جانبي الغطاء
    var rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.9, 4, 10), bootMat);
    rib.position.set(side * (BOOT_W / 2 + 0.005), 0.0, 0.06);
    unit.add(rib);
    var rib2 = rib.clone();
    rib2.position.z = -0.10;
    unit.add(rib2);
  });

  // 2) اللوحة الأمامية الصفراء
  var faceGeo = new THREE.ShapeGeometry(faceOutline(0.004), 24);
  planarUV(faceGeo, FX0, FX1, FY0, FY1);
  var face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = FACE_Z;
  unit.add(face);
  // جدار داخلي داكن بين اللوحة والإطار
  var wallGeo = new THREE.ExtrudeGeometry(faceOutline(0.0), { depth: 0.05, bevelEnabled: false, curveSegments: 14 });
  wallGeo.translate(0, 0, FACE_Z - 0.051);
  unit.add(new THREE.Mesh(wallGeo, housingMat));

  // إطار الشاشة البارز والشاشة والزجاج
  var bezelGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.405, 0.25, 0.07), {
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2
  });
  var bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.set(0, 0.25, FACE_Z);
  unit.add(bezel);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.38), screenMat);
  screen.position.set(0, 0.25, FACE_Z + 0.0165);
  unit.add(screen);
  var glass = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.42), glassMat);
  glass.position.set(0, 0.25, FACE_Z + 0.019);
  unit.add(glass);

  // مصباح الإنذار (قبة شفافة أعلى يسار اللوحة، دليل 03a ص5)
  var led = new THREE.Mesh(new THREE.SphereGeometry(0.062, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), ledMat);
  led.rotation.x = Math.PI / 2;
  led.scale.set(1.0, 1.0, 0.75);
  led.position.set(-0.375, 0.655, FRONT_Z - 0.012);
  unit.add(led);

  // الأزرار الأربعة (يسار/يمين كبيران، أعلى/أسفل صغيران)
  [[Math.PI, -0.29, -0.535, 0.122], [0, 0.29, -0.535, 0.122], [Math.PI / 2, 0, -0.43, 0.082], [-Math.PI / 2, 0, -0.64, 0.082]]
    .forEach(function (b) {
      var btn = createArrowButton(b[0], b[3], btnMat, iconMat);
      btn.position.set(b[1], b[2], FACE_Z + 0.001);
      unit.add(btn);
    });

  // نتوء الزاوية العلوية اليسرى على الغطاء
  var tabGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.09, 0.03, 0.025), {
    depth: 0.2, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2
  });
  tabGeo.translate(0, 0, -0.1);
  var tab = new THREE.Mesh(tabGeo, bootDarkMat);
  tab.position.set(-0.40, 0.905, 0.06);
  tab.rotation.z = 0.5;
  unit.add(tab);

  // زر النمط على الحافة العلوية اليمنى (دليل 03a ص5)
  var modeBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.03, 20), bootDarkMat);
  modeBtn.position.set(0.30, BOOT_H / 2 + 0.005, 0.04);
  unit.add(modeBtn);

  // مقبس سماعة الأذن 2.5 ملم أسفل الجهاز (دليل 03a ص5)
  var jackGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.02, 18);
  var jack = new THREE.Mesh(jackGeo, bootDarkMat);
  jack.position.set(0, -BOOT_H / 2 - 0.003, 0.02);
  unit.add(jack);
  var jackHole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.022, 14), new THREE.MeshBasicMaterial({ color: 0x050505 }));
  jackHole.position.copy(jack.position);
  jackHole.position.y -= 0.002;
  unit.add(jackHole);

  // 3) الظهر (شكل تقريبي): ملصق البيانات، المشبك، غطاء البطارية (2× AAA)
  var backZ = -BOOT_D / 2;
  var rearPanelGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.43, 0.74, 0.14), {
    depth: 0.01, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2
  });
  var rearPanel = new THREE.Mesh(rearPanelGeo, housingMat);
  rearPanel.position.set(0, 0, backZ - 0.012);
  unit.add(rearPanel);

  var rearLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.46),
    new THREE.MeshStandardMaterial({ map: createRearLabelTexture(), roughness: 0.5 })
  );
  rearLabel.position.set(0.25, 0.28, backZ - 0.0255);
  rearLabel.rotation.y = Math.PI;
  unit.add(rearLabel);

  // مشبك الحزام الخلفي
  var clipGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.12, 0.30, 0.05), {
    depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3
  });
  var clip = new THREE.Mesh(clipGeo, bootDarkMat);
  clip.position.set(-0.05, 0.26, backZ - 0.085);
  unit.add(clip);
  var clipHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 16), bootMat);
  clipHinge.rotation.z = Math.PI / 2;
  clipHinge.position.set(-0.05, 0.50, backZ - 0.045);
  unit.add(clipHinge);

  // غطاء البطارية في النصف السفلي مع شق للفتح بالعملة
  var batGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.33, 0.22, 0.06), {
    depth: 0.01, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2
  });
  var bat = new THREE.Mesh(batGeo, bootMat);
  bat.position.set(0, -0.40, backZ - 0.04);
  unit.add(bat);
  var coin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.01), metalMat);
  coin.position.set(0, -0.54, backZ - 0.062);
  unit.add(coin);

  return unit;
}

export function buildRadeyeModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var radeye = createRadeyeUnit();
  assembly.add(radeye);

  var labelDefs = [
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: radeye,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.22,
      offsetY: -8,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'battery',
      el: stage.querySelector('[data-label-id="battery"]'),
      anchor: new THREE.Object3D(),
      parent: radeye,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.22,
      offsetY: 34,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.set(-0.22, 0.27, FACE_Z + 0.02);
  radeye.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, -0.40, -BOOT_D / 2 - 0.06);
  radeye.add(labelDefs[1].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.22,
    defaultPitch: 0.10
  };
}
