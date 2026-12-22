#!/usr/bin/env python3
"""Generate Dockside app icon + splash source images matching the game's
night-fishing visual identity (dark navy, pale moon, dock/rod silhouette)."""

import math
from PIL import Image, ImageDraw, ImageFilter

# ---- palette sampled from the game (index.html + assets/sky/moon.png) ----
BG_BOTTOM = (5, 8, 15)        # #05080f - page background / water at night
BG_TOP = (16, 28, 54)         # lighter navy near "sky" top
MOON_FILL = (226, 234, 253)   # pale blue-white, sampled from moon.png
MOON_SHADE = (190, 205, 232)  # slightly darker moon shading
MOON_OUTLINE = (10, 14, 24)   # near-black outline, softened from pure black
CRATER = (198, 210, 235)
SILHOUETTE = (3, 5, 10)       # dock/rod silhouette, slightly darker than bg bottom
LINE_COLOR = (210, 220, 238)  # pale fishing line, faint


def vertical_gradient(size, top, bottom):
    w, h = size
    img = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        r = round(top[0] + (bottom[0] - top[0]) * t)
        g = round(top[1] + (bottom[1] - top[1]) * t)
        b = round(top[2] + (bottom[2] - top[2]) * t)
        img.putpixel((0, y), (r, g, b))
    return img.resize((w, h))


def draw_moon(draw, cx, cy, r):
    # outline
    draw.ellipse([cx - r - 2, cy - r - 2, cx + r + 2, cy + r + 2], fill=MOON_OUTLINE)
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=MOON_FILL)
    # simple craters, scaled to radius
    craters = [
        (-0.35, -0.30, 0.20),
        (0.30, -0.10, 0.14),
        (-0.10, 0.35, 0.16),
        (0.25, 0.35, 0.10),
    ]
    for dx, dy, dr in craters:
        crx = cx + dx * r
        cry = cy + dy * r
        crr = dr * r
        draw.ellipse([crx - crr, cry - crr, crx + crr, cry + crr], fill=CRATER)


def draw_dock_posts(draw, base_y, canvas_w, post_w, post_h, gap, n, start_x):
    x = start_x
    for i in range(n):
        draw.rectangle([x, base_y - post_h, x + post_w, base_y], fill=SILHOUETTE)
        x += post_w + gap
    # deck plank strip along the top of the posts
    draw.rectangle([0, base_y - post_h - post_w * 0.9, canvas_w, base_y - post_h], fill=SILHOUETTE)


def draw_rod_and_line(draw, rod_base, tip, hook_pt, line_width):
    # rod: a slightly tapered dark line
    draw.line([rod_base, tip], fill=SILHOUETTE, width=line_width)
    draw.ellipse(
        [rod_base[0] - line_width * 0.7, rod_base[1] - line_width * 0.7,
         rod_base[0] + line_width * 0.7, rod_base[1] + line_width * 0.7],
        fill=SILHOUETTE,
    )
    # fishing line from tip down to hook/float
    draw.line([tip, hook_pt], fill=LINE_COLOR, width=max(1, line_width // 10))
    # small float/bobber
    fr = line_width * 1.1
    draw.ellipse([hook_pt[0] - fr, hook_pt[1] - fr, hook_pt[0] + fr, hook_pt[1] + fr], fill=SILHOUETTE)
    draw.ellipse(
        [hook_pt[0] - fr * 0.4, hook_pt[1] - fr * 0.9, hook_pt[0] + fr * 0.4, hook_pt[1] - fr * 0.1],
        fill=LINE_COLOR,
    )


def make_icon(size=1024, path="assets/icon-source.png"):
    img = vertical_gradient((size, size), BG_TOP, BG_BOTTOM)
    draw = ImageDraw.Draw(img)

    # moon, upper-right area
    moon_r = size * 0.16
    draw_moon(draw, size * 0.68, size * 0.26, moon_r)

    # a few tiny stars
    import random
    random.seed(7)
    for _ in range(18):
        sx = random.uniform(0.04, 0.96) * size
        sy = random.uniform(0.04, 0.40) * size
        if math.hypot(sx - size * 0.68, sy - size * 0.26) < moon_r * 1.6:
            continue
        s = random.uniform(2, 4.5)
        draw.ellipse([sx - s, sy - s, sx + s, sy + s], fill=(220, 228, 245))

    # water horizon line (subtle) + faint reflection band
    horizon_y = size * 0.66
    draw.rectangle([0, horizon_y, size, horizon_y + size * 0.01], fill=(30, 45, 75))

    # dock posts silhouette along the bottom
    base_y = size * 0.86
    post_w = size * 0.05
    post_h = size * 0.16
    gap = size * 0.09
    n_posts = 4
    total_w = n_posts * post_w + (n_posts - 1) * gap
    start_x = (size - total_w) / 2 - size * 0.02
    draw_dock_posts(draw, base_y, size, post_w, post_h, gap, n_posts, start_x)

    # rod silhouette angling up from lower-left, line down to a float over the water
    rod_base = (size * 0.14, size * 0.92)
    tip = (size * 0.42, size * 0.58)
    hook_pt = (size * 0.34, size * 0.78)
    draw_rod_and_line(draw, rod_base, tip, hook_pt, line_width=int(size * 0.018))

    img = img.convert("RGB")
    img.save(path, "PNG")
    print(f"wrote {path} {img.size}")


def make_splash(size=2732, path="assets/splash-source.png"):
    img = vertical_gradient((size, size), BG_TOP, BG_BOTTOM)
    draw = ImageDraw.Draw(img)

    cx, cy = size / 2, size / 2

    # moon centered-upper within the middle third
    moon_r = size * 0.085
    moon_cx = cx + size * 0.05
    moon_cy = cy - size * 0.185
    draw_moon(draw, moon_cx, moon_cy, moon_r)

    import random
    random.seed(11)
    inner = size / 3
    for _ in range(14):
        sx = cx + random.uniform(-inner, inner)
        sy = cy + random.uniform(-inner, inner * 0.6)
        if math.hypot(sx - moon_cx, sy - moon_cy) < moon_r * 1.6:
            continue
        s = random.uniform(3, 6)
        draw.ellipse([sx - s, sy - s, sx + s, sy + s], fill=(220, 228, 245))

    # simple dock silhouette centered near the bottom of the middle third
    base_y = cy + size * 0.185
    post_w = size * 0.018
    post_h = size * 0.06
    gap = size * 0.034
    n_posts = 4
    total_w = n_posts * post_w + (n_posts - 1) * gap
    start_x = cx - total_w / 2
    # deck plank strip spans a bit wider than the posts, still centered
    deck_pad = size * 0.03
    draw.rectangle(
        [start_x - deck_pad, base_y - post_h - post_w * 0.9, start_x + total_w + deck_pad, base_y - post_h],
        fill=SILHOUETTE,
    )
    x = start_x
    for i in range(n_posts):
        draw.rectangle([x, base_y - post_h, x + post_w, base_y], fill=SILHOUETTE)
        x += post_w + gap

    # rod + line + float, small and centered under the moon, clear of moon disc
    rod_base = (cx - size * 0.13, cy + size * 0.145)
    tip = (cx + size * 0.02, cy + size * 0.03)
    hook_pt = (cx - size * 0.02, cy + size * 0.10)
    draw_rod_and_line(draw, rod_base, tip, hook_pt, line_width=int(size * 0.006))

    img = img.convert("RGB")
    img.save(path, "PNG")
    print(f"wrote {path} {img.size}")


def make_icon_background(size=1024, path="assets/icon-background.png"):
    """Plain gradient background layer for Android adaptive icons (no fg art)."""
    img = vertical_gradient((size, size), BG_TOP, BG_BOTTOM).convert("RGB")
    img.save(path, "PNG")
    print(f"wrote {path} {img.size}")


def make_icon_foreground(size=1024, path="assets/icon-foreground.png"):
    """Transparent foreground layer (moon + dock/rod silhouette) for Android
    adaptive icons. Content is scaled/padded well inside the ~66% safe zone
    since adaptive icon masks crop a variable amount around the edges."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = size / 2, size / 2

    # moon, upper-center-right, kept inside the safe zone
    moon_r = size * 0.14
    moon_cx = cx + size * 0.06
    moon_cy = cy - size * 0.13
    draw_moon(draw, moon_cx, moon_cy, moon_r)

    # dock posts silhouette, centered, well within safe zone
    base_y = cy + size * 0.20
    post_w = size * 0.035
    post_h = size * 0.10
    gap = size * 0.06
    n_posts = 4
    total_w = n_posts * post_w + (n_posts - 1) * gap
    start_x = cx - total_w / 2
    deck_pad = size * 0.02
    draw.rectangle(
        [start_x - deck_pad, base_y - post_h - post_w * 0.9, start_x + total_w + deck_pad, base_y - post_h],
        fill=SILHOUETTE,
    )
    x = start_x
    for i in range(n_posts):
        draw.rectangle([x, base_y - post_h, x + post_w, base_y], fill=SILHOUETTE)
        x += post_w + gap

    img.save(path, "PNG")
    print(f"wrote {path} {img.size}")


if __name__ == "__main__":
    make_icon()
    make_splash()
    make_icon_background()
    make_icon_foreground()
