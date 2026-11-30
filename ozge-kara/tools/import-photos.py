"""Klinikten gelen gerçek fotoğrafları siteye hazırlar.

Kullanım:
    python3 tools/import-photos.py <klasör> [--keep-colour]

- Dosyaları tarar, EXIF yönünü düzeltir, 1600x1200'e cover-crop yapar.
- `once|before` / `sonra|after` içeren adları eşleştirip vaka çifti üretir:
    assets/img/cases/<slug>-before.jpg / <slug>-after.jpg
- Eşleşmeyenleri tek kare olarak yazar: assets/img/cases/<slug>.jpg
- Sonunda `main.js` içindeki CASES dizisine yapıştırılacak satırları basar.

Gerçek hasta fotoğrafları ağır magenta grade'den geçirilmez; yalnızca hafif
kontrast/renk tutarlılığı uygulanır (--keep-colour ile kapatılabilir).
"""

import os
import re
import sys
import unicodedata

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "cases")
W, H = 1600, 1200
EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"}
BEFORE = r"once|öncesi|önce|before|evvel"
AFTER = r"sonra|sonrası|after|sonuc"


def slugify(text):
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.replace("ı", "i").replace("İ", "I").lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-") or "vaka"


def cover(im):
    im = ImageOps.exif_transpose(im).convert("RGB")
    scale = max(W / im.width, H / im.height)
    if scale < 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left = (im.width - W) // 2
    top = max(0, round((im.height - H) * 0.42))
    return im.crop((left, top, left + W, top + H))


def save(im, path, grade):
    if grade:
        from PIL import ImageEnhance
        im = ImageEnhance.Color(im).enhance(0.94)
        im = ImageEnhance.Contrast(im).enhance(1.05)
    im.save(path, "JPEG", quality=88, optimize=True, progressive=True)
    im.save(os.path.splitext(path)[0] + ".webp", "WEBP", quality=84, method=6)


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    src = os.path.abspath(argv[1])
    grade = "--keep-colour" not in argv
    if not os.path.isdir(src):
        print(f"klasör yok: {src}")
        return 1

    files = sorted(f for f in os.listdir(src) if os.path.splitext(f)[1].lower() in EXT)
    if not files:
        print(f"{src} içinde fotoğraf bulunamadı.")
        return 1

    os.makedirs(OUT, exist_ok=True)
    pairs, singles = {}, []
    for name in files:
        stem = os.path.splitext(name)[0]
        low = stem.lower()
        key = slugify(re.sub(BEFORE + "|" + AFTER, "", low, flags=re.I))
        if re.search(BEFORE, low, re.I):
            pairs.setdefault(key, {})["before"] = name
        elif re.search(AFTER, low, re.I):
            pairs.setdefault(key, {})["after"] = name
        else:
            singles.append((slugify(low), name))

    print(f"{len(files)} fotoğraf · {len(pairs)} vaka eşleşmesi · {len(singles)} tek kare\n")
    snippet = []

    n = 0
    for key, sides in sorted(pairs.items()):
        if "before" not in sides or "after" not in sides:
            missing = "after" if "before" in sides else "before"
            print(f"  ! {key}: '{missing}' fotoğrafı yok, atlandı")
            continue
        n += 1
        for side, name in sides.items():
            im = cover(Image.open(os.path.join(src, name)))
            path = os.path.join(OUT, f"{key}-{side}.jpg")
            save(im, path, grade)
        print(f"  ✓ {key:<28} {sides['before']}  ↔  {sides['after']}")
        snippet.append(
            f'    {{ meta: "FUE · — greft · — ay", '
            f'before: "assets/img/cases/{key}-before.jpg", '
            f'after: "assets/img/cases/{key}-after.jpg" }},'
        )

    for key, name in singles:
        im = cover(Image.open(os.path.join(src, name)))
        save(im, os.path.join(OUT, f"{key}.jpg"), grade)
        print(f"  – {key:<28} {name} (tek kare)")

    print(f"\n{OUT} içine yazıldı.")
    if snippet:
        print("\nmain.js → CASES dizisine yapıştır:")
        print("\n".join(snippet))
        print("\n(meta alanlarına greft sayısı ve süreyi elle gir.)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
