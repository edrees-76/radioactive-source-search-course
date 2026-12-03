/* نموذج تعليمي ثلاثي الأبعاد لجهاز Radiagem 2000 موصولًا بكابل إلى مجس غاما SG-2R (كاشف NaI)
   (وحدة نموذج تُستخدم مع العارض المشترك radiagem-3d-viewer.js — نموذج توضيحي لا نسخة مطابقة)

   - هيكل Radiagem 2000 يأتي من البنّاء المشترك createRadiagem2000Unit في radiagem-2000-3d-model.js
     كي يطابق النموذج المستقل تمامًا.
   - المجس SG-2R: أسطوانة بيضاء برأس أعرض (بلورة NaI) ومقبض أنحف، ولوحة تمييز الطاقة الحمراء
     (زر En ومؤشر LED) على المقبض، وموصل معدني في الطرف السفلي، ثم كابل رمادي مضفور
     بصندوق وصل أبيض صغير قرب المجس، يتصل بموصل المجس في الطرف العلوي للجهاز
     (صورة assets/img/devices/sg-2r.jpg ودليل 03d ص 6 وص 12 وص 20).
   الوحدة الداخلية للبناء: المليمتر، مصغّرة بالمعامل RADIAGEM_SCALE نفسه. */
import * as THREE from '../vendor/three.module.min.js';
import { createRadiagem2000Unit, RADIAGEM_SCALE } from './radiagem-2000-3d-model.js';

var S = RADIAGEM_SCALE;

function canvasTex(c, aniso) {
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso || 4;
  return tex;
}

// لوحة تمييز الطاقة الحمراء على مقبض المجس: مؤشر LED كهرماني، رمزا العتبة، وزر «En» (دليل 03d ص 12)
function createDiscriminatorTexture() {
  var c = document.createElement('canvas');
  c.width = 160;
  c.height = 320;
  var ctx = c.getContext('2d');
  var g = ctx.createLinearGradient(0, 0, 160, 320);
  g.addColorStop(0, '#d23a35');
  g.addColorStop(1, '#a91f22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 160, 320);
  ctx.strokeStyle = '#f3c7c4';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 148, 308);

  // مؤشر LED
  var lg = ctx.createRadialGradient(76, 48, 2, 80, 52, 18);
  lg.addColorStop(0, '#fff2b0');
  lg.addColorStop(1, '#d99a1c');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(80, 52, 16, 0, Math.PI * 2);
  ctx.fill();

  // رمزا العتبة (خط درجي) أعلى الزر وأسفله
  ctx.strokeStyle = '#f6dcda';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(30, 118);
  ctx.lineTo(80, 118);
  ctx.lineTo(80, 92);
  ctx.lineTo(132, 92);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 268);
  ctx.lineTo(80, 268);
  ctx.lineTo(80, 242);
  ctx.lineTo(132, 242);
  ctx.stroke();

  // زر En
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(80, 180, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f6dcda';
  ctx.font = 'bold 36px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('En', 80, 182);
  return canvasTex(c);
}

// غلاف الكابل المضفور الرمادي
function createBraidTexture() {
  var c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#8b9196';
  ctx.fillRect(0, 0, 64, 64);
  ctx.lineWidth = 5;
  for (var i = -64; i < 128; i += 16) {
    ctx.strokeStyle = '#a7adb2';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 64, 64);
    ctx.stroke();
    ctx.strokeStyle = '#6e7479';
    ctx.beginPath();
    ctx.moveTo(i + 8, 64);
    ctx.lineTo(i + 72, 0);
    ctx.stroke();
  }
  var tex = canvasTex(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// تخريش الجلبة المعدنية للموصلات
function createKnurlTexture() {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 32;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#c8ced3';
  ctx.fillRect(0, 0, 128, 32);
  for (var x = 0; x < 128; x += 6) {
    ctx.fillStyle = '#8c949b';
    ctx.fillRect(x, 0, 2, 32);
    ctx.fillStyle = '#eef1f3';
    ctx.fillRect(x + 3, 0, 1, 32);
  }
  var tex = canvasTex(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

function lathe(points, segs, mat) {
  var v = points.map(function (p) {
    return new THREE.Vector2(p[0], p[1]);
  });
  return new THREE.Mesh(new THREE.LatheGeometry(v, segs || 48), mat);
}

/* ------------- مجس SG-2R (بالمليمتر؛ y=0 عند الطرف السفلي للجسم الأبيض) ------------- */
function createSG2RProbe(mats) {
  var probe = new THREE.Group();
  probe.name = 'sg-2r';
  probe.scale.setScalar(S);

  var white = new THREE.MeshStandardMaterial({ color: 0xf0eee6, roughness: 0.5, metalness: 0.02 });
  var ringMat = new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.55, metalness: 0.02 });

  // الجسم الأبيض: مقبض Ø40 مم، مخروط انتقالي، ورأس الكاشف Ø58 مم بحزّ قرب القمة
  var profile = [
    [0, 0], [15, 0], [21.5, 0.8], [23.6, 2.5], [24.2, 5], [24.2, 10.5], [22.6, 12.2], [20.4, 13.4], [20, 14.5],
    [20, 132], [20.8, 133], [21.2, 135], [21.2, 139], [20.8, 141], [20.4, 142],
    [21.5, 144], [26.5, 154], [28.6, 158], [29, 161],
    [29, 207], [28.2, 208.2], [28.2, 210.8], [29, 212],
    [29, 228], [28.6, 230.6], [27.4, 232], [25.6, 232.6], [24.5, 232.6], [24, 231.6], [0, 231.6]
  ];
  probe.add(lathe(profile, 56, white));

  // حلقة خفيفة عند أعلى المقبض وتحت المخروط
  var ring = new THREE.Mesh(new THREE.TorusGeometry(21.1, 0.5, 6, 48), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 137;
  probe.add(ring);

  // لوحة تمييز الطاقة الحمراء الملصقة على المقبض (منحنية مع السطح)
  var labelW = 16;
  var arc = labelW / 20.15;
  var discGeo = new THREE.CylinderGeometry(20.15, 20.15, 32, 10, 1, true, -arc / 2, arc);
  var disc = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({
    map: createDiscriminatorTexture(), roughness: 0.38, metalness: 0.02
  }));
  disc.position.y = 92;
  probe.add(disc);
  // زر En البارز قليلًا
  var enBtn = new THREE.Mesh(new THREE.SphereGeometry(6, 18, 6, 0, Math.PI * 2, 0, 0.75), new THREE.MeshStandardMaterial({
    color: 0xc0282a, roughness: 0.35, metalness: 0.02, transparent: true, opacity: 0.55
  }));
  enBtn.rotation.x = Math.PI / 2;
  enBtn.position.set(0, 92 - (180 - 160) * 32 / 320, 20.15 - 6 * Math.cos(0.75) + 0.2);
  probe.add(enBtn);

  // الموصل المعدني الثابت في قاعدة المجس + قابس الكابل المخرّش + واقي الانحناء
  var steel = mats.steel;
  probe.add(lathe([[0, 0.5], [9, 0.5], [9, -6], [7.6, -7], [7.6, -10], [0, -10]], 32, steel));
  var knurl = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 24, 32, 1, false), mats.knurl);
  knurl.position.y = -23;
  probe.add(knurl);
  probe.add(lathe([[0, -35], [8.2, -35], [7.6, -36.5], [6.4, -40], [6.4, -44], [5.6, -45.5], [0, -45.5]], 32, steel));
  // واقي الانحناء الرمادي الداكن
  probe.add(lathe([[0, -45.5], [5.2, -45.5], [5, -52], [4.1, -59], [3.4, -63], [0, -63]], 24, mats.boot));

  probe.userData.cableStart = new THREE.Vector3(0, -63, 0);
  return probe;
}

// قابس الكابل على موصل الجهاز العلوي (يُضاف إلى وحدة الجهاز، بالمليمتر)
function addMeterPlug(meter, mats) {
  var top = meter.userData.anchors.portTop;
  var g = new THREE.Group();
  g.position.copy(top);
  g.add(lathe([[0, 0], [8.2, 0], [8.2, 2], [7.6, 3], [0, 3]], 32, mats.steel));
  var knurl = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.4, 15, 32), mats.knurl);
  knurl.position.y = 10.5;
  g.add(knurl);
  g.add(lathe([[0, 18], [8.4, 18], [7.4, 20], [6.2, 22], [0, 22]], 32, mats.steel));
  g.add(lathe([[0, 22], [5.2, 22], [5, 28], [4, 36], [3.4, 40], [0, 40]], 24, mats.boot));
  meter.add(g);
  return new THREE.Vector3(top.x, top.y + 40, top.z);
}

function roundedBoxGeometry(w, h, d, r) {
  var s = new THREE.Shape();
  var x0 = -w / 2;
  var y0 = -h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0);
  s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r);
  s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h);
  s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  var geo = new THREE.ExtrudeGeometry(s, {
    depth: d - 2 * r * 0.6, bevelEnabled: true, bevelThickness: r * 0.6, bevelSize: r * 0.5,
    bevelSegments: 3, curveSegments: 6
  });
  geo.center();
  return geo;
}

// تحريك نقطتي «الجهاز» و«المجس» حسب موضع الكاميرا كي تبقيا على السطح المواجه لها
var camLocal = new THREE.Vector3();
function updateTrackedAnchors(labelDefs, camera) {
  for (var i = 0; i < labelDefs.length; i++) {
    var item = labelDefs[i];
    if (!item.trackSurface || !item.parent) continue;

    camLocal.copy(camera.position);
    item.parent.worldToLocal(camLocal);

    if (item.trackSurface === 'cylinder') {
      var len = Math.hypot(camLocal.x, camLocal.z) || 1;
      item.anchor.position.set((camLocal.x / len) * 29.5, 188, (camLocal.z / len) * 29.5);
    } else if (item.trackSurface === 'box') {
      var bLen = Math.hypot(camLocal.x, camLocal.z) || 1;
      var nx = camLocal.x / bLen;
      var nz = camLocal.z / bLen;
      var back = nz < -0.3;
      // أمامًا: أسفل لوحة الأزرار؛ خلفًا: أسفل مكوّن البطارية
      var yPos = back ? -40 : -66;
      item.offsetY = back ? 40 : 44;
      var ax = Math.abs(nx) > 0.72 ? Math.sign(nx) * 41 : nx * 18;
      var az = Math.abs(nz) > 0.35 ? Math.sign(nz) * (back ? 20.5 : 24.6) : nz * 20;
      item.anchor.position.set(ax, yPos, az);
    }
  }
}

export function buildRadiagemModel(stage, createLeaderPair) {
  var assembly = new THREE.Group();

  var mats = {
    steel: new THREE.MeshStandardMaterial({ color: 0xc4cad0, roughness: 0.28, metalness: 0.85 }),
    knurl: new THREE.MeshStandardMaterial({ map: createKnurlTexture(), roughness: 0.35, metalness: 0.8 }),
    boot: new THREE.MeshStandardMaterial({ color: 0x5d6368, roughness: 0.7, metalness: 0.05 })
  };

  var radiagem = createRadiagem2000Unit({ reading: { value: '0.12', unit: 'µSv/h' } });
  radiagem.position.set(-0.8, 0.02, 0.06);
  radiagem.rotation.set(0, 0.06, 0.03);
  assembly.add(radiagem);
  var meterCableLocal = addMeterPlug(radiagem, mats);

  var sg2r = createSG2RProbe(mats);
  sg2r.position.set(0.78, -0.96, -0.04);
  assembly.add(sg2r);

  assembly.updateMatrixWorld(true);
  var pMeter = radiagem.localToWorld(meterCableLocal.clone());
  var pProbe = sg2r.localToWorld(sg2r.userData.cableStart.clone());

  // صندوق الوصل الأبيض الصغير أسفل المجس (يظهر في صورة SG-2R ودليل 03d ص 12)
  var boxMat = new THREE.MeshStandardMaterial({ color: 0xeceae2, roughness: 0.5, metalness: 0.02 });
  var box = new THREE.Mesh(roundedBoxGeometry(26 * S, 26 * S, 16 * S, 4 * S), boxMat);
  var boxPos = new THREE.Vector3(pProbe.x - 0.02, pProbe.y - 0.62, pProbe.z);
  box.position.copy(boxPos);
  box.rotation.z = 0.12;
  assembly.add(box);

  var braid = createBraidTexture();
  var cableMat = new THREE.MeshStandardMaterial({ map: braid, roughness: 0.55, metalness: 0.35 });
  var cableR = 3.4 * S;

  // كابل قصير مستقيم من قابس المجس إلى الصندوق
  var shortCurve = new THREE.CatmullRomCurve3([
    pProbe.clone(),
    new THREE.Vector3(pProbe.x, pProbe.y - 0.2, pProbe.z),
    new THREE.Vector3(boxPos.x + 0.005, boxPos.y + 0.12, boxPos.z)
  ]);
  var shortGeo = new THREE.TubeGeometry(shortCurve, 12, cableR, 10, false);
  var b1 = braid.clone();
  b1.repeat.set(12, 1);
  b1.needsUpdate = true;
  assembly.add(new THREE.Mesh(shortGeo, new THREE.MeshStandardMaterial({ map: b1, roughness: 0.55, metalness: 0.35 })));

  // الكابل الطويل: يصعد من أعلى الجهاز، ينعطف خلفه نحو اليمين، ينزل بين الجهاز والمجس،
  // ثم يدخل جانب صندوق الوصل
  var c = new THREE.CatmullRomCurve3([
    pMeter.clone(),
    new THREE.Vector3(pMeter.x + 0.01, pMeter.y + 0.16, pMeter.z - 0.02),
    new THREE.Vector3(pMeter.x + 0.16, pMeter.y + 0.34, pMeter.z - 0.12),
    new THREE.Vector3(pMeter.x + 0.42, pMeter.y + 0.22, -0.3),
    new THREE.Vector3(0.12, 0.6, -0.36),
    new THREE.Vector3(0.06, -0.3, -0.34),
    new THREE.Vector3(0.0, -1.2, -0.22),
    new THREE.Vector3(0.12, -1.74, -0.06),
    new THREE.Vector3(boxPos.x - 0.34, boxPos.y - 0.06, boxPos.z),
    new THREE.Vector3(boxPos.x - 0.15, boxPos.y - 0.03, boxPos.z)
  ], false, 'centripetal');
  var longGeo = new THREE.TubeGeometry(c, 160, cableR, 10, false);
  var b2 = braid.clone();
  b2.repeat.set(Math.round(c.getLength() / (cableR * 3)), 1);
  b2.needsUpdate = true;
  cableMat.map = b2;
  assembly.add(new THREE.Mesh(longGeo, cableMat));

  // جلبتا دخول الكابل إلى الصندوق
  var glandGeo = new THREE.CylinderGeometry(4.6 * S, 4.2 * S, 6 * S, 16);
  var glandTop = new THREE.Mesh(glandGeo, mats.boot);
  glandTop.position.set(boxPos.x + 0.005, boxPos.y + 0.175, boxPos.z);
  assembly.add(glandTop);
  var glandSide = new THREE.Mesh(glandGeo, mats.boot);
  glandSide.rotation.z = Math.PI / 2;
  glandSide.position.set(boxPos.x - 0.175, boxPos.y - 0.025, boxPos.z);
  assembly.add(glandSide);

  var A = radiagem.userData.anchors;
  var labelDefs = [
    {
      id: 'screen',
      el: stage.querySelector('[data-label-id="screen"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      localNormal: new THREE.Vector3(0, 0, 1),
      minFacing: 0.14,
      offsetY: -46,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'device',
      el: stage.querySelector('[data-label-id="device"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      trackSurface: 'box',
      offsetY: 44,
      preferSide: -1,
      leader: createLeaderPair()
    },
    {
      id: 'battery',
      el: stage.querySelector('[data-label-id="battery"]'),
      anchor: new THREE.Object3D(),
      parent: radiagem,
      localNormal: new THREE.Vector3(0, 0, -1),
      minFacing: 0.18,
      offsetY: 36,
      preferSide: 1,
      leader: createLeaderPair()
    },
    {
      id: 'probe',
      el: stage.querySelector('[data-label-id="probe"]'),
      anchor: new THREE.Object3D(),
      parent: sg2r,
      trackSurface: 'cylinder',
      offsetY: -22,
      preferSide: 1,
      leader: createLeaderPair()
    }
  ];

  labelDefs[0].anchor.position.copy(A.screen);
  radiagem.add(labelDefs[0].anchor);

  labelDefs[1].anchor.position.set(0, -66, 24.6);
  radiagem.add(labelDefs[1].anchor);

  labelDefs[2].anchor.position.copy(A.battery);
  radiagem.add(labelDefs[2].anchor);

  labelDefs[3].anchor.position.set(0, 188, 29.5);
  sg2r.add(labelDefs[3].anchor);

  return {
    assembly: assembly,
    labelDefs: labelDefs,
    defaultYaw: -0.26,
    defaultPitch: 0.14,
    updateAnchors: function (camera) {
      updateTrackedAnchors(labelDefs, camera);
    }
  };
}
