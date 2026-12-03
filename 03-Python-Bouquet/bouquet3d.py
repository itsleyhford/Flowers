#!/usr/bin/env python3
"""
bouquet3d.py - a 3D bouquet made of coloured text characters.

It grows, blooms and slowly spins in your terminal, with twinkling stars,
sparkles and a message typed out underneath. Uses only the Python standard
library, so there is nothing to install.

Run:   python bouquet3d.py
Quit:  Ctrl + C

Options:
  --message "text"   change the message
  --speed 1.5        play the growing animation faster or slower
  --ascii            use only plain ASCII characters (for old terminals)
"""
import argparse
import math
import os
import random
import shutil
import sys
import time

# ----------------------------------------------------------------------------
# small vector helpers
# ----------------------------------------------------------------------------

def add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def mul(a, s):
    return (a[0] * s, a[1] * s, a[2] * s)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def norm(a):
    length = math.sqrt(a[0] ** 2 + a[1] ** 2 + a[2] ** 2) or 1.0
    return (a[0] / length, a[1] / length, a[2] / length)


def mix(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def basis(n):
    """Two directions at right angles to n (to lay a flower face flat)."""
    up = (0.0, 1.0, 0.0) if abs(n[1]) < 0.9 else (1.0, 0.0, 0.0)
    u = norm(cross(up, n))
    return u, cross(n, u)


# ----------------------------------------------------------------------------
# colours
# ----------------------------------------------------------------------------

GREEN_DARK, GREEN_LIGHT = (20, 120, 60), (90, 230, 140)
PAPER_DARK, PAPER_LIGHT = (200, 120, 170), (255, 205, 230)
RIBBON_DARK, RIBBON_LIGHT = (230, 40, 120), (255, 150, 200)

# (base colour near the centre, tip colour)
PINK = ((200, 30, 100), (255, 190, 220))
MAGENTA = ((150, 10, 90), (255, 90, 180))
ORANGE = ((220, 70, 15), (255, 200, 130))
YELLOW = ((230, 140, 0), (255, 240, 120))
WHITE = ((210, 200, 230), (255, 255, 255))
BLUE = ((40, 70, 190), (170, 200, 255))
RED = ((120, 5, 30), (255, 90, 110))
PURPLE = ((90, 40, 180), (210, 180, 255))
CORAL = ((200, 50, 40), (255, 170, 140))


# ----------------------------------------------------------------------------
# building the bouquet out of points
# ----------------------------------------------------------------------------

class Scene:
    """Every visible part is a cloud of points.

    Each point grows from `center` towards `center + offset` starting at
    time t0 and taking `dur` seconds, so the bouquet animates itself.
    """

    def __init__(self):
        self.pts = []

    def add(self, center, offset, normal, color, t0, dur=1.0):
        final = add(center, offset)
        self.pts.append((center, offset, norm(normal), color, t0, dur, final))


TIE = (0.0, -0.45, 0.0)  # where the ribbon ties the stems
BASE_Y = -1.25


def stem(sc, head, t0, grow=1.8):
    """A stem from the bottom of the bundle, through the tie, up to the head."""
    base = (head[0] * 0.05, BASE_Y, head[2] * 0.05)
    tie = (TIE[0] + head[0] * 0.03, TIE[1], TIE[2] + head[2] * 0.03)
    ctrl = (tie[0] + (head[0] - tie[0]) * 0.35, tie[1] + (head[1] - tie[1]) * 0.6, tie[2] + (head[2] - tie[2]) * 0.35)
    points = []
    for i in range(30):  # straight part inside the bundle
        f = i / 30
        points.append(add(base, mul((tie[0] - base[0], tie[1] - base[1], tie[2] - base[2]), f)))
    for i in range(51):  # curved part up to the flower
        f = i / 50
        a, b, c = (1 - f) ** 2, 2 * (1 - f) * f, f * f
        points.append(tuple(a * tie[k] + b * ctrl[k] + c * head[k] for k in range(3)))
    for i, p in enumerate(points):
        s = i / (len(points) - 1)
        sc.add(p, (0, 0, 0), (p[0], 0.0, p[2] + 0.01), mix(GREEN_DARK, GREEN_LIGHT, s), t0 + s * grow, 0.1)


def ray_flower(sc, P, n, R, petals, palette, center, t0, cup=0.35, width=0.45, layers=2, rc=0.3):
    """Daisy / gerbera / sunflower style: petals around a seeded centre."""
    u, v = basis(n)
    base, tip = palette
    rc = R * rc
    for layer in range(layers):
        Rl = R * (1 - 0.22 * layer)
        shift = layer * math.pi / petals
        for k in range(petals):
            a0 = 2 * math.pi * k / petals + shift + random.uniform(-0.06, 0.06)
            steps = max(4, int((Rl - rc) / 0.016))
            for i in range(steps + 1):
                f = i / steps
                r = rc + (Rl - rc) * f
                half = width * math.pi / petals * math.sin(math.pi * min(1.0, 0.1 + f * 0.95))
                nw = max(1, int(half * r / 0.014))
                for j in range(-nw, nw + 1):
                    a = a0 + half * j / nw
                    radial = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
                    lift = cup * R * f * f + layer * 0.012
                    offset = add(mul(radial, r), mul(n, lift))
                    normal = add(n, mul(radial, -2.2 * cup * f))
                    col = mix(base, tip, f * (0.8 if layer else 1.0))
                    sc.add(P, offset, normal, col, t0 + layer * 0.35 + k * 0.025, 1.1)
    # the centre: a little dome of seeds
    count = max(12, int((rc * rc) / 0.00011))
    for i in range(count):
        rho = rc * math.sqrt(i / count)
        a = i * 2.39996
        radial = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
        offset = add(mul(radial, rho), mul(n, 0.035 * (1 - (rho / rc) ** 2) + 0.015))
        col = center[i % len(center)]
        sc.add(P, offset, add(n, mul(radial, rho / rc)), col, t0 + 0.9, 0.6)


def rose(sc, P, n, R, palette, t0):
    """A domed rose with a spiral of petal edges."""
    u, v = basis(n)
    dark, light = palette
    rho = 0.0
    while rho <= R:
        count = max(6, int(2 * math.pi * rho / 0.014))
        for i in range(count):
            a = 2 * math.pi * i / count
            radial = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
            height = 0.55 * R * (1 - (rho / R) ** 1.6)
            offset = add(mul(radial, rho), mul(n, height))
            stripe = 0.5 + 0.5 * math.sin(a * 2 + (rho / R) * 13)
            col = mix(dark, light, stripe ** 2.5 * (0.6 + 0.4 * rho / R))
            sc.add(P, offset, add(n, mul(radial, 1.6 * rho / R)), col, t0 + (1 - rho / R) * 0.2, 1.3)
        rho += 0.017


def tulip(sc, P, n, R, palette, t0):
    """A tulip cup opening along n, with three pointed petal tips."""
    u, v = basis(n)
    deep, light = palette
    H = R * 1.5
    h = 0.0
    while h <= H:
        f = h / H
        radius = R * (0.25 + 0.75 * math.sin(math.pi * 0.62 * f + 0.25))
        count = max(8, int(2 * math.pi * radius / 0.015))
        for i in range(count):
            a = 2 * math.pi * i / count
            if f > 0.72 + 0.28 * abs(math.cos(1.5 * a)):
                continue  # cut out the gaps between the petal tips
            radial = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
            offset = add(mul(radial, radius), mul(n, h))
            sc.add(P, offset, radial, mix(deep, light, f), t0 + f * 0.4, 1.0)
        h += 0.015


def lavender(sc, P, n, length, palette, t0):
    dark, light = palette
    u, v = basis(n)
    for k in range(15):
        f = k / 14
        c = add(P, mul(n, f * length))
        r = 0.035 * (1 - 0.45 * f)
        side = 1 if k % 2 else -1
        c = add(c, mul(u, side * 0.015))
        for i in range(10):
            a = 2 * math.pi * i / 10
            radial = add(mul(u, math.cos(a)), mul(v, math.sin(a)))
            sc.add(c, mul(radial, r), radial, mix(dark, light, (i % 3) / 2), t0 + f * 0.8, 0.4)


def babys_breath(sc, P, n, t0):
    u, v = basis(n)
    for b in range(8):
        a = random.uniform(0, 2 * math.pi)
        d = random.uniform(0.04, 0.13)
        tip = add(P, add(mul(n, random.uniform(0.04, 0.14)), mul(add(mul(u, math.cos(a)), mul(v, math.sin(a))), d)))
        for i in range(6):  # thin twig
            f = i / 6
            p = add(P, mul((tip[0] - P[0], tip[1] - P[1], tip[2] - P[2]), f))
            sc.add(p, (0, 0, 0), n, GREEN_LIGHT, t0 + f * 0.3, 0.1)
        for i in range(7):  # tiny white blossom
            off = (random.uniform(-0.018, 0.018), random.uniform(-0.018, 0.018), random.uniform(-0.018, 0.018))
            sc.add(tip, off, add(n, off), (255, 255, 255), t0 + 0.35, 0.4)


def leaves(sc, t0):
    for i, phi in enumerate([3.35, 3.85, 4.4, 5.0, 5.55, 6.05]):
        d = norm((math.cos(phi), 0.95, math.sin(phi) * 0.6))
        side = norm(cross(d, (0, 1, 0)))
        normal = cross(side, d)
        L, W = 0.85, 0.15
        s = 0.0
        while s <= L:
            f = s / L
            width = W * math.sin(math.pi * f)
            w = -width
            while w <= width:
                droop = (0.0, -0.3 * L * f * f, 0.0)
                offset = add(add(mul(d, s), mul(side, w)), droop)
                bright = 1.0 if abs(w) < 0.012 else f
                sc.add(TIE, offset, normal, mix(GREEN_DARK, GREEN_LIGHT, bright), t0 + i * 0.15, 1.2)
                w += 0.02
            s += 0.02


def wrap(sc, t0):
    """Pink paper cone around the stems, opening upwards from the tie."""
    yb = TIE[1] + 0.02
    a = 0.0
    while a < 2 * math.pi:
        top = 0.02 + 0.05 * math.sin(5 * a)
        y = yb
        while y <= top:
            f = (y - yb) / (top - yb)
            radius = 0.07 + 0.5 * f
            radial = (math.cos(a), 0.0, math.sin(a))
            offset = (radial[0] * radius, y - TIE[1], radial[2] * radius)
            fold = 0.5 + 0.5 * math.cos(8 * a)
            col = mix(PAPER_DARK, PAPER_LIGHT, 0.35 + 0.5 * fold * (0.4 + 0.6 * f))
            sc.add(TIE, offset, (radial[0], -0.6, radial[2]), col, t0, 1.4)
            y += 0.035
        a += 0.035 / (0.07 + 0.5 * 0.6)


def bow(sc, t0):
    z = 0.11
    for side in (-1, 1):
        for i in range(70):  # the loop
            th = 2 * math.pi * i / 70
            for dz in (-0.015, 0.0, 0.015):
                p = (side * (0.13 + 0.12 * math.cos(th)), TIE[1] + 0.02 + 0.075 * math.sin(th), z + dz)
                col = mix(RIBBON_DARK, RIBBON_LIGHT, 0.5 + 0.5 * math.sin(th))
                sc.add(TIE, add(p, mul(TIE, -1)), (side * math.cos(th), math.sin(th), 1.0), col, t0, 0.8)
        for i in range(40):  # the hanging tail
            f = i / 39
            p = (side * (0.02 + 0.13 * f), TIE[1] - 0.42 * f, z + 0.01)
            for dx in (-0.012, 0.0, 0.012):
                sc.add(TIE, (p[0] + dx - TIE[0], p[1] - TIE[1], p[2] - TIE[2]), (0, 0, 1), mix(RIBBON_LIGHT, RIBBON_DARK, f), t0 + 0.3 + f * 0.4, 0.3)
    for i in range(30):  # the knot
        a = 2 * math.pi * i / 30
        for r in (0.01, 0.025, 0.04):
            sc.add(TIE, (r * math.cos(a), 0.02 + r * math.sin(a), z + 0.03), (0, 0, 1), RIBBON_LIGHT, t0 + 0.5, 0.4)


# flower kind, head position (x, y, z), size, colours
FLOWERS = [
    ("lavender", (-0.88, 0.32, 0.0), 0.55, PURPLE),
    ("lavender", (0.88, 0.35, 0.0), 0.55, BLUE),
    ("breath", (-0.66, 0.98, -0.05), 0, None),
    ("breath", (0.66, 1.0, -0.05), 0, None),
    ("breath", (0.0, 1.32, -0.1), 0, None),
    ("ray", (-0.5, 0.9, 0.05), 0.28, (YELLOW, [(80, 40, 5), (130, 70, 10), (200, 140, 30)], 24, 0.32)),  # sunflower
    ("rose", (0.0, 1.03, 0.08), 0.25, RED),
    ("ray", (0.5, 0.92, 0.05), 0.27, (PINK, [(60, 20, 10), (255, 180, 40)], 18, 0.24)),  # gerbera
    ("ray", (-0.68, 0.52, 0.18), 0.22, (BLUE, [(240, 170, 20), (255, 220, 80)], 26, 0.22)),  # aster
    ("tulip", (-0.24, 0.55, 0.32), 0.17, CORAL),
    ("ray", (0.25, 0.58, 0.32), 0.25, (ORANGE, [(70, 20, 10), (255, 160, 30)], 18, 0.24)),  # gerbera
    ("ray", (0.7, 0.52, 0.18), 0.21, (WHITE, [(255, 200, 40), (230, 150, 0)], 20, 0.3)),  # daisy
    ("rose", (-0.4, 0.18, 0.42), 0.19, MAGENTA),
    ("ray", (0.0, 0.2, 0.5), 0.17, (PURPLE, [(240, 170, 20), (255, 220, 80)], 24, 0.25)),  # aster
    ("tulip", (0.42, 0.15, 0.42), 0.16, YELLOW),
]


def build_scene():
    random.seed(7)
    sc = Scene()
    wrap(sc, 0.0)
    leaves(sc, 0.6)
    heads = []
    for i, (kind, pos, size, extra) in enumerate(FLOWERS):
        start = 1.2 + i * 0.18
        stem(sc, pos, start)
        bloom = start + 1.8
        n = norm((pos[0] * 0.7, (pos[1] - 0.3) * 0.6, 1.0))  # faces you, tilted outwards
        heads.append(pos)
        if kind == "ray":
            palette, centre, petals, rc = extra
            ray_flower(sc, pos, n, size, petals, palette, centre, bloom, rc=rc)
        elif kind == "rose":
            rose(sc, pos, n, size, extra, bloom)
        elif kind == "tulip":
            tulip(sc, pos, n, size, extra, bloom)
        elif kind == "lavender":
            lavender(sc, pos, n, size, extra, bloom)
        elif kind == "breath":
            babys_breath(sc, pos, n, bloom)
    done = 1.2 + len(FLOWERS) * 0.18 + 1.8 + 1.5
    bow(sc, done)
    return sc, heads, done + 1.0


# ----------------------------------------------------------------------------
# drawing
# ----------------------------------------------------------------------------

RAMP = ".,:;-=+*#%@"
LIGHT = norm((-0.5, 0.6, 0.65))
TILT = 0.2  # look slightly down on the bouquet
D = 3.4  # camera distance


class Renderer:
    def __init__(self, scene, heads, message_at, message, ascii_only):
        self.pts = scene.pts
        self.heads = heads
        self.message_at = message_at
        self.message = message
        self.star_chars = " ..+*" if ascii_only else " .·+✦"
        self.spark_chars = ".+*+." if ascii_only else "·+✦+·"
        self.size = None
        self.stars = []
        self.sparkles = []
        self.shooting = None

    def resize(self, cols, rows):
        self.size = (cols, rows)
        count = cols * rows // 35
        self.stars = [
            (random.randrange(cols), random.randrange(max(1, rows - 3)), random.uniform(0, 6.3), random.uniform(0.8, 3.0),
             random.choice([(255, 255, 255), (255, 220, 240), (210, 225, 255), (255, 240, 200)]))
            for _ in range(count)
        ]

    def frame(self, t, angle):
        cols, rows = self.size
        W, H = cols, max(10, rows - 3)
        n = W * H
        zbuf = [-1e9] * n
        chars = [" "] * n
        colors = [None] * n

        # fit the bouquet (about 2.5 units tall, 2 wide) to the terminal
        K = D * (H * 0.9) / 3.0
        KX = K * 2.0  # terminal cells are about twice as tall as they are wide
        if KX * 2.0 / D > W * 0.95:
            KX = W * 0.95 * D / 2.0
            K = KX / 2.0
        CX, CY = W / 2, H * 0.55

        ca, sa = math.cos(angle), math.sin(angle)
        ct, st = math.cos(TILT), math.sin(TILT)
        lx, ly, lz = LIGHT
        last = len(RAMP) - 1

        for (c, o, nrm, col, t0, dur, final) in self.pts:
            if t < t0:
                continue
            k = (t - t0) / dur
            if k >= 1:
                x, y, z = final
            else:
                e = 1 - (1 - k) ** 3
                x, y, z = c[0] + o[0] * e, c[1] + o[1] * e, c[2] + o[2] * e
            xr = x * ca + z * sa
            zr = -x * sa + z * ca
            yr = y * ct - zr * st
            zz = y * st + zr * ct
            inv = 1.0 / (D - zz)
            sx = int(CX + KX * xr * inv)
            sy = int(CY - K * yr * inv)
            if 0 <= sx < W and 0 <= sy < H:
                idx = sy * W + sx
                if zz > zbuf[idx]:
                    zbuf[idx] = zz
                    nx, ny, nz = nrm
                    nxr = nx * ca + nz * sa
                    nzr = -nx * sa + nz * ca
                    nyr = ny * ct - nzr * st
                    nzz = ny * st + nzr * ct
                    lum = 0.42 + 0.58 * abs(nxr * lx + nyr * ly + nzz * lz)
                    chars[idx] = RAMP[int(lum * last)]
                    shade = 0.55 + 0.45 * lum
                    colors[idx] = (int(col[0] * shade) & 0xF8, int(col[1] * shade) & 0xF8, int(col[2] * shade) & 0xF8)

        # twinkling stars in the empty sky
        sc_ = self.star_chars
        for (x, y, ph, sp, tint) in self.stars:
            idx = y * W + x
            if idx < n and colors[idx] is None:
                b = 0.5 + 0.5 * math.sin(t * sp + ph)
                ch = sc_[min(len(sc_) - 1, int(b * b * len(sc_)))]
                if ch != " ":
                    chars[idx] = ch
                    colors[idx] = mix((40, 40, 70), tint, b)

        # a shooting star now and then
        if self.shooting is None and random.random() < 0.01:
            self.shooting = [random.uniform(W * 0.4, W), random.uniform(0, H * 0.3), t]
        if self.shooting:
            x0, y0, born = self.shooting
            age = t - born
            hx, hy = x0 - age * 45, y0 + age * 12
            for j in range(10):
                px, py = int(hx + j * 2), int(hy - j * 0.55)
                if 0 <= px < W and 0 <= py < H and colors[py * W + px] is None:
                    chars[py * W + px] = "*" if j == 0 else ("-" if j < 6 else ".")
                    colors[py * W + px] = mix((255, 255, 255), (60, 60, 110), j / 10)
            if age > 1.6:
                self.shooting = None

        # sparkles popping around the flowers
        if t > 3 and random.random() < 0.5:
            hx, hy, hz = random.choice(self.heads)
            hx += random.uniform(-0.3, 0.3)
            hy += random.uniform(-0.25, 0.3)
            xr = hx * ca + hz * sa
            zr = -hx * sa + hz * ca
            yr = hy * ct - zr * st
            zz = hy * st + zr * ct
            inv = 1.0 / (D - zz)
            self.sparkles.append((int(CX + KX * xr * inv), int(CY - K * yr * inv), t, random.choice([(255, 230, 120), (255, 255, 255), (255, 180, 230)])))
        alive = []
        for (x, y, born, tint) in self.sparkles:
            age = (t - born) / 0.7
            if age < 1:
                alive.append((x, y, born, tint))
                if 0 <= x < W and 0 <= y < H:
                    chars[y * W + x] = self.spark_chars[int(age * len(self.spark_chars))]
                    colors[y * W + x] = tint
        self.sparkles = alive

        # assemble the picture with as few colour codes as possible
        out = []
        for row in range(H):
            parts = []
            current = None
            base = row * W
            for i in range(base, base + W):
                ch = chars[i]
                if ch != " ":
                    col = colors[i]
                    if col != current:
                        parts.append(f"\x1b[38;2;{col[0]};{col[1]};{col[2]}m")
                        current = col
                parts.append(ch)
            out.append("".join(parts))

        # the message, typed out after the bouquet is done
        out.append("")
        shown = 0 if t < self.message_at else int((t - self.message_at) * 14)
        msg = self.message[:shown]
        pad = max(0, (W - len(self.message)) // 2)
        line = [" " * pad]
        for i, ch in enumerate(msg):
            glow = 0.5 + 0.5 * math.sin(t * 3 - i * 0.35)
            col = mix((255, 120, 190), (255, 225, 240), glow)
            line.append(f"\x1b[1;38;2;{col[0]};{col[1]};{col[2]}m{ch}")
        if shown and shown < len(self.message) and int(t * 4) % 2 == 0:
            line.append("\x1b[38;2;255;255;255m_")
        out.append("".join(line) + "\x1b[0m")
        return "\n".join(line_ + "\x1b[K" for line_ in out)


def view_angle(seconds, spin):
    """Gentle side-to-side sway (or a full turn with --spin)."""
    return seconds * 0.45 if spin else 0.5 * math.sin(seconds * 0.5)


def main():
    parser = argparse.ArgumentParser(description="A growing, spinning 3D text bouquet.")
    parser.add_argument("--message", default="Goodluck Darling! LFG! ❤")
    parser.add_argument("--speed", type=float, default=1.0, help="speed of the growing animation")
    parser.add_argument("--fps", type=float, default=24)
    parser.add_argument("--spin", action="store_true", help="spin all the way round instead of swaying")
    parser.add_argument("--ascii", action="store_true", help="plain ASCII characters only")
    parser.add_argument("--snapshot", type=float, help=argparse.SUPPRESS)  # print one frame at this time and exit
    args = parser.parse_args()

    if os.name == "nt":
        os.system("")  # switches on colour codes in Windows terminals
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    if args.ascii:
        args.message = args.message.encode("ascii", "ignore").decode()

    scene, heads, message_at = build_scene()
    renderer = Renderer(scene, heads, message_at, args.message, args.ascii)

    if args.snapshot is not None:
        cols, rows = shutil.get_terminal_size((120, 50))
        renderer.resize(cols, rows)
        print(renderer.frame(args.snapshot, view_angle(args.snapshot, args.spin)))
        return

    sys.stdout.write("\x1b[?25l\x1b[2J")  # hide the cursor, clear the screen
    start = time.perf_counter()
    try:
        while True:
            frame_start = time.perf_counter()
            size = shutil.get_terminal_size((120, 50))
            if (size.columns, size.lines) != renderer.size:
                renderer.resize(size.columns, size.lines)
                sys.stdout.write("\x1b[2J")
            t = (frame_start - start) * args.speed
            sys.stdout.write("\x1b[H" + renderer.frame(t, view_angle(frame_start - start, args.spin)))
            sys.stdout.flush()
            wait = 1 / args.fps - (time.perf_counter() - frame_start)
            if wait > 0:
                time.sleep(wait)
    except KeyboardInterrupt:
        pass
    finally:
        sys.stdout.write("\x1b[0m\x1b[?25h\n")  # restore colours and the cursor
        sys.stdout.flush()


if __name__ == "__main__":
    main()
