"""ينشئ نسخًا أصغر من صور الدروس للجوال (srcset) في assets/img/cards/.

الاستعمال:
    python scripts/make-image-variants.py assets/img/lessons/X.webp [مسارات أخرى…]
    python scripts/make-image-variants.py --widths 480,800 --force assets/img/hero-field.webp

لكل صورة يكتب assets/img/cards/<الاسم>-<العرض>.webp بالأعراض المطلوبة (افتراضيًا 480 و800)،
بجودة WebP قدرها 78 (تطابق النسخ الموجودة سابقًا)، ويتخطى النسخ الموجودة ما لم يُمرَّر --force.
لا يُنشئ نسخة أعرض من الأصل. بعد التوليد: أضف srcset وsizes إلى وسم <img>، وأضف الملفات
الجديدة إلى PRECACHE في sw.js (سكربت build-offline-bundle.py ينبّه إن نُسيت).
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'img', 'cards')
QUALITY = 78


def main(argv):
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    widths = [480, 800]
    force = False
    paths = []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--force':
            force = True
        elif a == '--widths':
            i += 1
            widths = [int(x) for x in argv[i].split(',')]
        else:
            paths.append(a)
        i += 1
    if not paths:
        print(__doc__)
        return 1
    os.makedirs(OUT_DIR, exist_ok=True)
    for p in paths:
        src = os.path.join(ROOT, p)
        im = Image.open(src)
        base = os.path.splitext(os.path.basename(p))[0]
        for w in widths:
            if w >= im.width:
                print(f'تخطٍّ: {p} عرضه {im.width} لا يزيد على {w}')
                continue
            out = os.path.join(OUT_DIR, f'{base}-{w}.webp')
            if os.path.exists(out) and not force:
                print(f'موجود: {os.path.relpath(out, ROOT)}')
                continue
            h = round(im.height * w / im.width)
            im.convert('RGB').resize((w, h), Image.LANCZOS).save(out, 'WEBP', quality=QUALITY, method=6)
            print(f'كُتب: {os.path.relpath(out, ROOT)} ({w}×{h}، {os.path.getsize(out) // 1024} KB)')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
