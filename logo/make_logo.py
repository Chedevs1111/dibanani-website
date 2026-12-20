"""Redraw the original Dibanani logo as sharp vector art. Units are the pixels of the original 388 x 122 image.
Needs macOS (Times New Roman, Arial, Tahoma) and fontTools. Run: python3 logo/make_logo.py"""
import math, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
OUT = pathlib.Path(__file__).parent / "dibanani"
F = "/System/Library/Fonts/Supplemental/"
C = 51.3  # centre line of the staff
n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")

# ---------- lettering ----------
fonts = {}
def glyphs(font, runs, x0, x1, base):
    """Outline runs of (text, size), spaced so the ink fills x0..x1. Returns one path per letter."""
    f = fonts.setdefault(font, TTFont(F + font)); gs, cmap, hm, gl = f.getGlyphSet(), f.getBestCmap(), f["hmtx"], f["glyf"]
    u = f["head"].unitsPerEm; items, x = [], 0
    for text, size in runs:
        for ch in text:
            g = cmap[ord(ch)]; items.append((g, size / u, x)); x += hm[g][0] * size / u
    first, last = items[0], items[-1]
    left = gl[first[0]].xMin * first[1]; right = last[2] + gl[last[0]].xMax * last[1]
    gap = ((x1 - x0) - (right - left)) / (len(items) - 1)
    res = []
    for i, (g, s, gx) in enumerate(items):
        pen = SVGPathPen(gs, ntos=n); gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x0 - left + gx + i * gap, base)))
        if pen.getCommands(): res.append(pen.getCommands())
    return res, gap
name, g1 = glyphs("Times New Roman Bold.ttf", [("D", 59.6), ("IBANANI", 44.6)], 98, 330.5, 59.3)
cc, g2 = glyphs("Times New Roman Bold.ttf", [("cc", 46)], 344.3, 381, 59.3)
reg, g3 = glyphs("Tahoma.ttf", [("Reg nr 1995/035124/23", 10.9)], 162, 275, 70.8)
occ, g4 = glyphs("Arial Bold.ttf", [("OCCUPATIONAL HEALTHCARE", 20.4)], 68, 380, 95)
tag, g5 = glyphs("Arial.ttf", [("Hearing Tests, Lung Function Tests, Eye Tests & Family Planning", 12.7)], 18, 381, 111)
print("letter gaps", *(round(g, 2) for g in (g1, g2, g3, g4, g5)))

# ---------- emblem ----------
def leaf(x0, y0, x1, y1, w, bend):
    """A feather from its root to its tip."""
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    p = lambda t, o: f"{n(x0 + dx*t + nx*o)} {n(y0 + dy*t + ny*o)}"
    return f"M{p(0,-w*.45)}C{p(.35,-w*.75+bend)} {p(.75,-w*.5+bend)} {p(1,0)}C{p(.82,w*.55+bend)} {p(.4,w*.75+bend)} {p(0,w*.45)}Z"
FEATHERS = [  # root, tip, width: drawn from the body outwards so the long ones lie on top
    (-4.2, 19, -7, 25.2, 2.9), (-5, 17.6, -12.4, 26, 3.2), (-6, 16.2, -18, 26, 3.4), (-7.2, 14.8, -24, 24.8, 3.6),
    (-8.4, 13.4, -30.2, 22.8, 3.8), (-9.6, 12, -36.4, 19.8, 4), (-10.8, 10.6, -42, 16.2, 4.2), (-12, 9.2, -47.3, 11.3, 4.6)]
wing = "".join(f'<path d="{leaf(a, b, c, d, w, -1.1)}"/>' for a, b, c, d, w in FEATHERS)
ARM = "M-3 20.4C-6.4 19.6-7.8 17.4-8.2 14.2C-8.6 10.6-9.8 8-13.4 7.3C-18.4 6.6-25 8.2-31 10.6C-25 10-18.6 9.6-14.6 10.4C-12 11-11.6 13.2-11.2 16C-10.6 19.6-8 22.4-3 23.2Z"

TOP, LOBES = 27.6, [(32.2, 13), (44, 9.1), (55.2, 7.2), (66.8, 5), (77, 1.9)]
CROSS = [38.4, 49.8, 61.6, 72.6]
def side(y):
    """Distance of a snake from the staff at height y, positive on its starting side."""
    if y < LOBES[0][0]:
        t = (LOBES[0][0] - y) / (LOBES[0][0] - TOP); return 13 - 8.4 * t ** 2.2
    for i, yc in enumerate(CROSS):
        ya, a = LOBES[i]; yb, b = LOBES[i + 1]; s = (-1) ** i
        if y <= yc: return s * a * math.cos(math.pi / 2 * (y - ya) / (yc - ya)) ** .85
        if y <= yb: return -s * b * math.sin(math.pi / 2 * (y - yc) / (yb - yc)) ** .85
    return LOBES[-1][1]
def tube(y0, y1, sgn, grow=0., shift=0.):
    N = 26; pts = [(sgn * side(y0 + (y1 - y0) * i / N), y0 + (y1 - y0) * i / N) for i in range(N + 1)]
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        (xa, ya), (xb, yb) = pts[max(0, i - 1)], pts[min(N, i + 1)]; l = math.hypot(xb - xa, yb - ya) or 1
        nx, ny = -(yb - ya) / l, (xb - xa) / l
        w = max(.35, 2.05 - 1.25 * (y - TOP) / (80 - TOP)) + grow
        L.append((x + nx * (w + shift), y + ny * (w + shift))); R.append((x - nx * (w - shift), y - ny * (w - shift)))
    return "M" + "L".join(f"{n(x)} {n(y)}" for x, y in L + R[::-1]) + "Z"
def strand(y0, y1, sgn, flat):
    a, b = y0 - .25, y1 + .25
    if flat: return f'<path d="{tube(a, b, sgn)}"/>'
    return f'<path class="e" d="{tube(a, b, sgn, .28)}"/><path class="b" d="{tube(a, b, sgn, -.12)}"/><path class="h" d="{tube(a, b, sgn, -1.15 if y0 < 50 else -.85)}"/>'
def snakes(flat):
    back, front, ys = "", "", [LOBES[0][0]] + [l[0] for l in LOBES[1:]]
    for sgn in (1, -1):
        for i in range(4):
            s = strand(ys[i], ys[i + 1], sgn, flat)
            if sgn * (-1) ** i > 0: front += s   # strands leaning like "/" pass in front of the staff
            else: back += s
        head = f'<path class="b" stroke="var(--e)" stroke-width=".3" d="M{n(sgn*6.6)} 26.2C{n(sgn*4.6)} 25.9 {n(sgn*3.1)} 27 {n(sgn*2.9)} 28.4C{n(sgn*3.8)} 30.2 {n(sgn*6)} 30.4 {n(sgn*7.4)} 29.8Z"/>'
        back += strand(TOP + .5, ys[0], sgn, flat) + (head if not flat else head.replace(' stroke="var(--e)" stroke-width=".3"', ""))
    return back, front
def emblem(p, flat=False):
    back, front = snakes(flat)
    shaft = "M-2.3 16H2.3L1.25 79L0 85.2L-1.25 79Z"
    if flat:
        rod = f'<g class="rod"><circle cy="6.5" r="4.4"/><path d="M-5.2 11.1H5.2V14.1H-5.2ZM-4 14.6H4V17H-4Z"/><path d="{shaft}"/></g>'
        w = f'<g class="wing">{wing}<path d="{ARM}"/></g>'
        gap = "#0000"
    else:
        rod = (f'<g class="rod"><path d="{shaft}" fill="url(#{p}r)" stroke="var(--e)" stroke-width=".4"/>'
               f'<path d="M-4 13.6H4V17.2H-4Z" fill="url(#{p}c)" stroke="var(--e)" stroke-width=".4"/><rect x="-5.2" y="10.9" width="10.4" height="3" rx=".8" fill="url(#{p}c)" stroke="var(--e)" stroke-width=".4"/>'
               f'<circle cy="6.5" r="4.4" fill="url(#{p}o)" stroke="var(--e)" stroke-width=".4"/></g>')
        w = f'<g class="wing"><g fill="url(#{p}f)" stroke="var(--e)" stroke-width=".42" stroke-linejoin="round">{wing}</g><path d="{ARM}" fill="url(#{p}a)" stroke="var(--e)" stroke-width=".42"/></g>'
    return (f'<g class="emblem" transform="translate({C})"><g class="snk">{back}</g>{rod}<g class="snk">{front}</g>'
            f'<g class="wl">{w}</g><g transform="scale(-1 1)"><g class="wr">{w}</g></g></g>')
def defs(p):
    st = lambda *s: "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in s)
    return (f'<defs><linearGradient id="{p}r">{st((0,"#8b9099"),(.35,"#fff"),(.6,"#dfe3e8"),(1,"#7b818b"))}</linearGradient>'
            f'<linearGradient id="{p}c">{st((0,"#868c96"),(.3,"#fff"),(.6,"#d5dae0"),(1,"#7b818b"))}</linearGradient>'
            f'<radialGradient id="{p}o" cx=".36" cy=".3" r=".8">{st((0,"#fff"),(.45,"#dde1e6"),(1,"#868c96"))}</radialGradient>'
            f'<linearGradient id="{p}f" x1="1" x2="0" y2=".5">{st((0,"#a4aab3"),(.45,"#e6e9ed"),(1,"#c3c8cf"))}</linearGradient>'
            f'<linearGradient id="{p}a" x2=".3" y2="1">{st((0,"#f7f8fa"),(1,"#b4bac3"))}</linearGradient></defs>')
THEME = {"colour": dict(e="#5f666f", b="#c9ced5", h="#fafbfc", name="#23259c", occ="#ed1c24", text="#1c1c1c"),
         "white": dict(e="#4d5561", b="#cfd4da", h="#ffffff", name="#ffffff", occ="#ff6a6e", text="#e8eef6")}
def vars_(t): return ";".join(f"--{k}:{v}" for k, v in THEME[t].items())
RULES = ".e{fill:var(--e)}.b{fill:var(--b)}.h{fill:var(--h)}.nm{fill:var(--name)}.oc{fill:var(--occ)}.tx{fill:var(--text)}"
def words(split=False, short=False):
    nm = "".join(f'<path style="--i:{i}" d="{d}"/>' for i, d in enumerate(name + cc)) if split else f'<path d="{"".join(name + cc)}"/>'
    if short: return f'<g class="nm">{nm}</g><path class="oc" d="{"".join(occ)}"/>'
    return (f'<g class="nm">{nm}</g><path class="tx rg" d="{"".join(reg)}"/><path class="oc" d="{"".join(occ)}"/><path class="tx tg" d="{"".join(tag)}"/>')
def concrete(svg, t):
    """Plain colours instead of CSS variables, so the files open in Word, Illustrator and so on."""
    for k, v in THEME[t].items(): svg = svg.replace(f"var(--{k})", v)
    for c, k in (("e","e"),("b","b"),("h","h"),("nm","name"),("oc","occ"),("tx","text"),("tx rg","text"),("tx tg","text")): svg = svg.replace(f'class="{c}"', f'fill="{THEME[t][k]}"')
    return svg
NS = 'xmlns="http://www.w3.org/2000/svg"'
FULL, SHORT, MARK = "0 0 385 116", "0 0 385 97", "0 0 102.6 88"
TITLE = "<title>Dibanani cc Occupational Healthcare. Hearing Tests, Lung Function Tests, Eye Tests &amp; Family Planning</title>"
w = lambda f, s: (OUT / f).write_text(s)
for t in THEME:
    w(f"logo-{t}.svg", concrete(f'<svg {NS} viewBox="{FULL}">{TITLE}{defs("d")}{emblem("d")}{words()}</svg>', t))
    w(f"logo-short-{t}.svg", concrete(f'<svg {NS} viewBox="{SHORT}">{TITLE}{defs("d")}{emblem("d")}{words(short=True)}</svg>', t))
    w(f"emblem-{t}.svg", concrete(f'<svg {NS} viewBox="{MARK}">{defs("d")}{emblem("d")}</svg>', t))
w("emblem-flat-white.svg", f'<svg {NS} viewBox="{MARK}" fill="#fff">{emblem("d", True)}</svg>')
w("emblem-flat-blue.svg", f'<svg {NS} viewBox="{MARK}" fill="#23259c">{emblem("d", True)}</svg>')
w("favicon.svg", f'<svg {NS} viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#23259c"/><g fill="#fff" stroke="#fff" stroke-width=".9" transform="translate(3.8 8.5) scale(.55)">{emblem("d", True)}</g></svg>')
# Inline version for the website: coloured and animated by css/site.css. PFX keeps the gradients of each copy separate.
w("logo-inline.svg", f'<svg class="dlogo" viewBox="{FULL}" aria-hidden="true">{defs("PFX")}{emblem("PFX")}{words(True)}</svg>')
