/* نموذج تعليمي توضيحي ثلاثي الأبعاد لمجس SABG-15+ استنادًا إلى دليل الدورة 03d (ص 13 من PDF / المطبوعة 12)
   وصورة المجس (assets/img/devices/sabg-15.jpg). الشكل والنسب تقريبية؛ ليس نسخة هندسية مطابقة.
   المحور x: من مركز الرأس الدائري (0) نحو الموصل الخلفي (موجب)؛ y للأعلى؛ الوجه الحساس نحو −y. */
import * as THREE from '../vendor/three.module.min.js';

var HEAD_R = 0.62;      // نصف قطر الرأس الأبيض
var BUMPER_R = 0.715;   // الحلقة المطاطية الداكنة حول الحافة السفلية
var WINDOW_R = 0.43;    // نصف قطر الوجه الحساس (15.5 سم² تقريبًا بنسبة الرأس)
var BOTTOM_Y = -0.21;
var RIM_TOP_Y = -0.05;
var DOME_TOP_Y = 0.42;

// ارتفاع سطح القبة البيضاء على بعد r من محور الرأس
function domeY(r) {
  var t = Math.min(1, r / HEAD_R);
  return RIM_TOP_Y + (DOME_TOP_Y - RIM_TOP_Y) * Math.pow(Math.max(0, 1 - t * t), 0.42);
}

// المقبض: نصف قطر يتناقص من العنق المتسع نحو المؤخرة، ومقطع بيضوي قليلًا
var HANDLE_CY = 0.06;
var HANDLE_SY = 0.86;
var HANDLE_END = 2.02;
function handleR(x) {
  if (x <= 0.30) return 0.30;
  if (x <= 0.95) {
    var t = (x - 0.30) / 0.65;
    var e = t * t * (3 - 2 * t);
    return 0.30 + (0.235 - 0.30) * e;
  }
  return 0.235 + (0.21 - 0.235) * Math.min(1, (x - 0.95) / (HANDLE_END - 0.95));
}

function createCircularGridTexture() {
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  var ctx = c.getContext('2d');

  // غشاء النافذة الداكن تحت الشبكة
  ctx.fillStyle = '#1d2124';
  ctx.fillRect(0, 0, c.width, c.height);

  // شبكة حماية معدنية بفتحات سداسية التوزيع (كما في صورة الدليل ص 13 من PDF)
  ctx.fillStyle = '#a9b0b6';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#202428';
  var step = 26;
  var row = 0;
  for (var y = 8; y < c.height + step; y += step * 0.866) {
    var offsetX = (row % 2) * (step * 0.5);
    for (var x = 4 + offsetX; x < c.width + step; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 10.2, 0, Math.PI * 2);
      ctx.fill();
    }
    row++;
  }

  // تظليل دائري عند الحافة الداخلية لإبراز عمق الفتحة
  var grad = ctx.createRadialGradient(256, 256, 170, 256, 256, 256);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.85, 'rgba(0,0,0,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function alongX(geo) {
  geo.rotateZ(-Math.PI / 2); // محور y يصبح +x
  return geo;
}

function createSabg15Unit() {
  var probe = new THREE.Group();

  var bodyMat = new THREE.MeshStandardMaterial({ color: 0xeceae3, roughness: 0.55, metalness: 0.02 });
  var rubberMat = new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.85, metalness: 0.02 });
  var faceRingMat = new THREE.MeshStandardMaterial({ color: 0xcfcdc5, roughness: 0.6, metalness: 0.05 });
  var redMat = new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.5, metalness: 0.02 });
  var steelMat = new THREE.MeshStandardMaterial({ color: 0xc6ccd2, roughness: 0.26, metalness: 0.9 });
  var darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x6b7178, roughness: 0.35, metalness: 0.85 });
  var darkMat = new THREE.MeshStandardMaterial({ color: 0x181b1e, roughness: 0.6, metalness: 0.2 });
  var gridMat = new THREE.MeshStandardMaterial({ map: createCircularGridTexture(), roughness: 0.45, metalness: 0.5 });

  // ---- القبة البيضاء (Lathe من دالة السطح) ----
  var domePts = [];
  var N = 22;
  for (var i = 0; i <= N; i++) {
    var r = HEAD_R * Math.sin((Math.PI / 2) * i / N); // نقاط أكثف قرب الحافة
    domePts.push(new THREE.Vector2(r, domeY(r)));
  }
  domePts.push(new THREE.Vector2(HEAD_R, RIM_TOP_Y - 0.03));
  domePts.reverse(); // ترتيب من الحافة نحو القمة كي تتجه المتجهات العمودية للخارج
  var domeGeo = new THREE.LatheGeometry(domePts, 56);
  var dome = new THREE.Mesh(domeGeo, bodyMat);
  probe.add(dome);

  // ---- الحلقة المطاطية الداكنة حول الحافة السفلية ----
  var bumperGeo = new THREE.LatheGeometry([
    new THREE.Vector2(HEAD_R - 0.02, RIM_TOP_Y),
    new THREE.Vector2(BUMPER_R - 0.02, RIM_TOP_Y - 0.004),
    new THREE.Vector2(BUMPER_R, RIM_TOP_Y - 0.03),
    new THREE.Vector2(BUMPER_R + 0.004, (RIM_TOP_Y + BOTTOM_Y) / 2),
    new THREE.Vector2(BUMPER_R, BOTTOM_Y + 0.025),
    new THREE.Vector2(BUMPER_R - 0.03, BOTTOM_Y),
    new THREE.Vector2(HEAD_R - 0.05, BOTTOM_Y)
  ].reverse(), 56); // ترتيب من الأسفل للأعلى كي تتجه المتجهات العمودية للخارج
  probe.add(new THREE.Mesh(bumperGeo, rubberMat));

  // ---- الوجه السفلي: حلقة فاتحة + الشبكة الدائرية ----
  var faceRingGeo = new THREE.RingGeometry(WINDOW_R, HEAD_R - 0.04, 56);
  faceRingGeo.rotateX(Math.PI / 2);
  var faceRing = new THREE.Mesh(faceRingGeo, faceRingMat);
  faceRing.position.y = BOTTOM_Y + 0.002;
  probe.add(faceRing);

  var faceGeo = new THREE.CircleGeometry(WINDOW_R, 56);
  faceGeo.rotateX(Math.PI / 2);
  var face = new THREE.Mesh(faceGeo, gridMat);
  face.position.y = BOTTOM_Y + 0.006;
  probe.add(face);

  // ---- المقبض المندمج مع الرأس (Lathe على طول x بمقطع بيضوي) ----
  var hPts = [];
  var x0 = 0.12;
  hPts.push(new THREE.Vector2(0.0, 0));
  var steps = 26;
  for (var k = 0; k <= steps; k++) {
    var x = x0 + (HANDLE_END - x0) * k / steps;
    hPts.push(new THREE.Vector2(handleR(x), x - x0));
  }
  hPts.push(new THREE.Vector2(handleR(HANDLE_END) - 0.02, HANDLE_END - x0 + 0.02));
  hPts.push(new THREE.Vector2(0.0, HANDLE_END - x0 + 0.02));
  var handleGeo = alongX(new THREE.LatheGeometry(hPts, 44));
  var handle = new THREE.Mesh(handleGeo, bodyMat);
  handle.position.set(x0, HANDLE_CY, 0);
  handle.scale.set(1, HANDLE_SY, 1);
  probe.add(handle);

  // ---- الملصق الأحمر أعلى الرأس قرب العنق (منحنٍ على السطح) ----
  var labelGeo = new THREE.PlaneGeometry(0.42, 0.21, 16, 8);
  labelGeo.rotateX(-Math.PI / 2);
  var pos = labelGeo.attributes.position;
  var lx0 = 0.08;
  for (var v = 0; v < pos.count; v++) {
    var px = pos.getX(v) + lx0;
    var pz = pos.getZ(v);
    var yd = domeY(Math.sqrt(px * px + pz * pz));
    var hr = handleR(px);
    var yh = Math.abs(pz) < hr ? HANDLE_CY + HANDLE_SY * Math.sqrt(hr * hr - pz * pz) : -1;
    pos.setXYZ(v, px, Math.max(yd, yh) + 0.006, pz);
  }
  labelGeo.computeVertexNormals();
  var label = new THREE.Mesh(labelGeo, redMat);
  probe.add(label);

  // ---- مؤخرة المقبض والموصل المعدني (نمط LEMO تقريبي) ----
  var cx = HANDLE_END + 0.02;
  var endRing = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.13, 0.14, 0.03, 32)), darkSteelMat);
  endRing.position.set(cx + 0.005, HANDLE_CY, 0);
  probe.add(endRing);
  var nut = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6)), steelMat);
  nut.position.set(cx + 0.05, HANDLE_CY, 0);
  probe.add(nut);
  var neck = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 20)), steelMat);
  neck.position.set(cx + 0.11, HANDLE_CY, 0);
  probe.add(neck);
  var plug = new THREE.Mesh(alongX(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(0.062, 0),
    new THREE.Vector2(0.068, 0.012),
    new THREE.Vector2(0.068, 0.11),
    new THREE.Vector2(0.058, 0.125),
    new THREE.Vector2(0.034, 0.125),
    new THREE.Vector2(0.0, 0.125)
  ], 28)), steelMat);
  plug.position.set(cx + 0.14, HANDLE_CY, 0);
  probe.add(plug);
  for (var g = 0; g < 4; g++) {
    var groove = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.0695, 0.0695, 0.006, 28)), darkSteelMat);
    groove.position.set(cx + 0.17 + g * 0.02, HANDLE_CY, 0);
    probe.add(groove);
  }
  var insul = new THREE.Mesh(alongX(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 20)), darkMat);
  insul.position.set(cx + 0.267, HANDLE_CY, 0);
  probe.add(insul);

  return { probe: probe, connectorX: cx + 0.19 };
}

function makeLabel(stage, createLeaderPair, id, parent, pos, extra) {
  var anchor = new THREE.Object3D();
  anchor.position.copy(pos);
  parent.add(anchor);
  var def = {
    id: id,
    el: stage.querySelector('[data-label-id="' + id + '"]'),
    anchor: anchor,
    parent: parent,
    leader: createLeaderPair()
  };
  Object.keys(extra || {}).forEach(function (k) { def[k] = extra[k]; });
  return def;
}

export function buildSabg15Model(stage, createLeaderPair) {
  var assembly = new THREE.Group();
  var u = createSabg15Unit();
  var probe = u.probe;
  probe.position.set(-0.90, 0.04, 0);
  assembly.add(probe);

  var hx = 1.45;
  var labelDefs = [
    // الوجه الحساس (يظهر عند عرض سطح القياس فقط)
    makeLabel(stage, createLeaderPair, 'surface', probe, new THREE.Vector3(0, BOTTOM_Y - 0.002, 0.06), {
      localNormal: new THREE.Vector3(0, -1, 0), minFacing: 0.15, offsetY: 112, preferSide: 1
    }),
    makeLabel(stage, createLeaderPair, 'head', probe, new THREE.Vector3(-0.22, domeY(0.22) + 0.004, 0), {
      localNormal: new THREE.Vector3(0, 1, 0), minFacing: 0.05, offsetY: -70, preferSide: -1
    }),
    makeLabel(stage, createLeaderPair, 'handle', probe,
      new THREE.Vector3(hx, HANDLE_CY, handleR(hx)), { offsetY: 70, preferSide: 1 }),
    makeLabel(stage, createLeaderPair, 'connector', probe,
      new THREE.Vector3(u.connectorX, HANDLE_CY + 0.07, 0), { offsetY: -62, preferSide: 1 })
  ];

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.62,
    defaultPitch: 0.42,
    minPitch: -1.62,
    maxPitch: 0.95,
    bottomViewYaw: 0,
    bottomViewPitch: -Math.PI / 2
  };
}
