"""python3 spacion/learn/train.py DATA_DIR
Trains the witness net on what gen.mjs wrote down, compares it with tests that aren't learned, and writes js/witness-weights.js.
One set of weights is used for every sensor. It is never told which sensor it is looking at."""
import json, re, sys, numpy as np, torch, torch.nn as nn
torch.set_num_threads(1); D = np.pi / 180
FEATS = 22; HID = 24; MSG = 8; MID = 32

def load(path):
    j = json.load(open(path + '.json')); x = np.fromfile(path + '.f32', 'f4'); F = len(j['names']); x = x.reshape(-1, j['steps'], len(j['sensors']), F)
    return x[:len(j['index'])], {n: i for i, n in enumerate(j['names'])}, np.array(j['index']), j
def cat(paths):
    a = [load(p) for p in paths]; return np.concatenate([z[0] for z in a]), a[0][1], np.concatenate([z[2] for z in a]), a[0][3]

def features(x, N):
    """Everything here comes from standard observations. Sizes are squashed so one odd value can't take over."""
    g = lambda k: x[..., N[k]]; L = lambda v: np.log1p(np.maximum(v, 0)); th = np.stack([g('th_' + c) for c in 'abcdef'], -1); sd = np.stack([g('sd_' + c) for c in 'abcdef'], -1); sd = np.where(sd > 0, sd, 1)
    f = [L(g('W')) / 5, g('seen') / 10, L(g('own')), L(g('loo')) / 2, L(g('cusum')) / 6, g('L0') / 4, g('L1') / 4, g('L1') - g('L0'), g('m0'), g('m1'), L(g('n0')), L(g('n1')),
         np.arcsinh(g('glr')) / 3, np.arcsinh(g('test')) / 3, g('src') / 4, g('tracks') / 6, np.arcsinh(g('gain')) / 3, np.arcsinh(g('sum')) / 3, np.log(np.maximum(g('fuzz'), 1e-4) / D) / 2,
         L(np.linalg.norm(th[..., :3], axis=-1) / D), L(np.linalg.norm(th / sd, axis=-1)) / 2, np.log(np.linalg.norm(sd[..., :2], axis=-1) / D) / 2]
    f = np.stack(f, -1).astype('f4'); by = x[..., N['by_LDR-1']:N['by_LDR-1'] + 10]; return np.nan_to_num(np.clip(f, -5, 5)) * g('on')[..., None], by.astype('f4')

class Net(nn.Module):
    """Sensors pass each other a short note every second, weighted by how much each one had to say in the comparison."""
    def __init__(s, F=FEATS): super().__init__(); s.F = F; s.note = nn.Linear(HID, MSG); s.inp = nn.Linear(F + 2 * MSG, MID); s.gru = nn.GRUCell(MID, HID); s.out = nn.Linear(HID, 2)
    def step(s, f, by, on, h):
        n = torch.tanh(s.note(h)) * on[..., None]; a = by @ n; b = (n.sum(-2, keepdim=True) - n) / (on.sum(-1)[..., None, None] - 1).clamp(min=1)
        z = torch.tanh(s.inp(torch.cat([f, a, b], -1))); B, S, _ = z.shape; h = s.gru(z.reshape(B * S, -1), h.reshape(B * S, -1)).reshape(B, S, -1); return h, s.out(h)
    def forward(s, f, by, on):
        B, T, S, _ = f.shape; h = f.new_zeros(B, S, HID); o = []
        for t in range(T): h, y = s.step(f[:, t], by[:, t], on[:, t], h); o.append(y)
        return torch.stack(o, 1)

def targets(x, N):
    g = lambda k: x[..., N[k]]; y = g('knocked'); good = ((g('left') < .5 * g('off')) & (g('off') > .3)).astype('f4'); w = np.where((y > 0) & (g('age') < 3), .2, 1.) * g('on'); w = w * np.where(g('W') > 0, 1, .2); return np.stack([y, good], -1).astype('f4'), w.astype('f4')

def train(x, N, vx, epochs=30, seed=0, drop=None, lr=4e-3, quiet=False, mask=None):
    torch.manual_seed(seed); rng = np.random.default_rng(seed); f, by = features(x, N); y, w = targets(x, N); on = x[..., N['on']]
    if drop is not None: w = w.copy(); w[:, :, drop] = 0
    if mask is not None: f = f * mask
    vf, vb = features(vx, N); vy, vw = targets(vx, N); von = vx[..., N['on']]
    if mask is not None: vf = vf * mask
    T = lambda a: torch.from_numpy(np.ascontiguousarray(a)); net = Net(); opt = torch.optim.AdamW(net.parameters(), lr, weight_decay=1e-3); n = len(f); bs = 24; steps = epochs * (n // bs); sch = torch.optim.lr_scheduler.OneCycleLR(opt, lr, total_steps=steps + 1); bce = nn.BCEWithLogitsLoss(reduction='none'); best = (9, None)
    for e in range(epochs):
        p = rng.permutation(n); tot = 0
        for i in range(0, n - bs + 1, bs):
            q = p[i:i + bs]; order = rng.permutation(10); o = net(T(f[q][:, :, order]), T(by[q][:, :, order][:, :, :, order]), T(on[q][:, :, order])); l = (bce(o, T(y[q][:, :, order])).mean(-1) * T(w[q][:, :, order])).sum() / T(w[q]).sum(); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.); opt.step(); sch.step(); tot += l.item()
        with torch.no_grad(): v = net(T(vf), T(vb), T(von)); vl = ((bce(v, T(vy)).mean(-1) * T(vw)).sum() / T(vw).sum()).item()
        if vl < best[0]: best = (vl, {k: z.clone() for k, z in net.state_dict().items()})
        if not quiet and e % 5 == 4: print(f'  epoch {e + 1}: train {tot / (n // bs):.4f}, validation {vl:.4f}', flush=True)
    net.load_state_dict(best[1]); return net
def run(net, x, N, mask=None):
    f, by = features(x, N); f = f if mask is None else f * mask
    with torch.no_grad(): return net(*[torch.from_numpy(np.ascontiguousarray(a)) for a in (f, by, x[..., N['on']])]).numpy()

# ---- the tests that aren't learned ----
def plain(x, N):
    g = lambda k: x[..., N[k]]
    return {'own disagreement (NIS)': g('own'), 'leave-one-out NIS': g('loo'), 'leave-one-out CUSUM': g('cusum'), 'best-fit shift (GLR)': g('glr'), 'best fit against its own error bars': g('test'), 'best fit, checked on new readings': g('sum')}

START = 4   # seconds in before anybody may raise an alarm (index of the first allowed second)
def events(score, x, N, who=None):
    """One number per sensor and minute: the highest score while nothing was wrong, and the highest within 5, 10 and 20 s of the knock."""
    on = x[..., N['on']] > 0; k = x[..., N['knocked']] > 0; age = x[..., N['age']]; deg = x[..., N['deg']]; t = np.arange(x.shape[1])[None, :, None]; s = np.where(on & (t >= START), score, -1e9); who = np.ones(10, bool) if who is None else who
    ok = np.where(k, -1e9, s).max(1); clean = (~k).all(1) & on.any(1) & who; hit = {}; kn = k.any(1) & on.any(1) & who
    # a knock before the start only has something to go on once the first readings are in
    begin = np.where(k, t, 999).min(1); z = np.maximum(begin, START)[:, None]
    for h in (5, 10, 20): hit[h] = np.where(k & (t <= z + h), s, -1e9).max(1)[kn]
    full = (begin + 20 <= x.shape[1] - 1)[kn]; return ok[clean], {h: v[full] for h, v in hit.items()}, deg.max(1)[kn][full], np.broadcast_to(np.arange(10), kn.shape)[kn][full]
def auc(a, b):
    r = np.argsort(np.argsort(np.concatenate([a, b]))) + 1; return (r[len(a):].sum() - len(b) * (len(b) + 1) / 2) / len(a) / len(b)
def threshold(clean, rate): return np.quantile(clean, 1 - rate, method='higher')

def table(tests, val, x, N, title, who=None, rates=(.01, .03)):
    """Every test gets the threshold that gives the same share of false alarms per sensor and minute on the validation skies."""
    print(f'\n{title}'); print(f"{'':38}{'AUC':>6}" + ''.join(f"{f'  at {r:.0%}: false':>14}{'5 s':>6}{'10 s':>6}{'20 s':>6}" for r in rates) + '   found in 20 s, by size of knock: <1°  1-2°  2-4°  >4°')
    out = {}
    for name in tests:
        vc, _, _, _ = events(val[name], *VAL, who); c, h, deg, sid = events(tests[name], x, N, who); line = f'{name:38}{auc(c, h[20]):6.3f}'; res = {'auc': auc(c, h[20])}
        for r in rates:
            th = threshold(vc, r); line += f'{(c > th).mean():14.1%}' + ''.join(f'{(h[k] > th).mean():6.0%}' for k in (5, 10, 20)); res[r] = dict(th=float(th), fa=float((c > th).mean()), hit={k: float((h[k] > th).mean()) for k in h}, by={int(s): float((h[20][sid == s] > th).mean()) for s in np.unique(sid)})
        th = threshold(vc, rates[-1]); line += '   ' + ''.join(f'{(h[20][(deg >= a) & (deg < b)] > th).mean():6.0%}' for a, b in ((0, 1), (1, 2), (2, 4), (4, 99))); print(line, flush=True); out[name] = res
    print(f'{len(c)} sensor-minutes with nothing wrong, {len(deg)} knocks'); return out
def named(tests, x, N):
    """Exactly one sensor knocked: is it the one with the highest score 10 to 20 s after?"""
    k = x[..., N['knocked']]; one = (k.any(1).sum(1) == 1); r = {}
    for n, s in tests.items():
        a = b = 0
        for i in np.where(one)[0]:
            j = k[i].any(0).argmax(); age = x[i, :, j, N['age']]; q = (k[i, :, j] > 0) & (age > 10) & (age < 20) & (x[i, :, j, N['W']] > 4)
            if q.sum(): m = np.where(x[i][q][..., N['on']] > 0, s[i][q], -1e9).max(0); a += m.argmax() == j; b += 1
        r[n] = a / max(b, 1)
    print('one sensor knocked, is it the one with the highest score? ' + ', '.join(f'{n} {v:.0%}' for n, v in r.items()) + f' ({b} skies)')

if __name__ == '__main__':
    d = sys.argv[1] + '/'; import os; has = lambda p: os.path.exists(d + p + '.json'); P = [p for p in ('train_p', 'train_p2', 'train_p3') if has(p)]
    x, N, idx, j = cat([d + p for p in P]); v, _, _, _ = load(d + 'val_r'); t, _, _, _ = load(d + 'test_r'); VAL = (v, N); ep = int(os.environ.get('EPOCHS', 30))
    # part of the pretend skies is held back to pick the best epoch, whole skies at a time
    hold = idx[:, 0] % 10 == 9; print(len(x), 'training minutes, held back', hold.sum())
    net = train(x[~hold], N, x[hold], ep); print(sum(p.numel() for p in net.parameters()), 'numbers')
    names = lambda z: {**plain(z, N), 'net, pretend knocks only': run(net, z, N)[..., 0]}; V, T = names(v), names(t)
    if has('train_r'):
        r, _, ri, _ = load(d + 'train_r'); hr = ri[:, 0] % 10 == 9; rn = train(r[~hr], N, r[hr], ep * 2, quiet=True); V['net, real knocks and the truth'] = run(rn, v, N)[..., 0]; T['net, real knocks and the truth'] = run(rn, t, N)[..., 0]
        same = np.isin(idx[:, 0], ri[:, 0]) & (idx[:, 1] == 0); sn = train(x[same & ~hold], N, x[hold], ep * 2, quiet=True); V['net, pretend, same amount of data'] = run(sn, v, N)[..., 0]; T['net, pretend, same amount of data'] = run(sn, t, N)[..., 0]
    table(T, V, t, N, 'TEST SKIES, real knocks'); named(T, t, N); norid = np.arange(10) != 8; table(T, V, t, N, 'the same without counting Remote ID', norid)
    cut = lambda z: [cut(q) for q in z] if isinstance(z, list) else round(z, 3)
    w = re.sub(r'(?<!\d)0\.', '.', json.dumps({k: cut(z.tolist()) for k, z in net.state_dict().items()}, separators=(',', ':')))
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'witness-weights.js'), 'w').write('/* Spacion · the 5,674 numbers inside the witness net, written by learn/train.py */\nSF.WITNESS = ' + w + ';\n')
