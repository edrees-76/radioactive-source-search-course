/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس SAB-100 استنادًا إلى دليل الدورة 03d (ص 14 من PDF / المطبوعة 13)
   وصورة المجس (assets/img/devices/sab-100.jpg). الأبعاد تقريبية بنسب الصورة؛ ليس نسخة هندسية مطابقة.
   المحور x: من مقدمة القاعدة (سالب) إلى الموصل الخلفي (موجب)؛ y للأعلى؛ الوجه الحساس نحو −y. */
import * as THREE from '../vendor/three.module.min.js';

// شبكة الحماية: صفائح معدنية بفتحات مستطيلة فوق غشاء الوامض الداكن (ص 14 من PDF)
function createGrilleTexture() {
  var c = document.createElement('canvas');
  c.width = 768;
  c.height = 512;
  var ctx = c.getContext('2d');

  ctx.fillStyle = '#b9bfc5';
  ctx.fillRect(0, 0, c.width, c.height);

  var cols = 18;
  var rows = 11;
  var margin = 26;
  var bar = 7;
  var cw = (c.width - margin * 2) / cols;
  var rh = (c.height - margin * 2) / rows;
  for (var i = 0; i < cols; i++) {
    for (var j = 0; j < rows; j++) {
      var x = margin + i * cw + bar / 2;
      var y = margin + j * rh + bar / 2;
      var g = ctx.createLinearGradient(x, y, x, y + rh - bar);
      g.addColorStop(0, '#15181b');
      g.addColorStop(1, '#2c3136');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cw - bar, rh - bar);
      // لمعة خفيفة من الغشاء العاكس
      ctx.fillStyle = 'rgba(160,170,180,0.10)';
      ctx.fillRect(x + 2, y + 2, (cw - bar) * 0.45, 3);
    }
  }
  // حافة الإطار
  ctx.strokeStyle = '#8e959c';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// اللوحة الحمراء أعلى المقبض: مؤشر LED صغير وزر الضغط الدائري لاختيار النمط (ص 14 من PDF)
// العرض = حول محيط المقبض، الارتفاع = على طول المحور (أعلى اللوحة = نحو الموصل الخلفي)
function createModePanelTexture() {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#a3152a';
  ctx.fillRect(0, 0, c.width, c.height);
  var g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.18)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // مؤشر LED
  ctx.fillStyle = '#f4f1ea';
  ctx.beginPath();
  ctx.arc(64, 200, 7, 0, Math.PI * 2);
  ctx.fill();

  // حلقة زر الضغط
  ctx.strokeStyle = '#f4f1ea';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(64, 106, 30, 0, Math.PI * 2);
  ctx.stroke();

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// مستطيل بزوايا مستديرة (للقاعدة والإطار)
function roundedRectShape(w, h, r) {
  var s = new THREE.Shape();
  var x = -w / 2;
  var y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// لوح مسطح (x طولًا، z عرضًا) بحواف مشطوفة، سطحه العلوي عند y=top
function slab(w, d, thick, radius, bevel, mat) {
  var geo = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, d - bevel * 2, radius), {
    depth: thick - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6
  });
  geo.rotateX(Math.PI / 2); // العمق يصبح نحو −y
  geo.translate(0, -bevel, 0);
  return new THREE.Mesh(geo, mat);
}

// الغطاء الهرمي المائل: قاعدة مستطيلة على اللوح، وقمة ضيقة خلفية بعرض المقبض، ووجه خلفي شبه رأسي
function createHoodGeometry(p) {
  var v = [];
  var B = [
    [p.xf, p.y0, -p.hw], [p.xr, p.y0, -p.hw], [p.xr, p.y0, p.hw], [p.xf, p.y0, p.hw]
  ];
  var T = [
    [p.xt, p.y1, -p.tw], [p.xr2, p.y1, -p.tw], [p.xr2, p.y1, p.tw], [p.xt, p.y1, p.tw]
  ];
  function quad(a, b, c, d) {
    v.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    v.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  }
  quad(B[3], B[2], T[2], T[3]); // جانب +z
  quad(B[1], B[0], T[0], T[1]); // جانب −z
  quad(B[0], B[3], T[3], T[0]); // الوجه الأمامي المائل
  quad(B[2], B[1], T[1], T[2]); // الوجه الخلفي
  quad(T[0], T[3], T[2], T[1]); // الحافة العلوية الضيقة
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  return geo;
}

function alongX(geo) {
  geo.rotateZ(-Math.PI / 2); // محور y في Lathe/Cylinder يصبح +x
  return geo;
}

function createSab100Unit() {
  var probe = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({ color: 0xe9e4d3, roughness: 0.5, metalness: 0.02 });
  var hoodMat = new THREE.MeshStandardMaterial({ color: 0xe9e4d3, roughness: 0.5, metalness: 0.02, flatShading: true });
  var alumMat = new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.38, metalness: 0.7 });
  var steelMat = new THREE.MeshStandardMaterial({ color: 0xc9ced3, roughness: 0.24, metalness: 0.92 });
  var darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1f22, roughness: 0.6, metalness: 0.2 });
  var gridMat = new THREE.MeshStandardMaterial({ map: createGrilleTexture(), roughness: 0.45, metalness: 0.55 });
  var panelMat = new THREE.MeshStandardMaterial({ map: createModePanelTexture(), roughness: 0.35, metalness: 0.04 });
  var buttonMat = new THREE.MeshStandardMaterial({ color: 0xa3152a, roughness: 0.32, metalness: 0.04 });

  var parts = {};

  // ---- القاعدة المسطحة (لوح كريمي فوق إطار ألمنيوم رمادي رفيع) ----
  var plateL = 1.72;
  var plateW = 1.12;
  var plateCX = -0.46;
  var plateTop = 0.07;

  var plate = slab(plateL, plateW, 0.05, 0.05, 0.012, bodyMat);
  plate.position.set(plateCX, plateTop, 0);
  probe.add(plate);

  var frame = slab(plateL - 0.004, plateW - 0.004, 0.032, 0.05, 0.006, alumMat);
  frame.position.set(plateCX, plateTop - 0.05, 0);
  probe.add(frame);

  // الوجه الحساس المستطيل (100 سم²) بالشبكة الواقية في الأسفل
  var faceGeo = new THREE.PlaneGeometry(plateL - 0.16, plateW - 0.16);
  faceGeo.rotateX(Math.PI / 2);
  var face = new THREE.Mesh(faceGeo, gridMat);
  face.position.set(plateCX, plateTop - 0.084, 0);
  probe.add(face);
  parts.face = face;

  // ---- الغطاء الهرمي المائل ----
  var plateRear = plateCX + plateL / 2;
  var handleR = 0.16;
  var hoodTopY = plateTop + 0.54;
  var hoodGeo = createHoodGeometry({
    xf: plateCX - plateL / 2 + 0.22,
    xr: plateRear - 0.07,
    xt: plateRear - 0.30,
    xr2: plateRear - 0.09,
    y0: plateTop - 0.002,
    y1: hoodTopY,
    hw: plateW / 2 - 0.09,
    tw: handleR * 0.92
  });
  var hood = new THREE.Mesh(hoodGeo, hoodMat);
  probe.add(hood);

  // ---- المقبض الأسطواني والطوق الخلفي (Lathe على طول x) ----
  var handleY = hoodTopY - handleR + 0.01;
  var hx0 = plateRear - 0.30;
  var handleLen = 1.16;
  var handleGeo = alongX(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(handleR * 0.98, 0),
    new THREE.Vector2(handleR, 0.02),
    new THREE.Vector2(handleR, handleLen * 0.5),
    new THREE.Vector2(handleR * 1.02, handleLen - 0.02),
    new THREE.Vector2(handleR * 1.03, handleLen)
  ], 40));
  var handle = new THREE.Mesh(handleGeo, bodyMat);
  handle.position.set(hx0, handleY, 0);
  probe.add(handle);
  parts.handle = handle;

  // الطوق المتسع في مؤخرة المقبض
  var collarX = hx0 + handleLen;
  var collarGeo = alongX(new THREE.LatheGeometry([
    new THREE.Vector2(handleR * 1.03, 0),
    new THREE.Vector2(0.200, 0.05),
    new THREE.Vector2(0.212, 0.075),
    new THREE.Vector2(0.212, 0.17),
    new THREE.Vector2(0.204, 0.19),
    new THREE.Vector2(0.15, 0.192),
    new THREE.Vector2(0.0, 0.192)
  ], 40));
  var collar = new THREE.Mesh(collarGeo, bodyMat);
  collar.position.set(collarX, handleY, 0);
  probe.add(collar);

  // حلقة معدنية رفيعة ولوحة خلفية مع براغٍ صغيرة
  var ringGeo = alongX(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 40));
  var ring = new THREE.Mesh(ringGeo, alumMat);
  ring.position.set(collarX + 0.198, handleY, 0);
  probe.add(ring);
  for (var s = 0; s < 4; s++) {
    var a = Math.PI / 4 + s * Math.PI / 2;
    var screw = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 10)), darkMat);
    screw.position.set(collarX + 0.21, handleY + Math.sin(a) * 0.135, Math.cos(a) * 0.135);
    probe.add(screw);
  }

  // ---- الموصل المعدني الخلفي (صامولة سداسية + جسم + طرف) ----
  var cx0 = collarX + 0.21;
  var nut = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 6)), steelMat);
  nut.position.set(cx0 + 0.025, handleY, 0);
  probe.add(nut);
  var connBody = new THREE.Mesh(alongX(new THREE.LatheGeometry([
    new THREE.Vector2(0.066, 0),
    new THREE.Vector2(0.066, 0.06),
    new THREE.Vector2(0.058, 0.07),
    new THREE.Vector2(0.058, 0.15),
    new THREE.Vector2(0.052, 0.16),
    new THREE.Vector2(0.030, 0.16),
    new THREE.Vector2(0.030, 0.155),
    new THREE.Vector2(0.0, 0.155)
  ], 28)), steelMat);
  connBody.position.set(cx0 + 0.05, handleY, 0);
  probe.add(connBody);
  // تحزيز خفيف على جسم الموصل
  for (var k = 0; k < 3; k++) {
    var groove = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.0605, 0.0605, 0.006, 28)), darkMat);
    groove.position.set(cx0 + 0.14 + k * 0.022, handleY, 0);
    probe.add(groove);
  }
  var insul = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20)), darkMat);
  insul.position.set(cx0 + 0.209, handleY, 0);
  probe.add(insul);
  parts.connector = connBody;
  parts.connectorX = cx0 + 0.14;

  // ---- اللوحة الحمراء: زر اختيار النمط ومؤشر LED (منحنية على سطح المقبض) ----
  var panelLen = 0.36;
  var panelArc = 1.25; // راديان حول القمة
  var panelGeo = new THREE.CylinderGeometry(handleR + 0.004, handleR + 0.004, panelLen, 16, 1, true,
    -panelArc / 2, panelArc);
  // نصف المحيط العلوي: نديره كي يواجه +y بعد التحويل إلى المحور x
  alongX(panelGeo);
  panelGeo.rotateX(-Math.PI / 2); // مركز القوس (+z) يصبح نحو +y
  var panel = new THREE.Mesh(panelGeo, panelMat);
  panel.position.set(hx0 + 0.36 + panelLen / 2, handleY, 0);
  probe.add(panel);
  parts.panel = panel;

  // الزر نفسه بارز قليلًا
  var btn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.016, 24), buttonMat);
  btn.position.set(hx0 + 0.36 + panelLen * 0.58, handleY + handleR + 0.006, 0);
  probe.add(btn);
  parts.buttonPos = btn.position.clone();

  return { probe: probe, parts: parts, handleY: handleY, handleR: handleR, hx0: hx0, handleLen: handleLen,
    plateCX: plateCX, plateTop: plateTop };
}

function makeLabel(stage, createLeaderPair, id, parent, pos, extra) {
  var el = stage.querySelector('[data-label-id="' + id + '"]');
  var anchor = new THREE.Object3D();
  anchor.position.copy(pos);
  parent.add(anchor);
  var def = { id: id, el: el, anchor: anchor, parent: parent, leader: createLeaderPair() };
  Object.keys(extra || {}).forEach(function (k) { def[k] = extra[k]; });
  return def;
}

export function buildSab100Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var u = createSab100Unit();
  var probe = u.probe;
  probe.position.set(-0.32, -0.10, 0);
  assembly.add(probe);

  var labelDefs = [
    // الوجه الحساس (يظهر عند عرض سطح القياس فقط)
    makeLabel(stage, createLeaderPair, 'surface', probe, new THREE.Vector3(u.plateCX, u.plateTop - 0.088, 0.06), {
      localNormal: new THREE.Vector3(0, -1, 0), minFacing: 0.15, offsetY: 58, preferSide: 1
    }),
    makeLabel(stage, createLeaderPair, 'mode-button', probe, u.parts.buttonPos.clone().add(new THREE.Vector3(0, 0.012, 0)), {
      localNormal: new THREE.Vector3(0, 1, 0), minFacing: 0.05, offsetY: -62, preferSide: -1
    }),
    makeLabel(stage, createLeaderPair, 'handle', probe, new THREE.Vector3(u.hx0 + u.handleLen * 0.82, u.handleY, u.handleR), {
      offsetY: 66, preferSide: 1
    }),
    makeLabel(stage, createLeaderPair, 'connector', probe, new THREE.Vector3(u.parts.connectorX, u.handleY + 0.06, 0), {
      offsetY: -58, preferSide: 1
    })
  ];

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.62,
    defaultPitch: 0.36,
    minPitch: -1.62,
    maxPitch: 0.95,
    bottomViewYaw: 0,
    bottomViewPitch: -Math.PI / 2
  };
}
