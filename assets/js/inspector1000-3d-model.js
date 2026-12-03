/* نموذج تعليمي توضيحي ثلاثي الأبعاد لجهاز Inspector 1000 مع المجس المثبّت أعلاه */
import * as THREE from '../vendor/three.module.min.js';

function createInspectorScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  var ctx = c.getContext('2d');

  // خلفية الشاشة السوداء
  ctx.fillStyle = '#070908';
  ctx.fillRect(0, 0, c.width, c.height);

  // مقياس الجرعة/العدّ أعلى اليسار
  ctx.fillStyle = '#d6dde2';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('50 cps', 14, 26);

  // رسم بياني أخضر متدرج لمعدل العدّ (مطابق لصورة البطاقة ودليل الدورة ص 2)
  ctx.fillStyle = '#56b836';
  ctx.beginPath();
  ctx.moveTo(14, 224);
  var heights = [
    18, 22, 16, 26, 20, 18, 28, 22, 24, 19,
    25, 21, 30, 24, 146, 158, 152, 164, 154, 168,
    162, 156, 166, 160, 152, 164, 158, 148, 156, 150
  ];
  var startX = 14;
  var stepW = 484 / heights.length;
  for (var i = 0; i < heights.length; i++) {
    var x = startX + i * stepW;
    var y = 224 - heights[i];
    ctx.lineTo(x, y);
    ctx.lineTo(x + stepW, y);
  }
  ctx.lineTo(startX + heights.length * stepW, 224);
  ctx.closePath();
  ctx.fill();

  // شريط القاعدة السفلي للمعلومات
  ctx.strokeStyle = '#606870';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 232);
  ctx.lineTo(c.width - 10, 232);
  ctx.stroke();

  // رمز الذرة/المعلومات على اليسار
  ctx.strokeStyle = '#d8dee4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(54, 280, 26, 11, 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(54, 280, 26, 11, -0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(54, 280, 11, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('i', 54, 289);

  // مربع القراءة الرقمية الوسطي
  ctx.strokeStyle = '#e2e6ea';
  ctx.lineWidth = 3;
  ctx.strokeRect(116, 252, 344, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('42.71 cps', 288, 293);

  // شريط الحالة السفلي
  ctx.fillStyle = '#c8b43a';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Idle', 18, 360);

  // أيقونات الصوت والبطارية والمساعدة أسفل اليمين
  ctx.fillStyle = '#d6c242';
  ctx.fillRect(286, 344, 18, 16);
  ctx.fillStyle = '#6ea8dc';
  ctx.fillRect(322, 344, 20, 16);
  ctx.fillStyle = '#3366cc';
  ctx.fillRect(356, 344, 48, 16);
  ctx.fillStyle = '#9aa8b8';
  ctx.beginPath();
  ctx.arc(432, 352, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#070908';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', 432, 357);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFrontBrandingTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  var ctx = c.getContext('2d');

  ctx.clearRect(0, 0, c.width, c.height);

  // شعار CANBERRA الأحمر أعلى اليمين
  ctx.fillStyle = '#c2272d';
  ctx.beginPath();
  ctx.moveTo(356, 34);
  ctx.lineTo(372, 62);
  ctx.lineTo(340, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8d4cb';
  ctx.beginPath();
  ctx.arc(356, 56, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c2272d';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CANBERRA', 356, 82);

  // اسم الطراز أسفل الشاشة
  ctx.fillStyle = '#2b2e33';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('InSpector', 252, 356);

  ctx.fillStyle = '#c2272d';
  ctx.font = 'italic bold 30px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('1000', 262, 356);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createKeypadTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 768;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#5a6066';
  ctx.fillRect(0, 0, c.width, c.height);

  function drawCircleBtn(cx, cy, r, fill, ringColor, symbol) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = '#3c4146';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();

    if (ringColor) {
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (symbol === 'power') {
      ctx.strokeStyle = '#d6dce2';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.48, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.62);
      ctx.lineTo(cx, cy - r * 0.05);
      ctx.stroke();
    } else if (symbol === 'up' || symbol === 'down' || symbol === 'left' || symbol === 'right') {
      ctx.fillStyle = '#e2e6ea';
      ctx.beginPath();
      var s = r * 0.46;
      if (symbol === 'up') {
        ctx.moveTo(cx, cy - s);
        ctx.lineTo(cx + s, cy + s * 0.7);
        ctx.lineTo(cx - s, cy + s * 0.7);
      } else if (symbol === 'down') {
        ctx.moveTo(cx, cy + s);
        ctx.lineTo(cx + s, cy - s * 0.7);
        ctx.lineTo(cx - s, cy - s * 0.7);
      } else if (symbol === 'left') {
        ctx.moveTo(cx - s, cy);
        ctx.lineTo(cx + s * 0.7, cy - s);
        ctx.lineTo(cx + s * 0.7, cy + s);
      } else {
        ctx.moveTo(cx + s, cy);
        ctx.lineTo(cx - s * 0.7, cy - s);
        ctx.lineTo(cx - s * 0.7, cy + s);
      }
      ctx.closePath();
      ctx.fill();
    } else if (symbol === 'home') {
      ctx.strokeStyle = '#e2e6ea';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 2);
      ctx.lineTo(cx, cy - 13);
      ctx.lineTo(cx + 14, cy + 2);
      ctx.stroke();
      ctx.strokeRect(cx - 10, cy + 2, 20, 13);
    }
  }

  // 1. زر التشغيل/الإيقاف في الأعلى (دليل الدورة ص 6 و12)
  drawCircleBtn(118, 66, 22, '#6c737a', '#9aa2aa', 'power');

  // 2. مؤشر شحن البطارية أسفل زر التشغيل
  ctx.fillStyle = '#2d3237';
  ctx.fillRect(109, 114, 18, 28);
  ctx.fillStyle = '#8b949c';
  ctx.fillRect(114, 118, 8, 20);

  // 3. الزر الأخضر الدائري (إدخال/بدء/تخزين)
  drawCircleBtn(122, 198, 30, '#3a8c4a', '#9cd4a4', null);

  // 4-7. أزرار الأسهم الأربعة (أعلى، يسار، يمين، أسفل)
  drawCircleBtn(126, 294, 26, '#6e767e', '#b4bcc4', 'up');
  drawCircleBtn(78, 354, 26, '#6e767e', '#b4bcc4', 'left');
  drawCircleBtn(168, 354, 26, '#6e767e', '#b4bcc4', 'right');
  drawCircleBtn(126, 414, 26, '#6e767e', '#b4bcc4', 'down');

  // 8. زر الشاشة الرئيسية (المنزل) في الأسفل
  drawCircleBtn(136, 514, 30, '#6e767e', '#b4bcc4', 'home');

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createInspectorUnit() {
  var unit = new THREE.Group();

  var beigeMat = new THREE.MeshStandardMaterial({
    color: 0xd6d1c7,
    roughness: 0.42,
    metalness: 0.08
  });
  var gripMat = new THREE.MeshStandardMaterial({
    color: 0x33373c,
    roughness: 0.65,
    metalness: 0.08
  });
  var keypadBezelMat = new THREE.MeshStandardMaterial({
    color: 0x565c62,
    roughness: 0.52,
    metalness: 0.12
  });
  var darkDetailMat = new THREE.MeshStandardMaterial({
    color: 0x1d2024,
    roughness: 0.55,
    metalness: 0.15
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xc2c7cc,
    roughness: 0.34,
    metalness: 0.62
  });
  var redCapMat = new THREE.MeshStandardMaterial({
    color: 0xc82228,
    roughness: 0.42,
    metalness: 0.08
  });

  // 1. الهيكل الرئيسي البيج المائل بانحناءته المميزة على اليمين والأسفل
  var bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.24, 0.78);
  bodyShape.lineTo(0.48, 0.78);
  bodyShape.quadraticCurveTo(0.84, 0.78, 0.84, 0.28);
  bodyShape.quadraticCurveTo(0.84, -0.34, 0.24, -0.78);
  bodyShape.lineTo(-0.34, -0.78);
  bodyShape.quadraticCurveTo(-0.20, -0.10, -0.24, 0.78);

  var bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3
  });
  bodyGeo.translate(0, 0, -0.17);
  var bodyMesh = new THREE.Mesh(bodyGeo, beigeMat);
  unit.add(bodyMesh);

  // ملصق الشعار واسم الطراز على الواجهة البيج
  var brandMat = new THREE.MeshStandardMaterial({
    map: createFrontBrandingTexture(),
    transparent: true,
    roughness: 0.4,
    metalness: 0.05
  });
  var brandPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.04), brandMat);
  brandPlane.position.set(0.24, 0.20, 0.212);
  unit.add(brandPlane);

  // 2. المقبض الجانبي الداكن على اليسار + لوحة الأزرار المنحنية
  var gripShape = new THREE.Shape();
  gripShape.moveTo(-0.62, 0.75);
  gripShape.lineTo(-0.24, 0.78);
  gripShape.quadraticCurveTo(-0.20, -0.10, -0.34, -0.78);
  gripShape.lineTo(-0.60, -0.78);
  gripShape.quadraticCurveTo(-0.74, -0.74, -0.72, -0.44);
  gripShape.quadraticCurveTo(-0.64, -0.05, -0.72, 0.42);
  gripShape.quadraticCurveTo(-0.75, 0.70, -0.62, 0.75);

  var gripGeo = new THREE.ExtrudeGeometry(gripShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3
  });
  gripGeo.translate(0, 0, -0.16);
  var gripMesh = new THREE.Mesh(gripGeo, gripMat);
  unit.add(gripMesh);

  // لوحة الأزرار اليسرى (دليل الدورة ص 6 و12)
  var keypadShape = new THREE.Shape();
  keypadShape.moveTo(-0.48, 0.71);
  keypadShape.lineTo(-0.24, 0.74);
  keypadShape.quadraticCurveTo(-0.20, -0.05, -0.33, -0.62);
  keypadShape.lineTo(-0.52, -0.58);
  keypadShape.quadraticCurveTo(-0.46, 0.04, -0.48, 0.71);

  var keypadGeo = new THREE.ExtrudeGeometry(keypadShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  keypadGeo.translate(0, 0, 0.175);
  var keypadMesh = new THREE.Mesh(keypadGeo, keypadBezelMat);
  unit.add(keypadMesh);

  var keypadFaceMat = new THREE.MeshStandardMaterial({
    map: createKeypadTexture(),
    roughness: 0.45,
    metalness: 0.08
  });
  var keypadFace = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.06), keypadFaceMat);
  keypadFace.position.set(-0.36, 0.08, 0.220);
  keypadFace.rotation.z = -0.04;
  unit.add(keypadFace);

  // 3. الشاشة الملونة باللمس وإطارها الغائر
  var screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.028), darkDetailMat);
  screenBezel.position.set(0.21, 0.24, 0.202);
  unit.add(screenBezel);

  var screenMat = new THREE.MeshStandardMaterial({
    map: createInspectorScreenTexture(),
    roughness: 0.22,
    metalness: 0.05,
    emissive: new THREE.Color(0x0b160c),
    emissiveIntensity: 0.32
  });
  var screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), screenMat);
  screenMesh.position.set(0.21, 0.24, 0.218);
  unit.add(screenMesh);

  // 4. حزام المعصم المرن على الجانب الأيسر
  var strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.68, 0.58, 0.0),
    new THREE.Vector3(-0.98, 0.40, 0.05),
    new THREE.Vector3(-1.08, 0.02, 0.02),
    new THREE.Vector3(-0.96, -0.44, -0.04),
    new THREE.Vector3(-0.66, -0.68, 0.0)
  ]);
  var strapGeo = new THREE.TubeGeometry(strapCurve, 32, 0.028, 8, false);
  var strapMesh = new THREE.Mesh(strapGeo, darkDetailMat);
  unit.add(strapMesh);

  var strapRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 16), metalMat);
  strapRingTop.position.set(-0.69, 0.59, 0);
  strapRingTop.rotation.y = Math.PI / 2;
  unit.add(strapRingTop);

  // 5. المجس المثبّت أعلى يمين الجهاز (كاشف يوديد الصوديوم بالغطاء الأحمر)
  var probeGroup = new THREE.Group();
  probeGroup.position.set(0.69, 0.08, -0.02);

  // الأسطوانة المعدنية السفلية للمجس
  var probeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 1.44, 28),
    metalMat
  );
  probeTube.position.y = -0.14;
  probeGroup.add(probeTube);

  // الغطاء الأحمر الواقي أعلى المجس (مطابق لصورة البطاقة ودليل الدورة ص 2)
  var redCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.21, 0.62, 28),
    redCapMat
  );
  redCap.position.y = 0.84;
  probeGroup.add(redCap);

  var redCapTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.215, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    redCapMat
  );
  redCapTop.scale.set(1, 0.22, 1);
  redCapTop.position.y = 1.15;
  probeGroup.add(redCapTop);

  // موصل المجس السفلي
  var probeConn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.14, 18),
    metalMat
  );
  probeConn.position.y = -0.92;
  probeGroup.add(probeConn);

  unit.add(probeGroup);

  // 6. الموصلات السفلية والكابل الحلزوني الواصل بين الجهاز والمجس
  var unitConn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.12, 18),
    metalMat
  );
  unitConn.position.set(0.08, -0.83, 0);
  unit.add(unitConn);

  // أغطية الحماية المطاطية الصغيرة بجانب الموصل السفلي
  var cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 14), darkDetailMat);
  cap1.position.set(-0.06, -0.85, 0.02);
  unit.add(cap1);
  var cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 14), darkDetailMat);
  cap2.position.set(0.22, -0.85, 0.02);
  unit.add(cap2);

  // الكابل الحلزوني الأسود أسفل الجهاز
  var coilPoints = [];
  var coilSegs = 80;
  for (var s = 0; s <= coilSegs; s++) {
    var t = s / coilSegs;
    var bx = 0.08 + t * 0.61;
    var by = -0.88 - Math.sin(t * Math.PI) * 0.34;
    var bz = 0;
    // التفاف حلزوني في الجزء الأوسط من الكابل
    var envelope = Math.sin(t * Math.PI);
    var angle = t * Math.PI * 22;
    var r = 0.042 * envelope;
    coilPoints.push(new THREE.Vector3(
      bx,
      by + Math.cos(angle) * r,
      bz + Math.sin(angle) * r
    ));
  }
  var coilCurve = new THREE.CatmullRomCurve3(coilPoints);
  var coilGeo = new THREE.TubeGeometry(coilCurve, 120, 0.022, 8, false);
  var coilMesh = new THREE.Mesh(coilGeo, darkDetailMat);
  unit.add(coilMesh);

  // 7. الظهر (الشكل 102 من دليل Canberra ص 168 / المطبوعة 152): الغطاء الخلفي المغلق لحجرة البطارية
  // إطار/حافة فاصلة داكنة (تمثيل موضع الحشية المطاطية أسفل الغطاء المغلق)
  var gasketRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.60, 0.016),
    darkDetailMat
  );
  gasketRim.position.set(0.08, 0.22, -0.212);
  unit.add(gasketRim);

  // لوح الغطاء الخلفي المغلق بلون الهيكل مع التجويف الطولي الظاهر في الشكل 102
  var backCoverPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.56, 0.032),
    beigeMat
  );
  backCoverPlate.position.set(0.08, 0.22, -0.226);
  unit.add(backCoverPlate);

  // التجويف الطولي في الغطاء الخلفي (مطابق للشكل 102)
  var recessFrameMat = new THREE.MeshStandardMaterial({
    color: 0xa7a196,
    roughness: 0.58,
    metalness: 0.08
  });
  var recessInnerMat = new THREE.MeshStandardMaterial({
    color: 0x6f6b63,
    roughness: 0.68,
    metalness: 0.1
  });
  var recessOuter = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.12, 0.014),
    recessFrameMat
  );
  recessOuter.position.set(0.08, 0.30, -0.240);
  unit.add(recessOuter);

  var recessInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.075, 0.012),
    recessInnerMat
  );
  recessInner.position.set(0.08, 0.30, -0.244);
  unit.add(recessInner);

  // البراغي الستة للغطاء الخلفي بتوزيع 3 + 3 على الحافتين الطوليتين (وفق الشكل 102)
  var screwGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.018, 12);
  screwGeo.rotateX(Math.PI / 2);
  var coverScrews = [
    [-0.28, 0.44],
    [0.08, 0.44],
    [0.44, 0.44],
    [-0.28, 0.00],
    [0.08, 0.00],
    [0.44, 0.00]
  ];
  coverScrews.forEach(function (pos) {
    var sc = new THREE.Mesh(screwGeo, metalMat);
    sc.position.set(pos[0], pos[1], -0.246);
    unit.add(sc);
  });

  // قطعة تثبيت المجس على جانب المجس مع البراغي الثلاثة (وفق الخطوة 5 والشكل 102)
  var mountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.09), gripMat);
  mountPlate.position.set(0.65, 0.14, -0.18);
  unit.add(mountPlate);

  [-0.08, 0.14, 0.36].forEach(function (sy) {
    var mScrew = new THREE.Mesh(screwGeo, metalMat);
    mScrew.position.set(0.65, sy, -0.232);
    unit.add(mScrew);
  });

  // مثبتات حزام اليد الثلاثة على جانب المقبض (وفق الشكل 102)
  [-0.36, 0.04, 0.44].forEach(function (sy) {
    var hScrew = new THREE.Mesh(screwGeo, metalMat);
    hScrew.position.set(-0.50, sy, -0.205);
    unit.add(hScrew);
  });

  return unit;
}

export function buildInspector1000Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var inspector = createInspectorUnit();
  // توسيط التجميع عموديًا بحيث يظهر المجس والكابل بالكامل داخل الإطار
  inspector.position.set(-0.06, -0.05, 0);
  assembly.add(inspector);

  var labelDefs = [
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: inspector,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.22,
      offsetY: -76,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'back-cover',
      el: stage.querySelector('[data-label-id="back-cover"]'),
      anchor: new THREE.Object3D(),
      parent: inspector,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.22,
      offsetY: 64,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  // نقطة إشارة التسمية تنتهي على الشاشة من الأمام وعلى الغطاء الخلفي من الخلف
  labelDefs[0].anchor.position.set(0.18, 0.28, 0.22);
  inspector.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0.08, 0.18, -0.25);
  inspector.add(labelDefs[1].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.18,
    defaultPitch: 0.08,
    getCameraZ: function (width) {
      return width < 420 ? 6.2 : 5.0;
    }
  };
}
