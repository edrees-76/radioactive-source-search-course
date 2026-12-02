/* نموذج تعليمي توضيحي ثلاثي الأبعاد لجهاز RadEye PRD-ER مع الغطاء الواقي */
import * as THREE from '../vendor/three.module.min.js';

function createRadeyeScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 420;
  c.height = 280;
  var ctx = c.getContext('2d');

  // خلفية شاشة LCD المضيئة باللون الأزرق الرمادي الفاتح
  var grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#c6dae2');
  grad.addColorStop(1, '#a9c2cc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // أيقونة البطارية والنبض أعلى اليسار
  ctx.strokeStyle = '#1b262c';
  ctx.fillStyle = '#1b262c';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 20, 44, 20);
  ctx.fillRect(66, 26, 5, 8);
  for (var b = 0; b < 4; b++) {
    ctx.fillRect(26 + b * 9, 24, 6, 12);
  }

  // رمز نبض/قلب صغير بجانب البطارية
  ctx.beginPath();
  ctx.arc(88, 28, 7, 0, Math.PI * 2);
  ctx.stroke();

  // القراءة الرئيسية الكبيرة في الوسط
  ctx.fillStyle = '#18242a';
  ctx.font = 'bold 124px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('1', c.width / 2, 168);

  // شريط المقياس النسبي (1 3 5 7 9) أسفل الشاشة
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  var nums = ['1', '3', '5', '7', '9'];
  for (var i = 0; i < nums.length; i++) {
    var nx = 86 + i * 74;
    ctx.fillText(nums[i], nx, 208);
    ctx.fillRect(nx - 1.5, 214, 3, 10);
  }
  ctx.fillRect(58, 224, 336, 3);

  // مؤشر صغير أسفل الشريط + شبكة صغيرة أسفل اليسار
  ctx.fillRect(22, 234, 32, 26);
  ctx.fillStyle = '#b7ced7';
  ctx.fillRect(26, 238, 24, 18);
  ctx.fillStyle = '#18242a';
  ctx.beginPath();
  ctx.moveTo(156, 234);
  ctx.lineTo(148, 248);
  ctx.lineTo(164, 248);
  ctx.closePath();
  ctx.fill();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRadeyeFaceplateTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  var ctx = c.getContext('2d');

  // الخلفية الصفراء المميزة لجهاز RadEye PRD-ER
  ctx.fillStyle = '#f2d316';
  ctx.fillRect(0, 0, c.width, c.height);

  // القسم العلوي الداكن المحيط بالشاشة والشعار
  ctx.fillStyle = '#25282c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(c.width, 0);
  ctx.lineTo(c.width, 326);
  ctx.quadraticCurveTo(c.width * 0.5, 344, 0, 326);
  ctx.closePath();
  ctx.fill();

  // شعار Thermo SCIENTIFIC أعلى الشاشة
  ctx.fillStyle = '#dc3628';
  ctx.font = 'bold 42px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thermo', 284, 62);

  ctx.fillStyle = '#eef1f4';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('S C I E N T I F I C', 284, 88);

  // نصوص اسم الطراز على اللوحة الصفراء
  ctx.fillStyle = '#181b1e';
  ctx.font = 'italic bold 40px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADEYE PRD-ER', c.width / 2, 398);

  ctx.font = 'italic 22px Arial, sans-serif';
  ctx.fillText('Personal Radiation Detector', c.width / 2, 434);
  ctx.fillText('Extended Range', c.width / 2, 462);

  // تسميات الأزرار الأربعة
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('Menu', 112, 534);
  ctx.fillText('Info', 256, 514);
  ctx.fillText('On', 274, 700);

  // رمز المفتاح بجانب On
  ctx.strokeStyle = '#181b1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(224, 692, 6, 0, Math.PI * 2);
  ctx.moveTo(230, 692);
  ctx.lineTo(246, 692);
  ctx.lineTo(246, 698);
  ctx.stroke();

  // رمز مكبر الصوت فوق الزر الأيمن
  ctx.fillStyle = '#181b1e';
  ctx.beginPath();
  ctx.moveTo(386, 522);
  ctx.lineTo(396, 522);
  ctx.lineTo(408, 512);
  ctx.lineTo(408, 538);
  ctx.lineTo(396, 528);
  ctx.lineTo(386, 528);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(410, 525, 8, -0.7, 0.7);
  ctx.stroke();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRearLabelTexture() {
  var c = document.createElement('canvas');
  c.width = 180;
  c.height = 420;
  var ctx = c.getContext('2d');

  // ملصق البيانات الخلفي العمودي (كما في دليل DB-066 E ص 20)
  ctx.fillStyle = '#dfe4e8';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#8b939b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#1f252a';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RADEYE PRD-ER', 0, -34);
  ctx.font = '18px monospace';
  ctx.fillText('Z.Nr. 42506/71  CE', 0, 2);
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText('Thermo Electron  Germany', 0, 34);
  ctx.restore();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSleeveShape() {
  // هيئة الغطاء الواقي المطاطي الموحّدة للواجهة والظهر (دليل DB-066 E ص 20)
  var s = new THREE.Shape();
  s.moveTo(-0.46, -0.82);
  s.quadraticCurveTo(-0.58, -0.80, -0.59, -0.64);
  s.lineTo(-0.60, 0.56);
  s.quadraticCurveTo(-0.58, 0.80, -0.34, 0.84);
  s.quadraticCurveTo(0.0, 0.88, 0.34, 0.84);
  s.quadraticCurveTo(0.58, 0.80, 0.60, 0.56);
  s.lineTo(0.59, -0.64);
  s.quadraticCurveTo(0.58, -0.80, 0.46, -0.82);
  s.quadraticCurveTo(0.0, -0.86, -0.46, -0.82);
  s.closePath();
  return s;
}

function buildInnerCutoutShape(hw, hh, r) {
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
  s.closePath();
  return s;
}

function createArrowButton(arrowDir, radius, btnMat, iconMat) {
  var grp = new THREE.Group();
  var cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.03, 28),
    btnMat
  );
  cyl.rotation.x = Math.PI / 2;
  grp.add(cyl);

  var triShape = new THREE.Shape();
  var s = radius * 0.48;
  triShape.moveTo(s, 0);
  triShape.lineTo(-s * 0.7, s * 0.75);
  triShape.lineTo(-s * 0.7, -s * 0.75);
  triShape.closePath();

  var triGeo = new THREE.ShapeGeometry(triShape);
  var tri = new THREE.Mesh(triGeo, iconMat);
  tri.position.z = 0.017;
  tri.rotation.z = arrowDir;
  grp.add(tri);

  return grp;
}

function createRadeyeUnit() {
  var unit = new THREE.Group();

  var sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x35383c,
    roughness: 0.74,
    metalness: 0.06
  });
  var sleeveDetailMat = new THREE.MeshStandardMaterial({
    color: 0x282b2f,
    roughness: 0.78,
    metalness: 0.05
  });
  var darkBodyMat = new THREE.MeshStandardMaterial({
    color: 0x3d4248,
    roughness: 0.52,
    metalness: 0.14
  });
  var faceplateMat = new THREE.MeshStandardMaterial({
    map: createRadeyeFaceplateTexture(),
    roughness: 0.38,
    metalness: 0.06
  });
  var screenMat = new THREE.MeshStandardMaterial({
    map: createRadeyeScreenTexture(),
    roughness: 0.25,
    metalness: 0.04,
    emissive: new THREE.Color(0x1b2d35),
    emissiveIntensity: 0.22
  });
  var btnMat = new THREE.MeshStandardMaterial({
    color: 0xd7d6cf,
    roughness: 0.42,
    metalness: 0.05
  });
  var iconMat = new THREE.MeshBasicMaterial({ color: 0x1d2125 });
  var ledDomeMat = new THREE.MeshStandardMaterial({
    color: 0xc8ccd0,
    roughness: 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xadb5bd,
    roughness: 0.32,
    metalness: 0.72
  });

  // 1) الغطاء الواقي المطاطي الموحّد (هيئة واحدة تحيط بالواجهة والظهر)
  var sleeveGeo = new THREE.ExtrudeGeometry(buildSleeveShape(), {
    depth: 0.40,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 5
  });
  sleeveGeo.center();
  var sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  unit.add(sleeveMesh);

  // نتوء الزاوية العلوية اليسرى على الغطاء الواقي (ظاهر في صورة الجهاز ودليل ص 20)
  var topTab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.18), sleeveDetailMat);
  topTab.position.set(-0.36, 0.84, 0.02);
  topTab.rotation.z = 0.24;
  unit.add(topTab);

  // بروز سفلي صغير (مفتاح/مشبك سفلي طفيف كما في صورة الواجهة)
  var bottomNub = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.10), sleeveDetailMat);
  bottomNub.position.set(0.14, -0.89, -0.02);
  unit.add(bottomNub);

  // 2) الواجهة الأمامية داخل فتحة الغطاء الواقي
  var frontBezelRing = new THREE.Mesh(
    new THREE.ExtrudeGeometry(buildInnerCutoutShape(0.45, 0.70, 0.14), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3
    }),
    sleeveDetailMat
  );
  frontBezelRing.position.set(0, 0, 0.22);
  unit.add(frontBezelRing);

  var facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.32), faceplateMat);
  facePlane.position.set(0, 0, 0.278);
  unit.add(facePlane);

  // شاشة LCD الأمامية
  var screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.38), screenMat);
  screenMesh.position.set(0, 0.29, 0.283);
  unit.add(screenMesh);

  // قبة مؤشر التنبيه أعلى يسار الشاشة
  var ledDome = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 16), ledDomeMat);
  ledDome.scale.set(1.2, 0.85, 0.55);
  ledDome.position.set(-0.29, 0.58, 0.282);
  unit.add(ledDome);

  // الأزرار الأربعة أسفل اللوحة الصفراء
  var btnLeft = createArrowButton(Math.PI, 0.105, btnMat, iconMat);
  btnLeft.position.set(-0.24, -0.40, 0.282);
  unit.add(btnLeft);

  var btnRight = createArrowButton(0, 0.105, btnMat, iconMat);
  btnRight.position.set(0.24, -0.40, 0.282);
  unit.add(btnRight);

  var btnUp = createArrowButton(Math.PI / 2, 0.068, btnMat, iconMat);
  btnUp.position.set(0, -0.32, 0.282);
  unit.add(btnUp);

  var btnDown = createArrowButton(-Math.PI / 2, 0.068, btnMat, iconMat);
  btnDown.position.set(0, -0.49, 0.282);
  unit.add(btnDown);

  // 3) الظهر داخل فتحة الغطاء الواقي (دليل DB-066 E ص 20 للهيئة العامة وص 18 لموضع غطاء البطارية)
  // تجويف/خلفية الجسم الظاهرة من فتحة الظهر
  var rearRecess = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.24, 0.03), darkBodyMat);
  rearRecess.position.set(0, 0.0, -0.272);
  unit.add(rearRecess);

  // ملصق البيانات العمودي على يسار الجزء العلوي من الظهر (عند النظر للخلف)
  var rearLabelMat = new THREE.MeshStandardMaterial({
    map: createRearLabelTexture(),
    roughness: 0.45,
    metalness: 0.08
  });
  var rearLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.50), rearLabelMat);
  rearLabel.position.set(0.24, 0.24, -0.292);
  rearLabel.rotation.y = Math.PI;
  unit.add(rearLabel);

  // مسند/مشبك التثبيت الخلفي في النصف العلوي-الأوسط من الظهر (دليل ص 20)
  var clipSpine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.07), sleeveDetailMat);
  clipSpine.position.set(-0.02, 0.24, -0.302);
  unit.add(clipSpine);

  var clipRidge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.54, 18),
    sleeveMat
  );
  clipRidge.position.set(-0.02, 0.24, -0.322);
  unit.add(clipRidge);

  var clipBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.055), darkBodyMat);
  clipBar.position.set(-0.02, 0.14, -0.355);
  unit.add(clipBar);

  // غطاء البطارية في الجزء السفلي من الظهر (دليل DB-066 E ص 18: حجرة بطاريتي AAA)
  var batteryCover = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.055), sleeveMat);
  batteryCover.position.set(0, -0.39, -0.298);
  unit.add(batteryCover);

  // حافة فاصلة وشق فتح غطاء البطارية بالعملة المعدنية (ص 18)
  var batterySeam = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.018, 0.015), sleeveDetailMat);
  batterySeam.position.set(0, -0.185, -0.324);
  unit.add(batterySeam);

  var coinSlot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.02), metalMat);
  coinSlot.position.set(0, -0.53, -0.325);
  unit.add(coinSlot);

  // نقطتا التثبيت السفليتان على الغطاء الواقي في المنظور الخلفي
  var studGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.02, 16);
  studGeo.rotateX(Math.PI / 2);
  var studLeft = new THREE.Mesh(studGeo, sleeveDetailMat);
  studLeft.position.set(-0.36, -0.71, -0.275);
  unit.add(studLeft);
  var studRight = new THREE.Mesh(studGeo, sleeveDetailMat);
  studRight.position.set(0.36, -0.71, -0.275);
  unit.add(studRight);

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
      offsetY: -62,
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

  labelDefs[0].anchor.position.set(-0.18, 0.30, 0.30);
  radeye.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, -0.40, -0.33);
  radeye.add(labelDefs[1].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.20,
    defaultPitch: 0.10,
    getCameraZ: function (width) {
      return width < 420 ? 4.4 : 3.8;
    }
  };
}
