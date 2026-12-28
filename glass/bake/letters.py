"""Turns the letters of the name, and the digits of the number, into glass: for every pixel, which way the surface faces and how far it is from the edge.
python3 letters.py   writes ../letters.webp and ../letters.js

R, G = which way the surface leans, left-right and up-down (.5 is flat)   B = distance to the edge (.5 on the edge, more inside)
letters.js also has every outline as a string of points, because the letters get cut out of a pane

A stroke is a solid round rod. To get there water is poured on the letter: the edge holds it down, everything else pushes up.
On a straight stroke that is exactly a half circle, and where strokes meet it runs together without a seam.
The font is Gabarito (SIL Open Font License) at weight 800.
"""
import os, io, json, sys
import numpy as np, cairocffi as cairo, cv2
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.ndimage import distance_transform_edt as edt
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))

SPREAD, K, SS, FAT = .14, 200, 3, .004          # reach of the distance field in em, pixels per em, how much finer it's worked out, and how much thicker than the font (in em)
TEXT = "hey,i'mjosh0123456789"
f = TTFont('../../fonts/gabarito.woff2'); GS, UPM, CMAP = f.getGlyphSet(location={'wght': 800}), f['head'].unitsPerEm, f.getBestCmap()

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
    idx = np.full(mask.shape, -1); idx[mask] = np.arange(mask.sum()); n = int(mask.sum()); ys, xs = np.nonzero(mask); r, c, v = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): j = idx[ys + dy, xs + dx]; ok = j >= 0; r.append(np.nonzero(ok)[0]); c.append(j[ok]); v.append(np.full(int(ok.sum()), -1.))
    u = np.zeros(mask.shape); u[mask] = spsolve(coo_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n, n)).tocsc(), np.ones(n)) * 2; return u   # a stroke of half width h stands h*h high

atlas, meta = [], {}
for ch in dict.fromkeys(TEXT):
    name = CMAP[ord(ch)]; cs = contours(name); m = meta[ch] = {'adv': round(GS[name].width / UPM, 4)}
    if ch in 'ij':                               # its dot is a marble of its own
        hiy = max(cbox(c)[0][1] for c in cs); dot = [c for c in cs if cbox(c)[0][1] == hiy]; cs = [c for c in cs if c not in dot]; a, b = cbox(dot[0]); c = (a + b) / 2 / UPM; m['dot'] = [round(float(c[0]), 4), round(float(c[1]), 4), round(float((b - a).min() / UPM / 2) + FAT, 4)]
    boxes = [cbox(c) for c in cs]; lo = np.min([b[0] for b in boxes], 0) / UPM; hi = np.max([b[1] for b in boxes], 0) / UPM; pad = SPREAD + FAT + .01
    W, H = int((hi[0] - lo[0] + 2 * pad) * K) + 1, int((hi[1] - lo[1] + 2 * pad) * K) + 1; ox, oy = (pad - lo[0]) * K, (hi[1] + pad) * K
    fine = raster(cs, K * SS, ox * SS, oy * SS, W * SS, H * SS) > .5; fine = edt(~fine) <= FAT * K * SS; down = lambda a: cv2.resize(a.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    u = cv2.GaussianBlur(swell(fine), (0, 0), .8 * SS); gy, gx = np.gradient(u); gx, gy = -gx / 2, -gy / 2; L = np.sqrt(np.maximum(u, 0) + gx * gx + gy * gy) + 1e-6; sd = np.where(fine, edt(fine) - .5, .5 - edt(~fine))
    # the outline, thinned out to as few points as it can do with, in thousandths of an em from the letter's origin, y down
    lines, _ = cv2.findContours(cv2.copyMakeBorder(fine.astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_CONSTANT), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); m['line'] = []
    for l in lines:
        q = l[:, 0].astype(np.float64) - 1.5; k = np.exp(-np.arange(-6, 7) ** 2 / 8.); k /= k.sum(); q = np.stack([np.convolve(np.r_[q[-6:, i], q[:, i], q[:6, i]], k, 'valid') for i in (0, 1)], 1); q = cv2.approxPolyDP(q.astype(np.float32)[:, None], .0014 * K * SS, True)[:, 0]
        if len(q) > 5: m['line'].append(np.round((q / SS / K - [ox / K, oy / K]) * 1000).astype(int).ravel().tolist())
    # past the edge the surface goes on leaning the same way, so that nothing bleeds in when it's scaled
    far, (iy, ix) = edt(~fine, return_indices=True); nx, ny = (gx / L)[iy, ix], (gy / L)[iy, ix]
    R, G, B = down(nx) * .5 + .5, down(ny) * .5 + .5, np.clip(.5 + down(sd) / SS / K / SPREAD * .5, 0, 1); hole = B <= .002; R[hole] = G[hole] = .5
    atlas.append((ch, np.stack([R, G, B], -1))); m.update(ox=round(ox / K, 4), oy=round(oy / K, 4)); print(repr(ch), W, H, 'half a stroke:', round(float(edt(fine).max()) / SS / K, 4))

AW = 1024; x = y = row = 0; sheet = np.zeros((4096, AW, 3), np.uint8); sheet[..., :2] = 128
for ch, im in sorted(atlas, key=lambda a: -a[1].shape[0]):
    h, w = im.shape[:2]
    if x + w > AW: x, y, row = 0, y + row + 2, 0
    sheet[y:y + h, x:x + w] = (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8); meta[ch]['box'] = [x, y, w, h]; x += w + 2; row = max(row, h)
AH = (y + row + 7) // 8 * 8; Image.fromarray(sheet[:AH]).save('../letters.webp', lossless=True, quality=100, method=6, exact=True); print(AW, AH, os.path.getsize('../letters.webp'))
open('../letters.js', 'w').write('// written by bake/letters.py\nexport const SHEET = ' + json.dumps([AW, AH]) + f', SPREAD = {SPREAD}, K = {K};\nexport const LETTERS = ' + json.dumps(meta, separators=(',', ':'), ensure_ascii=False) + ';\n')
