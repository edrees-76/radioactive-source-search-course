/* نموذج تعليمي مبسّط ثلاثي الأبعاد لحقيبة الظهر PackEye FHT1377 */
import * as THREE from '../vendor/three.module.min.js';

function createIndicatorFaceTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 200;
  var ctx = c.getContext('2d');

  // خلفية واجهة وحدة المؤشر الداكنة (دليل 03c ص10 ونشرة Thermo ص3)
  ctx.fillStyle = '#181b1f';
  ctx.fillRect(0, 0, c.width, c.height);

  // إطار داخلي خفيف
  ctx.strokeStyle = '#383e46';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  // شعار Thermo الأحمر أعلى اليسار
  ctx.fillStyle = '#c82824';
  ctx.fillRect(16, 14, 118, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thermo', 75, 36);

  // طراز الجهاز أعلى اليمين
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FHT 1377', c.width - 18, 34);

  // رمز السماعة ومؤشر الصرير الأخضر
  ctx.fillStyle = '#2ecc71';
  ctx.beginPath();
  ctx.arc(38, 66, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(38, 96, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181b1f';
  ctx.fillRect(29, 91, 7, 10);
  ctx.beginPath();
  ctx.moveTo(36, 91);
  ctx.lineTo(44, 85);
  ctx.lineTo(44, 107);
  ctx.lineTo(36, 101);
  ctx.closePath();
  ctx.fill();

  // زر الطاقة الأزرق أسفل اليسار
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.arc(38, 148, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(38, 148, 10, -Math.PI * 0.3, Math.PI * 1.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(38, 134);
  ctx.lineTo(38, 147);
  ctx.stroke();

  // رمز γ وشريط مستوى إشعاع غاما (10 مصابيح برتقالية)
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText('γ', 88, 98);

  for (var i = 0; i < 10; i++) {
    ctx.fillStyle = i < 2 ? '#f59e0b' : '#4b3b1e';
    ctx.beginPath();
    ctx.arc(114 + i * 19, 91, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // رمز n وشريط مستوى إشعاع النيوترون (10 مصابيح زرقاء)
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('n', 88, 154);

  for (var j = 0; j < 10; j++) {
    ctx.fillStyle = j === 0 ? '#3b82f6' : '#1e2c42';
    ctx.beginPath();
    ctx.arc(114 + j * 19, 147, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // مؤشرات art / nat / fail
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('art', 326, 70);
  ctx.fillText('nat', 354, 70);
  ctx.fillText('fail', 339, 132);

  // art (أحمر مطفأ نسبيًا)
  ctx.fillStyle = '#5c1a1a';
  ctx.beginPath();
  ctx.arc(326, 91, 7, 0, Math.PI * 2);
  ctx.fill();

  // nat (أخضر مضيء للدلالة على الجاهزية)
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(354, 91, 7, 0, Math.PI * 2);
  ctx.fill();

  // fail (أصفر مطفأ)
  ctx.fillStyle = '#5c4d14';
  ctx.beginPath();
  ctx.arc(339, 147, 7, 0, Math.PI * 2);
  ctx.fill();

  // زرّا الإقرار ack (العلوي γ والسفلي n)
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText('ack', 394, 122);

  ctx.fillStyle = '#d1d5db';
  ctx.beginPath();
  ctx.arc(394, 91, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181b1f';
  ctx.font = 'bold 20px serif';
  ctx.fillText('γ', 394, 97);

  ctx.fillStyle = '#d1d5db';
  ctx.beginPath();
  ctx.arc(394, 147, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181b1f';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('n', 394, 153);

  // منفذ الصوت الدائري ومؤشر البطارية على اليمين
  ctx.fillStyle = '#2d3239';
  ctx.beginPath();
  ctx.arc(452, 90, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // أيقونة البطارية
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(438, 134, 28, 18);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(444, 130, 5, 4);
  ctx.fillRect(455, 130, 5, 4);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTopCapTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#334652';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPEED LITE', c.width / 2, 54);
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = '#d4a024';
  ctx.fillText('30 / 650', c.width / 2, 82);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMeshPocketTexture() {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#585c58';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#343734';
  ctx.lineWidth = 2;
  for (var i = 0; i <= 128; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

export function buildPackeyeModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var packGroup = new THREE.Group();
  packGroup.position.set(0.18, 0.04, 0);
  assembly.add(packGroup);

  var darkFabricMat = new THREE.MeshStandardMaterial({ color: 0x424642, roughness: 0.85, metalness: 0.04 });
  var backSimplifiedMat = new THREE.MeshStandardMaterial({ color: 0x353939, roughness: 0.88, metalness: 0.03 });
  var lightPanelMat = new THREE.MeshStandardMaterial({ color: 0xc2beb2, roughness: 0.82, metalness: 0.03 });
  var topCapMat = new THREE.MeshStandardMaterial({
    map: createTopCapTexture(),
    roughness: 0.78,
    metalness: 0.05
  });
  var topBlueMat = new THREE.MeshStandardMaterial({ color: 0x334652, roughness: 0.8, metalness: 0.05 });
  var yellowPipingMat = new THREE.MeshStandardMaterial({ color: 0xd4a024, roughness: 0.65, metalness: 0.05 });
  var meshMat = new THREE.MeshStandardMaterial({
    map: createMeshPocketTexture(),
    roughness: 0.9,
    metalness: 0.04
  });
  var strapMat = new THREE.MeshStandardMaterial({ color: 0x8f9290, roughness: 0.78, metalness: 0.05 });
  var buckleMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.55, metalness: 0.12 });
  var metalMat = new THREE.MeshStandardMaterial({ color: 0xc4c9ce, roughness: 0.35, metalness: 0.75 });
  var cableMat = new THREE.MeshStandardMaterial({ color: 0xd0d4d8, roughness: 0.52, metalness: 0.08 });

  // جسم الحقيبة الرئيسي (شكل مستدق قليلًا عند الأعلى والأسفل كما في صورة البطاقة)
  var mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.88, 0.74), darkFabricMat);
  mainBody.position.set(0, -0.04, 0);
  packGroup.add(mainBody);

  // الجوانب العلوية الفاتحة (بيج/رمادي فاتح)
  [-1, 1].forEach(function (side) {
    var upperSide = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.76, 0.54), lightPanelMat);
    upperSide.position.set(side * 0.44, 0.36, 0.11);
    upperSide.rotation.z = side * 0.11;
    packGroup.add(upperSide);

    // جيوب الشبكة الجانبية السفلية
    var pocket = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.68, 0.48), meshMat);
    pocket.position.set(side * 0.46, -0.44, 0.10);
    pocket.rotation.z = side * -0.06;
    packGroup.add(pocket);
  });

  // اللوحة الأمامية الوسطى الداكنة
  var frontCenter = new THREE.Mesh(new THREE.BoxGeometry(0.60, 1.54, 0.14), darkFabricMat);
  frontCenter.position.set(0, -0.08, 0.35);
  packGroup.add(frontCenter);

  // الخطوط الصفراء الجانبية المميزة على الواجهة الأمامية
  [-1, 1].forEach(function (side) {
    var piping = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.48, 10), yellowPipingMat);
    piping.position.set(side * 0.31, -0.06, 0.41);
    piping.rotation.z = side * -0.10;
    packGroup.add(piping);
  });

  // الغطاء العلوي الأزرق الداكن + شريط القمة الفاتح
  var topCap = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.24, 0.68), topBlueMat);
  topCap.position.set(0, 0.94, 0.02);
  packGroup.add(topCap);

  var topLabelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.34), topCapMat);
  topLabelPlane.position.set(0, 1.065, 0.08);
  topLabelPlane.rotation.x = -Math.PI / 2;
  packGroup.add(topLabelPlane);

  var topBand = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 0.62), lightPanelMat);
  topBand.position.set(0, 0.80, 0.07);
  packGroup.add(topBand);

  // الشعار البيضاوي السفلي على الواجهة
  var patch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 20), new THREE.MeshStandardMaterial({ color: 0x4f4b48, roughness: 0.8 }));
  patch.rotation.x = Math.PI / 2;
  patch.scale.set(1.25, 1, 0.58);
  patch.position.set(0, -0.56, 0.43);
  packGroup.add(patch);

  // فتحة خروج الكابل المعدنية أسفل يسار الواجهة (كما في packeye.jpg)
  var grommet = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.012, 10, 20), metalMat);
  grommet.position.set(-0.34, -0.52, 0.43);
  packGroup.add(grommet);

  // الحزام الرأسي الأوسط مع المشبك الأسود
  var centerStrap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.18, 0.03), strapMat);
  centerStrap.position.set(0, 0.22, 0.44);
  packGroup.add(centerStrap);

  var centerBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.06), buckleMat);
  centerBuckle.position.set(0, 0.60, 0.46);
  packGroup.add(centerBuckle);

  // أحزمة الشد الجانبية والمشابك (علوي وسفلي على الجانبين)
  [-1, 1].forEach(function (side) {
    [0.36, -0.48].forEach(function (yPos) {
      var sideStrap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.36), strapMat);
      sideStrap.position.set(side * 0.56, yPos, 0.16);
      packGroup.add(sideStrap);

      var sideBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.11), buckleMat);
      sideBuckle.position.set(side * 0.62, yPos, 0.24);
      packGroup.add(sideBuckle);

      var looseTail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.02), strapMat);
      looseTail.position.set(side * 0.66, yPos - 0.14, 0.22);
      looseTail.rotation.z = side * -0.18;
      packGroup.add(looseTail);
    });
  });

  // حلقتا السحب السفليتان
  [-0.10, 0.10].forEach(function (xPos) {
    var loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18, Math.PI), strapMat);
    loop.rotation.z = Math.PI;
    loop.position.set(xPos, -0.96, 0.26);
    packGroup.add(loop);
  });

  // السطح الخلفي المبسّط (بدون تفاصيل خلفية غير موثّقة)
  var backSurface = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.78, 0.08), backSimplifiedMat);
  backSurface.position.set(0, -0.03, -0.37);
  packGroup.add(backSurface);

  // كابل التوصيل الممتد من أسفل يسار الحقيبة إلى وحدة المؤشر
  var cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -0.52, 0.42),
    new THREE.Vector3(-0.46, -0.82, 0.56),
    new THREE.Vector3(-0.74, -0.98, 0.62),
    new THREE.Vector3(-1.02, -0.94, 0.54),
    new THREE.Vector3(-1.14, -0.82, 0.44)
  ]);
  var cableGeo = new THREE.TubeGeometry(cableCurve, 28, 0.024, 10, false);
  var cableMesh = new THREE.Mesh(cableGeo, cableMat);
  packGroup.add(cableMesh);

  // وحدة المؤشر (مستطيل أسود متصل بالكابل)
  var indicatorGroup = new THREE.Group();
  indicatorGroup.position.set(-1.16, -0.78, 0.44);
  indicatorGroup.rotation.set(-0.28, 0.24, 0.04);
  packGroup.add(indicatorGroup);

  var indBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.26, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.48, metalness: 0.18 })
  );
  indicatorGroup.add(indBody);

  var indFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.235),
    new THREE.MeshStandardMaterial({ map: createIndicatorFaceTexture(), roughness: 0.35, metalness: 0.08 })
  );
  indFace.position.set(0, 0, 0.072);
  indicatorGroup.add(indFace);

  // أزرار بارزة خفيفة على وحدة المؤشر (الطاقة و ack)
  var pwrCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.016, 16),
    new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.4 })
  );
  pwrCap.rotation.x = Math.PI / 2;
  pwrCap.position.set(-0.265, -0.056, 0.074);
  indicatorGroup.add(pwrCap);

  [-0.005, -0.062].forEach(function (ackY) {
    var ackCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.019, 0.019, 0.014, 16),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.45 })
    );
    ackCap.rotation.x = Math.PI / 2;
    ackCap.position.set(0.168, ackY, 0.074);
    indicatorGroup.add(ackCap);
  });

  // التسميات التوضيحية وخطوط الإشارة (تُخفى تلقائيًا عند احتجاب الجزء)
  var labelDefs = [
    {
      id: 'pack-body',
      el: stage.querySelector('[data-label-id="pack-body"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0.20, 0.15, 0.97),
      minFacing: 0.15,
      offsetY: -46,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'front-straps',
      el: stage.querySelector('[data-label-id="front-straps"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0.35, 0.0, 0.94),
      minFacing: 0.15,
      offsetY: 10,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'cable',
      el: stage.querySelector('[data-label-id="cable"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(-0.35, 0.10, 0.93),
      minFacing: 0.15,
      offsetY: 52,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'indicator-unit',
      el: stage.querySelector('[data-label-id="indicator-unit"]'),
      anchor: new THREE.Object3D(),
      parent: indicatorGroup,
      localNormal: new THREE.Vector3(0, 0.25, 0.97),
      minFacing: 0.18,
      offsetY: -54,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'back-surface',
      el: stage.querySelector('[data-label-id="back-surface"]'),
      anchor: new THREE.Object3D(),
      parent: packGroup,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.25,
      offsetY: 10,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  // تثبيت نقاط الإشارة على الأجزاء المحددة
  labelDefs[0].anchor.position.set(0.18, 0.52, 0.42);   // جسم الحقيبة
  packGroup.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0.62, -0.48, 0.26);  // الأحزمة والمشابك
  packGroup.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.set(-0.74, -0.98, 0.62); // كابل التوصيل
  packGroup.add(labelDefs[2].anchor);

  labelDefs[3].anchor.position.set(0, 0.04, 0.08);      // وحدة المؤشر
  indicatorGroup.add(labelDefs[3].anchor);

  labelDefs[4].anchor.position.set(0, 0.05, -0.41);     // الظهر المبسط
  packGroup.add(labelDefs[4].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: 0.18,
    defaultPitch: 0.10,
    getCameraZ: function (width) {
      return width < 420 ? 6.2 : 4.9;
    }
  };
}
