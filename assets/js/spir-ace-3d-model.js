/* نموذج تعليمي مبسّط ثلاثي الأبعاد لجهاز SPIR-Ace لتحديد النظائر المشعة */
import * as THREE from '../vendor/three.module.min.js';

function createSpirAceScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 480;
  c.height = 640;
  var ctx = c.getContext('2d');

  // خلفية الشاشة الداكنة
  ctx.fillStyle = '#0d1014';
  ctx.fillRect(0, 0, c.width, c.height);

  // شريط الحالة العلوي (ساعة وبطارية)
  ctx.fillStyle = '#14181e';
  ctx.fillRect(0, 0, c.width, 28);
  ctx.fillStyle = '#9aa4b0';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('11:04', c.width - 14, 20);

  // شريط الإنذار الأحمر High Alarm (مطابق لصورة البطاقة ونشرة Mirion ص 3)
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(8, 32, c.width - 16, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('High Alarm G', c.width / 2, 65);

  // صندوق قراءتي الغاما G والنيوترون N
  ctx.fillStyle = '#181d24';
  ctx.fillRect(8, 82, c.width - 16, 110);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('G', 24, 130);
  ctx.fillText('N', 24, 178);

  ctx.font = 'bold 46px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('0.569', c.width - 74, 132);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('μSv/h', c.width - 18, 130);

  ctx.font = 'bold 38px monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('0.00', c.width - 74, 180);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('cps', c.width - 18, 180);

  // شريط التأكيد الرمادي
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(8, 196, c.width - 16, 30);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Evt #287 - Confirm Identification', c.width / 2, 217);

  // تبويبات Trend / Spectrum / Radar
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(8, 230, c.width - 16, 26);
  ctx.fillStyle = '#d1d5db';
  ctx.font = '14px Arial, sans-serif';
  ctx.fillText('Trend          Spectrum          Radar', c.width / 2, 248);

  // منطقة الرسم البياني الملون (أخضر / أصفر / أحمر)
  ctx.fillStyle = '#090c10';
  ctx.fillRect(8, 260, c.width - 16, 224);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('G counts : 750 cps', 20, 284);

  // خطوط الشبكة الأفقية
  ctx.strokeStyle = '#26303d';
  ctx.lineWidth = 1;
  [310, 355, 400, 445].forEach(function (y) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(c.width - 54, y);
    ctx.stroke();
  });

  // أعمدة المخطط المتصاعد (أخضر -> أصفر -> أحمر)
  var bars = [
    { h: 36, col: '#16a34a' }, { h: 38, col: '#16a34a' }, { h: 42, col: '#16a34a' },
    { h: 45, col: '#16a34a' }, { h: 52, col: '#16a34a' }, { h: 86, col: '#eab308' },
    { h: 108, col: '#eab308' }, { h: 122, col: '#eab308' }, { h: 130, col: '#eab308' },
    { h: 136, col: '#dc2626' }, { h: 140, col: '#dc2626' }, { h: 144, col: '#dc2626' },
    { h: 142, col: '#dc2626' }
  ];
  var bx = 24;
  var bw = 28;
  var baseY = 468;
  bars.forEach(function (b) {
    ctx.fillStyle = b.col;
    ctx.fillRect(bx, baseY - b.h, bw - 2, b.h);
    bx += bw;
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('10,000', c.width - 14, 314);
  ctx.fillText('1,000', c.width - 14, 360);
  ctx.fillText('100', c.width - 14, 406);
  ctx.fillText('10', c.width - 14, 452);

  // شريطا تحديد النظائر السفليان
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(8, 492, c.width - 16, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('IND', 20, 523);
  ctx.textAlign = 'center';
  ctx.fillText('Am-241', c.width / 2, 523);
  ctx.textAlign = 'right';
  ctx.fillText('10', c.width - 20, 523);

  ctx.fillStyle = '#4d7c0f';
  ctx.fillRect(8, 540, c.width - 16, 44);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('NORM', 20, 571);
  ctx.textAlign = 'center';
  ctx.fillText('Ra-226', c.width / 2, 571);
  ctx.textAlign = 'right';
  ctx.fillText('3', c.width - 20, 571);

  // شريط التنقل السفلي
  ctx.fillStyle = '#090c10';
  ctx.fillRect(8, 588, c.width - 16, 44);
  ctx.fillStyle = '#9ca3af';
  ctx.font = '15px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPIR-Ace', c.width / 2, 616);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSpineBrandingTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 768;
  var ctx = c.getContext('2d');

  ctx.clearRect(0, 0, c.width, c.height);

  // شعار MIRION العمودي أعلى الجانب الأيسر من الواجهة
  ctx.save();
  ctx.translate(116, 175);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#9ca3af';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIRION', 0, 10);
  ctx.restore();

  // اسم الجهاز SPIR-Ace عموديًا أسفل الشعار (مطابق لصورة البطاقة)
  ctx.save();
  ctx.translate(118, 495);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#7b828b';
  ctx.font = 'bold 50px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPIR-Ace', 0, 16);
  ctx.restore();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createButtonTexture(labelText, isPower) {
  var c = document.createElement('canvas');
  c.width = 160;
  c.height = 96;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#25292e';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#474e57';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  ctx.strokeStyle = '#cbd5e1';
  ctx.fillStyle = '#cbd5e1';
  ctx.lineWidth = 4;

  if (isPower) {
    ctx.beginPath();
    ctx.arc(c.width / 2, c.height / 2 + 3, 18, -Math.PI * 0.25, Math.PI * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c.width / 2, c.height / 2 - 22);
    ctx.lineTo(c.width / 2, c.height / 2 + 2);
    ctx.stroke();
  } else {
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labelText, c.width / 2, c.height / 2 + 11);
  }

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpirAceUnit() {
  var unit = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({
    color: 0x34383e,
    roughness: 0.62,
    metalness: 0.14
  });
  var bumperMat = new THREE.MeshStandardMaterial({
    color: 0x16181b,
    roughness: 0.80,
    metalness: 0.08
  });
  var seamMat = new THREE.MeshStandardMaterial({
    color: 0x111316,
    roughness: 0.85,
    metalness: 0.05
  });
  var capTopMat = new THREE.MeshStandardMaterial({
    color: 0xc2c7cc,
    roughness: 0.45,
    metalness: 0.12
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2aa,
    roughness: 0.35,
    metalness: 0.72
  });
  var bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0f1114,
    roughness: 0.40,
    metalness: 0.10
  });

  // القسم الأيمن الرئيسي الحامل للشاشة والأزرار (أبعاده مستندة إلى 206 × 153 × 57 مم)
  var mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 1.66, 0.42),
    bodyMat
  );
  mainBody.position.set(0.20, -0.06, 0);
  unit.add(mainBody);

  // العمود الأيسر الأسطواني/المقوّس الذي يضم أنبوب الكاشف (مطابق للقطة 004 و005 و007)
  var spineCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.285, 1.66, 28),
    bodyMat
  );
  spineCyl.position.set(-0.42, -0.06, 0);
  unit.add(spineCyl);

  // وصلة انتقالية ناعمة بين العمود الأيسر والقسم الأيمن
  var bridgeBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 1.64, 0.44),
    bodyMat
  );
  bridgeBody.position.set(-0.28, -0.06, 0);
  unit.add(bridgeBody);

  // حزوز طولية بارزة على الواجهة اليسرى (مطابقة لصورة البطاقة ولقطات 004/007)
  [-0.25, -0.21, -0.17, -0.13].forEach(function (rx) {
    var rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 1.50, 0.022),
      bodyMat
    );
    rib.position.set(rx, -0.06, 0.224);
    unit.add(rib);
  });

  // شعار MIRION ونص SPIR-Ace على الواجهة اليسرى
  var brandingMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 1.24),
    new THREE.MeshBasicMaterial({
      map: createSpineBrandingTexture(),
      transparent: true
    })
  );
  brandingMesh.position.set(-0.44, -0.06, 0.288);
  unit.add(brandingMesh);

  // خط الفاصل المحيطي بين نصفي الغلاف الأمامي والخلفي (مطابق للقطة 005)
  var topSeam = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.014, 0.014), seamMat);
  topSeam.position.set(0.20, 0.772, 0);
  unit.add(topSeam);

  var rightSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.65, 0.014), seamMat);
  rightSeam.position.set(0.732, -0.06, 0);
  unit.add(rightSeam);

  var bottomSeam = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.014, 0.014), seamMat);
  bottomSeam.position.set(0.20, -0.892, 0);
  unit.add(bottomSeam);

  // رأس الكاشف الأسطواني البارز أعلى اليسار (مطابق لصورة البطاقة ولقطات 005 و007)
  var headCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.265, 0.08, 32),
    bumperMat
  );
  headCollar.position.set(-0.42, 0.80, 0);
  unit.add(headCollar);

  var headBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.232, 0.242, 0.26, 32),
    bumperMat
  );
  headBody.position.set(-0.42, 0.96, 0);
  unit.add(headBody);

  // الغطاء العلوي الرمادي الفاتح لرأس الكاشف مع نقرة المنتصف (مطابق للقطة 005)
  var headTopPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.012, 32),
    capTopMat
  );
  headTopPlate.position.set(-0.42, 1.092, 0);
  unit.add(headTopPlate);

  var headDimple = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16),
    seamMat
  );
  headDimple.position.set(-0.42, 1.094, 0);
  unit.add(headDimple);

  // الواقيات المطاطية الأربع في الزوايا مع مسامير التثبيت (تلتف للأمام والخلف، مطابقة للقطات 004 و005 و007)
  var screwGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14);
  screwGeo.rotateX(Math.PI / 2);

  var cornerSpecs = [
    { x: -0.64, y: 0.68, w: 0.24, h: 0.24, d: 0.50, screwX: -0.66, screwY: 0.70, screwZ: 0.252 },
    { x: 0.65, y: 0.68, w: 0.22, h: 0.24, d: 0.48, screwX: 0.67, screwY: 0.70, screwZ: 0.242 },
    { x: -0.64, y: -0.80, w: 0.24, h: 0.24, d: 0.50, screwX: -0.66, screwY: -0.82, screwZ: 0.252 },
    { x: 0.65, y: -0.80, w: 0.22, h: 0.24, d: 0.48, screwX: 0.67, screwY: -0.82, screwZ: 0.242 }
  ];

  cornerSpecs.forEach(function (cs) {
    var bumper = new THREE.Mesh(new THREE.BoxGeometry(cs.w, cs.h, cs.d), bumperMat);
    bumper.position.set(cs.x, cs.y, 0);
    unit.add(bumper);

    var scFront = new THREE.Mesh(screwGeo, metalMat);
    scFront.position.set(cs.screwX, cs.screwY, cs.screwZ);
    unit.add(scFront);
  });

  // مسند حزام اليد على الحافة اليسرى (ظاهر في لقطة 004)
  var strapBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 1.24, 0.22),
    bumperMat
  );
  strapBar.position.set(-0.73, -0.06, 0);
  unit.add(strapBar);

  // الشاشة الملونة وإطارها (مطابقة لصورة البطاقة)
  var screenBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 1.12, 0.025),
    bezelMat
  );
  screenBezel.position.set(0.26, -0.25, 0.208);
  unit.add(screenBezel);

  var screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.02),
    new THREE.MeshBasicMaterial({ map: createSpirAceScreenTexture() })
  );
  screenMesh.position.set(0.26, -0.25, 0.223);
  unit.add(screenMesh);

  // فتحات السماعة/المنفذ الصوتي الأفقية أعلى يسار الأزرار (مطابقة لصورة البطاقة)
  [0.57, 0.48].forEach(function (sy) {
    var slot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.028, 0.018), seamMat);
    slot.position.set(-0.04, sy, 0.212);
    unit.add(slot);
  });

  // زرّا التحكم الفيزيائيان أعلى الشاشة (مطابقان لصورة البطاقة ولقطات 005/007)
  var btnPower = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.092, 0.032),
    new THREE.MeshStandardMaterial({
      map: createButtonTexture('', true),
      roughness: 0.45,
      metalness: 0.15
    })
  );
  btnPower.position.set(0.14, 0.59, 0.216);
  unit.add(btnPower);

  var btnAcq = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.092, 0.032),
    new THREE.MeshStandardMaterial({
      map: createButtonTexture('Acq', false),
      roughness: 0.45,
      metalness: 0.15
    })
  );
  btnAcq.position.set(0.14, 0.46, 0.216);
  unit.add(btnAcq);

  // مؤشرات LED الأربعة للإنذار والحالة يمين الزرّين (مطابقة لصورة البطاقة)
  var ledSpecs = [
    { x: 0.34, y: 0.59, color: 0xef4444, emissive: 0x991b1b }, // G أحمر
    { x: 0.50, y: 0.59, color: 0x22c55e, emissive: 0x15803d }, // OK أخضر
    { x: 0.34, y: 0.46, color: 0x3b82f6, emissive: 0x1d4ed8 }, // N أزرق
    { x: 0.50, y: 0.46, color: 0x4b5563, emissive: 0x111827 }  // GPS
  ];
  var ledGeo = new THREE.SphereGeometry(0.022, 14, 14);
  ledSpecs.forEach(function (ls) {
    var ledMat = new THREE.MeshStandardMaterial({
      color: ls.color,
      emissive: ls.emissive,
      emissiveIntensity: 0.65,
      roughness: 0.25
    });
    var led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(ls.x, ls.y, 0.216);
    unit.add(led);
  });

  // التنبيه: الظهر مبسّط لعدم توفر صورة خلفية واضحة للطراز المعروض
  // لذا يتبع الشكل الخارجي للجسم (العمود الأيسر + القسم الأيمن + الواقيات) دون تفاصيل غير موثّقة

  return unit;
}

export function buildSpirAceModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var spirAce = createSpirAceUnit();
  spirAce.position.set(0.02, -0.04, 0);
  assembly.add(spirAce);

  var labelDefs = [
    {
      id: 'detector',
      el: stage.querySelector('[data-label-id="detector"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: new THREE.Vector3(0, 0.45, 0.89),
      minFacing: 0.14,
      offsetY: -36,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'buttons',
      el: stage.querySelector('[data-label-id="buttons"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.20,
      offsetY: -54,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'leds',
      el: stage.querySelector('[data-label-id="leds"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.20,
      offsetY: -44,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.20,
      offsetY: 42,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'back-surface',
      el: stage.querySelector('[data-label-id="back-surface"]'),
      anchor: new THREE.Object3D(),
      parent: spirAce,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.25,
      offsetY: 16,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  // تثبيت نقاط الإشارة على الأجزاء الخارجية المحددة نفسها
  labelDefs[0].anchor.position.set(-0.42, 0.96, 0.22); // رأس الكاشف
  spirAce.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0.14, 0.52, 0.23);  // زرّا التحكم
  spirAce.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.set(0.42, 0.53, 0.23);  // مؤشرات الإنذار
  spirAce.add(labelDefs[2].anchor);

  labelDefs[3].anchor.position.set(0.26, -0.20, 0.23); // الشاشة
  spirAce.add(labelDefs[3].anchor);

  labelDefs[4].anchor.position.set(0.05, 0.02, -0.23); // السطح الخلفي المبسط
  spirAce.add(labelDefs[4].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.22,
    defaultPitch: 0.10,
    getCameraZ: function (width) {
      return width < 420 ? 5.6 : 4.5;
    }
  };
}
