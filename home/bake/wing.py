"""Draws the butterfly's wing: outline, veins, markings, both sides.
Writes ../wing.webp (atlas) and ../wing-shape.js (outlines for the meshes).

  python3 wing.py

Atlas, 2 x 2 tiles. Columns: forewing, hindwing. Rows: upper side, underside.
R = how much of the colour here is structural (the blue), G = vein ridge, B = pale markings.
"""
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cairocffi as cairo, cv2, json
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur, map_coordinates

N, SPAN = 1024, 1.2                         # tile size in px, tile size in wing units
OFF = {'f': (0.04, 0.36), 'h': (0.16, 1.06)}  # where the wing root sits in its tile
rng = np.random.default_rng(7)

def spline(P, k=24, closed=False):
    P = np.array(P, float); out = []
    n = len(P); segs = n if closed else n - 1
    for i in range(segs):
        p0, p1, p2, p3 = (P[(i + d) % n] if closed else P[min(max(i + d, 0), n - 1)] for d in (-1, 0, 1, 2))
        t = np.linspace(0, 1, k, endpoint=False)[:, None]
        out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t**2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3))
    if not closed: out.append(P[-1:])
    return np.concatenate(out)

FORE = [(0, .012), (.10, .105), (.32, .29), (.62, .485), (.88, .612), (1.045, .652), (1.105, .60), (1.075, .44), (1.0, .25), (.925, .07), (.85, -.09), (.76, -.155), (.50, -.13), (.24, -.075), (.05, -.03)]
HIND = [(0, .02), (.18, .09), (.42, .105), (.63, .04), (.745, -.12), (.765, -.30), (.715, -.46), (.64, -.585), (.617, -.68), (.655, -.82), (.69, -.945), (.665, -1.01), (.60, -.955), (.53, -.850), (.458, -.742), (.392, -.690), (.29, -.655), (.175, -.56), (.09, -.36), (.03, -.13)]
CELL = {'f': [(0, .01), (.22, .165), (.46, .30), (.535, .27), (.545, .20), (.47, .085), (.24, .02), (0, 0)],
        'h': [(0, .01), (.18, .0), (.31, -.07), (.355, -.16), (.29, -.265), (.16, -.16), (0, 0)]}
VEINS = {
 'f': [[(0, .01), (.32, .245), (.60, .425), (.83, .585)], [(.40, .27), (.70, .46), (.95, .635)], [(.48, .30), (.80, .485), (1.06, .645)],
       [(.535, .27), (.82, .42), (1.095, .54)], [(.55, .22), (.82, .315), (1.055, .39)], [(.53, .165), (.78, .215), (1.0, .25)],
       [(.47, .085), (.72, .09), (.935, .10)], [(.33, .045), (.62, .0), (.88, -.04)], [(0, 0), (.32, -.035), (.80, -.135)]],
 'h': [[(0, .02), (.34, .055), (.665, .015)], [(.26, -.04), (.54, -.07), (.755, -.15)], [(.34, -.10), (.58, -.20), (.762, -.32)],
       [(.355, -.17), (.56, -.33), (.70, -.485)], [(.33, -.225), (.51, -.49), (.60, -.72), (.655, -.96)], [(.285, -.265), (.40, -.49), (.455, -.715)],
       [(.19, -.185), (.29, -.42), (.345, -.665)], [(0, 0), (.085, -.24), (.20, -.59)]]}

def scallop(P, lo, hi, n, amp):
    """gentle bites out of the margin between fractions lo..hi of the outline"""
    s = np.linspace(0, 1, len(P)); m = (s > lo) & (s < hi)
    k = np.zeros(len(P)); u = (s[m] - lo) / (hi - lo); k[m] = np.sin(np.pi * u * n) ** 2 * amp * np.minimum(1, np.minimum(u, 1 - u) * 6)
    r = np.linalg.norm(P, axis=1, keepdims=True); return P * (1 - k[:, None] / np.maximum(r, .3))

out = {'f': scallop(spline(FORE, closed=True), .40, .72, 6, .020), 'h': scallop(spline(HIND, closed=True), .16, .40, 4, .024)}

yy, xx = np.mgrid[0:N, 0:N]
def grid(w): return (xx + .5) / N * SPAN - OFF[w][0], OFF[w][1] * 0 + ((N - yy - .5) / N * SPAN - OFF[w][1])
def raster(w, draw):
    s = cairo.ImageSurface(cairo.FORMAT_A8, N, N); c = cairo.Context(s); k = N / SPAN
    c.translate(OFF[w][0] * k, N - OFF[w][1] * k); c.scale(k, -k); c.set_line_cap(cairo.LINE_CAP_ROUND); draw(c); s.flush()
    return np.frombuffer(s.get_data(), np.uint8).reshape(N, s.get_stride())[:, :N].astype(np.float32) / 255
def poly(c, P):
    c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def streaks(w, fa, fr, seed):
    """noise stretched along the rays from the root, the way scales lie"""
    X, Y = grid(w); a = np.arctan2(Y, X); r = np.hypot(X, Y); g = np.random.default_rng(seed).random((512, 512)).astype(np.float32)
    return map_coordinates(g, [(a * fa) % 511, (r * fr) % 511], order=1, mode='wrap')

atlas = np.zeros((2 * N, 2 * N, 3), np.float32); px = SPAN / N
for col, w in enumerate('fh'):
    X, Y = grid(w); r = np.hypot(X, Y); P = out[w]
    inside = raster(w, lambda c: (poly(c, P), c.close_path(), c.fill())); solid = inside > .5
    n = len(P); lo, hi = ((.35, .80) if w == 'f' else (.13, .82))    # outer margin only
    edge = raster(w, lambda c: (c.set_line_width(px * 1.5), poly(c, P[int(lo * n):int(hi * n)]), c.stroke()))
    dm = edt(edge < .4) * px
    lines = [spline(v, 40) for v in VEINS[w]] + [spline(CELL[w], 40)]
    def draw_veins(c):
        c.set_line_width(px * 1.4)
        for l in lines: poly(c, l); c.stroke()
    dv = edt(raster(w, draw_veins) < .4) * px
    costa = edt(raster(w, lambda c: (c.set_line_width(px * 1.5), poly(c, P[:int((.36 if w == 'f' else .14) * n)]), c.stroke())) < .4) * px
    s1, s2 = streaks(w, 150, 26, 1), streaks(w, 420, 60, 2); s = .6 * s1 + .4 * s2 - .5
    vein = np.exp(-(dv / np.interp(r, [0, .5, 1.1], [.0070, .0042, .0026])) ** 2) + .8 * np.exp(-(costa / .010) ** 2)
    vein = np.clip(vein, 0, 1)

    # upper side: blue field, black border that runs back up the veins, pale spots in the border
    if w == 'f': wb = np.interp(Y, [-.16, .05, .3, .5, .65], [.075, .105, .165, .25, .34]); root = ss(.05, .34, r + s * .10)
    else: wb = np.interp(Y, [-1., -.7, -.45, -.1, .1], [.30, .19, .155, .13, .10]); root = ss(.06, .26, r + s * .10)
    finger = np.clip(dv, 0, .045)
    blue = ss(-.012, .030, dm - wb + 1.55 * finger - .035 + s * .055)
    blue *= root * (1 - .85 * np.exp(-(dv / .0052) ** 2)) * ss(.004, .035, costa + s * .012) * (.86 + .5 * s)
    if w == 'h': blue *= ss(.02, .10, X + .16 * np.clip(-Y, 0, 1) - .035 + s * .03)
    row = lambda d, t, g0, g1: np.exp(-((dm - d - .25 * np.clip(.03 - dv, 0, .03)) / t) ** 2) * ss(g0, g1, dv + s * .006)
    spots = ss(.42, .60, row(.030, .0125, .014, .026) + s * .22) + (.7 * ss(.46, .66, row(.080, .012, .022, .036) + s * .22) if w == 'f' else .95 * ss(.44, .62, row(.082, .019, .018, .034) + s * .25))
    spots *= ss(.30, .50, r) * (1 - blue)
    fringe = np.exp(-(dm / .0045) ** 2) * ss(.012, .022, dv) * .45
    atlas[0:N, col * N:(col + 1) * N] = np.stack([blue, vein, np.clip(spots + fringe, 0, 1)], -1)

    # underside: quiet bands and a row of eyes
    warp = r + .05 * np.sin(8 * np.arctan2(Y, X)) + s * .05
    band = sum(np.exp(-((warp - c) / t) ** 2) for c, t in ([(.30, .018), (.40, .012), (.66, .03)] if w == 'f' else [(.20, .016), (.30, .012), (.43, .026)]))
    band = band * (.55 + .45 * ss(.0, .03, dv)) + .7 * row(.030, .007, .006, .016) + .35 * row(.052, .006, .006, .016)
    eyes = np.zeros((N, N), np.float32); pupil = np.zeros((N, N), np.float32)
    for (ex, ey, er) in ([(.90, .435, .034), (.86, .30, .024), (.80, .15, .028)] if w == 'f' else [(.60, -.07, .030), (.61, -.24, .044), (.555, -.385, .036), (.45, -.56, .030)]):
        d = np.hypot(X - ex, (Y - ey) * 1.08) / er
        eyes += np.exp(-((d - 1.0) / .14) ** 2) + .5 * np.exp(-((d - 1.38) / .08) ** 2); pupil += np.exp(-(((np.hypot(X - ex + er * .18, Y - ey - er * .18)) / er) / .22) ** 2)
        band *= ss(1.2, 1.7, d)
    atlas[N:, col * N:(col + 1) * N] = np.stack([np.clip(band * (.85 + .6 * s), 0, 1), vein, np.clip(eyes + pupil, 0, 1)], -1)
    # let colours run past the outline so mip-maps don't bleed black
    idx = edt(~solid, return_distances=False, return_indices=True)
    for row0 in (0, N):
        t = atlas[row0:row0 + N, col * N:(col + 1) * N]; t[:] = t[idx[0], idx[1]]

img = (np.clip(atlas, 0, 1) * 255 + rng.random(atlas.shape)).clip(0, 255).astype(np.uint8)
cv2.imwrite('../wing.webp', img[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 82])

def resample(P, n):
    P = np.vstack([P, P[:1]]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, d[-1], n)
    return np.stack([np.interp(t, d, P[:, i]) for i in (0, 1)], 1).round(4).reshape(-1).tolist()
with open('../wing-shape.js', 'w') as f:
    f.write('// written by bake/wing.py. Outlines run root, leading edge, tip, outer margin, back to the root: x0,y0,x1,y1...\n')
    f.write(f"export const SPAN = {SPAN}, ROOT = {json.dumps({'fore': OFF['f'], 'hind': OFF['h']})};\n")
    f.write(f"export const FORE = {json.dumps(resample(out['f'], 180), separators=(',', ':'))};\nexport const HIND = {json.dumps(resample(out['h'], 200), separators=(',', ':'))};\n")
cv2.imwrite('/tmp/wing.png', cv2.resize(img[..., ::-1], (1200, 1200), interpolation=cv2.INTER_AREA))
