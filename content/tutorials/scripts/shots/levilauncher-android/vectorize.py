#!/usr/bin/env python3
"""The vector screens of LeviLauncher for Android, from the Skia pictures that capture.mjs recorded.

    python3 vectorize.py <captures> [--apk <LeviLauncher.apk> --aapt2 <aapt2>] [--only <screen>]

For every screen in <captures>/seen.json it draws the SKP of each window of the app with Skia's SVG canvas (text as
the paths of its glyphs), places the windows where they were on the screen, dims what a dialog dims, blurs what the
app blurs, and writes <captures>/<en|zh>/<screen>.svg: 960 x 432 CSS pixels, nothing raster in it.

hwui draws a vector drawable from a bitmap it caches, so the SKP holds that bitmap: it is replaced by the paths of the
drawable of the APK whose shape and colours it has (found by comparing the two), with the colours the bitmap shows.
Any other bitmap (the logo, the icon of the game, the icon of a mod, the pieces of a switch) becomes rectangles of its
pixels, as large as it is drawn. A window the app blurs behind a dialog (RenderEffect) is drawn from a layer, a bitmap
in the SKP; a capture of two frames (.mskp) records that layer as drawing commands, which are drawn here with an SVG
blur of the same radius. A glyph or any shape drawn more than once is drawn from one <path> in <defs>.

Needs skia-python, numpy and Pillow (pip install skia-python numpy pillow). The drawables of the APK are read once
with aapt2 into <captures>/drawables.json.
"""
import base64
import io
import json
import math
import os
import re
import subprocess
import sys

import numpy as np
import skia
from PIL import Image

ANDROID = 'http://schemas.android.com/apk/res/android:'
PREFIX = 'lla'  # the ids of a vector screen, apart from the annotator's


def fmt(v):
    """A number with at most two decimals, as the annotator writes them."""
    r = round(float(v) + 0.0, 2)
    if r == 0:
        return '0'
    s = f'{r:.2f}'.rstrip('0').rstrip('.')
    return s


# ------------------------------------------------------------------------------------------- the drawables of the APK

def read_drawables(apk, aapt2):
    """Every vector drawable of the APK: { name, w, h, vw, vh, alpha, items }, items in drawing order."""
    table = subprocess.run([aapt2, 'dump', 'resources', apk], capture_output=True, text=True, check=True).stdout
    files = {}
    name = None
    for line in table.splitlines():
        m = re.match(r'\s+resource 0x[0-9a-f]+ (\S+)', line)
        if m:
            name = m.group(1)
            continue
        m = re.match(r'\s+\(([^)]*)\) \(file\) (\S+) type=XML', line)
        if m and name and name.startswith('drawable/'):
            files.setdefault(f'{name}', []).append(m.group(2))
    out = []
    for name, paths in sorted(files.items()):
        for file in paths:
            tree = subprocess.run([aapt2, 'dump', 'xmltree', '--file', file, apk], capture_output=True, text=True).stdout
            vd = parse_vector(tree)
            if vd:
                vd['name'] = name
                out.append(vd)
    return out


def parse_vector(text):
    """A vector drawable from `aapt2 dump xmltree`, or None."""
    nodes = []  # (depth, tag, attrs)
    for line in text.splitlines():
        m = re.match(r'(\s*)E: (\S+)', line)
        if m:
            nodes.append([len(m.group(1)), m.group(2), {}])
            continue
        m = re.match(r'\s*A: ' + re.escape(ANDROID) + r'(\w+)\(0x[0-9a-f]+\)=(.*)$', line)
        if m and nodes:
            value = m.group(2)
            q = re.match(r'"(.*)" \(Raw: ', value)
            if q:
                value = q.group(1)
            nodes[-1][2][m.group(1)] = value
    if not nodes or nodes[0][1] != 'vector':
        return None
    root = nodes[0][2]

    def num(v, default=0.0):
        if v is None:
            return default
        m = re.match(r'(-?[0-9.]+(?:e-?\d+)?)', v)
        return float(m.group(1)) if m else default

    vd = {'w': num(root.get('width')), 'h': num(root.get('height')), 'vw': num(root.get('viewportWidth')),
          'vh': num(root.get('viewportHeight')), 'alpha': num(root.get('alpha'), 1.0), 'items': []}
    if not (vd['vw'] > 0 and vd['vh'] > 0):
        return None
    # The groups: their depth, their transform, and the clip-paths met in them so far (they clip what follows).
    stack = [[nodes[0][0], np.eye(3), []]]
    for depth, tag, a in nodes[1:]:
        while len(stack) > 1 and stack[-1][0] >= depth:
            stack.pop()
        parent = stack[-1][1]
        if tag == 'group':
            px, py = num(a.get('pivotX')), num(a.get('pivotY'))
            sx, sy = num(a.get('scaleX'), 1.0), num(a.get('scaleY'), 1.0)
            rot = math.radians(num(a.get('rotation')))
            tx, ty = num(a.get('translateX')), num(a.get('translateY'))
            # Android: translate(tx + px, ty + py) · rotate · scale · translate(-px, -py)
            t1 = np.array([[1, 0, tx + px], [0, 1, ty + py], [0, 0, 1]])
            r = np.array([[math.cos(rot), -math.sin(rot), 0], [math.sin(rot), math.cos(rot), 0], [0, 0, 1]])
            s = np.array([[sx, 0, 0], [0, sy, 0], [0, 0, 1]])
            t2 = np.array([[1, 0, -px], [0, 1, -py], [0, 0, 1]])
            stack.append([depth, parent @ t1 @ r @ s @ t2, []])
        elif tag == 'clip-path':
            stack[-1][2].append({'d': a.get('pathData', ''), 'm': [round(x, 6) for x in parent[:2].flatten().tolist()]})
        elif tag == 'path':
            d = a.get('pathData', '')
            if not d:
                continue
            item = {'d': d, 'm': [round(x, 6) for x in parent[:2].flatten().tolist()],
                    'clips': [c for level in stack for c in level[2]],
                    'fill': visible(a.get('fillColor')),
                    'stroke': visible(a.get('strokeColor')) and num(a.get('strokeWidth')) > 0,
                    'strokeWidth': num(a.get('strokeWidth')),
                    'cap': {'0': 'butt', '1': 'round', '2': 'square'}.get(a.get('strokeLineCap', '0'), 'butt'),
                    'join': {'0': 'miter', '1': 'round', '2': 'bevel'}.get(a.get('strokeLineJoin', '0'), 'miter'),
                    'miter': num(a.get('strokeMiterLimit'), 4.0),
                    'evenOdd': a.get('fillType') in ('1', 'evenOdd')}
            if a.get('trimPathStart') or a.get('trimPathEnd'):
                item['trim'] = [num(a.get('trimPathStart'), 0.0), num(a.get('trimPathEnd'), 1.0)]
            vd['items'].append(item)
    return vd if vd['items'] else None


def visible(color):
    """Whether a colour of a drawable draws anything: not absent, not transparent (#00……, @android:color/transparent)."""
    if color is None or color == '@0x0106000d':
        return False
    return not (color.startswith('#') and len(color) == 9 and color[1:3] == '00')


def matrix_attr(m):
    a, c, e, b, d, f = m
    if abs(a - 1) < 1e-9 and abs(d - 1) < 1e-9 and abs(b) < 1e-9 and abs(c) < 1e-9:
        if abs(e) < 1e-9 and abs(f) < 1e-9:
            return ''
        return f' transform="translate({fmt(e)} {fmt(f)})"'
    return f' transform="matrix({a:.5g} {b:.5g} {c:.5g} {d:.5g} {e:.5g} {f:.5g})"'


def clean_path(d):
    """Android path data as SVG path data (Android accepts some forms SVG does not: none in practice)."""
    return re.sub(r'\s+', ' ', d.strip())


def vector_svg(vd, w, h, colors=None, mask=False, ids=None):
    """The drawable drawn in a w x h box: as an SVG document (mask: every path opaque white), or its inner part."""
    sx, sy = w / vd['vw'], h / vd['vh']
    parts = []
    defs = []
    for i, it in enumerate(vd['items']):
        if colors is not None and colors[i] is None:
            continue
        clip = ''
        if it['clips']:
            cid = f'{ids}c{i}' if ids else f'c{i}'
            cps = ''.join(f'<path d="{clean_path(c["d"])}"{matrix_attr(c["m"])}/>' for c in it['clips'])
            defs.append(f'<clipPath id="{cid}">{cps}</clipPath>')
            clip = f' clip-path="url(#{cid})"'
        tr = matrix_attr(it['m'])
        if mask:
            fill = 'fill="#fff"' if it['fill'] else 'fill="none"'
            stroke = f' stroke="#fff" stroke-width="{it["strokeWidth"]}"' if it['stroke'] else ''
        else:
            c = colors[i]
            fill = f'fill="{c["fill"][0]}"' + (f' fill-opacity="{fmt(c["fill"][1])}"' if c['fill'][1] < 0.995 else '') if c.get('fill') else 'fill="none"'
            stroke = ''
            if c.get('stroke'):
                stroke = f' stroke="{c["stroke"][0]}" stroke-width="{fmt(it["strokeWidth"])}"' + (f' stroke-opacity="{fmt(c["stroke"][1])}"' if c['stroke'][1] < 0.995 else '')
        if it['stroke']:
            stroke += f' stroke-linecap="{it["cap"]}" stroke-linejoin="{it["join"]}"' + (f' stroke-miterlimit="{fmt(it["miter"])}"' if it['join'] == 'miter' and it['miter'] != 4 else '')
        rule = ' fill-rule="evenodd"' if it['evenOdd'] else ''
        dash = ''
        if 'trim' in it and not mask:
            pass
        parts.append(f'<g{clip}><path {fill}{stroke}{rule}{tr} d="{clean_path(it["d"])}"{dash}/></g>' if clip else f'<path {fill}{stroke}{rule}{tr} d="{clean_path(it["d"])}"/>')
    inner = (f'<defs>{"".join(defs)}</defs>' if defs else '') + f'<g transform="scale({sx:.6g} {sy:.6g})">' + ''.join(parts) + '</g>'
    return inner


def render_svg(svg_text, w, h):
    """An SVG document as RGBA pixels, with Skia."""
    dom = skia.SVGDOM.MakeFromStream(skia.MemoryStream(svg_text.encode(), True))
    if dom is None:
        return None
    dom.setContainerSize(skia.Size(w, h))
    surface = skia.Surface(w, h)
    canvas = surface.getCanvas()
    canvas.clear(skia.ColorTRANSPARENT)
    dom.render(canvas)
    return np.asarray(surface.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kUnpremul_AlphaType)).astype(np.float32) / 255


def doc(inner, w, h):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{inner}</svg>'


class Library:
    def __init__(self, drawables):
        self.vds = drawables
        self.small = {}

    def thumb(self, i, size=24):
        key = (i, size)
        if key not in self.small:
            vd = self.vds[i]
            img = render_svg(doc(vector_svg(vd, size, size, mask=True), size, size), size, size)
            self.small[key] = None if img is None else img[..., 3]
        return self.small[key]

    def match(self, rgba):
        """The drawable whose shape the bitmap is, with how far it is from it: (index, error)."""
        h, w = rgba.shape[:2]
        alpha = rgba[..., 3]
        if alpha.max() < 0.05:
            return None, 1.0
        small = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).resize((24, 24), Image.BILINEAR)).astype(np.float32) / 255
        scores = []
        for i, vd in enumerate(self.vds):
            ratio = (vd['w'] or vd['vw']) / (vd['h'] or vd['vh'])
            if abs(ratio - w / h) > 0.08 * max(1, w / h):
                continue
            t = self.thumb(i)
            if t is None:
                continue
            scores.append((float(np.abs(t - small).mean()), i))
        scores.sort()
        best, best_err = None, 1.0
        premul = rgba[..., :3] * alpha[..., None]
        for _, i in scores[:8]:
            vd = self.vds[i]
            img = render_svg(doc(vector_svg(vd, w, h, mask=True), w, h), w, h)
            if img is None or float(np.abs(img[..., 3] - alpha).mean()) > 0.035:
                continue
            # The shape fits; the colours must too (an opaque square fits many shapes).
            colors = drawable_colors(vd, rgba)
            if all(c is None for c in colors):
                continue
            drawn = render_svg(doc(vector_svg(vd, w, h, colors=colors), w, h), w, h)
            err = float(np.abs(drawn[..., :3] * drawn[..., 3:] - premul).mean() + np.abs(drawn[..., 3] - alpha).mean())
            if err < best_err:
                best, best_err = i, err
        return best, best_err


def path_masks(vd, w, h):
    """The coverage of each path of the drawable alone, at w x h (fill and stroke)."""
    masks = []
    for i in range(len(vd['items'])):
        sub = dict(vd)
        sub['items'] = [vd['items'][i]]
        img = render_svg(doc(vector_svg(sub, w, h, mask=True), w, h), w, h)
        masks.append(np.zeros((h, w), np.float32) if img is None else img[..., 3])
    return masks


def hexcolor(rgb):
    return '#' + ''.join(f'{int(round(min(1, max(0, c)) * 255)):02x}' for c in rgb)


def drawable_colors(vd, rgba):
    """The colour of every path of the drawable, as the bitmap shows it: where the path is drawn and nothing after it."""
    h, w = rgba.shape[:2]
    masks = path_masks(vd, w, h)
    colors = []
    for i, it in enumerate(vd['items']):
        later = np.zeros((h, w), np.float32)
        for m in masks[i + 1:]:
            later = np.maximum(later, m)
        own = masks[i] * (1 - later)
        if own.sum() < 0.5:
            colors.append(None)  # hidden under what follows it
            continue
        sel = own > 0.85 * own.max()
        weight = own[sel]
        a = rgba[..., 3][sel]
        rgb = (rgba[..., :3][sel] * (weight * a)[:, None]).sum(0) / max(1e-6, (weight * a).sum())
        # The bitmap's alpha where the path covers it fully is the path's alpha.
        alpha = float((a * weight).sum() / weight.sum()) / max(1e-6, float(masks[i][sel].mean()))
        alpha = min(1.0, alpha)
        if alpha < 0.02:
            colors.append(None)
            continue
        c = {}
        if it['fill']:
            c['fill'] = (hexcolor(rgb), alpha)
        if it['stroke']:
            c['stroke'] = (hexcolor(rgb), alpha)
        colors.append(c)
    return colors


# ------------------------------------------------------------------------------------------------ bitmaps as pixels

def pixel_art(rgba):
    """The size of the squares of a bitmap of pixel art scaled up (1 when it is not): every square is one colour
    inside, whatever filtering did to its edges."""
    h, w = rgba.shape[:2]
    for k in range(min(w, h) // 4, 2, -1):
        if w % k or h % k:
            continue
        blocks = rgba.reshape(h // k, k, w // k, k, 4)[:, 1:-1, :, 1:-1]
        if np.abs(blocks - blocks[:, :1, :, :1]).max() < 3 / 255:
            return k
    return 1


def pixels_svg(rgba):
    """A bitmap as rectangles of its pixels: one path per colour, runs of a colour merged."""
    h, w = rgba.shape[:2]
    k = pixel_art(rgba)
    px = rgba[k // 2::k, k // 2::k]
    q = np.round(px * 255).astype(np.int32)
    gh, gw = q.shape[:2]
    keys = (q[..., 0] << 24) | (q[..., 1] << 16) | (q[..., 2] << 8) | q[..., 3]
    rects = {}  # key -> list of (x, y, w, h)
    open_runs = {}  # (x0, x1, key) -> index into rects[key]
    for y in range(gh):
        row = keys[y]
        runs = []
        x = 0
        while x < gw:
            x1 = x
            while x1 + 1 < gw and row[x1 + 1] == row[x]:
                x1 += 1
            if (row[x] & 0xff) > 0:
                runs.append((x, x1 + 1, int(row[x])))
            x = x1 + 1
        next_open = {}
        for run in runs:
            if run in open_runs:
                idx = open_runs[run]
                r = rects[run[2]][idx]
                rects[run[2]][idx] = (r[0], r[1], r[2], r[3] + 1)
                next_open[run] = idx
            else:
                rects.setdefault(run[2], []).append((run[0], y, run[1] - run[0], 1))
                next_open[run] = len(rects[run[2]]) - 1
        open_runs = next_open
    parts = []
    for key, rs in sorted(rects.items(), key=lambda kv: -len(kv[1])):
        r, g, b, a = key >> 24 & 255, key >> 16 & 255, key >> 8 & 255, key & 255
        d = ''.join(f'M{x * k} {y * k}h{rw * k}v{rh * k}h-{rw * k}z' for x, y, rw, rh in rs)
        color = f'#{r:02x}{g:02x}{b:02x}'
        # Opaque squares overlap a little (a quarter of a pixel of the bitmap, whatever the size of its squares), so
        # that no seam of the background shows between them when anti-aliased. More would eat into the squares around.
        extra = f' fill-opacity="{fmt(a / 255)}"' if a < 255 else f' stroke="{color}" stroke-width="0.5"'
        parts.append(f'<path fill="{color}"{extra} d="{d}"/>')
    return ''.join(parts)


def modulation(rgba, use, drawn):
    """The colour a bitmap is multiplied by where it is drawn (a tint in MULTIPLY mode, which Skia's SVG leaves out),
    from the window as Skia draws it; None when it is drawn as it is."""
    t = re.search(r'transform="(translate|matrix)\(([^)]*)\)"', use)
    a, b, c, d, e, f = 1, 0, 0, 1, 0, 0
    if t:
        v = [float(x) for x in re.split(r'[ ,]+', t.group(2).strip())]
        if t.group(1) == 'translate':
            e, f = v[0], v[1] if len(v) > 1 else 0
        else:
            a, b, c, d, e, f = v
    h, w = rgba.shape[:2]
    ys, xs = np.where((rgba[..., 3] > 0.99) & (rgba[..., :3].max(axis=2) > 0.2))
    if len(xs) < 4:
        return None
    X = np.round(a * (xs + 0.5) + c * (ys + 0.5) + e - 0.5).astype(int)
    Y = np.round(b * (xs + 0.5) + d * (ys + 0.5) + f - 0.5).astype(int)
    ok = (X >= 0) & (Y >= 0) & (X < drawn.shape[1]) & (Y < drawn.shape[0])
    if ok.sum() < 4:
        return None
    src = rgba[ys[ok], xs[ok], :3]
    dst = drawn[Y[ok], X[ok], :3]
    ratio = np.median(dst / np.maximum(src, 1e-3), axis=0)
    if np.abs(ratio - 1).max() < 0.08 or np.abs(dst - src).mean() < 0.05:
        return None
    return np.clip(ratio, 0, 1)


def downscale(img, w, h):
    """A bitmap drawn smaller with linear filtering, as hwui draws it."""
    src = skia.Image.fromarray(np.asarray(img), colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kUnpremul_AlphaType)
    surface = skia.Surface(w, h)
    canvas = surface.getCanvas()
    canvas.clear(skia.ColorTRANSPARENT)
    canvas.drawImageRect(src, skia.Rect.MakeWH(w, h), skia.SamplingOptions(skia.FilterMode.kLinear))
    return np.asarray(surface.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kUnpremul_AlphaType)).astype(np.float32) / 255


# --------------------------------------------------------------------------------------------------- SKP to SVG

def picture(file):
    pic = skia.Picture.MakeFromData(skia.Data.MakeFromFileName(file))
    if pic is None:
        raise SystemExit(f'{file}: not a Skia picture this skia-python can read')
    return pic


def picture_svg_at(pic, shift):
    stream = skia.DynamicMemoryWStream()
    r = pic.cullRect()
    canvas = skia.SVGCanvas.Make(skia.Rect.MakeWH(r.width() + shift, r.height()), stream, skia.SVGCanvas.kConvertTextToPaths_Flag | skia.SVGCanvas.kNoPrettyXML_Flag)
    canvas.translate(shift, 0)
    canvas.drawPicture(pic)
    del canvas
    return stream.detachAsData().bytes().decode('utf-8')


TAG = re.compile(r'<[a-zA-Z][^>]*>')
TRANSFORM = re.compile(r'transform="(translate|matrix)\(([^)]*)\)"')


def picture_svg(pic):
    """The picture as SVG, text as paths. Skia writes transforms with six significant digits, and a TextView draws
    its text 2^20 pixels away and translates it back (-1.04626e+06): such a translation is taken from a drawing of
    the picture moved by 2^19 or 2^20 pixels to the right, where it is small enough to be exact, less the move."""
    svg = picture_svg_at(pic, 0)
    if not re.search(r'transform="(?:translate|matrix)\([^)]*\d{6}', svg):
        return svg
    shifts = [1 << 19, 1 << 20]
    others = []
    for t in shifts:
        tags = [TRANSFORM.search(m.group(0)) for m in TAG.finditer(picture_svg_at(pic, t))]
        others.append([m.groups() if m else None for m in tags])
    count = sum(1 for _ in TAG.finditer(svg))
    if any(len(o) != count for o in others):
        raise SystemExit('the drawings of a picture moved differ')

    def split(v):
        return [float(x) for x in re.split(r'[ ,]+', v.strip())]

    def tag(m):
        i = tag.i
        tag.i += 1
        t = TRANSFORM.search(m.group(0))
        if not t:
            return m.group(0)
        kind, values = t.group(1), split(t.group(2))
        k = 0 if kind == 'translate' else 4
        if abs(values[k]) < 1e5:
            return m.group(0)
        candidates = [(abs(split(o[i][1])[k]), split(o[i][1])[k] - shift) for o, shift in zip(others, shifts) if o[i] and o[i][0] == kind]
        if candidates:
            values[k] = min(candidates)[1]
        text = f'transform="{kind}({" ".join(f"{v:.4f}".rstrip("0").rstrip(".") for v in values)})"'
        return m.group(0)[:t.start()] + text + m.group(0)[t.end():]
    tag.i = 0
    return TAG.sub(tag, svg)


def raster(pic, w, h):
    surface = skia.Surface(w, h)
    canvas = surface.getCanvas()
    canvas.clear(skia.ColorTRANSPARENT)
    canvas.drawPicture(pic)
    return np.asarray(surface.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kUnpremul_AlphaType)).astype(np.float32) / 255


NUM = re.compile(r'-?\d+\.\d+(?:e-?\d+)?')
HEX = re.compile(r'(#[0-9a-fA-F]{3,8}\b)')


def round_numbers(text):
    """Every decimal number with two decimals at most; colours (#5e1f3a) are left as they are."""
    parts = HEX.split(text)
    return ''.join(p if i % 2 else NUM.sub(lambda m: fmt(float(m.group(0))), p) for i, p in enumerate(parts))


class Vectorizer:
    def __init__(self, library, log):
        self.library = library
        self.log = log
        self.stats = {}

    def window(self, svg, prefix, blurred=False, drawn=None):
        """The SVG of a window: no raster image, ids prefixed, numbers rounded; returns its inner part. `drawn`: the
        window as Skia draws it, to find the tints Skia's SVG leaves out."""
        root = re.search(r'<svg\b[^>]*>', svg)
        inner = svg[root.end():svg.rindex('</svg>')]
        bitmaps = {}
        for m in re.finditer(r'<image id="([^"]+)"[^>]*href="data:image/[a-z]+;base64,([^"]+)"', inner):
            bitmaps[m.group(1)] = np.asarray(Image.open(io.BytesIO(base64.b64decode(m.group(2)))).convert('RGBA')).astype(np.float32) / 255
        tints = []
        # How much each bitmap is scaled where it is drawn; an image's alpha is `opacity` (SVG ignores fill-opacity
        # on an image, and the bitmap becomes paths, whose own fill-opacity would override an inherited one).
        scales = {}

        def use(m):
            attrs = m.group(0)
            iid = re.search(r'xlink:href="#([^"]+)"', attrs).group(1)
            t = re.search(r'transform="matrix\(([^)]*)\)"', attrs)
            sx = sy = 1.0
            if t:
                a, b, c, d = [float(x) for x in re.split(r'[ ,]+', t.group(1).strip())[:4]]
                sx, sy = math.hypot(a, b), math.hypot(c, d)
            prev = scales.get(iid, (0, 0))
            scales[iid] = (max(prev[0], sx), max(prev[1], sy))
            attrs = attrs.replace(' fill-opacity=', ' opacity=')
            if drawn is not None and 'filter=' not in attrs and 'opacity=' not in attrs and iid in bitmaps:
                tint = modulation(bitmaps[iid], attrs, drawn)
                if tint is not None:
                    fid = f'tint_{len(tints)}'
                    tints.append(f'<filter id="{fid}" x="0%" y="0%" width="100%" height="100%"><feColorMatrix type="matrix" '
                                 f'values="{tint[0]:.4f} 0 0 0 0 0 {tint[1]:.4f} 0 0 0 0 0 {tint[2]:.4f} 0 0 0 0 0 1 0"/></filter>')
                    attrs = attrs.replace('<use ', f'<use filter="url(#{fid})" ', 1)
            return attrs

        inner = re.sub(r'<use\b[^>]*xlink:href="#img_[^"]*"[^>]*/>', use, inner)
        if tints:
            inner = f'<defs>{"".join(tints)}</defs>' + inner

        def replace_image(m):
            attrs = m.group(1)
            iid = re.search(r'\bid="([^"]+)"', attrs).group(1)
            href = re.search(r'href="data:image/[a-z]+;base64,([^"]+)"', attrs).group(1)
            img = Image.open(io.BytesIO(base64.b64decode(href))).convert('RGBA')
            rgba = np.asarray(img).astype(np.float32) / 255
            h, w = rgba.shape[:2]
            sx, sy = scales.get(iid, (1.0, 1.0))
            index, err = self.library.match(rgba) if self.library else (None, 1.0)
            if index is not None and err < 0.03:
                vd = self.library.vds[index]
                colors = drawable_colors(vd, rgba)
                body = vector_svg(vd, w, h, colors=colors, ids=f'{prefix}{iid}')
                self.log(f'    {w}x{h} bitmap -> {vd["name"]} ({err:.3f})')
                self.stats['drawables'] = self.stats.get('drawables', 0) + 1
            elif blurred and w * h > 128 * 128:
                # A layer inside the blurred window (a button with its own layer): the blur leaves nothing of a
                # detail smaller than 4 pixels.
                small = downscale(img, max(1, round(w * sx / 4)), max(1, round(h * sy / 4)))
                body = f'<g transform="scale({w / small.shape[1]:.6g} {h / small.shape[0]:.6g})">{pixels_svg(small)}</g>'
                self.log(f'    {w}x{h} layer under the blur -> pixels at {small.shape[1]}x{small.shape[0]}')
                self.stats['bitmaps'] = self.stats.get('bitmaps', 0) + 1
            elif sx < 0.9 and sy < 0.9:
                # Drawn smaller than it is (a logo): its pixels where it is drawn, as Skia filters them there.
                small = downscale(img, max(1, round(w * sx)), max(1, round(h * sy)))
                body = f'<g transform="scale({w / small.shape[1]:.6g} {h / small.shape[0]:.6g})">{pixels_svg(small)}</g>'
                self.log(f'    {w}x{h} bitmap drawn at {small.shape[1]}x{small.shape[0]} -> pixels (best drawable {err:.3f})')
                self.stats['bitmaps'] = self.stats.get('bitmaps', 0) + 1
            else:
                body = pixels_svg(rgba)
                self.log(f'    {w}x{h} bitmap -> pixels (best drawable {err:.3f})')
                self.stats['bitmaps'] = self.stats.get('bitmaps', 0) + 1
            return f'<g id="{iid}">{body}</g>'

        inner = re.sub(r'<image\b([^>]*)/>', replace_image, inner)
        # A colour filter (a tint): the flood where the source is. Without in2, the flood would be in itself.
        inner = inner.replace('<feComposite in="flood" operator="in"/>', '<feComposite in="flood" in2="SourceGraphic" operator="in"/>')
        # Ids apart from the annotator's and from the other windows'.
        inner = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{prefix}{m.group(1)}"', inner)
        inner = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{prefix}{m.group(1)})', inner)
        inner = re.sub(r'xlink:href="#([^"]+)"', lambda m: f'href="#{prefix}{m.group(1)}"', inner)
        inner = re.sub(r'href="#(?!' + re.escape(prefix) + r')([^"]+)"', lambda m: f'href="#{prefix}{m.group(1)}"', inner)
        return round_numbers(inner)


# ------------------------------------------------------------------------------------- glyphs drawn once (defs/use)

PATH_EL = re.compile(r'<path\b([^>]*?)\sd="([^"]*)"([^>]*)/>')
TOKEN = re.compile(r'[MLQCZ]|-?\d*\.?\d+(?:e-?\d+)?')
ARITY = {'M': 2, 'L': 2, 'Q': 4, 'C': 6}


def contours_of(d, step):
    """The contours of a path of absolute M/L/Q/C/Z commands, with coordinates in units of `step`; None otherwise."""
    if re.search(r'[^MLQCZ0-9.\-e\s,]', d):
        return None
    tokens = TOKEN.findall(d)
    out, cur, i = [], None, 0
    while i < len(tokens):
        t = tokens[i]
        if t not in ARITY and t != 'Z':
            return None
        i += 1
        if t == 'Z':
            if cur:
                cur.append(('Z', ()))
            continue
        n = ARITY[t]
        while True:
            nums = tokens[i:i + n]
            if len(nums) < n or any(x in ARITY or x == 'Z' for x in nums):
                return None
            i += n
            pts = tuple(round(float(x) / step) for x in nums)
            if t == 'M':
                cur = [('M', pts)]
                out.append(cur)
                t = 'L'  # more pairs after M are lines
                n = 2
            else:
                cur.append((t, pts))
            if i >= len(tokens) or tokens[i] in ARITY or tokens[i] == 'Z':
                break
    return out


def bbox(contour):
    xs = [p for _, pts in contour for p in pts[0::2]]
    ys = [p for _, pts in contour for p in pts[1::2]]
    return min(xs), min(ys), max(xs), max(ys)


def clusters_of(contours):
    """The contours that touch each other (holes, overlaps) as one cluster each, in their order."""
    boxes = [bbox(c) for c in contours]
    parent = list(range(len(contours)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for i in range(len(contours)):
        a = boxes[i]
        for j in range(i + 1, min(len(contours), i + 60)):
            b = boxes[j]
            if a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]:
                parent[find(j)] = find(i)
    groups = {}
    for i in range(len(contours)):
        groups.setdefault(find(i), []).append(contours[i])
    return [groups[k] for k in sorted(groups)]


def num(v, step):
    """A coordinate in units of `step` as short as SVG allows."""
    x = v * step
    s = f'{x:.2f}'.rstrip('0').rstrip('.') if abs(x - round(x)) > 1e-9 else str(int(round(x)))
    if s.startswith('0.'):
        s = s[1:]
    elif s.startswith('-0.'):
        s = '-' + s[2:]
    return '0' if s in ('', '-0') else s


def join(nums):
    out = ''
    for n in nums:
        out += n if (not out or n.startswith('-') or out[-1].isalpha()) else ' ' + n
    return out


def relative(cluster, ox, oy, step):
    """Path data of contours relative to (ox, oy): one absolute M, then relative commands."""
    d = ''
    cx, cy = ox, oy
    for contour in cluster:
        sx = sy = None
        for cmd, pts in contour:
            if cmd == 'M':
                d += ('M' if not d else 'm') + join([num(pts[0] - cx, step), num(pts[1] - cy, step)])
                cx, cy = pts
                sx, sy = pts
            elif cmd == 'Z':
                d += 'z'
                cx, cy = sx, sy
            else:
                rel = [num(p - (cx if k % 2 == 0 else cy), step) for k, p in enumerate(pts)]
                d += cmd.lower() + join(rel)
                cx, cy = pts[-2], pts[-1]
    return d


def share_glyphs(svg, prefix, step=0.1, blurred_step=1.0):
    """Draws every shape (a glyph: its contours that touch) that is drawn more than once from one <path> in <defs>,
    and writes all path data relative and with the precision that shows: a tenth of a device pixel (a whole one in
    what is blurred). Returns the new SVG text."""
    found = []

    def scan(m, st):
        attrs = m.group(1) + m.group(3)
        if 'stroke' in attrs:
            return None
        contours = contours_of(m.group(2), st)
        if not contours:
            return None
        items = []
        for cl in clusters_of(contours):
            ox, oy = cl[0][0][1]
            items.append((relative(cl, ox, oy, st) + f'@{st}', ox, oy, cl))
        return items

    counts = {}
    regions = []  # the blurred part, by position
    for m in re.finditer(r'<g id="[^"]*under">.*?</g>(?=<filter)', svg, re.S):
        regions.append((m.start(), m.end()))

    def step_at(pos):
        return blurred_step if any(a <= pos < b for a, b in regions) else step

    parsed = {}
    for m in PATH_EL.finditer(svg):
        items = scan(m, step_at(m.start()))
        if items is not None:
            parsed[m.start()] = items
            for key, *_ in items:
                counts[key] = counts.get(key, 0) + 1
    ids = {}
    defs = []

    def rewrite(m):
        items = parsed.get(m.start())
        st = step_at(m.start())
        if items is None:
            return m.group(0)
        attrs = (m.group(1) + m.group(3)).strip()
        uses, alone = [], []
        for key, ox, oy, cl in items:
            if counts[key] > 1:
                if key not in ids:
                    ids[key] = f'{prefix}{len(ids):x}'
                    defs.append(f'<path id="{ids[key]}" d="{key.split("@")[0]}"/>')
                uses.append(f'<use href="#{ids[key]}" x="{num(ox, st)}" y="{num(oy, st)}"/>')
            else:
                alone.extend(cl)
        rest = relative(alone, 0, 0, st) if alone else ''
        body = ''.join(uses) + (f'<path d="{rest}"/>' if rest else '')
        if not uses:
            return f'<path {attrs} d="{rest}"/>'
        return f'<g {attrs}>{body}</g>'

    out = PATH_EL.sub(rewrite, svg)
    if defs:
        i = out.index('>', out.index('<svg')) + 1
        out = out[:i] + '<defs>' + ''.join(defs) + '</defs>' + out[i:]
    return out


def blurred(inner, prefix, w, h, sigma):
    """A window blurred as RenderEffect.createBlurEffect(r, r, CLAMP) blurs it: its edges are stretched outwards first."""
    m = math.ceil(sigma * 3)
    cid = f'{prefix}under'
    uses = []
    # The edge rows and columns, stretched over the margin (the CLAMP tile mode), then the window.
    strips = [
        ('l', (0, 0, 1, h), f'matrix({m + 1} 0 0 1 {-m} 0)'),
        ('r', (w - 1, 0, 1, h), f'matrix({m + 1} 0 0 1 {-(w - 1) * m} 0)'),
        ('t', (0, 0, w, 1), f'matrix(1 0 0 {m + 1} 0 {-m})'),
        ('b', (0, h - 1, w, 1), f'matrix(1 0 0 {m + 1} 0 {-(h - 1) * m})'),
        ('tl', (0, 0, 1, 1), f'matrix({m + 1} 0 0 {m + 1} {-m} {-m})'),
        ('tr', (w - 1, 0, 1, 1), f'matrix({m + 1} 0 0 {m + 1} {-(w - 1) * m} {-m})'),
        ('bl', (0, h - 1, 1, 1), f'matrix({m + 1} 0 0 {m + 1} {-m} {-(h - 1) * m})'),
        ('br', (w - 1, h - 1, 1, 1), f'matrix({m + 1} 0 0 {m + 1} {-(w - 1) * m} {-(h - 1) * m})'),
    ]
    defs = [f'<g id="{cid}">{inner}</g>',
            f'<filter id="{prefix}blur" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}" color-interpolation-filters="sRGB">'
            f'<feGaussianBlur stdDeviation="{fmt(sigma)}"/></filter>']
    for key, (x, y, cw, ch), tr in strips:
        defs.append(f'<clipPath id="{prefix}e{key}"><rect x="{x}" y="{y}" width="{cw}" height="{ch}"/></clipPath>')
        uses.append(f'<g transform="{tr}"><use href="#{cid}" clip-path="url(#{prefix}e{key})"/></g>')
    return (f'<defs>{"".join(defs)}</defs><g filter="url(#{prefix}blur)">' + ''.join(uses) + f'<use href="#{cid}"/></g>')


def dim_of(screen_png, under_rgba, box):
    """How much a dialog dims what is behind it: the screen over the window behind, outside the dialog."""
    real = np.asarray(Image.open(screen_png).convert('RGB')).astype(np.float32) / 255
    h, w = real.shape[:2]
    mask = np.ones((h, w), bool)
    x, y, bw, bh = box
    mask[max(0, y - 40):y + bh + 40, max(0, x - 40):x + bw + 40] = False
    under = under_rgba[..., :3]
    lum_u = under[mask].mean(axis=1)
    lum_r = real[mask].mean(axis=1)
    sel = lum_u > 0.06
    if sel.sum() < 100:
        return 0.5
    ratio = float(np.median(lum_r[sel] / lum_u[sel]))
    # The launcher's dim amounts are multiples of 0.05 (0.5, 0.55, 0.6).
    return round(max(0.0, min(1.0, 1 - ratio)) * 20) / 20


def top_level(svg):
    """The elements right under the root <svg>, as text."""
    out, depth, start = [], 0, None
    for m in re.finditer(r'<(/?)([\w:]+)[^>]*?(/?)>', svg):
        if m.group(2) in ('svg',) or m.group(0).startswith('<?'):
            continue
        closing, selfclosing = m.group(1) == '/', m.group(3) == '/'
        if not closing and depth == 0:
            start = m.start()
        if closing:
            depth -= 1
        elif not selfclosing:
            depth += 1
        if depth == 0 and start is not None:
            out.append(svg[start:m.end()])
            start = None
    return out


def layer_svg(mskp_file):
    """The drawing of the window's root layer from a multi-frame capture: the first thing hwui recorded."""
    data = open(mskp_file, 'rb').read()
    if not data.startswith(b'Skia Multi-Picture Doc\n\n'):
        raise SystemExit(f'{mskp_file}: not a multi-picture document')
    pages = int.from_bytes(data[28:32], 'little')
    pic = skia.Picture.MakeFromData(skia.Data(data[32 + 8 * pages:]))
    svg = picture_svg(pic)
    root = re.search(r'<svg\b[^>]*>', svg)
    elements = top_level(svg[root.end():svg.rindex('</svg>')])
    # [<clipPath> of the layer, <g> of the layer, the other layers…, the frames]
    first = next(i for i, e in enumerate(elements) if e.startswith('<g'))
    return svg[:root.end()] + ''.join(elements[:first + 1]) + '</svg>'


def main():
    args = sys.argv[1:]
    captures = args[0]

    def opt(name):
        return args[args.index(name) + 1] if name in args else None

    seen = json.load(open(os.path.join(captures, 'seen.json'), encoding='utf-8'))
    device = seen['device']
    W, H, scale = device['width'], device['height'], device['scale']
    sigma = 0.57735 * 12 * device['density'] + 0.5  # RenderEffect's radius (DialogBackdrop: 12 dp) as a sigma
    lib_file = os.path.join(captures, 'drawables.json')
    if not os.path.exists(lib_file):
        if not opt('--apk'):
            raise SystemExit('no drawables.json yet: give --apk and --aapt2')
        json.dump(read_drawables(opt('--apk'), opt('--aapt2')), open(lib_file, 'w'), indent=0)
    library = Library(json.load(open(lib_file)))
    only = opt('--only')
    for key in ('en', 'zh'):
        screens = seen.get(key) or {}
        for name, screen in screens.items():
            if only and only != name:
                continue
            print(f'{key}/{name}')
            v = Vectorizer(library, print)
            body = []
            windows = screen['windows']
            pictures = [picture(os.path.join(captures, key, w['file'])) for w in windows]
            for i, w in enumerate(windows):
                prefix = f'{PREFIX}{i}'
                if w.get('layers'):
                    # Blurred behind a dialog: the drawing of its layer, blurred as the app blurs it.
                    inner = v.window(layer_svg(os.path.join(captures, key, w['layers'])), prefix, blurred=True)
                    body.append(f'<g transform="translate({w["x"]} {w["y"]})">{blurred(inner, prefix, W, H, sigma)}</g>' if w['x'] or w['y'] else blurred(inner, prefix, W, H, sigma))
                    continue
                if w['dimBehind']:
                    behind = raster(pictures[0], W, H)
                    pw, ph = int(pictures[i].cullRect().width()), int(pictures[i].cullRect().height())
                    dim = dim_of(os.path.join(captures, screen['screen']), behind, (w['x'], w['y'], pw, ph))
                    print(f'    dim {dim}')
                    body.append(f'<rect width="{W}" height="{H}" fill-opacity="{fmt(dim)}"/>')
                pw, ph = int(pictures[i].cullRect().width()), int(pictures[i].cullRect().height())
                inner = v.window(picture_svg(pictures[i]), prefix, drawn=raster(pictures[i], pw, ph))
                body.append(f'<g transform="translate({w["x"]} {w["y"]})">{inner}</g>' if w['x'] or w['y'] else inner)
            svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{fmt(W / scale)}" height="{fmt(H / scale)}">'
                   f'<g transform="scale({fmt(1 / scale)})">' + ''.join(body) + '</g></svg>\n')
            svg = share_glyphs(svg, f'{PREFIX}g')
            if re.search(r'<image\b|data:image/|foreignObject', svg):
                raise SystemExit(f'{key}/{name}: raster content left in the vector screen')
            out = os.path.join(captures, key, f'{name}.svg')
            open(out, 'w', encoding='utf-8').write(svg)
            print(f'    {len(svg) // 1024} KB, {v.stats}')


if __name__ == '__main__':
    main()
