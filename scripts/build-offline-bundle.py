#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء حزمة الدورة للعمل دون إنترنت في قاعة التدريب.

الاستخدام (من أي مكان، بايثون 3 ومكتباته القياسية فقط):
    python scripts/build-offline-bundle.py

الناتج: dist/course-offline.zip ويحتوي مجلداً واحداً course-offline/ فيه:
  - ملفات الموقع (دون .git و node_modules و tests و dist و scripts و testsprite_tests)
  - «تشغيل الدورة.bat»: مشغّل ويندوز يشغّل خادماً محلياً ويفتح المتصفح
  - serve.py: خادم محلي صغير (http.server) بأنواع MIME مضبوطة
  - «اقرأني.txt»: تعليمات مختصرة

يتحقق السكربت أيضاً من أن قائمة PRECACHE في sw.js تطابق الملفات الموجودة.
"""
import os
import re
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
ZIP_PATH = os.path.join(DIST, 'course-offline.zip')
TOP = 'course-offline'
PORT = 8765

# css-src: مصادر الأنماط؛ الصفحات تربط الحزم المولَّدة في assets/css فقط
EXCLUDE_DIRS = {'.git', 'node_modules', 'tests', 'dist', 'scripts', 'css-src',
                'testsprite_tests', '__pycache__', '.github', '.vscode', '.idea',
                'playwright-report', 'test-results', 'blob-report'}
# ملفات التطوير في الجذر لا تدخل حزمة التدريب
EXCLUDE_ROOT_FILES = {'package.json', 'package-lock.json', 'playwright.config.js', '_headers'}
EXCLUDE_EXT = {'.pyc', '.zip'}
# امتدادات مضغوطة أصلاً: تُخزَّن دون ضغط لتسريع البناء والفك
STORED_EXT = {'.pdf', '.webp', '.jpg', '.jpeg', '.png', '.woff2', '.zip'}

# مجلدات يجب أن تكون كل ملفاتها في قائمة الحفظ المسبق لعامل الخدمة
PRECACHE_DIRS = ['assets/css', 'assets/js', 'assets/img', 'assets/fonts', 'assets/vendor']
PRECACHE_SKIP_EXT = {'.txt', '.md'}

BAT_NAME = 'تشغيل الدورة.bat'
README_NAME = 'اقرأني.txt'

# ملاحظة: الملف يُحفظ بترميز UTF-8 ونهايات أسطر CRLF.
# chcp 65001 لعرض العربية، و cd /d "%~dp0" ليعمل من أي مسار ولو كان عربياً.
BAT = r'''@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Course - local server

python --version >nul 2>&1
if not errorlevel 1 (
  python "%~dp0serve.py" {port}
  goto :end
)

py -3 --version >nul 2>&1
if not errorlevel 1 (
  py -3 "%~dp0serve.py" {port}
  goto :end
)

echo.
echo Python 3 is not installed on this computer.
echo Install it from https://www.python.org/downloads/ (tick "Add python.exe to PATH")
echo then run this file again.
echo.
echo لم يُعثر على بايثون 3 في هذا الجهاز. ثبّته ثم أعد تشغيل هذا الملف.
echo.

:end
pause
'''.replace('{port}', str(PORT))

SERVE_PY = '''# -*- coding: utf-8 -*-
"""خادم محلي لتشغيل الدورة دون إنترنت (يعادل python -m http.server).

يضبط أنواع MIME صراحة لأن سجل ويندوز في بعض الأجهزة يعطي ملفات .js
النوع text/plain فيرفض المتصفح تحميل وحدات المجسمات ثلاثية الأبعاد.
يعمل على 127.0.0.1 فقط (هذا الجهاز) ويفتح المتصفح تلقائياً.
"""
import functools
import http.server
import os
import sys
import threading
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
FIRST_PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.mjs': 'text/javascript; charset=utf-8',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.svg': 'image/svg+xml',
        '.webp': 'image/webp',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.woff2': 'font/woff2',
        '.pdf': 'application/pdf',
        '.txt': 'text/plain; charset=utf-8',
    })

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        if ext in self.extensions_map:
            return self.extensions_map[ext]
        return super().guess_type(path)

    def translate_path(self, path):
        # روابط الموقع بلا امتداد (lessons/02) كما على Cloudflare Pages: نخدم lessons/02.html
        full = super().translate_path(path)
        if not os.path.exists(full) and not os.path.splitext(full)[1] and os.path.isfile(full + '.html'):
            return full + '.html'
        return full

    def log_message(self, fmt, *args):
        pass  # إخفاء سجل الطلبات لإبقاء النافذة نظيفة


def main():
    handler = functools.partial(Handler, directory=HERE)
    server = None
    port = FIRST_PORT
    for port in range(FIRST_PORT, FIRST_PORT + 10):
        try:
            server = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
            break
        except OSError:
            continue
    if server is None:
        print('Could not open a local port (%d-%d).' % (FIRST_PORT, FIRST_PORT + 9))
        return 1
    url = 'http://localhost:%d/' % port
    print('')
    print('  The course is running at: ' + url)
    print('  Keep this window open during the training. Close it (or press Ctrl+C) to stop.')
    print('')
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == '__main__':
    sys.exit(main())
'''

README = '''دورة «البحث وتأمين المصادر المشعة» — نسخة العمل دون إنترنت
================================================================

طريقة التشغيل (ويندوز):
1) فُكّ ضغط الملف course-offline.zip في أي مجلد (سطح المكتب أو ذاكرة USB).
2) افتح المجلد course-offline وانقر نقراً مزدوجاً على «تشغيل الدورة.bat».
3) ستظهر نافذة سوداء، ثم يفتح المتصفح تلقائياً على العنوان:
   http://localhost:{port}
4) أبقِ النافذة السوداء مفتوحة طوال التدريب، وأغلقها عند الانتهاء.

المتطلبات:
- بايثون 3 مثبّت على الجهاز (من python.org مع تفعيل خيار Add python.exe to PATH).
- متصفح حديث: Chrome أو Edge أو Firefox.
- لا حاجة إلى الإنترنت: الخطوط والصور والمجسمات ثلاثية الأبعاد كلها داخل الحزمة.

ملاحظات:
- لا تفتح ملف index.html مباشرة بالنقر عليه؛ فالمجسمات ثلاثية الأبعاد
  والعمل دون إنترنت تحتاج إلى التشغيل عبر «تشغيل الدورة.bat».
- إذا ظهر تنبيه من جدار حماية ويندوز فاختر «السماح»؛ الخادم يعمل على هذا الجهاز فقط.
- إذا كان المنفذ {port} مشغولاً يُستخدم المنفذ التالي تلقائياً ({port_next}...)، والعنوان يظهر في النافذة السوداء.
- ملفات PDF تُفتح من الحزمة مباشرة، ولا تحتاج إلى إنترنت.
'''.replace('{port}', str(PORT)).replace('{port_next}', str(PORT + 1))


def to_crlf(text):
    return text.replace('\r\n', '\n').replace('\n', '\r\n')


def collect_files():
    files = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames
                             if d not in EXCLUDE_DIRS and not d.startswith('.'))
        for name in sorted(filenames):
            if name.startswith('.'):
                continue  # .git (ملف في worktree) و .gitignore وغيرها
            if os.path.splitext(name)[1].lower() in EXCLUDE_EXT:
                continue
            if dirpath == ROOT and name in EXCLUDE_ROOT_FILES:
                continue
            full = os.path.join(dirpath, name)
            files.append(os.path.relpath(full, ROOT).replace(os.sep, '/'))
    return files


def check_precache(files):
    """يتأكد أن PRECACHE في sw.js يطابق الملفات الموجودة فعلاً."""
    sw_path = os.path.join(ROOT, 'sw.js')
    src = open(sw_path, encoding='utf-8').read()
    m = re.search(r'var PRECACHE = \[(.*?)\];', src, re.S)
    if not m:
        return ['sw.js: لم يُعثر على قائمة PRECACHE']
    listed = re.findall(r"'([^']+)'", m.group(1))
    errors = []
    existing = set(files)
    for path in listed:
        if path == './':
            continue
        if path not in existing:
            errors.append('sw.js يحفظ ملفاً غير موجود: ' + path)
    for path in files:
        in_dirs = any(path.startswith(d + '/') for d in PRECACHE_DIRS)
        # الصفحات: ملفات HTML في الجذر وفي lessons/ فقط
        # (404.html يعرضه الخادم للروابط الخاطئة فقط، فلا يُحفظ دون اتصال)
        is_page = path.endswith('.html') and path != '404.html' and (path.count('/') == 0 or path.startswith('lessons/'))
        if (in_dirs or is_page) and os.path.splitext(path)[1].lower() not in PRECACHE_SKIP_EXT:
            if path not in listed:
                errors.append('ملف غير موجود في PRECACHE داخل sw.js: ' + path)
    return errors


def main():
    # طباعة العربية دون أخطاء ترميز في نافذة أوامر ويندوز
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except (AttributeError, ValueError):
        pass
    files = collect_files()
    errors = check_precache(files)
    if errors:
        for e in errors:
            print('خطأ: ' + e)
        print('عدّل قائمة PRECACHE في sw.js (وارفع CACHE_VERSION) ثم أعد التشغيل.')
        return 1
    if '--check' in sys.argv:
        print('قائمة PRECACHE مطابقة للملفات.')
        return 0

    os.makedirs(DIST, exist_ok=True)
    tmp = ZIP_PATH + '.tmp'
    total = 0
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for rel in files:
            ext = os.path.splitext(rel)[1].lower()
            ctype = zipfile.ZIP_STORED if ext in STORED_EXT else zipfile.ZIP_DEFLATED
            z.write(os.path.join(ROOT, rel), TOP + '/' + rel, compress_type=ctype)
            total += os.path.getsize(os.path.join(ROOT, rel))
        # .bat: UTF-8 دون BOM (الـ BOM يكسر السطر الأول في cmd) ونهايات CRLF
        z.writestr(TOP + '/' + BAT_NAME, to_crlf(BAT).encode('utf-8'))
        z.writestr(TOP + '/serve.py', to_crlf(SERVE_PY).encode('utf-8'))
        # اقرأني: UTF-8 مع BOM ليفتحه «المفكرة» بالعربية في كل إصدارات ويندوز
        z.writestr(TOP + '/' + README_NAME, b'\xef\xbb\xbf' + to_crlf(README).encode('utf-8'))
    os.replace(tmp, ZIP_PATH)

    size = os.path.getsize(ZIP_PATH)
    print('تم: %s' % os.path.relpath(ZIP_PATH, ROOT))
    print('ملفات الموقع: %d (%.1f MB قبل الضغط)، حجم الحزمة: %.1f MB'
          % (len(files), total / 1048576.0, size / 1048576.0))
    return 0


if __name__ == '__main__':
    sys.exit(main())
