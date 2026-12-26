"""What each setting did, from the output of shake.mjs: python3 -I shake.py out.jsonl    (per step of one spread: change in how blind they are, in how many get in, both with give or take)"""
import json, sys
import numpy as np
R = [json.loads(l) for f in sys.argv[1:] for l in open(f)]; names = sorted({k for r in R for k in r['z']}); R = [r for r in R if set(r['z']) == set(names)]
Z = np.array([[r['z'][k] for k in names] for r in R]); n = np.array([r['n'] for r in R], float); X = np.column_stack([np.ones(len(R)), Z])
out = {}
for what, y, w in [('blind', np.array([100 * r['info'] for r in R]), np.ones(len(R))), ('in', np.array([100 * r['home'] / max(1, r['n']) for r in R]), n), ('10m', np.array([100 * r['ten'] / max(1, r['n']) for r in R]), n)]:
    A = X * np.sqrt(w)[:, None]; b = y * np.sqrt(w); C = np.linalg.inv(A.T @ A + 1e-6 * np.eye(A.shape[1])); t = C @ A.T @ b; s2 = ((b - A @ t) ** 2).sum() / max(1, len(R) - len(t)); out[what] = (t, np.sqrt(np.diag(C) * s2))
print(len(R), 'skies,', int(n.sum()), 'reds; in the middle: ' + ', '.join(f'{k} {out[k][0][0]:.1f}±{out[k][1][0]:.1f}' for k in out))
for i in np.argsort(-np.abs(out['blind'][0][1:] / out['blind'][1][1:])): print(f'{names[i]:10s} ' + '   '.join(f'{k} {out[k][0][i + 1]:+.2f}±{out[k][1][i + 1]:.2f}{"  *" if abs(out[k][0][i + 1]) > 2 * out[k][1][i + 1] else "   "}' for k in out))
