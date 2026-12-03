/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس SAB-100 استنادًا إلى دليل الدورة 03d (ص 14 من PDF / المطبوعة 13) */
import * as THREE from '../vendor/three.module.min.js';

function createRectangularGridTexture() {
  var c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  var ctx = c.getContext('2d');

  // خلفية النافذة الحساسة الداكنة
  ctx.fillStyle = '#2d3338';
  ctx.fillRect(0, 0, c.width, c.height);

  // شبكة الحماية المستطيلة (كما في صورة الدليل ص 14 من PDF)
  ctx.strokeStyle = '#c5cbd1';
  ctx.lineWidth = 4;
  var cols = 16;
  var rows = 10;
  var stepX = c.width / cols;
  var stepY = c.height / rows;

  for (var i = 0; i <= cols; i++) {
    var x = i * stepX;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (var j = 0; j <= rows; j++) {
    var y = j * stepY;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // إطار داخلي خفيف لإبراز حافة الشبكة
  ctx.strokeStyle = '#8b9299';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRedSwitchTexture() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#b42026';
  ctx.fillRect(0, 0, c.width, c.height);

  // حلقة زر الاختيار الدائري + مؤشر LED الصغير (دليل 03d ص 14)
  ctx.strokeStyle = '#f1f3f5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(146, 48, 20, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#e7edf2';
  ctx.beginPath();
  ctx.arc(64, 48, 6, 0, Math.PI * 2);
  ctx.fill();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSab100Unit() {
  var probe = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe7e5dc,
    roughness: 0.42,
    metalness: 0.05
  });
  var metalFrameMat = new THREE.MeshStandardMaterial({
    color: 0xbac1c8,
    roughness: 0.3,
    metalness: 0.82
  });
  var darkInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1e2226,
    roughness: 0.72,
    metalness: 0.15
  });
  var gridMat = new THREE.MeshStandardMaterial({
    map: createRectangularGridTexture(),
    roughness: 0.48,
    metalness: 0.35
  });
  var switchMat = new THREE.MeshStandardMaterial({
    map: createRedSwitchTexture(),
    roughness: 0.38,
    metalness: 0.06
  });

  // القاعدة المستطيلة المسطحة العريضة (100 سم²) بحافة معدنية
  var baseGeo = new THREE.BoxGeometry(1.78, 0.055, 1.16);
  var baseMesh = new THREE.Mesh(baseGeo, bodyMat);
  baseMesh.position.set(-0.42, 0.015, 0);
  probe.add(baseMesh);

  // الإطار المعدني السفلي المحيط بالوجه الحساس المستطيل
  var frameGeo = new THREE.BoxGeometry(1.80, 0.03, 1.18);
  var frameMesh = new THREE.Mesh(frameGeo, metalFrameMat);
  frameMesh.position.set(-0.42, -0.025, 0);
  probe.add(frameMesh);

  // الوجه الحساس المستطيل في الأسفل مع الشبكة الواقية
  var faceGeo = new THREE.PlaneGeometry(1.54, 0.94);
  faceGeo.rotateX(Math.PI / 2);
  var faceMesh = new THREE.Mesh(faceGeo, gridMat);
  faceMesh.position.set(-0.42, -0.042, 0);
  probe.add(faceMesh);

  // الغطاء العلوي المائل فوق القاعدة المستطيلة
  var wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(-1.18, 0.04);
  wedgeShape.lineTo(0.28, 0.04);
  wedgeShape.lineTo(0.28, 0.44);
  wedgeShape.lineTo(-0.34, 0.44);
  wedgeShape.lineTo(-1.18, 0.10);
  wedgeShape.closePath();

  var wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  wedgeGeo.translate(0, 0, -0.43);
  var wedgeMesh = new THREE.Mesh(wedgeGeo, bodyMat);
  probe.add(wedgeMesh);

  // المقبض الأسطواني
  var handleGeo = new THREE.CylinderGeometry(0.165, 0.175, 1.24, 32);
  handleGeo.rotateZ(-Math.PI / 2);
  var handleMesh = new THREE.Mesh(handleGeo, bodyMat);
  handleMesh.position.set(0.88, 0.22, 0);
  probe.add(handleMesh);

  // لوحة زر الاختيار الحمراء أعلى المقبض
  var switchGeo = new THREE.BoxGeometry(0.32, 0.028, 0.12);
  var switchMesh = new THREE.Mesh(switchGeo, switchMat);
  switchMesh.position.set(0.50, 0.382, 0);
  probe.add(switchMesh);

  // الطوق الخلفي المتسع للمقبض (كما في صورة البطاقة والدليل)
  var collarTaperGeo = new THREE.CylinderGeometry(0.215, 0.17, 0.14, 32);
  collarTaperGeo.rotateZ(-Math.PI / 2);
  var collarTaper = new THREE.Mesh(collarTaperGeo, bodyMat);
  collarTaper.position.set(1.56, 0.22, 0);
  probe.add(collarTaper);

  var collarEndGeo = new THREE.CylinderGeometry(0.215, 0.215, 0.10, 32);
  collarEndGeo.rotateZ(-Math.PI / 2);
  var collarEnd = new THREE.Mesh(collarEndGeo, bodyMat);
  collarEnd.position.set(1.68, 0.22, 0);
  probe.add(collarEnd);

  // الموصل المعدني الخلفي
  var connCollarGeo = new THREE.CylinderGeometry(0.095, 0.11, 0.09, 24);
  connCollarGeo.rotateZ(-Math.PI / 2);
  var connCollar = new THREE.Mesh(connCollarGeo, metalFrameMat);
  connCollar.position.set(1.77, 0.22, 0);
  probe.add(connCollar);

  var connTipGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.14, 24);
  connTipGeo.rotateZ(-Math.PI / 2);
  var connTip = new THREE.Mesh(connTipGeo, metalFrameMat);
  connTip.position.set(1.88, 0.22, 0);
  probe.add(connTip);

  var connCoreGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 20);
  connCoreGeo.rotateZ(-Math.PI / 2);
  var connCore = new THREE.Mesh(connCoreGeo, darkInnerMat);
  connCore.position.set(1.952, 0.22, 0);
  probe.add(connCore);

  return probe;
}

export function buildSab100Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var probe = createSab100Unit();
  probe.position.set(-0.32, -0.10, 0);
  assembly.add(probe);

  var labelDefs = [
    {
      id: 'surface',
      el: stage.querySelector('[data-label-id="surface"]'),
      anchor: new THREE.Object3D(),
      parent: probe,
      localNormal: new THREE.Vector3(0, -1, 0),
      minFacing: 0.15,
      offsetY: 58,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  // تثبيت نقطة التسمية على الوجه الحساس المستطيل نفسه
  labelDefs[0].anchor.position.set(-0.42, -0.044, 0.06);
  probe.add(labelDefs[0].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.58,
    defaultPitch: 0.34,
    minPitch: -1.62,
    maxPitch: 0.95,
    bottomViewYaw: 0,
    bottomViewPitch: -Math.PI / 2,
    getCameraZ: function (width) {
      return width < 420 ? 5.6 : 4.6;
    }
  };
}
