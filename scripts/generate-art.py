"""One-off generator for this project's painterly SVG art assets (Story #4).

Emits hand-designed (if programmatically assembled) SVG files into public/art/: fruit, obstacle
materials x shapes, target characters, ground, sky, the slingshot post, and 2 generic tintable
destruction-FX shapes (shard, droplet). This is a content-generation step, run once -- nothing here
runs at game runtime. (Originally 20 files for Story #4; extended with 3 new obstacle materials --
glass, metal, basket -- for Story #35.) The committed .svg files are the real assets, loaded via Phaser's this.load.svg(),
exactly like any other art asset would be. See docs/specs/012-painterly-art-pass.md's Decision log for
why a script generates them rather than freehand SVG authoring, and why no SVG filter primitives are
used (stays on the safest, most broadly-compatible subset of SVG for Phaser's rasterizer).

Each file's own viewBox is just a convenient drawing-space size for that asset's shape/aspect ratio --
it does not need to match the game's actual gameplay dimensions (fruit radius, crate size, etc.).
Phaser's loader rasterizes any SVG to whatever {width, height} src/art.ts requests, so the real,
oversampled, display-ready pixel size is decided there, not here.

Usage: python scripts/generate-art.py
"""
import math
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "art"


def svg(w, h, body, defs=""):
    defs_block = f"<defs>{defs}</defs>" if defs else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f"{defs_block}{body}</svg>"
    )


def write(name, content):
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUT_DIR / name
    path.write_text(content, encoding="utf-8")
    return path


def radial_gradient(gid, light, mid, dark, cx=35, cy=32, r=75):
    return (
        f'<radialGradient id="{gid}" cx="{cx}%" cy="{cy}%" r="{r}%">'
        f'<stop offset="0%" stop-color="{light}"/>'
        f'<stop offset="55%" stop-color="{mid}"/>'
        f'<stop offset="100%" stop-color="{dark}"/>'
        f"</radialGradient>"
    )


def linear_gradient(gid, light, mid, dark, x1=0, y1=0, x2=100, y2=100):
    return (
        f'<linearGradient id="{gid}" x1="{x1}%" y1="{y1}%" x2="{x2}%" y2="{y2}%">'
        f'<stop offset="0%" stop-color="{light}"/>'
        f'<stop offset="55%" stop-color="{mid}"/>'
        f'<stop offset="100%" stop-color="{dark}"/>'
        f"</linearGradient>"
    )


def crown(cx, base_y, width):
    """A small gold crown, base centered at (cx, base_y), shared by both miniboss characters so they
    read as a matched pair ("authority-figure variant", per the roadmap) despite differing bodies."""
    half = width / 2
    band = f'<rect x="{cx-half}" y="{base_y-6}" width="{width}" height="7" rx="1.5" fill="#e8c24a" stroke="#a8842a" stroke-width="1"/>'
    points = f'<path d="M{cx-half},{base_y-6} L{cx-half*0.55},{base_y-16} L{cx-half*0.15},{base_y-7} L{cx},{base_y-18} L{cx+half*0.15},{base_y-7} L{cx+half*0.55},{base_y-16} L{cx+half},{base_y-6} Z" fill="#f4d56a" stroke="#a8842a" stroke-width="1" stroke-linejoin="round"/>'
    gems = "".join(
        f'<circle cx="{x}" cy="{base_y-4}" r="1.6" fill="#cf2a3f"/>'
        for x in (cx - half * 0.55, cx, cx + half * 0.55)
    )
    return band + points + gems


def dot_eyes(cx, cy, spread, eye_r, dy=0):
    """Two simple dot eyes with a tiny highlight, shared across all 4 characters."""
    parts = []
    for sx in (-1, 1):
        ex, ey = cx + sx * spread, cy + dy
        parts.append(f'<circle cx="{ex}" cy="{ey}" r="{eye_r}" fill="#1a1a1a"/>')
        parts.append(f'<circle cx="{ex - eye_r * 0.35}" cy="{ey - eye_r * 0.35}" r="{eye_r * 0.3}" fill="#ffffff" opacity="0.8"/>')
    return "".join(parts)


# ---------------------------------------------------------------------------
# Fruits
# ---------------------------------------------------------------------------

def make_watermelon():
    w = h = 60
    cx = cy = 30
    r = 29
    defs = radial_gradient("g", "#74d46e", "#3fa045", "#235f28")
    body = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g)"/>'
    stripes = []
    for i in range(6):
        angle = i / 6 * 360
        stripes.append(
            f'<path d="M{cx},2 Q{cx + 5},{cy} {cx},{h - 2}" stroke="#2f7d32" stroke-width="5" '
            f'fill="none" stroke-linecap="round" opacity="0.85" transform="rotate({angle} {cx} {cy})"/>'
        )
    highlight = f'<ellipse cx="{cx - 10}" cy="{cy - 12}" rx="8" ry="5" fill="#ffffff" opacity="0.35"/>'
    return svg(w, h, body + "".join(stripes) + highlight, defs)


def make_lemon():
    w = h = 32
    cx = cy = 16
    defs = radial_gradient("g", "#fff0a8", "#f4d13f", "#c9a227")
    body = f'<ellipse cx="{cx}" cy="{cy}" rx="15" ry="16" fill="url(#g)"/>'
    nubs = (
        f'<ellipse cx="{cx}" cy="1.5" rx="2" ry="1.8" fill="#c9a227"/>'
        f'<ellipse cx="{cx}" cy="{h - 1.5}" rx="2" ry="1.8" fill="#c9a227"/>'
    )
    highlight = f'<ellipse cx="{cx - 5}" cy="{cy - 6}" rx="4" ry="2.5" fill="#fff8d8" opacity="0.5"/>'
    return svg(w, h, body + nubs + highlight, defs)


def make_strawberry():
    w = h = 28
    cx = cy = 14
    defs = radial_gradient("g", "#ff8a93", "#e5394b", "#a8202f")
    body = (
        f'<path d="M{cx},2 C{cx + 8},2 {cx + 12},10 {cx + 12},16 '
        f"C{cx + 12},23 {cx + 6},27 {cx},27 C{cx - 6},27 {cx - 12},23 {cx - 12},16 "
        f'C{cx - 12},10 {cx - 8},2 {cx},2 Z" fill="url(#g)"/>'
    )
    seeds = []
    for i in range(7):
        angle = i / 7 * 2 * math.pi
        sx = cx + math.cos(angle) * cx * 0.55
        sy = cy + 2 + math.sin(angle) * cy * 0.55
        seeds.append(f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="1.1" ry="1.6" fill="#f6c445"/>')
    calyx = f'<path d="M{cx - 6},3 L{cx - 2},7 L{cx},2 L{cx + 2},7 L{cx + 6},3 L{cx + 3},8 L{cx - 3},8 Z" fill="#3fa045"/>'
    highlight = f'<ellipse cx="{cx - 4}" cy="{cy - 2}" rx="3" ry="2" fill="#ffffff" opacity="0.3"/>'
    return svg(w, h, body + "".join(seeds) + calyx + highlight, defs)


def make_orange():
    w = h = 48
    cx = cy = 24
    defs = radial_gradient("g", "#ffc04d", "#f39c12", "#c67a0a")
    body = f'<circle cx="{cx}" cy="{cy}" r="23" fill="url(#g)"/>'
    dots = []
    for i in range(10):
        angle = i / 10 * 2 * math.pi + 0.3
        dist = cx * (0.35 + 0.4 * ((i * 37) % 10) / 10)
        dx = cx + math.cos(angle) * dist
        dy = cy + math.sin(angle) * dist
        dots.append(f'<circle cx="{dx:.1f}" cy="{dy:.1f}" r="1" fill="#d98610" opacity="0.5"/>')
    stem = f'<ellipse cx="{cx}" cy="3" rx="3" ry="2" fill="#8a5a0a"/>'
    highlight = f'<ellipse cx="{cx - 8}" cy="{cy - 9}" rx="6" ry="4" fill="#ffffff" opacity="0.3"/>'
    return svg(w, h, body + "".join(dots) + stem + highlight, defs)


def make_banana():
    w = h = 44
    defs = linear_gradient("g", "#fff3b0", "#f0d23e", "#b89020", x1=15, y1=10, x2=85, y2=90)
    body = (
        '<path d="M10,36 C5,27 6,13 16,6 C22,2 31,2 37,7 '
        'C31,5 23,7 17,13 C11,19 9,27 10,36 Z" fill="url(#g)" stroke="#8a6a1e" stroke-width="1.5"/>'
    )
    tip = '<ellipse cx="36" cy="8" rx="3" ry="2.4" fill="#5c3a1e" transform="rotate(25 36 8)"/>'
    ridges = []
    for i in range(3):
        x0, y0 = 10 + i * 6, 33 - i * 6
        xq, yq = 18 + i * 5, 22 - i * 5
        x2, y2 = 24 + i * 5, 12 - i * 4
        ridges.append(
            f'<path d="M{x0},{y0} Q{xq},{yq} {x2},{y2}" stroke="#c9a227" stroke-width="1" fill="none" opacity="0.4"/>'
        )
    ridges = "".join(ridges)
    highlight = '<ellipse cx="14" cy="24" rx="3" ry="6" fill="#ffffff" opacity="0.3" transform="rotate(-30 14 24)"/>'
    return svg(w, h, body + tip + ridges + highlight, defs)


def make_pineapple():
    w, h = 42, 42
    cx = 21
    defs = linear_gradient("g", "#f4c15c", "#d89b2e", "#8a5a0a", x1=20, y1=0, x2=80, y2=100)
    body = f'<ellipse cx="{cx}" cy="26" rx="16" ry="14" fill="url(#g)" stroke="#8a5a0a" stroke-width="2"/>'
    # Diamond crosshatch rind pattern, clipped loosely to the body oval by keeping lines short and
    # centered rather than actually clipping (stays on the safe SVG subset — see module docstring).
    diamonds = []
    for row in range(4):
        y = 15 + row * 7
        offset = 4 if row % 2 else 0
        for col in range(-2, 3):
            x = cx + col * 7 + offset
            diamonds.append(
                f'<path d="M{x},{y} L{x + 4},{y + 4} L{x},{y + 8} L{x - 4},{y + 4} Z" '
                f'fill="none" stroke="#8a5a0a" stroke-width="1" opacity="0.5"/>'
            )
    spikes = []
    for i in range(5):
        sx = cx + (i - 2) * 5
        spikes.append(f'<path d="M{sx},14 L{sx + 2.5},1 L{sx + 5},14 Z" fill="url(#crown)"/>')
    crown_defs = linear_gradient("crown", "#8fcf4a", "#5c9c35", "#3f7a24", x1=0, y1=0, x2=0, y2=100)
    highlight = '<ellipse cx="14" cy="20" rx="4" ry="6" fill="#ffffff" opacity="0.25"/>'
    return svg(w, h, body + "".join(diamonds) + "".join(spikes) + highlight, defs + crown_defs)


def make_coconut():
    w = h = 52
    cx = cy = 26
    defs = radial_gradient("g", "#8a6a4a", "#5c4430", "#3a2a1c", cx=35, cy=30, r=75)
    body = f'<circle cx="{cx}" cy="{cy}" r="24" fill="url(#g)"/>'
    hairs = []
    for i in range(18):
        angle = i / 18 * 2 * math.pi
        x1, y1 = cx + math.cos(angle) * 21, cy + math.sin(angle) * 21
        x2, y2 = cx + math.cos(angle) * 25, cy + math.sin(angle) * 25
        hairs.append(f'<path d="M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}" stroke="#2a1c12" stroke-width="1.3" opacity="0.5"/>')
    eyes = "".join(
        f'<ellipse cx="{x}" cy="{y}" rx="2.2" ry="2.6" fill="#1a120c"/>'
        for x, y in [(cx - 6, cy - 14), (cx + 6, cy - 14), (cx, cy - 6)]
    )
    highlight = f'<ellipse cx="{cx - 9}" cy="{cy - 10}" rx="5" ry="3.5" fill="#ffffff" opacity="0.18"/>'
    return svg(w, h, body + "".join(hairs) + eyes + highlight, defs)


def make_kiwi():
    w = h = 20
    cx = cy = 10
    defs = radial_gradient("g", "#cbd87a", "#8fae3d", "#5c7a24", cx=35, cy=32, r=75)
    body = f'<circle cx="{cx}" cy="{cy}" r="9.5" fill="url(#g)"/>'
    fuzz = "".join(
        f'<circle cx="{cx + math.cos(i / 10 * 2 * math.pi) * 7:.1f}" '
        f'cy="{cy + math.sin(i / 10 * 2 * math.pi) * 7:.1f}" r="0.6" fill="#3f5c1a" opacity="0.5"/>'
        for i in range(10)
    )
    highlight = f'<ellipse cx="{cx - 3}" cy="{cy - 3}" rx="2.5" ry="1.6" fill="#ffffff" opacity="0.35"/>'
    return svg(w, h, body + fuzz + highlight, defs)


def make_blueberry():
    w = h = 16
    cx = cy = 8
    defs = radial_gradient("g", "#7b86d6", "#3b4a9c", "#1f2a5c")
    body = f'<circle cx="{cx}" cy="{cy}" r="7.5" fill="url(#g)"/>'
    crown_pts = []
    for i in range(5):
        angle = -math.pi / 2 + i / 5 * 2 * math.pi
        crown_pts.append(f"{cx + math.cos(angle) * 1.6:.1f},{cy - 5.5 + math.sin(angle) * 1.6:.1f}")
    crown = f'<polygon points="{" ".join(crown_pts)}" fill="#1f2a5c"/>'
    highlight = f'<ellipse cx="{cx - 2}" cy="{cy - 2.5}" rx="2" ry="1.3" fill="#ffffff" opacity="0.4"/>'
    return svg(w, h, body + crown + highlight, defs)


# ---------------------------------------------------------------------------
# Obstacle materials x shapes
# ---------------------------------------------------------------------------

def draw_wood_motif(w, h):
    lines = []
    for i in range(3):
        y0 = h * (0.15 + i * 0.35)
        lines.append(f'<path d="M2,{y0:.1f} Q{w/2:.1f},{y0 + h*0.1:.1f} {w-2},{y0:.1f}" stroke="#5c3a1e" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>')
    knot = f'<ellipse cx="{w*0.7:.1f}" cy="{h*0.6:.1f}" rx="{min(w,h)*0.08:.1f}" ry="{min(w,h)*0.06:.1f}" fill="#5c3a1e" opacity="0.5"/>'
    return "".join(lines) + knot


def draw_terracotta_motif(w, h):
    return (
        f'<path d="M2,{h/2:.1f} Q{w/2:.1f},{h/2 + h*0.05:.1f} {w-2},{h/2:.1f}" stroke="#8f4524" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>'
        f'<path d="M{w/2:.1f},2 Q{w/2 + w*0.05:.1f},{h/2:.1f} {w/2:.1f},{h-2}" stroke="#8f4524" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>'
    )


def draw_stone_motif(w, h):
    cracks = (
        f'<path d="M{w*0.15:.1f},{h*0.78:.1f} L{w*0.44:.1f},{h*0.3:.1f} L{w*0.72:.1f},{h*0.68:.1f} L{w*0.91:.1f},{h*0.2:.1f}" '
        f'stroke="#5a5e63" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    specks = "".join(
        f'<circle cx="{w*x:.1f}" cy="{h*y:.1f}" r="0.8" fill="#5a5e63" opacity="0.5"/>'
        for x, y in [(0.25, 0.4), (0.6, 0.85), (0.8, 0.45)]
    )
    return cracks + specks


def draw_glass_motif(w, h):
    # A diagonal glossy highlight streak (the one cue that reads as "glass/jar", not just "light blue
    # box") plus a couple of thin seam lines suggesting jar ridges.
    streak = f'<path d="M{w*0.15:.1f},{h*0.9:.1f} L{w*0.4:.1f},{h*0.1:.1f} L{w*0.55:.1f},{h*0.1:.1f} L{w*0.3:.1f},{h*0.9:.1f} Z" fill="#ffffff" opacity="0.35"/>'
    seams = "".join(
        f'<path d="M2,{h*y:.1f} L{w-2},{h*y:.1f}" stroke="#ffffff" stroke-width="1" opacity="0.25"/>'
        for y in (0.33, 0.66)
    )
    return streak + seams


def draw_metal_motif(w, h):
    sheen = f'<path d="M{w*0.1:.1f},{h*0.85:.1f} L{w*0.35:.1f},{h*0.15:.1f} L{w*0.45:.1f},{h*0.15:.1f} L{w*0.2:.1f},{h*0.85:.1f} Z" fill="#ffffff" opacity="0.3"/>'
    margin = min(w, h) * 0.18
    rivets = "".join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{min(w,h)*0.04:.1f}" fill="#5a5e63"/>'
        for x, y in [(margin, margin), (w - margin, margin), (margin, h - margin), (w - margin, h - margin)]
    )
    return sheen + rivets


def draw_basket_motif(w, h):
    # An actual over-under weave pattern (alternating horizontal/vertical strokes), distinct in shape
    # from wood's grain, terracotta's grout lines, or stone's cracks.
    rows = max(3, round(h / 10))
    cols = max(3, round(w / 16))
    lines = []
    for i in range(1, rows):
        y = h * i / rows
        lines.append(f'<path d="M2,{y:.1f} L{w-2},{y:.1f}" stroke="#6b4e2e" stroke-width="1.4" opacity="0.5"/>')
    for i in range(1, cols):
        x = w * i / cols
        lines.append(f'<path d="M{x:.1f},2 L{x:.1f},{h-2}" stroke="#6b4e2e" stroke-width="1.4" opacity="0.35"/>')
    return "".join(lines)


MATERIAL_STYLES = {
    "wood": ("#b98a5e", "#8a5a32", "#5c3a1e", draw_wood_motif, 1.0),
    "terracotta": ("#e6936a", "#c96a3a", "#8f4524", draw_terracotta_motif, 1.0),
    "stone": ("#c3c7cc", "#8a8f96", "#5a5e63", draw_stone_motif, 1.0),
    # Real alpha transparency (not just a light color) is what makes this read as glass/jar rather
    # than a pale-blue crate.
    "glass": ("#eaf8fc", "#aee3f0", "#6fb8cc", draw_glass_motif, 0.55),
    "metal": ("#c9ccd1", "#9aa0a6", "#5a5e63", draw_metal_motif, 1.0),
    "basket": ("#e0b97a", "#c9a35f", "#8a6a3d", draw_basket_motif, 1.0),
}

SHAPE_SIZES = {"crate": (64, 64), "plank": (150, 26)}


def make_obstacle(material_id, shape_id):
    light, mid, dark, motif_fn, opacity = MATERIAL_STYLES[material_id]
    w, h = SHAPE_SIZES[shape_id]
    gid = "g"
    defs = linear_gradient(gid, light, mid, dark, x1=20, y1=0, x2=80, y2=100)
    rect = (
        f'<rect x="2" y="2" width="{w-4}" height="{h-4}" rx="6" fill="url(#{gid})" fill-opacity="{opacity}" '
        f'stroke="{dark}" stroke-width="3"/>'
    )
    return svg(w, h, rect + motif_fn(w, h), defs)


# ---------------------------------------------------------------------------
# Characters
# ---------------------------------------------------------------------------

def make_aphid():
    w = h = 40
    cx = cy = 20
    defs = radial_gradient("g", "#c3e88a", "#9ccb4a", "#5a7a22")
    body = f'<circle cx="{cx}" cy="{cy}" r="19" fill="url(#g)"/>'
    antennae = (
        f'<path d="M{cx-6},{cy-15} Q{cx-10},{cy-22} {cx-12},{cy-26}" stroke="#5a7a22" stroke-width="2" fill="none" stroke-linecap="round"/>'
        f'<circle cx="{cx-12}" cy="{cy-26}" r="1.6" fill="#5a7a22"/>'
        f'<path d="M{cx+6},{cy-15} Q{cx+10},{cy-22} {cx+12},{cy-26}" stroke="#5a7a22" stroke-width="2" fill="none" stroke-linecap="round"/>'
        f'<circle cx="{cx+12}" cy="{cy-26}" r="1.6" fill="#5a7a22"/>'
    )
    blush = (
        f'<ellipse cx="{cx-11}" cy="{cy+3}" rx="3" ry="2" fill="#e88a8a" opacity="0.4"/>'
        f'<ellipse cx="{cx+11}" cy="{cy+3}" rx="3" ry="2" fill="#e88a8a" opacity="0.4"/>'
    )
    eyes = dot_eyes(cx, cy - h * 0.1, 19 * 0.35, 19 * 0.12, dy=-2)
    highlight = f'<ellipse cx="{cx-7}" cy="{cy-8}" rx="5" ry="3.5" fill="#ffffff" opacity="0.3"/>'
    return svg(w, h, body + antennae + blush + eyes + highlight, defs)


def make_locust():
    w, h = 44, 44
    cx = cy = 22
    defs = radial_gradient("g", "#93b567", "#6b8e3f", "#44591f")
    body = f'<ellipse cx="{cx}" cy="{cy}" rx="21" ry="16.5" fill="url(#g)"/>'
    fold = f'<path d="M{cx-13},{cy} Q{cx},{cy+3} {cx+13},{cy}" stroke="#44591f" stroke-width="2" fill="none" opacity="0.8" stroke-linecap="round"/>'
    eyes = dot_eyes(cx, cy - 2, 22 * 0.35, 22 * 0.12)
    highlight = f'<ellipse cx="{cx-8}" cy="{cy-7}" rx="6" ry="4" fill="#ffffff" opacity="0.25"/>'
    return svg(w, h, body + fold + eyes + highlight, defs)


def make_beetle():
    w = h = 52
    cx = cy = 26
    defs = radial_gradient("g", "#544530", "#2b2318", "#14110b")
    body = f'<circle cx="{cx}" cy="{cy}" r="25" fill="url(#g)"/>'
    seam = f'<path d="M{cx},{cy-21} L{cx},{cy+21}" stroke="#14110b" stroke-width="2.5" opacity="0.9"/>'
    gloss = f'<ellipse cx="{cx-9}" cy="{cy-10}" rx="{25*0.25:.1f}" ry="{25*0.18:.1f}" fill="#4a3f2a" opacity="0.6"/>'
    eyes = dot_eyes(cx, cy - 3, 25 * 0.35, 25 * 0.12)
    return svg(w, h, body + seam + gloss + eyes, defs)


def make_snail():
    w = h = 48
    cx = cy = 24
    defs = radial_gradient("g", "#b08a55", "#8a6a3d", "#5a4428")
    body = f'<circle cx="{cx}" cy="{cy}" r="23" fill="url(#g)"/>'
    shell_colors = ["#c9a35f", "#a8814a", "#8a6a3d"]
    rings = []
    for i, color in enumerate(shell_colors):
        ring_r = 23 * (0.7 - i * 0.22)
        rings.append(f'<circle cx="{cx}" cy="{cy}" r="{ring_r:.1f}" fill="none" stroke="{color}" stroke-width="3"/>')
        rings.append(f'<circle cx="{cx}" cy="{cy}" r="{ring_r:.1f}" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.25"/>')
    stalks = (
        f'<path d="M{cx-6},{cy-21} L{cx-6},{cy-28}" stroke="#5a4428" stroke-width="2" stroke-linecap="round"/>'
        f'<circle cx="{cx-6}" cy="{cy-28}" r="1.8" fill="#5a4428"/>'
        f'<path d="M{cx+6},{cy-21} L{cx+6},{cy-28}" stroke="#5a4428" stroke-width="2" stroke-linecap="round"/>'
        f'<circle cx="{cx+6}" cy="{cy-28}" r="1.8" fill="#5a4428"/>'
    )
    return svg(w, h, body + "".join(rings) + stalks, defs)


def make_fruitfly():
    w = h = 32
    cx = cy = 16
    defs = radial_gradient("g", "#8a7a6a", "#5c4a3a", "#3a2e22")
    body = f'<ellipse cx="{cx}" cy="{cy}" rx="7" ry="9" fill="url(#g)"/>'
    wings = (
        f'<ellipse cx="{cx-9}" cy="{cy-3}" rx="7" ry="4" fill="#eef2f6" opacity="0.4" transform="rotate(-20 {cx-9} {cy-3})"/>'
        f'<ellipse cx="{cx+9}" cy="{cy-3}" rx="7" ry="4" fill="#eef2f6" opacity="0.4" transform="rotate(20 {cx+9} {cy-3})"/>'
    )
    antennae = (
        f'<path d="M{cx-3},{cy-8} Q{cx-6},{cy-13} {cx-7},{cy-15}" stroke="#3a2e22" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
        f'<path d="M{cx+3},{cy-8} Q{cx+6},{cy-13} {cx+7},{cy-15}" stroke="#3a2e22" stroke-width="1.3" fill="none" stroke-linecap="round"/>'
    )
    eyes = dot_eyes(cx, cy - 4, 7 * 0.45, 7 * 0.28)
    return svg(w, h, wings + body + antennae + eyes, defs)


def make_mold():
    w = h = 56
    cx = cy = 28
    defs = radial_gradient("g", "#8a9a6a", "#6b7a4a", "#3a4424", cx=40, cy=35, r=75)
    # An irregular blob outline (not a circle) -- reads as spoilage/growth rather than a creature,
    # deliberately given no face, unlike every other target character (see this story's spec).
    blob = (
        f'<path d="M{cx-22},{cy-6} C{cx-24},{cy-18} {cx-10},{cy-25} {cx+2},{cy-22} '
        f'C{cx+16},{cy-26} {cx+25},{cy-12} {cx+22},{cy+2} '
        f'C{cx+25},{cy+14} {cx+14},{cy+25} {cx},{cy+23} '
        f'C{cx-14},{cy+26} {cx-24},{cy+12} {cx-22},{cy-6} Z" fill="url(#g)"/>'
    )
    spores = []
    spore_spots = [(-10, -8, 3.2), (6, -12, 2.4), (13, 2, 3.6), (-4, 10, 2.8), (-14, 6, 2.2), (4, -2, 2.0)]
    for dx, dy, r in spore_spots:
        spores.append(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="{r}" fill="#2a3318" opacity="0.5"/>')
    fuzz = "".join(
        f'<circle cx="{cx + math.cos(i/14*2*math.pi) * 20:.1f}" cy="{cy + math.sin(i/14*2*math.pi) * 20:.1f}" '
        f'r="0.9" fill="#c9d4a0" opacity="0.5"/>'
        for i in range(14)
    )
    return svg(w, h, blob + "".join(spores) + fuzz, defs)


def make_queen_aphid():
    # A larger, crowned variant of make_aphid's exact shape/gradient approach -- "an authority-figure
    # variant of the common aphid enemy" (roadmap), not an unrelated design.
    w = h = 56
    cx = cy = 28
    r = 26
    defs = radial_gradient("g", "#d8f0a0", "#8fc23a", "#4a6a1a")
    body = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g)"/>'
    antennae = (
        f'<path d="M{cx-8},{cy-r*0.8} Q{cx-13},{cy-r*1.15} {cx-16},{cy-r*1.35}" stroke="#4a6a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
        f'<circle cx="{cx-16}" cy="{cy-r*1.35:.1f}" r="2.1" fill="#4a6a1a"/>'
        f'<path d="M{cx+8},{cy-r*0.8} Q{cx+13},{cy-r*1.15} {cx+16},{cy-r*1.35}" stroke="#4a6a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
        f'<circle cx="{cx+16}" cy="{cy-r*1.35:.1f}" r="2.1" fill="#4a6a1a"/>'
    )
    blush = (
        f'<ellipse cx="{cx-r*0.55:.1f}" cy="{cy+4}" rx="4" ry="2.6" fill="#e88a8a" opacity="0.4"/>'
        f'<ellipse cx="{cx+r*0.55:.1f}" cy="{cy+4}" rx="4" ry="2.6" fill="#e88a8a" opacity="0.4"/>'
    )
    eyes = dot_eyes(cx, cy - h * 0.1, r * 0.35, r * 0.12, dy=-2)
    highlight = f'<ellipse cx="{cx-9}" cy="{cy-11}" rx="7" ry="5" fill="#ffffff" opacity="0.3"/>'
    crown_art = crown(cx, cy - r + 4, r * 0.85)
    return svg(w, h, body + antennae + blush + eyes + highlight + crown_art, defs)


def make_mold_king():
    # A larger, crowned variant of make_mold's exact blob/spore approach -- "an authority-figure
    # variant of the rot/mold enemy, same relationship Queen Aphid has to the common aphid" (roadmap).
    w = h = 72
    cx = cy = 36
    defs = radial_gradient("g", "#a8bc7a", "#7a8c52", "#455024", cx=40, cy=35, r=75)
    blob = (
        f'<path d="M{cx-28},{cy-8} C{cx-31},{cy-23} {cx-13},{cy-32} {cx+3},{cy-28} '
        f'C{cx+20},{cy-33} {cx+32},{cy-15} {cx+28},{cy+3} '
        f'C{cx+32},{cy+18} {cx+18},{cy+32} {cx},{cy+29} '
        f'C{cx-18},{cy+33} {cx-31},{cy+15} {cx-28},{cy-8} Z" fill="url(#g)"/>'
    )
    spores = []
    spore_spots = [(-13, -10, 4.1), (8, -15, 3.1), (17, 3, 4.6), (-5, 13, 3.6), (-18, 8, 2.8), (5, -3, 2.6)]
    for dx, dy, r in spore_spots:
        spores.append(f'<circle cx="{cx+dx}" cy="{cy+dy}" r="{r}" fill="#2a3318" opacity="0.5"/>')
    fuzz = "".join(
        f'<circle cx="{cx + math.cos(i/16*2*math.pi) * 25:.1f}" cy="{cy + math.sin(i/16*2*math.pi) * 25:.1f}" '
        f'r="1.1" fill="#c9d4a0" opacity="0.5"/>'
        for i in range(16)
    )
    crown_art = crown(cx, cy - 27, 26)
    return svg(w, h, blob + "".join(spores) + fuzz + crown_art, defs)


# ---------------------------------------------------------------------------
# Environment + slingshot
# ---------------------------------------------------------------------------

def make_ground(world_width, ground_height):
    w, h = world_width, ground_height
    grass_h = 16
    defs = (
        linear_gradient("grass", "#8fd973", "#6fae52", "#53903d", x1=0, y1=0, x2=0, y2=100)
        + linear_gradient("soil", "#8a5a32", "#6b4226", "#4a2d19", x1=0, y1=0, x2=0, y2=100)
    )
    # Scalloped top edge for the grass band.
    seg = 20
    pts = [f"M0,{grass_h}"]
    x = 0
    up = True
    while x < w:
        nx = min(x + seg, w)
        midy = 0 if up else grass_h * 0.5
        pts.append(f"Q{(x+nx)/2:.0f},{midy:.0f} {nx},{grass_h*0.3:.0f}")
        x = nx
        up = not up
    pts.append(f"L{w},{h} L0,{h} Z")
    grass_path = f'<path d="{" ".join(pts)}" fill="url(#grass)"/>'
    soil_rect = f'<rect x="0" y="{grass_h}" width="{w}" height="{h-grass_h}" fill="url(#soil)"/>'
    specks = "".join(
        f'<ellipse cx="{(i*97) % w}" cy="{grass_h + 8 + (i*13) % (h-grass_h-12)}" rx="3" ry="1.6" fill="#3d2514" opacity="0.35"/>'
        for i in range(max(1, w // 60))
    )
    return svg(w, h, soil_rect + grass_path + specks, defs)


def make_sky(world_width, world_height):
    w, h = world_width, world_height
    defs = linear_gradient("sky", "#5fa8dc", "#9fd3f0", "#ddf2fb", x1=0, y1=0, x2=0, y2=100)
    bg = f'<rect x="0" y="0" width="{w}" height="{h}" fill="url(#sky)"/>'
    clouds = []
    cloud_positions = [(0.12, 0.18), (0.32, 0.1), (0.55, 0.22), (0.8, 0.12)]
    for cx_frac, cy_frac in cloud_positions:
        cx, cy = w * cx_frac, h * cy_frac
        clouds.append(
            f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="55" ry="22" fill="#ffffff" opacity="0.55"/>'
            f'<ellipse cx="{cx+45:.0f}" cy="{cy+6:.0f}" rx="38" ry="16" fill="#ffffff" opacity="0.5"/>'
            f'<ellipse cx="{cx-40:.0f}" cy="{cy+8:.0f}" rx="32" ry="14" fill="#ffffff" opacity="0.5"/>'
        )
    return svg(w, h, bg + "".join(clouds), defs)


def make_sling_post(w, h):
    defs = linear_gradient("g", "#9a6b42", "#6b4226", "#40280f", x1=0, y1=0, x2=100, y2=0)
    post = f'<rect x="1" y="0" width="{w-2}" height="{h}" rx="{w/2:.1f}" fill="url(#g)"/>'
    grain = "".join(
        f'<path d="M{w*0.35:.1f},{h*y:.1f} Q{w*0.55:.1f},{h*(y+0.06):.1f} {w*0.4:.1f},{h*(y+0.12):.1f}" '
        f'stroke="#40280f" stroke-width="1.2" fill="none" opacity="0.5" stroke-linecap="round"/>'
        for y in (0.1, 0.4, 0.7)
    )
    return svg(w, h, post + grain, defs)


def make_shard():
    w = h = 24
    defs = linear_gradient("g", "#ffffff", "#e6e6e6", "#c9c9c9", x1=0, y1=0, x2=100, y2=100)
    poly = f'<polygon points="4,2 22,6 20,22 6,20 2,12" fill="url(#g)"/>'
    return svg(w, h, poly, defs)


def make_droplet():
    w, h = 20, 24
    defs = linear_gradient("g", "#ffffff", "#e6e6e6", "#c9c9c9", x1=0, y1=0, x2=100, y2=100)
    drop = (
        f'<path d="M{w/2},2 C{w/2+7},10 {w-2},15 {w/2},{h-2} '
        f'C2,15 {w/2-7},10 {w/2},2 Z" fill="url(#g)"/>'
    )
    return svg(w, h, drop, defs)


def main():
    files = {
        "watermelon.svg": make_watermelon(),
        "lemon.svg": make_lemon(),
        "strawberry.svg": make_strawberry(),
        "orange.svg": make_orange(),
        "blueberry.svg": make_blueberry(),
        "banana.svg": make_banana(),
        "pineapple.svg": make_pineapple(),
        "coconut.svg": make_coconut(),
        "kiwi.svg": make_kiwi(),
        "wood-crate.svg": make_obstacle("wood", "crate"),
        "wood-plank.svg": make_obstacle("wood", "plank"),
        "terracotta-crate.svg": make_obstacle("terracotta", "crate"),
        "terracotta-plank.svg": make_obstacle("terracotta", "plank"),
        "stone-crate.svg": make_obstacle("stone", "crate"),
        "stone-plank.svg": make_obstacle("stone", "plank"),
        "glass-crate.svg": make_obstacle("glass", "crate"),
        "glass-plank.svg": make_obstacle("glass", "plank"),
        "metal-crate.svg": make_obstacle("metal", "crate"),
        "metal-plank.svg": make_obstacle("metal", "plank"),
        "basket-crate.svg": make_obstacle("basket", "crate"),
        "basket-plank.svg": make_obstacle("basket", "plank"),
        "char-aphid.svg": make_aphid(),
        "char-locust.svg": make_locust(),
        "char-beetle.svg": make_beetle(),
        "char-snail.svg": make_snail(),
        "char-fruitfly.svg": make_fruitfly(),
        "char-mold.svg": make_mold(),
        "char-queen-aphid.svg": make_queen_aphid(),
        "char-mold-king.svg": make_mold_king(),
        "ground.svg": make_ground(1280, 70),
        "sky.svg": make_sky(1280, 720),
        "sling-post.svg": make_sling_post(18, 220),
        "shard.svg": make_shard(),
        "droplet.svg": make_droplet(),
    }
    for name, content in files.items():
        write(name, content)
    print(f"Wrote {len(files)} SVG files to {OUT_DIR}")


if __name__ == "__main__":
    main()
