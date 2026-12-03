/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس SABG-15+ استنادًا إلى دليل الدورة 03d (ص 13 من PDF / المطبوعة 12) */
import * as THREE from '../vendor/three.module.min.js';

function createCircularGridTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#23272b';
  ctx.fillRect(0, 0, c.width, c.height);

  // شبكة الحماية المعدنية الدائرية للوجه الحساس (كما في صورة الدليل ص 13 من PDF)
  ctx.fillStyle = '#8b9298';
  var step = 16;
  var row = 0;
  for (var y = 12; y < c.height; y += step * 0.86) {
    var offsetX = (row % 2) * (step * 0.5);
    for (var x = 12 + offsetX; x < c.width; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    row++;
  }

  // تظليل دائري خفيف عند الحافة الداخلية لإبراز عمق الفتحة
  var grad = ctx.createRadialGradient(256, 256, 175, 256, 256, 256);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.86, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSabg15Unit() {
  var probe = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe6e4dc,
    roughness: 0.42,
    metalness: 0.05
  });
  var rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d2c9,
    roughness: 0.48,
    metalness: 0.08
  });
  var redAccentMat = new THREE.MeshStandardMaterial({
    color: 0xc6282f,
    roughness: 0.38,
    metalness: 0.06
  });
  var metalMat = new THREE.MeshStandardMaterial({
    color: 0xbec5cc,
    roughness: 0.28,
    metalness: 0.85
  });
  var darkInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1e2226,
    roughness: 0.72,
    metalness: 0.15
  });
  var gridMat = new THREE.MeshStandardMaterial({
    map: createCircularGridTexture(),
    roughness: 0.5,
    metalness: 0.35
  });

  var headX = -0.68;

  // الرأس الدائري المقبب («مجس الفطيرة») بقاعدة مسطحة في الأسفل
  var lathePts = [
    new THREE.Vector2(0.0, 0.24),
    new THREE.Vector2(0.24, 0.235),
    new THREE.Vector2(0.46, 0.205),
    new THREE.Vector2(0.62, 0.135),
    new THREE.Vector2(0.69, 0.04),
    new THREE.Vector2(0.70, -0.14),
    new THREE.Vector2(0.68, -0.18),
    new THREE.Vector2(0.53, -0.18)
  ];
  var headGeo = new THREE.LatheGeometry(lathePts, 48);
  var headMesh = new THREE.Mesh(headGeo, bodyMat);
  headMesh.position.set(headX, 0, 0);
  probe.add(headMesh);

  // حافة سفلية دائرية محيطة بالوجه الحساس
  var bottomRimGeo = new THREE.RingGeometry(0.515, 0.685, 48);
  bottomRimGeo.rotateX(Math.PI / 2);
  var bottomRim = new THREE.Mesh(bottomRimGeo, rimMat);
  bottomRim.position.set(headX, -0.181, 0);
  probe.add(bottomRim);

  // الوجه الحساس الدائري بالشبكة الواقية (بدون الغطاء الأسود لإظهار سطح القياس)
  var faceGeo = new THREE.CircleGeometry(0.515, 48);
  faceGeo.rotateX(Math.PI / 2);
  var faceMesh = new THREE.Mesh(faceGeo, gridMat);
  faceMesh.position.set(headX, -0.178, 0);
  probe.add(faceMesh);

  // المقبض الأسطواني متصل بمحيط الرأس العلوي دون أن يعيق الوجه الحساس السفلي
  var handleLen = 1.38;
  var handleGeo = new THREE.CylinderGeometry(0.17, 0.21, handleLen, 32);
  handleGeo.rotateZ(-Math.PI / 2);
  var handleMesh = new THREE.Mesh(handleGeo, bodyMat);
  handleMesh.position.set(headX + 1.25, 0.04, 0);
  handleMesh.scale.set(1, 0.78, 1);
  probe.add(handleMesh);

  // نهاية المقبض الخلفية
  var rearCapGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.04, 32);
  rearCapGeo.rotateZ(-Math.PI / 2);
  var rearCap = new THREE.Mesh(rearCapGeo, rimMat);
  rearCap.position.set(headX + 1.95, 0.04, 0);
  rearCap.scale.set(1, 0.78, 1);
  probe.add(rearCap);

  // الشريط الأحمر العلوي على عنق المجس (كما في صورة البطاقة والدليل)
  var redStripGeo = new THREE.BoxGeometry(0.40, 0.035, 0.13);
  var redStrip = new THREE.Mesh(redStripGeo, redAccentMat);
  redStrip.position.set(headX + 0.74, 0.195, 0);
  redStrip.rotation.z = -0.10;
  probe.add(redStrip);

  // الموصل المعدني في مؤخرة المقبض
  var connCollarGeo = new THREE.CylinderGeometry(0.088, 0.102, 0.11, 24);
  connCollarGeo.rotateZ(-Math.PI / 2);
  var connCollar = new THREE.Mesh(connCollarGeo, metalMat);
  connCollar.position.set(headX + 2.02, 0.04, 0);
  probe.add(connCollar);

  var connTipGeo = new THREE.CylinderGeometry(0.066, 0.072, 0.14, 24);
  connTipGeo.rotateZ(-Math.PI / 2);
  var connTip = new THREE.Mesh(connTipGeo, metalMat);
  connTip.position.set(headX + 2.14, 0.04, 0);
  probe.add(connTip);

  var connCoreGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 20);
  connCoreGeo.rotateZ(-Math.PI / 2);
  var connCore = new THREE.Mesh(connCoreGeo, darkInnerMat);
  connCore.position.set(headX + 2.212, 0.04, 0);
  probe.add(connCore);

  return probe;
}

export function buildSabg15Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var probe = createSabg15Unit();
  probe.position.set(-0.22, 0.04, 0);
  assembly.add(probe);

  var labelDefs = [
    {
      id: 'surface',
      el: stage.querySelector('[data-label-id="surface"]'),
      anchor: new THREE.Object3D(),
      parent: probe,
      localNormal: new THREE.Vector3(0, -1, 0),
      minFacing: 0.15,
      offsetY: 112,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  // تثبيت نقطة التسمية على الوجه الحساس الدائري نفسه
  labelDefs[0].anchor.position.set(-0.68, -0.182, 0.06);
  probe.add(labelDefs[0].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.52,
    defaultPitch: 0.34,
    minPitch: -1.62,
    maxPitch: 0.95,
    bottomViewYaw: 0,
    bottomViewPitch: -Math.PI / 2,
    getCameraZ: function (width) {
      return width < 420 ? 5.2 : 4.3;
    }
  };
}
