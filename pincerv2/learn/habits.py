"""Step 2 of learning how reds behave: from what tagger A wrote down (watch.mjs), when does a red change its mind, and which way does it go?

    python3 -I pincerv2/learn/habits.py seen1.bin seen2.bin ...      writes habits.json here and ../habits.js

The first is a table: how close is a hit, has it just dodged, how long has it been going this way -> chance that it turns in the next 0.1 s.
The second is a choice between 24 ways, all relative to the nearest tagger. Every way gets a score out of a few simple things (away or
sideways, against the way the tagger slides, straight on, up, into open air, far from both taggers) and the chance of a way is
exp(score) / sum of exp(score). How much each thing counts is fitted, separately for four levels of danger, with and without a dodge
just behind it. It also tries a few reaction times and reports which one makes the reds least surprising.
"""
import json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOM, R, TAG, V = np.array([400, 260, 120.0]), 0.22, 3.0, 45.0
LATE = [0.15, 0.2, 0.25, 0.3, 0.35]                                  # reaction times to try, the same list as in watch.mjs
RINGS = [(0, 1), (38, 5), (65, 8), (100, 6), (145, 4)]               # degrees off straight away, and how many ways there are in that ring
LEVEL, ALARM = [0.75, 1.1, 2.0], [0.6, 0.75, 0.9, 1.1, 1.6]          # seconds until a hit, for the choice and for the table
AGE = [0.06, 0.16, 0.26, 0.36, 0.46, 0.56, 0.71]                     # seconds it has been going the same way

WAY, RING = [], []
for i, (deg, n) in enumerate(RINGS):
    for k in range(n):
        f, a = (k + (0.5 if i == 1 else 0)) * 2 * np.pi / n, np.radians(deg)
        WAY.append([np.cos(a), np.sin(a) * np.cos(f), np.sin(a) * np.sin(f)]); RING.append(i)
WAY, RING = np.array(WAY), np.array(RING)
KIND = np.array([0, 0, 1, 2, 2])[RING]                               # away, sideways, back
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def situation(p, v, q, qv):
    """p, v: the red. q, qv: where it thinks the two taggers are and how they move. Out: its axes, how fast the nearest slides, seconds to a hit"""
    e = p[:, None] - q; d = np.linalg.norm(e, axis=2); close = ((qv - v[:, None]) * e).sum(2) / d
    tti = np.maximum(0, d - TAG) / np.maximum(close, 0.25 * V); tti[d > 95] = 1e9; k = tti.argmin(1); row = np.arange(len(p))
    u = unit(e[row, k]); w = qv[row, k]; s = w - u * (w * u).sum(1, keepdims=True); slide = np.linalg.norm(s, axis=1); z = 0 * u[:, 0]
    any_side = np.where(np.abs(u[:, 2:3]) < 0.9, np.stack([u[:, 1], -u[:, 0], z], 1), np.stack([z, u[:, 2], -u[:, 1]], 1))
    a = unit(np.where(slide[:, None] < 0.5, any_side, s)); t = tti[row, k]
    return u, a, np.cross(u, a), slide, t, t < 1e8


def reasons(p, v, q, qv, top):
    """what speaks for each of the 24 ways: 4 numbers for its ring and 6 reasons, separately for away, sideways and back"""
    u, a, b, slide, tti, ok = situation(p, v, q, qv); T = top[:, None]
    W = WAY[None, :, 0:1] * u[:, None] + WAY[None, :, 1:2] * a[:, None] + WAY[None, :, 2:3] * b[:, None]
    wall = np.where(W > 1e-6, (ROOM - R - p[:, None]) / np.maximum(W, 1e-6), np.where(W < -1e-6, (R - p[:, None]) / np.minimum(W, -1e-6), 1e9)); wall = np.maximum(0, wall.min(2))
    to = np.clip(p[:, None] + W * (T * 0.8)[..., None], R, ROOM - R); far = np.full(wall.shape, 1e9)
    for c in range(2):
        d = np.linalg.norm(to - (q[:, c] + qv[:, c] * 0.48)[:, None], axis=2); far = np.minimum(far, np.where((np.linalg.norm(p - q[:, c], axis=1) > 95)[:, None], 1e9, d))
    whys = [-WAY[None, :, 1] * np.minimum(1, slide / 5)[:, None], (W * unit(v)[:, None]).sum(2), W[..., 2], -np.maximum(0, 1 - wall / (0.5 * T)), -np.maximum(0, 1 - wall / T), np.minimum(far, 500) / (V * 0.8 + T)]
    X = [np.broadcast_to((RING == r)[None], wall.shape).astype(float) for r in range(1, 5)] + [np.where((KIND == g)[None], x, 0) for g in range(3) for x in whys]
    return np.stack(X, 2), W, tti, ok


def chances(X, t):
    u = X @ t; P = np.exp(u - u.max(1, keepdims=True)); return P / P.sum(1, keepdims=True)


def fit(X, y, weak=3e-3):
    """Newton's method on the log-likelihood, with a little pull toward zero"""
    n, _, f = X.shape; t = np.zeros(f)
    for _ in range(40):
        P = chances(X, t); mean = np.einsum('ij,ijk->ik', P, X); g = (X[np.arange(n), y] - mean).sum(0) - weak * n * t
        H = np.einsum('ij,ijk,ijl->kl', P, X, X) - mean.T @ mean + (weak * n + 1e-6) * np.eye(f); d = np.linalg.solve(H, g); t = t + d * min(1, 4 / np.abs(d).max())
        if np.abs(d).max() < 1e-4: break
    return t


def read(files):
    """turns: one row per change of mind. ticks: ten a second, with how long it had been going that way and whether it turned in the next 0.1 s"""
    turns, ticks, chase = [], [], 0
    def flush(cur, ev):
        nonlocal chase
        if len(cur) <= 4 or not ev: return
        c = np.array(cur); x = np.array(ev); x = x[(x[:, 0] > c[0, 1]) & (x[:, 0] < c[-1, 1])]; chase += 1
        for r in x:
            j = np.clip(np.searchsorted(c[:, 1], r[0]), 1, len(c) - 1)
            if c[j, 1] - c[j - 1, 1] > 0.3: continue
            w = (r[0] - c[j - 1, 1]) / (c[j, 1] - c[j - 1, 1]); turns.append(np.r_[c[j - 1, 2:68] * (1 - w) + c[j, 2:68] * w, r[1:4], chase, r[0]])
        for row in c:
            before, after = x[x[:, 0] < row[1]], x[x[:, 0] >= row[1]]
            if len(before) and len(after) and row[1] - before[-1, 0] <= 1.6: ticks.append(np.r_[row[2:68], row[1] - before[-1, 0], after[0, 0] < row[1] + 0.1, chase, before[-1, 0]])
    for name in files:
        cur, ev = [], []
        for r in np.fromfile(name, '<f4').reshape(-1, 68).astype(float):
            if r[0] == 3: flush(cur, ev); cur, ev = [], []
            elif r[0] == 1: cur.append(r)
            else: ev.append(r[1:7])
        flush(cur, ev)
    return np.array(turns), np.array(ticks)


def columns(A, k):  # the red, and the two taggers as it would have seen them with reaction time LATE[k]
    q = A[:, 6 + 12 * k:18 + 12 * k]; return A[:, 0:3], A[:, 3:6], np.stack([q[:, 0:3], q[:, 6:9]], 1), np.stack([q[:, 3:6], q[:, 9:12]], 1), A[:, 65]


turns, ticks = read(sys.argv[1:]); print(len(turns), 'changes of mind in', round(len(ticks) / 10), 'seconds of watching')
for k, late in enumerate(LATE):
    X, W, tti, ok = reasons(*columns(turns, k)); y = (W * turns[:, 66:69][:, None]).sum(2).argmax(1); level = np.digitize(tti, LEVEL); dodged = np.zeros(len(turns), int); g, was = 0, -1
    for i in range(len(turns)):
        if turns[i, 69] != was: g, was = 0, turns[i, 69]
        dodged[i] = g; g = int(RING[y[i]] == 2 and level[i] <= 1)
    group = level * 2 + dodged; test = np.arange(len(turns)) % 5 == 0; loss = n = 0
    for c in range(8):
        a, b = ok & (group == c) & ~test, ok & (group == c) & test
        if a.sum() >= 60: loss -= np.log(chances(X[b], fit(X[a], y[a]))[np.arange(b.sum()), y[b]] * 0.98 + 0.02 / 24).sum(); n += b.sum()
    print('if they react after %.2f s: surprise %.3f' % (late, loss / n))
    if late == 0.25: keep = X, y, level, group, ok

X, y, level, group, ok = keep; T = {c: fit(X[ok & (group == c)], y[ok & (group == c)]) for c in range(8) if (ok & (group == c)).sum() >= 60}
after = {(r[69], round(r[70], 4)): int(RING[y[i]] == 2 and level[i] <= 1) for i, r in enumerate(turns)}
tti, ok = situation(*columns(ticks, 2)[:4])[4:]
dodged = np.array([after.get((r[68], round(r[69], 4)), 0) for r in ticks]); alarm, age = np.digitize(tti, ALARM), np.digitize(ticks[:, 66], AGE)
H = [[[(ticks[m, 67].sum() + 0.75) / (m.sum() + 3) for c in range(8) for m in [ok & (alarm == a) & (dodged == b) & (age == c)]] for b in range(2)] for a in range(6)]
w = [float(x) for c in range(8) for x in np.round(T.get(c, T.get(c ^ 1, np.zeros(22))), 3)]; h = [float(round(x, 3)) for a in H for b in a for x in b]
json.dump(dict(seen=len(turns), w=w, h=h), open(os.path.join(HERE, 'habits.json'), 'w'))

table = lambda v, n: ',\n    '.join(', '.join(('%.3f' % x).rstrip('0').rstrip('.') if x else '0' for x in v[i:i + n]) for i in range(0, len(v), n))
open(os.path.join(HERE, '..', 'habits.js'), 'w').write(f'''// What the taggers know about how reds behave. None of it was written by hand or copied from the reds' code: tagger A watched them
// through its own camera for a few hours, starting from "anything is possible", and this is what it came away with.
// To learn it again: node pincerv2/learn/watch.mjs, then python3 -I pincerv2/learn/habits.py
export const HABITS = {{
  seen: {len(turns)}, // changes of mind it learned from
  // how much each reason counts when a red picks a way to go. One row per level of danger, first without and then with a dodge just behind it
  w: [{table(w, 22)}],
  // how likely it is to change its mind in the next tenth of a second, by how close a hit is and how long it has been going this way
  h: [{table(h, 8)}],
}};
''')
