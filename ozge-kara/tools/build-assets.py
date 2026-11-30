"""Builds every image / video asset used by the site.

Sources are CC0 photographs from StockSnap (via the Openverse index) plus
procedurally rendered artwork. Everything is graded to one dark, warm-magenta
palette so the page looks like a single photo shoot.
"""

import math
import os
import random
import subprocess
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
VID = os.path.join(ROOT, "assets", "video")
CACHE = os.path.join(ROOT, ".cache")
for d in (IMG, VID, CACHE):
    os.makedirs(d, exist_ok=True)

UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/125.0 Safari/537.36"
)

PHOTOS = {
    "hero": ("JNNTXSXGOO", 1920, 1080, 0.5, 0.42),
    "reel": ("ASMG0XOU6M", 1600, 900, 0.5, 0.26),
    "step": ("EDI8LWKSBB", 900, 1200, 0.5, 0.45),
    "card-a": ("I9AW11TY89", 720, 900, 0.5, 0.5),
    "card-b": ("R6CKAMVOMZ", 720, 900, 0.55, 0.5),
    "card-c": ("A5M4RVGZKE", 720, 900, 0.5, 0.5),
    "collage-1": ("EC5F968852", 640, 800, 0.5, 0.45),
    "collage-2": ("811926DC8B", 640, 800, 0.5, 0.5),
    "collage-3": ("PN5KM1RHOG", 640, 800, 0.5, 0.5),
    "collage-4": ("IO9W6ZMG1V", 640, 800, 0.42, 0.35),
    "collage-5": ("6R7KCXBEEE", 640, 800, 0.5, 0.45),
    "pricing": ("W5T564U6YN", 800, 1100, 0.5, 0.45),
    "contact": ("UYPK53YC65", 760, 950, 0.5, 0.58),
    "footer": ("UYPK53YC65", 1920, 1080, 0.5, 0.55),
    "avatar": ("IO9W6ZMG1V", 240, 240, 0.46, 0.16),
    "result-before": ("IO9W6ZMG1V", 1600, 1200, 0.46, 0.30),
    "result-after": ("IO9W6ZMG1V", 1600, 1200, 0.46, 0.30),
}

GRADES = {
    "before": (0.92, (14, 12, 16), (236, 232, 230), 0.94, 0.02),
    "dark": (0.30, (18, 4, 16), (255, 236, 226), 1.12, 0.01),
    "warm": (0.18, (26, 6, 18), (255, 226, 206), 1.08, 0.02),
    "mono": (1.00, (12, 8, 14), (255, 245, 240), 1.16, 0.00),
}


def fetch(photo_id):
    path = os.path.join(CACHE, photo_id + ".jpg")
    if os.path.exists(path) and os.path.getsize(path) > 40000:
        return path
    url = "https://cdn.stocksnap.io/img-thumbs/960w/%s.jpg" % photo_id
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": "https://stocksnap.io/"})
    with urllib.request.urlopen(req, timeout=45) as r, open(path, "wb") as f:
        f.write(r.read())
    return path


def crop_to(im, w, h, fx, fy):
    target = w / h
    src = im.width / im.height
    if src > target:
        nw = int(im.height * target)
        x = int((im.width - nw) * fx)
        box = (x, 0, x + nw, im.height)
    else:
        nh = int(im.width / target)
        y = int((im.height - nh) * fy)
        box = (0, y, im.width, y + nh)
    return im.crop(box).resize((w, h), Image.LANCZOS)


def grade(im, preset="dark", vignette=0.55, grain=7.0, glow=(255, 60, 130), glow_pos=(0.72, 0.25)):
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    desat, sh, hi, contrast, lift = GRADES[preset]
    lum = arr @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    arr = arr * (1 - desat) + lum[..., None] * desat
    arr = arr + (np.array(sh, np.float32) / 255.0) * (1 - lum[..., None]) * 0.55
    arr = arr + (np.array(hi, np.float32) / 255.0 - 0.5) * lum[..., None] * 0.10
    arr = np.clip((arr - 0.5) * contrast + 0.5 + lift, 0, 1)

    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w / 2, h / 2
    d = np.sqrt(((xx - cx) / (w * 0.62)) ** 2 + ((yy - cy) / (h * 0.62)) ** 2)
    arr *= (1 - vignette * np.clip(d - 0.35, 0, 1.4) ** 1.5)[..., None]
    gx, gy = glow_pos[0] * w, glow_pos[1] * h
    gd = np.sqrt(((xx - gx) / (w * 0.75)) ** 2 + ((yy - gy) / (h * 0.75)) ** 2)
    key = np.clip(1 - gd, 0, 1) ** 2.2
    arr = arr + (np.array(glow, np.float32) / 255.0) * key[..., None] * 0.30 * (0.35 + 0.65 * lum[..., None])

    if grain:
        rng = np.random.default_rng(7)
        n = rng.normal(0, grain / 255.0, (h, w, 1)).astype(np.float32)
        arr = arr + n * (1 - arr * 0.55)
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))


def save(im, name, quality=84):
    im.save(os.path.join(IMG, name + ".jpg"), "JPEG", quality=quality, optimize=True, progressive=True)
    im.save(os.path.join(IMG, name + ".webp"), "WEBP", quality=quality, method=6)


def build_photos():
    for name, (pid, w, h, fx, fy) in PHOTOS.items():
        src = Image.open(fetch(pid))
        im = crop_to(src, w, h, fx, fy)
        if name == "result-before":
            im = im.filter(ImageFilter.GaussianBlur(0.8))
            im = grade(im, preset="before", vignette=0.78, grain=9.0, glow=(150, 150, 160), glow_pos=(0.5, 0.2))
        elif name == "result-after":
            im = grade(im, preset="warm", vignette=0.34, grain=4.0, glow=(255, 190, 170), glow_pos=(0.62, 0.18))
        elif name == "step":
            im = grade(im, preset="dark", vignette=0.80, grain=8.0)
            im = ImageEnhance.Brightness(im).enhance(0.58)
        else:
            preset = "mono" if name in ("hero", "reel") else ("warm" if name in ("card-a", "collage-2") else "dark")
            vig = 0.45 if name == "avatar" else (0.82 if name == "reel" else 0.6)
            im = grade(im, preset=preset, vignette=vig)
        if name in ("hero", "footer"):
            im.save(os.path.join(IMG, name + ".jpg"), "JPEG", quality=88, optimize=True, progressive=True)
            im.save(os.path.join(IMG, name + ".webp"), "WEBP", quality=86, method=6)
        else:
            save(im, name)
        print("photo", name)


PINK = (255, 77, 141)
AMBER = (255, 168, 96)


def _noise(size, octaves=5, seed=3):
    rng = np.random.default_rng(seed)
    out = np.zeros(size, np.float32)
    amp = 1.0
    for o in range(octaves):
        n = max(2, size[0] >> (octaves - o))
        m = max(2, size[1] >> (octaves - o))
        g = rng.random((m, n)).astype(np.float32)
        layer = np.asarray(
            Image.fromarray((g * 255).astype(np.uint8)).resize((size[1], size[0]), Image.BICUBIC),
            np.float32,
        ) / 255.0
        out += layer * amp
        amp *= 0.55
    out -= out.min()
    return out / out.max()


def _glow_layer(size, points, radius_scale=0.55):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    acc = np.zeros((h, w), np.float32)
    for (px, py, r, power) in points:
        d = np.sqrt(((xx - px * w) / (w * radius_scale)) ** 2 + ((yy - py * h) / (h * radius_scale)) ** 2)
        acc += np.clip(1 - d / r, 0, 1) ** power
    return np.clip(acc, 0, 1)


def follicle_map(w, h, density=1.0, hairline=0.62, seed=11):
    scale = 2
    W, H = w * scale, h * scale
    img = Image.new("RGB", (W, H), (9, 8, 10))
    d = ImageDraw.Draw(img, "RGBA")

    cx, cy = W * 0.5, H * 0.60
    rw, rh = W * 0.30, H * 0.44

    bg = _glow_layer((W, H), [(0.5, 0.35, 1.5, 2.4), (0.78, 0.7, 1.1, 2.8)])
    bg = (bg * 255 * 0.20).astype(np.uint8)
    img = Image.composite(Image.new("RGB", (W, H), (34, 10, 26)), img, Image.fromarray(bg).convert("L"))

    for i in range(70, 0, -1):
        t = i / 70
        d.ellipse(
            [cx - rw * t, cy - rh * t, cx + rw * t, cy + rh * t],
            fill=(int(16 + 26 * (1 - t)), int(10 + 12 * (1 - t)), int(14 + 16 * (1 - t)), 255),
        )

    rng = random.Random(seed)
    rows = 46
    for row in range(rows):
        v = row / (rows - 1)
        y0 = cy - rh + v * rh * 1.18
        edge = 1.0 - (hairline + (1 - density) * 0.16) * (1 - v) ** 1.6
        for k in range(-26, 27):
            u = k / 26
            if abs(u) > edge:
                continue
            if rng.random() > (0.24 + 0.76 * density) * (1 - 0.35 * v):
                continue
            x = cx + u * rw * (1.02 - 0.22 * v) + rng.uniform(-3, 3) * scale
            y = y0 + rng.uniform(-3, 3) * scale
            ang = -math.pi / 2 + u * 0.9 + rng.uniform(-0.25, 0.25)
            length = rng.uniform(10, 30) * scale * (0.55 + 0.45 * density)
            ex, ey = x + math.cos(ang) * length, y + math.sin(ang) * length
            tone = rng.random()
            col = (int(120 + 100 * tone), int(96 + 60 * tone), int(88 + 50 * tone))
            d.line([(x, y), (ex, ey)], fill=col + (int(70 + 90 * density),), width=max(1, scale))
            d.ellipse(
                [x - 1.6 * scale, y - 1.6 * scale, x + 1.6 * scale, y + 1.6 * scale],
                fill=(255, 214, 190, 190),
            )

    img = img.filter(ImageFilter.GaussianBlur(0.6 * scale))

    arr = np.asarray(img, np.float32) / 255.0
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rim = np.clip(1 - np.abs(np.sqrt(((xx - cx) / rw) ** 2 + ((yy - cy) / rh) ** 2) - 1) * 9, 0, 1)
    arr = arr + np.array(PINK, np.float32) / 255.0 * rim[..., None] * 0.55
    scan = (np.sin(yy / (6 * scale)) * 0.5 + 0.5) * 0.035
    arr = arr + scan[..., None] * np.array([1, 0.6, 0.8], np.float32)
    arr *= 1 - 0.55 * np.clip(
        np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2) - 0.3, 0, 1.3
    )[..., None]
    rng2 = np.random.default_rng(5)
    arr = arr + rng2.normal(0, 0.012, (H, W, 1)).astype(np.float32)
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)


def gradient_art(w, h, seed=1):
    H, W = h, w
    n = _noise((H, W), 6, seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = xx / W, yy / H
    flow = np.sin((u * 3.1 + n * 2.6 + seed) * math.pi) * 0.5 + 0.5
    g1 = _glow_layer((W, H), [(0.25 + 0.1 * math.sin(seed), 0.3, 1.2, 2.0), (0.8, 0.75, 1.0, 2.4)])
    base = np.zeros((H, W, 3), np.float32)
    base += np.array([10, 8, 12], np.float32) / 255.0
    base += np.array(PINK, np.float32) / 255.0 * (flow * g1)[..., None] * 0.55
    base += np.array(AMBER, np.float32) / 255.0 * (n * (1 - g1))[..., None] * 0.35
    base += np.array([90, 30, 120], np.float32) / 255.0 * (n ** 2)[..., None] * 0.5
    base = np.clip(base, 0, 1) ** 1.05
    return Image.fromarray((base * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.4))


def grain_tile(size=160):
    rng = np.random.default_rng(21)
    a = rng.normal(0.5, 0.16, (size, size)).clip(0, 1)
    rgba = np.zeros((size, size, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = (np.abs(a - 0.5) * 2 * 34).astype(np.uint8)
    Image.fromarray(rgba, "RGBA").save(os.path.join(IMG, "grain.png"))


def build_art():
    grain_tile()
    print("art done")


def ffmpeg():
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


def make_video(src, out, seconds=10, zoom=1.10, pan=(0.0, -0.02), size=(1920, 1080), crf=25):
    W, H = size
    exe = ffmpeg()
    frames = int(seconds * 30)
    zexpr = "1+%.4f*on/%d" % (zoom - 1, frames)
    xexpr = "(iw-iw/zoom)/2+%f*iw*on/%d" % (pan[0], frames)
    yexpr = "(ih-ih/zoom)/2+%f*ih*on/%d" % (pan[1], frames)
    vf = (
        "scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,"
        "zoompan=z='%s':x='%s':y='%s':d=%d:s=%dx%d:fps=30,"
        "eq=contrast=1.06:brightness='0.012*sin(2*PI*t/%.1f)',"
        "noise=alls=5:allf=t+u,vignette=PI/5.2,format=yuv420p"
        % (W * 2, H * 2, W * 2, H * 2, zexpr, xexpr, yexpr, frames, W, H, seconds)
    )
    cmd = [
        exe, "-y", "-loop", "1", "-i", src,
        "-vf", vf, "-t", str(seconds), "-r", "30",
        "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-an", out,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("video", os.path.basename(out), os.path.getsize(out) // 1024, "KB")


def build_videos():
    make_video(os.path.join(IMG, "hero.jpg"), os.path.join(VID, "hero.mp4"), seconds=12, zoom=1.12, pan=(0.0, -0.015))
    make_video(
        os.path.join(IMG, "reel.jpg"),
        os.path.join(VID, "reel.mp4"),
        seconds=9,
        zoom=1.14,
        pan=(0.01, 0.0),
        size=(1600, 900),
        crf=26,
    )


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    if what in ("all", "photos"):
        build_photos()
    if what in ("all", "art"):
        build_art()
    if what in ("all", "video"):
        build_videos()
