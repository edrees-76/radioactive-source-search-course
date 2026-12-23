// يصوّر نماذج الأجهزة ثلاثية الأبعاد (assets/js/*-3d-model.js) إلى صور WebP بخلفية شفافة.
// السبب: معرض الأجهزة في الصفحة الرئيسية يعرض صورة خفيفة أولًا، ولا يحمّل three.js إلا عند تدوير الجهاز؛
// وصفحة الدخول تحتاج جهاز RadEye بشاشة فارغة تُكتب فوقها القراءة المتغيّرة.
// الصور من العارض نفسه (device-3d-viewer.js بوضع bare)، فأول إطار ثلاثي الأبعاد يطابق الصورة.
//
// الاستعمال: node scripts/render-device-images.mjs            (كل الصور)
//           node scripts/render-device-images.mjs radeye     (جهاز واحد)
// شغّله بعد تعديل نموذج، ثم أضف أي ملف جديد إلى PRECACHE في sw.js.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('@playwright/test');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/img/devices-3d');
const PORT = 4197;

const DEVICES = [
  ['radeye', 'radeye-3d-model.js', 'buildRadeyeModel'],
  ['packeye', 'packeye-3d-model.js', 'buildPackeyeModel'],
  ['radiagem-2000', 'radiagem-2000-3d-model.js', 'buildRadiagem2000Model'],
  ['spir-ace', 'spir-ace-3d-model.js', 'buildSpirAceModel'],
  ['inspector-1000', 'inspector1000-3d-model.js', 'buildInspector1000Model'],
  ['sg-2r', 'radiagem-3d-model.js', 'buildRadiagemModel'],
  ['sabg-15', 'sabg15-3d-model.js', 'buildSabg15Model'],
  ['sab-100', 'sab100-3d-model.js', 'buildSab100Model'],
  ['tele-sttc', 'tele-sttc-3d-model.js', 'buildTeleSttcModel'],
];
const POSTER = 720;
const THUMB = 200;
const COVER = 900;

const only = process.argv.slice(2);
const server = spawn(process.execPath, [path.join(ROOT, 'tests/helpers/static-server.js'), String(PORT)], { stdio: 'ignore' });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function shoot(name, file, fn, cover) {
  const ctx = await browser.newContext({ viewport: { width: 700, height: 700 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${PORT}/offline.html`);
  const urls = await page.evaluate(async ({ file, fn, cover, sizes }) => {
    // الصورة تُقرأ من اللوحة بعد الرسم، فيلزم الاحتفاظ بمحتواها
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      return getContext.call(this, type, /^webgl/.test(type) ? { ...attrs, preserveDrawingBuffer: true } : attrs);
    };
    const c2d = CanvasRenderingContext2D.prototype;
    if (cover) {
      // شاشة بلا رقم ولا مؤشر، وبلا ظل أرضي (الجهاز يتحرك في المشهد)
      const { fillText, moveTo, fill, createRadialGradient } = c2d;
      let skip = false;
      c2d.fillText = function (t, ...a) { if (t !== '0.12') fillText.call(this, t, ...a); };
      c2d.moveTo = function (x, y) { if (x === 56 && y === 220) skip = true; moveTo.call(this, x, y); };
      c2d.fill = function (...a) { if (skip) { skip = false; return; } fill.apply(this, a); };
      c2d.createRadialGradient = function (...a) { const g = createRadialGradient.apply(this, a); g.addColorStop = () => {}; return g; };
    }
    const [viewer, model] = await Promise.all([import('/assets/js/device-3d-viewer.js'), import('/assets/js/' + file)]);
    const stage = document.createElement('div');
    stage.style.cssText = 'position:fixed;inset:0 auto auto 0;width:600px;height:600px;z-index:99';
    document.body.append(stage);
    const api = await viewer.initDevice3DViewer({
      stage, panel: stage, bare: true,
      buildModel(...args) {
        const spec = model[fn](...args);
        if (cover) Object.assign(spec, { defaultYaw: 0, defaultPitch: 0, fill: 0.97 });
        return spec;
      },
    });
    api.setActive(true);
    await new Promise((r) => setTimeout(r, 900));
    const src = stage.querySelector('canvas');
    return Promise.all(sizes.map((size) => new Promise((resolve) => {
      let from = src;
      // تصغير على مراحل: أنعم من خطوة واحدة
      while (from.width / 2 >= size) {
        const half = document.createElement('canvas');
        half.width = half.height = Math.round(from.width / 2);
        half.getContext('2d').drawImage(from, 0, 0, half.width, half.height);
        from = half;
      }
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(from, 0, 0, size, size);
      c.toBlob((b) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(b); }, 'image/webp', 0.86);
    })));
  }, { file, fn, cover, sizes: cover ? [COVER] : [POSTER, THUMB] });
  const names = cover ? [`${name}-cover.webp`] : [`${name}.webp`, `${name}-thumb.webp`];
  urls.forEach((u, i) => fs.writeFileSync(path.join(OUT, names[i]), Buffer.from(u.split(',')[1], 'base64')));
  console.log(names.map((n) => `${n} ${Math.round(fs.statSync(path.join(OUT, n)).size / 1024)}KB`).join('  '));
  await ctx.close();
}

try {
  fs.mkdirSync(OUT, { recursive: true });
  const jobs = DEVICES.filter(([n]) => !only.length || only.includes(n)).map((d) => [...d, false]);
  if (!only.length || only.includes('radeye')) jobs.push([...DEVICES[0], true]);
  // ثلاثة في الوقت نفسه: الرسم بالمعالج فلا نُثقل الجهاز
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map((j) => shoot(...j)));
} finally {
  await browser.close();
  server.kill();
}
