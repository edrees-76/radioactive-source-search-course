/* نموذج تعليمي مبسّط ثلاثي الأبعاد لجهاز Radiagem 2000 المستقل */
import * as THREE from '../vendor/three.module.min.js';

function createScreenTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 280;
  var ctx = c.getContext('2d');

  // خلفية شاشة LCD الخضراء كما في صورة الجهاز ودليل 03d (PDF ص 6، المطبوعة ص 4)
  var grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#9bd63e');
  grad.addColorStop(1, '#68a618');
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

  // رمز الجرعة الإشعاعية والقراءة الرقمية كما في صورة البطاقة (0.2 µSv/h)
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ɣ', 330, 158);

  ctx.font = 'bold 68px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('0.2', 350, 240);

  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('µSv/h', 362, 240);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createKeypadTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 360;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#a2a7ad';
  ctx.fillRect(0, 0, c.width, c.height);

  // رموز الأسهم الحمراء بجانب الأزرار كما في صورة الجهاز
  ctx.strokeStyle = '#b72824';
  ctx.fillStyle = '#b72824';
  ctx.lineWidth = 4;

  // سهم يسار بجانب زر LOG
  ctx.beginPath();
  ctx.moveTo(132, 105);
  ctx.lineTo(106, 105);
  ctx.lineTo(114, 97);
  ctx.moveTo(106, 105);
  ctx.lineTo(114, 113);
  ctx.stroke();

  // سهم أعلى بجانب زر الإضاءة
  ctx.beginPath();
  ctx.moveTo(126, 176);
  ctx.lineTo(126, 148);
  ctx.lineTo(118, 156);
  ctx.moveTo(126, 148);
  ctx.lineTo(134, 156);
  ctx.stroke();

  // سهم أسفل بجانب زر الصوت
  ctx.beginPath();
  ctx.moveTo(130, 198);
  ctx.lineTo(130, 226);
  ctx.lineTo(122, 218);
  ctx.moveTo(130, 226);
  ctx.lineTo(138, 218);
  ctx.stroke();

  // فتحات السماعة الخمس أسفل الأزرار
  ctx.fillStyle = '#4f565d';
  var dots = [
    [128, 260],
    [114, 272],
    [142, 272],
    [128, 284],
    [128, 272]
  ];
  dots.forEach(function (d) {
    ctx.beginPath();
    ctx.arc(d[0], d[1], 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // علامة CANBERRA أسفل لوحة المفاتيح (صورة البطاقة ودليل 03d PDF ص 6)
  ctx.fillStyle = '#b72824';
  ctx.beginPath();
  ctx.moveTo(64, 314);
  ctx.lineTo(74, 294);
  ctx.lineTo(84, 314);
  ctx.stroke();
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CANBERRA', 140, 336);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createButtonIconTexture(kind) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#b72824';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#f5f2eb';
  ctx.fillStyle = '#f5f2eb';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'power') {
    ctx.beginPath();
    ctx.arc(64, 66, 26, -Math.PI * 0.35, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, 32);
    ctx.lineTo(64, 62);
    ctx.stroke();
  } else if (kind === 'log') {
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOG', 64, 66);
  } else if (kind === 'light') {
    ctx.beginPath();
    ctx.arc(64, 64, 15, 0, Math.PI * 2);
    ctx.stroke();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 23, 64 + Math.sin(a) * 23);
      ctx.lineTo(64 + Math.cos(a) * 33, 64 + Math.sin(a) * 33);
      ctx.stroke();
    }
  } else if (kind === 'audio') {
    ctx.beginPath();
    ctx.moveTo(38, 56);
    ctx.lineTo(52, 56);
    ctx.lineTo(68, 42);
    ctx.lineTo(68, 86);
    ctx.lineTo(52, 72);
    ctx.lineTo(38, 72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(70, 64, 14, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(70, 64, 24, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
  }

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProbePortTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#252b30';
  ctx.fillRect(0, 0, c.width, c.height);

  // دبابيس موصل المجس متعددة الأقطاب (دليل 03d PDF ص 6)
  ctx.fillStyle = '#d4af37';
  var pins = [
    [128, 128],
    [128, 76], [174, 102], [174, 154],
    [128, 180], [82, 154], [82, 102]
  ];
  pins.forEach(function (p) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], 10, 0, Math.PI * 2);
    ctx.fill();
  });

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRadiagemBodyShape() {
  // شكل الهيكل المريح ذو الخصر الجانبي كما في صورة البطاقة ودليل 03d (PDF ص 6)
  var s = new THREE.Shape();
  s.moveTo(-0.50, -0.98);
  s.quadraticCurveTo(-0.60, -0.98, -0.60, -0.84);
  s.lineTo(-0.55, -0.24);
  s.quadraticCurveTo(-0.45, 0.04, -0.58, 0.34);
  s.lineTo(-0.67, 0.78);
  s.quadraticCurveTo(-0.67, 0.99, -0.46, 0.99);
  s.lineTo(0.46, 0.99);
  s.quadraticCurveTo(0.67, 0.99, 0.67, 0.78);
  s.lineTo(0.58, 0.34);
  s.quadraticCurveTo(0.45, 0.04, 0.55, -0.24);
  s.lineTo(0.60, -0.84);
  s.quadraticCurveTo(0.60, -0.98, 0.50, -0.98);
  s.closePath();
  return s;
}

function createRadiagem2000Unit() {
  var unit = new THREE.Group();

  var shellMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d3,
    roughness: 0.45,
    metalness: 0.05
  });
  var backShellMat = new THREE.MeshStandardMaterial({
    color: 0xdcd6c7,
    roughness: 0.52,
    metalness: 0.05
  });
  var seamMat = new THREE.MeshStandardMaterial({
    color: 0xb4aea0,
    roughness: 0.6,
    metalness: 0.05
  });
  var darkMat = new THREE.MeshStandardMaterial({
    color: 0x263238,
    roughness: 0.5,
    metalness: 0.2
  });
  var keypadMat = new THREE.MeshStandardMaterial({
    map: createKeypadTexture(),
    roughness: 0.55,
    metalness: 0.06
  });
  var redBtnMat = new THREE.MeshStandardMaterial({
    color: 0xb72824,
    roughness: 0.4,
    metalness: 0.08
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c7,
    roughness: 0.28,
    metalness: 0.72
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

  // خط التماس الجانبي الدقيق بين نصفي الهيكل (كما يظهر في صورة البطاقة)
  var seamGeo = new THREE.ExtrudeGeometry(buildRadiagemBodyShape(), {
    depth: 0.014,
    bevelEnabled: false
  });
  seamGeo.center();
  var seamMesh = new THREE.Mesh(seamGeo, seamMat);
  seamMesh.scale.set(1.006, 1.004, 1);
  seamMesh.position.set(0, 0, -0.02);
  unit.add(seamMesh);

  // التجاويف الجانبية المريحة للإمساك على جانبي لوحة المفاتيح
  var gripGeo = new THREE.BoxGeometry(0.14, 0.52, 0.03);
  var gripLeft = new THREE.Mesh(gripGeo, backShellMat);
  gripLeft.position.set(-0.42, -0.26, 0.22);
  gripLeft.rotation.z = 0.06;
  unit.add(gripLeft);

  var gripRight = new THREE.Mesh(gripGeo, backShellMat);
  gripRight.position.set(0.42, -0.26, 0.22);
  gripRight.rotation.z = -0.06;
  unit.add(gripRight);

  // --- الواجهة الأمامية (صورة البطاقة ودليل 03d PDF ص 6) ---
  // إطار الشاشة
  var bezelGeo = new THREE.BoxGeometry(0.94, 0.52, 0.04);
  var bezelMesh = new THREE.Mesh(bezelGeo, darkMat);
  bezelMesh.position.set(0, 0.44, 0.23);
  unit.add(bezelMesh);

  // شاشة LCD
  var screenGeo = new THREE.PlaneGeometry(0.86, 0.45);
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
  var ledGeo = new THREE.SphereGeometry(0.034, 16, 16);
  var ledMesh = new THREE.Mesh(ledGeo, redBtnMat);
  ledMesh.position.set(0, 0.80, 0.24);
  unit.add(ledMesh);

  // علامة مركز أنبوب G.M أعلى يسار الواجهة (دليل 03d PDF ص 6، المطبوعة ص 4)
  var gmBarH = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.012), darkMat);
  gmBarH.position.set(-0.52, 0.74, 0.232);
  unit.add(gmBarH);
  var gmBarV = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.09, 0.012), darkMat);
  gmBarV.position.set(-0.52, 0.74, 0.232);
  unit.add(gmBarV);

  // لوحة الأزرار الرمادية
  var padGeo = new THREE.BoxGeometry(0.56, 0.78, 0.025);
  var padMesh = new THREE.Mesh(padGeo, keypadMat);
  padMesh.position.set(0, -0.28, 0.228);
  unit.add(padMesh);

  // 4 أزرار دائرية حمراء مع أيقوناتها (التشغيل، LOG، الإضاءة، الصوت)
  var btnSpecs = [
    { pos: [-0.12, -0.04], kind: 'power' },
    { pos: [0.12, -0.16], kind: 'log' },
    { pos: [-0.12, -0.28], kind: 'light' },
    { pos: [0.12, -0.40], kind: 'audio' }
  ];
  var btnBodyGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.024, 24);
  btnBodyGeo.rotateX(Math.PI / 2);
  var btnFaceGeo = new THREE.CircleGeometry(0.068, 24);

  btnSpecs.forEach(function (spec) {
    var btn = new THREE.Mesh(btnBodyGeo, redBtnMat);
    btn.position.set(spec.pos[0], spec.pos[1], 0.244);
    unit.add(btn);

    var faceMat = new THREE.MeshStandardMaterial({
      map: createButtonIconTexture(spec.kind),
      roughness: 0.42,
      metalness: 0.06
    });
    var face = new THREE.Mesh(btnFaceGeo, faceMat);
    face.position.set(spec.pos[0], spec.pos[1], 0.257);
    unit.add(face);
  });

  // --- الظهر والطرف العلوي (فقط ما توثقه المراجع: مكوّن البطارية وموصل المجس في دليل 03d PDF ص 6 و20) ---
  // مكوّن / حجرة البطارية البارزة في الظهر (شكل تقريبي مبسّط دون اختراع ملصقات أو براغٍ غير موثقة)
  var battCover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.065), backShellMat);
  battCover.position.set(-0.14, 0.05, -0.25);
  unit.add(battCover);

  // موصل المجس الدائري متعدد الدبابيس في الطرف العلوي الخلفي (دليل 03d PDF ص 6، المطبوعة ص 4)
  var socketCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.06, 24), metalMat);
  socketCollar.position.set(0.32, 1.04, -0.06);
  unit.add(socketCollar);

  var socketPortMat = new THREE.MeshStandardMaterial({
    map: createProbePortTexture(),
    roughness: 0.4,
    metalness: 0.4
  });
  var socketFace = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), socketPortMat);
  socketFace.rotation.x = -Math.PI / 2;
  socketFace.position.set(0.32, 1.072, -0.06);
  unit.add(socketFace);

  // النقطة الحمراء لمحاذاة دبابيس المجس (دليل 03d PDF ص 6 و20)
  var alignDot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), redBtnMat);
  alignDot.position.set(0.32, 1.04, -0.23);
  unit.add(alignDot);

  return unit;
}

export function buildRadiagem2000Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var device = createRadiagem2000Unit();
  assembly.add(device);

  var labelDefs = [
    {
      id: 'led',
      el: stage.querySelector('[data-label-id="led"]'),
      anchor: new THREE.Object3D(),
      parent: device,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.22,
      offsetY: -36,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: device,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.22,
      offsetY: -18,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'keypad',
      el: stage.querySelector('[data-label-id="keypad"]'),
      anchor: new THREE.Object3D(),
      parent: device,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.22,
      offsetY: 36,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'battery',
      el: stage.querySelector('[data-label-id="battery"]'),
      anchor: new THREE.Object3D(),
      parent: device,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.22,
      offsetY: 26,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'probe-port',
      el: stage.querySelector('[data-label-id="probe-port"]'),
      anchor: new THREE.Object3D(),
      parent: device,
      localNormal: new THREE.Vector3(0, 0.55, -0.83),
      minFacing: 0.15,
      offsetY: -32,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.set(0, 0.80, 0.26);
  device.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0.24, 0.44, 0.26);
  device.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.set(-0.14, -0.26, 0.26);
  device.add(labelDefs[2].anchor);

  labelDefs[3].anchor.position.set(-0.14, 0.05, -0.29);
  device.add(labelDefs[3].anchor);

  labelDefs[4].anchor.position.set(0.32, 1.05, -0.10);
  device.add(labelDefs[4].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.20,
    defaultPitch: 0.14,
    getCameraZ: function (width) {
      return width < 420 ? 4.8 : 4.1;
    }
  };
}
