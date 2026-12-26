"""Turns letters into ink that can be written. For every pixel of every letter: how far it is from the edge of the stroke,
how thick the ink stands there, and when the pen gets there.   python3 ink.py   writes ../ink.webp and ../ink.js

R = distance to the edge of the stroke (.5 on the edge, more inside)   G = when it is written, 0 to 1
B = thickness: wet ink stands up in the middle of a stroke, like water does. That's what lets it shine.

It takes every letter that is written by hand in ../../index.html, so after changing a word there, run it again.
The font is Edu SA Hand (SIL Open Font License) at weight 620.
"""
import os, io, re, json, math
import numpy as np, cairocffi as cairo, cv2, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.ndimage import distance_transform_edt as edt, label, convolve
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage.morphology import skeletonize
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))

SPREAD, HIGH = .075, .0068                       # reach of the distance field in em, and the thickest the ink gets (in em, squared)
BIG, SMALL, SS = 220, 120, 4                     # pixels per em for the letters of the name and for the rest, and how much finer the shapes are worked out
html = open('../../index.html').read()
words = [(re.sub(r'&[a-z]+;', "'", t), int(m.group(1)) if (m := re.search(r'data-drop="(\d+)"', a)) else -1, 'data-big' in a) for a, t in re.findall(r'<span class="w\b([^>]*)>([^<]+)</span>', html)]
need = {}                                        # letter -> px per em. An i or j whose dot is a drop is a letter of its own, with a 0 behind it
for text, drop, big in words:
    for i, ch in enumerate(text):
        if ch != ' ': n = ch + ('0' if i == drop else ''); need[n] = max(need.get(n, 0), BIG if big else SMALL)

f = TTFont('../../fonts/edu-sa-hand.woff2'); f.flavor = None; _b = io.BytesIO(); f.save(_b); hf = hb.Font(hb.Face(_b.getvalue())); GS, UPM, ORDER = f.getGlyphSet(), f['head'].unitsPerEm, f.getGlyphOrder()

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

def swell(mask):
    """how high water stands on a wet shape: the edge holds it down, everything else pushes up. On a straight stroke that's a round bead"""
    idx = np.full(mask.shape, -1); idx[mask] = np.arange(mask.sum()); n = int(mask.sum()); ys, xs = np.nonzero(mask); r, c, v = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): j = idx[ys + dy, xs + dx]; ok = j >= 0; r.append(np.nonzero(ok)[0]); c.append(j[ok]); v.append(np.full(int(ok.sum()), -1.))
    u = np.zeros(mask.shape); u[mask] = spsolve(coo_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n, n)).tocsc(), np.ones(n)) * 2; return u   # 2: a stroke of half width h peaks at h*h

N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
FROM_RIGHT = set('cCsSGfoO0')                    # these start at the top right
DOWN_FIRST = set('nrpPbDBRF')                   # their stem comes down first, even where its top sticks out too little to count as a stroke
def trace(mask, ch):
    """walk the middle of one connected stroke the way a pen would: start at the top, go straight on at every crossing"""
    sk = skeletonize(mask); wide = edt(mask).max(); K = np.ones((3, 3), int); K[1, 1] = 0
    def split(sk):
        deg = convolve(sk.astype(int), K, mode='constant') * sk; jn = (deg >= 3); lj, nj = label(jn, np.ones((3, 3))); le, ne = label(sk & ~jn, np.ones((3, 3))); edges = []
        for e in range(1, ne + 1):
            pts = {tuple(p) for p in np.argwhere(le == e)}; nb = lambda p: [(p[0] + a, p[1] + b) for a, b in N8 if (p[0] + a, p[1] + b) in pts]
            ends = [p for p in pts if len(nb(p)) <= 1]; cur = min(ends, key=lambda p: p[1]) if ends else min(pts, key=lambda p: (p[0] - .4 * p[1])); path = [cur]; left = pts - {cur}
            while True:
                c = [(path[-1][0] + a, path[-1][1] + b) for a, b in N8 if (path[-1][0] + a, path[-1][1] + b) in left]
                if not c: break
                c.sort(key=lambda q: (abs(q[0] - path[-1][0]) + abs(q[1] - path[-1][1]), q[1])); path.append(c[0]); left.discard(c[0])
            def node(p): s = lj[max(0, p[0] - 1):p[0] + 2, max(0, p[1] - 1):p[1] + 2]; s = s[s > 0]; return int(s[0]) if len(s) else 0
            edges.append([path, node(path[0]), node(path[-1])])
        return edges, lj, nj
    edges, lj, nj = split(sk)
    for path, a, b in edges:                      # little spurs from the shape's corners aren't pen strokes
        if (a == 0) != (b == 0) and len(path) < wide * 1.5 and len(edges) > 1:
            for p in path: sk[p] = False
    sk = skeletonize(sk); edges, lj, nj = split(sk)
    T = np.full(mask.shape, -1.); t = 0.; un = list(range(len(edges)))
    if not un: ys, xs = np.nonzero(mask); return np.zeros(mask.shape), 1.
    ends = [(edges[i][0][-r], i, r, edges[i][1 + r]) for i in un for r in (0, 1)]          # where, which stroke, which end of it, which crossing it hangs on (0: none)
    if ch == 'e': _, cur, rev, _ = min((q for q in ends if q[3]), key=lambda q: -(edges[q[1]][0][-min(int(wide), len(edges[q[1]][0]) - 1) - 1][1] if q[2] else edges[q[1]][0][min(int(wide), len(edges[q[1]][0]) - 1)][1]) + q[0][1])
    elif ch in DOWN_FIRST or ch == 'g':          # g: round the bowl first, against the clock
        way = (0, -1) if ch == 'g' else (1, 0); head = lambda q: np.subtract((pp := edges[q[1]][0][::-1] if q[2] else edges[q[1]][0])[min(len(pp) - 1, int(wide * 2))], pp[0]); _, cur, rev, _ = min(ends, key=lambda q: q[0][0] + (-.4 if ch == 'g' else 1.6) * q[0][1] - 2.4 * wide * float(head(q) @ way) / (np.linalg.norm(head(q)) + 1e-6))
    else:
        side = -.35 if ch in FROM_RIGHT else .55; free = [q for q in ends if not q[3]] or ends; _, cur, rev, _ = min(free, key=lambda q: q[0][0] + side * q[0][1])
    seen, done = set(), []
    while True:
        path, a, b = edges[cur]; un.remove(cur); path, a, b = (path[::-1], b, a) if rev else (path, a, b); seen |= {a, b}
        for i, p in enumerate(path):
            if i: t += math.dist(p, path[i - 1])
            T[p] = t
        done.append(path); q = path[max(0, len(path) - 1 - int(wide * 2.2))]; d = np.subtract(path[-1], q).astype(float); end = path[-1]
        if not un: break
        opts = []
        for i in un:
            for r in (0, 1):
                pth, na, nb = edges[i]; pth, na = (pth[::-1], nb) if r else (pth, na)
                if b and na == b: v = np.subtract(pth[min(len(pth) - 1, int(wide * 2.2))], pth[0]).astype(float); c = v @ d / (np.linalg.norm(v) * np.linalg.norm(d) + 1e-6); opts.append((-c, i, r))
        opts = [o for o in opts if o[0] < .2]                                              # a pen doesn't turn on the spot
        if not opts: opts = [(p[0] + .9 * p[1] + (0 if nd in seen and nd else wide * 1.5), i, r) for i in un for r in (0, 1) for p, nd in [(edges[i][0][-r], edges[i][1 + r])]]
        _, cur, rev = min(opts)
    for j in range(1, nj + 1):                    # crossings take the time of whichever stroke arrives first
        m = lj == j; near = cv2.dilate(m.astype(np.uint8), np.ones((3, 3))) > 0; v = T[near & (T >= 0)]
        if len(v): T[m] = v.min()
    # everything the pen's tip covers is wet from then on, even if a later stroke passes closer
    when = np.full(mask.shape, 1e9)
    for path in done:
        e = np.full(mask.shape, True); e[tuple(np.array(path).T)] = False; dist, idx = edt(e, return_indices=True); m = (dist < wide * 1.04) & (when > 1e8); when[m] = T[idx[0], idx[1]][m]
    idx = edt(T < 0, return_distances=False, return_indices=True); return np.where(when > 1e8, T[idx[0], idx[1]], when), t

atlas, meta = [], {}
for name, k in sorted(need.items()):
    ch, nodot = name[0], len(name) > 1; buf = hb.Buffer(); buf.add_str(ch); buf.guess_segment_properties(); hb.shape(hf, buf); cs = contours(ORDER[buf.glyph_infos[0].codepoint]); dot = []
    if ch in 'ij': hiy = max(cbox(c)[0][1] for c in cs); dot = [c for c in cs if cbox(c)[0][1] == hiy]; cs = [c for c in cs if c not in dot]
    parts = [cs] + ([dot] if dot and not nodot else []); boxes = [cbox(c) for p in parts for c in p]
    lo = np.min([b[0] for b in boxes], 0) / UPM; hi = np.max([b[1] for b in boxes], 0) / UPM; pad = SPREAD + .008; W, H = int((hi[0] - lo[0] + 2 * pad) * k) + 1, int((hi[1] - lo[1] + 2 * pad) * k) + 1; ox, oy = (pad - lo[0]) * k, (hi[1] + pad) * k
    fine = raster([c for p in parts for c in p], k * SS, ox * SS, oy * SS, W * SS, H * SS) > .5; down = lambda a: cv2.resize(a.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    sd = down(np.where(fine, edt(fine) - .5, .5 - edt(~fine))) / SS / k; up = np.minimum(down(cv2.GaussianBlur(swell(fine), (0, 0), .9 * SS)) / (SS * k) ** 2, HIGH)
    cover = sd > 0; when = np.full((H, W), 1e9); t0 = 0.
    for p in parts:
        m = raster(p, k, ox, oy, W, H) > .5; T, L = trace(m, ch); r = int(SPREAD * k) + 3; near = T + t0; dist = edt(~m); when = np.where(m | ((when >= 1e9) & (dist < r)), np.minimum(near, when), when); t0 += L + .10 * k
    t0 -= .10 * k; far = when >= 1e9; when = cv2.bilateralFilter(np.where(far, 2 * t0, when).astype(np.float32), 0, .09 * k, .022 * k); when[far] = 1e9     # the pen moves evenly, not from pixel to pixel
    R = np.clip(.5 + sd / SPREAD * .5, 0, 1); G = np.where(when < 1e9, np.clip(when / t0, 0, 1), 1.); G[R <= .002] = 0
    atlas.append([name, R, G, up]); a = GS[ORDER[buf.glyph_infos[0].codepoint]].width / UPM; m = meta[name] = dict(k=k, ox=round(ox / k, 4), oy=round(oy / k, 4), len=round(t0 / k, 3))
    if dot and nodot: a, b = cbox(dot[0]); c = (a + b) / 2 / UPM; m['dot'] = [round(float(c[0]), 4), round(float(c[1]), 4), round(float((b - a).min() / UPM / 2), 4)]
    print(name, k, W, H, 'pen travels', round(t0 / k, 2), 'em, stands', round(math.sqrt(up.max()), 3))

AW = 2048; x = y = row = 0; sheet = np.zeros((4096, AW, 3), np.uint8)
for name, R, G, up in sorted(atlas, key=lambda a: -a[1].shape[0]):
    h, w = R.shape
    if x + w > AW: x, y, row = 0, y + row + 2, 0
    sheet[y:y + h, x:x + w] = (np.stack([R, G, up / HIGH], -1) * 255 + .5).astype(np.uint8); meta[name]['box'] = [x, y, w, h]; x += w + 2; row = max(row, h)
AH = (y + row + 7) // 8 * 8; Image.fromarray(sheet[:AH]).save('../ink.webp', lossless=True, quality=100, method=6, exact=True); print(AW, AH, os.path.getsize('../ink.webp'))
open('../ink.js', 'w').write('// written by bake/ink.py\nexport const SHEET = ' + json.dumps([AW, AH]) + f', SPREAD = {SPREAD}, HIGH = {HIGH};\nexport const INK = ' + json.dumps(meta, separators=(',', ':'), ensure_ascii=False) + ';\n')
