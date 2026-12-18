// خادم ملفات ثابت صغير جدًا لتشغيل الموقع أثناء الفحوص (بدون أي مكتبات إضافية).
// يعمل على Windows وLinux وmacOS. الاستخدام: node tests/helpers/static-server.js 4173
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const PORT = Number(process.argv[2] || process.env.PORT || 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', // ضروري لوحدات ES (import)
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

http
  .createServer((req, res) => {
    let urlPath;
    try {
      // فك ترميز الأسماء العربية مثل %D8%A7...
      urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    let file = path.normalize(path.join(ROOT, urlPath));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    // روابط بلا امتداد (lessons/02) كما يخدمها Cloudflare Pages وGitHub Pages
    else if (!fs.existsSync(file) && !path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
    fs.readFile(file, (err, data) => {
      if (err) {
        // صفحة غير موجودة: 404.html كما في Cloudflare Pages وGitHub Pages (الملفات الأخرى: نص عادي)
        const ext = path.extname(file).toLowerCase();
        if (ext === '' || ext === '.html') {
          fs.readFile(path.join(ROOT, '404.html'), (e2, page) => {
            if (e2) res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
            else res.writeHead(404, { 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-store' }).end(page);
          });
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
        return;
      }
      const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(data);
    });
  })
  .listen(PORT, '127.0.0.1', () => console.log(`Static server: http://127.0.0.1:${PORT}/`));
