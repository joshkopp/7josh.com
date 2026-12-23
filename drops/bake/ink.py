"""Turns words into ink that can be written: for every pixel, how far it is from the edge of the stroke
and when the pen gets there.   python3 ink.py   writes ../ink.webp and ../ink.js

R = distance to the edge of the stroke (.5 on the edge, more inside), G = when it is written, 0 to 1.
"""
import os, io, json, math
import numpy as np, cairocffi as cairo, cv2, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.ndimage import distance_transform_edt as edt, label, convolve
from skimage.morphology import skeletonize
os.chdir(os.path.dirname(os.path.abspath(__file__)))

SPREAD = .045                                    # reach of the distance field, in em
# name: (text, px per em, {letter index: extra space in em}, letters whose dot is left out for the drop)
WORDS = {
    'hey': ('hey,', 330, {}, []),
    'josh': ("i'm josh", 330, {4: -.20}, [4]),
    'now': ('currently working on', 130, {10: -.08, 18: -.08}, []),
    'usedby': ('used by', 170, {5: -.06}, []), 'people': ('people', 170, {}, []),
    'pincer': ('Pincer V2', 200, {}, []), 'spacion': ('Spacion', 200, {}, []),
    'all': ('All projects', 160, {4: -.08}, []),
    'whatsapp': ('WhatsApp', 160, {}, []), 'linkedin': ('LinkedIn', 160, {4: -.09}, []), 'github': ('GitHub', 160, {}, []), 'email': ('Email', 160, {}, []), 'portfolio': ('Portfolio', 160, {}, []),
    'sign': ('Josh Koppanalil', 180, {5: -.10}, [13]),
}
f = TTFont('../../fonts/nothing-you-could-do.woff2'); f.flavor = None; _b = io.BytesIO(); f.save(_b); hf = hb.Font(hb.Face(_b.getvalue())); GS, UPM, ORDER = f.getGlyphSet(), f['head'].unitsPerEm, f.getGlyphOrder()

def contours(name):
    pen = DecomposingRecordingPen(GS); GS[name].draw(pen); out, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo' or (op == 'qCurveTo' and a[-1] is None): cur = [(op, a)]; out.append(cur)
        else: cur.append((op, a))
    return out
def cbox(c): P = np.array([p for _, a in c for p in a if p]); return P.min(0), P.max(0)

class Cairo(BasePen):
    def __init__(s, c): super().__init__(GS); s.c = c
    def _moveTo(s, p): s.c.move_to(*p)
    def _lineTo(s, p): s.c.line_to(*p)
    def _curveToOne(s, a, b, d): s.c.curve_to(*a, *b, *d)
    def _closePath(s): s.c.close_path()
def raster(cs, k, x, y, W, H):
    s = cairo.ImageSurface(cairo.FORMAT_A8, W, H); c = cairo.Context(s); c.translate(x, y); c.scale(k / UPM, -k / UPM); p = Cairo(c)
    for ct in cs:
        for op, a in ct: getattr(p, op)(*a)
    c.fill(); s.flush(); return np.frombuffer(s.get_data(), np.uint8).reshape(H, s.get_stride())[:, :W].astype(np.float32) / 255

N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
def trace(mask):
    """walk the middle of one connected stroke the way a pen would: start at the left, go straight on at every crossing"""
    sk = skeletonize(mask); wide = edt(mask).max(); K = np.ones((3, 3), int); K[1, 1] = 0
    def split(sk):
        deg = convolve(sk.astype(int), K, mode='constant') * sk; jn = (deg >= 3); lj, nj = label(jn, np.ones((3, 3))); le, ne = label(sk & ~jn, np.ones((3, 3))); edges = []
        for e in range(1, ne + 1):
            pts = {tuple(p) for p in np.argwhere(le == e)}; nb = lambda p: [(p[0] + a, p[1] + b) for a, b in N8 if (p[0] + a, p[1] + b) in pts]
            ends = [p for p in pts if len(nb(p)) <= 1]; cur = min(ends, key=lambda p: p[1]) if ends else min(pts, key=lambda p: p[1]); path = [cur]; left = pts - {cur}
            while True:
                c = [(p[0] + a, p[1] + b) for a, b in N8 for p in [path[-1]] if (p[0] + a, p[1] + b) in left]
                if not c: break
                c.sort(key=lambda q: abs(q[0] - path[-1][0]) + abs(q[1] - path[-1][1])); path.append(c[0]); left.discard(c[0])
            def node(p):
                s = lj[max(0, p[0] - 1):p[0] + 2, max(0, p[1] - 1):p[1] + 2]; s = s[s > 0]; return int(s[0]) if len(s) else 0
            edges.append([path, node(path[0]), node(path[-1])])
        return edges, lj, nj
    edges, lj, nj = split(sk)
    for path, a, b in edges:                      # little spurs from the shape's corners aren't pen strokes
        if (a == 0) != (b == 0) and len(path) < wide * 1.5 and len(edges) > 1:
            for p in path: sk[p] = False
    sk = skeletonize(sk); edges, lj, nj = split(sk)
    T = np.full(mask.shape, -1.); t = 0.; un = list(range(len(edges)))
    if not un: ys, xs = np.nonzero(mask); T[int(ys.mean()), int(xs.mean())] = 0; return T, 1.
    fr = [(edges[i][0][0], i, 0) for i in un if edges[i][1] == 0] + [(edges[i][0][-1], i, 1) for i in un if edges[i][2] == 0] or [(edges[i][0][0], i, 0) for i in un]
    _, cur, rev = min(fr, key=lambda q: q[0][1] - .15 * q[0][0]); d = None
    while True:
        path, a, b = edges[cur]; un.remove(cur); path, a, b = (path[::-1], b, a) if rev else (path, a, b)
        for i, p in enumerate(path):
            if i: t += math.dist(p, path[i - 1])
            T[p] = t
        q = path[max(0, len(path) - 1 - int(wide * 2.2))]; d = np.subtract(path[-1], q).astype(float); end = path[-1]
        if not un: break
        opts = []
        for i in un:
            for r in (0, 1):
                pth, na, nb = edges[i]; pth, na = (pth[::-1], nb) if r else (pth, na)
                if b and na == b: v = np.subtract(pth[min(len(pth) - 1, int(wide * 2.2))], pth[0]).astype(float); c = v @ d / (np.linalg.norm(v) * np.linalg.norm(d) + 1e-6); opts.append((-c, i, r))
        if not opts: opts = [(math.dist(end, (edges[i][0][-1] if r else edges[i][0][0])) + (0 if (edges[i][2] if r else edges[i][1]) else 0), i, r) for i in un for r in (0, 1)]
        _, cur, rev = min(opts)
        if T[lj > 0].size: pass
    for j in range(1, nj + 1):                    # crossings take the time of whichever stroke arrives first
        m = lj == j; near = cv2.dilate(m.astype(np.uint8), np.ones((3, 3))) > 0; v = T[near & (T >= 0)]
        if len(v): T[m] = v.min()
    return T, t

atlas, meta = [], {}
for name, (text, k, kern, nodot) in WORDS.items():
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf, buf); x = 0.; gl = []
    for g, p in zip(buf.glyph_infos, buf.glyph_positions):
        x += kern.get(g.cluster, 0) * UPM; gl.append((ORDER[g.codepoint], x + p.x_offset, g.cluster)); x += p.x_advance
    adv = x / UPM; boxes = [(cbox(c)[0] + [gx, 0], cbox(c)[1] + [gx, 0]) for n, gx, _ in gl for c in contours(n)]
    lo = np.min([b[0] for b in boxes], 0) / UPM; hi = np.max([b[1] for b in boxes], 0) / UPM; pad = SPREAD + .012
    W, H = int((hi[0] - lo[0] + 2 * pad) * k) + 1, int((hi[1] - lo[1] + 2 * pad) * k) + 1; ox, oy = (pad - lo[0]) * k, (hi[1] + pad) * k
    cover, when, t0, dots = np.zeros((H, W), np.float32), np.full((H, W), 1e9), 0., []
    late = []
    def write(cs, gx, t0):
        global cover, when
        m = raster(cs, k, ox + gx / UPM * k, oy, W, H); cover = np.maximum(cover, m); lab, n = label(m > .5, np.ones((3, 3))); parts = sorted(range(1, n + 1), key=lambda i: np.argwhere(lab == i)[:, 1].min())
        for i in parts:
            pm = lab == i
            if pm.sum() < 12: continue
            ys, xs = np.nonzero(pm); y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3; T, L = trace(pm[y0:y1, x0:x1])
            r = int(SPREAD * k) + 2; Y0, X0 = max(0, y0 - r), max(0, x0 - r); Y1, X1 = min(H, y1 + r), min(W, x1 + r); full = np.full((Y1 - Y0, X1 - X0), -1.); full[y0 - Y0:y0 - Y0 + T.shape[0], x0 - X0:x0 - X0 + T.shape[1]] = T[:Y1 - y0, :X1 - x0]
            idx = edt(full < 0, return_distances=False, return_indices=True); near = full[idx[0], idx[1]] + t0
            dist = edt(~pm[Y0:Y1, X0:X1]); w = when[Y0:Y1, X0:X1]; prev = np.where(dist <= .5, np.minimum(near, w), w); keep = (w >= 1e9) & (dist < r); when[Y0:Y1, X0:X1] = np.where(dist <= .5, prev, np.where(keep, near, w))
            t0 += L + .02 * k
        return t0
    for n, gx, cl in gl:
        cs = contours(n); ch = text[cl] if cl < len(text) else ''; body, dot = cs, []
        if ch in 'ij' and len(cs) > 1: hiy = max(cbox(c)[0][1] for c in cs); dot = [c for c in cs if cbox(c)[0][1] == hiy]; body = [c for c in cs if c not in dot]
        if not body: continue
        t0 = write(body, gx, t0) + .015 * k
        if dot:
            a, b = cbox(dot[0]); c = ((a + b) / 2 + [gx, 0]) / UPM
            if cl in nodot: dots.append([round(float(c[0]), 4), round(float(c[1]), 4), round(float((b - a).min() / UPM / 2), 4)])
            else: late.append((dot, gx))
        if n == 'space' or (cl + 1 < len(text) and text[cl + 1] == ' ') or cl == len(text) - 1:
            for dd, g2 in late: t0 = write(dd, g2, t0 + .05 * k)
            late = []
    sd = np.where(cover > .5, edt(cover > .5) - .5, -(edt(cover <= .5) - .5)) + 0.
    edge = (cover > .02) & (cover < .98); sd[edge] = cover[edge] - .5 + 0 * sd[edge]
    R = np.clip(.5 + sd / (SPREAD * k) * .5, 0, 1); G = np.where(when < 1e9, when / t0, 1.); G[R <= .002] = 0
    atlas.append((name, (np.stack([np.zeros_like(R), G, R], -1) * 255 + .5).astype(np.uint8)))
    meta[name] = dict(k=k, ox=round(ox / k, 4), oy=round(oy / k, 4), adv=round(adv, 4), len=round(t0 / k, 3), dots=dots); print(name, W, H, 'pen travels', round(t0 / k, 2), 'em', dots)

AW = 2048; x = y = row = 0; sheet = np.zeros((4096, AW, 3), np.uint8)
for name, im in sorted(atlas, key=lambda a: -a[1].shape[0]):
    h, w = im.shape[:2]
    if x + w > AW: x, y, row = 0, y + row + 2, 0
    sheet[y:y + h, x:x + w] = im; meta[name]['box'] = [x, y, w, h]; x += w + 2; row = max(row, h)
AH = (y + row + 7) // 8 * 8; cv2.imwrite('../ink.webp', sheet[:AH], [cv2.IMWRITE_WEBP_QUALITY, 101]); cv2.imwrite('/tmp/s/ink.png', sheet[:AH])
open('../ink.js', 'w').write('// written by bake/ink.py\nexport const SHEET = ' + json.dumps([AW, AH]) + f', SPREAD = {SPREAD};\nexport const INK = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
