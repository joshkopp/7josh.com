"""What the glass sounds like. python3 sounds.py   writes ../glass.mp3 and ../sounds.js (needs ffmpeg)

A pane breaking is thousands of small pieces, and each of them rings for a moment at its own high note. So that's how it's made: a bank of little ringing shards,
thrown together at the same times as in the picture. A crack takes as long to run as the one you see, and the pour is timed to the pieces landing.
Only the knock at the start is a recording, from Kenney's Impact Sounds (CC0, kenney.nl).
"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR = 44100; R = np.random.default_rng(7); T = lambda s: np.arange(int(s * SR)) / SR
def knock(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'knocks/{n}.ogg', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
def speed(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def band(x, lo=None, hi=None, n=2): return sosfilt(butter(n, [lo, hi] if lo and hi else lo or hi, 'bandpass' if lo and hi else 'highpass' if lo else 'lowpass', fs=SR, output='sos'), x, axis=0)
def shard(f, tau): # one piece: a click, and four notes that don't quite fit together
    t = T(min(.6, tau * 7)); x = np.zeros(len(t)); 
    for r, a in zip([1, 2.25, 3.9, 5.7], [1, .6, .38, .22]):
        g = f * r * R.uniform(.96, 1.05)
        if g < 19000: x += a * R.uniform(.4, 1) * np.exp(-t / (tau / r ** .6)) * np.sin(2 * np.pi * g * t + R.uniform(0, 6.28))
    k = min(len(x), 60); x[:k] += R.normal(0, .5, k) * np.exp(-np.arange(k) / 14); return x
BANK = {k: [shard(f0 * np.exp(R.normal(0, w)), np.exp(R.uniform(np.log(a), np.log(b)))) for _ in range(160)] for k, (f0, w, a, b) in dict(dust=(6400, .34, .003, .014), bits=(4300, .42, .008, .05), big=(1900, .38, .04, .17)).items()}
def put(out, x, t, g=1, pan=0): i = int(t * SR); n = min(len(x), len(out) - i); a = (pan + 1) * np.pi / 4; n > 0 and out.__setitem__(slice(i, i + n), out[i:i + n] + x[:n, None] * g * np.array([np.cos(a), np.sin(a)]) * 1.41)
def rain(out, kind, times, gain, w=.9, spread=.8):
    for t in times: put(out, BANK[kind][R.integers(160)], t, gain * np.exp(R.normal(0, w) - w * w / 2), R.uniform(-spread, spread))
def thump(a, b, tau, s=.6): t = T(s); f = b + (a - b) * np.exp(-t / (tau * .45)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) * np.minimum(1, t / .0015)
def snap(tau=.0016): t = T(.03); return band(R.normal(0, 1, len(t)) * np.exp(-t / tau), 1400) 
def room(x, s=1.0, wet=.2): t = T(s); ir = R.normal(0, 1, (len(t), 2)) * np.exp(-t / (s / 5.5))[:, None]; ir[:int(.007 * SR)] *= .2; ir = band(band(ir, 420), None, 7500); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)[:len(x)]; return x + w * wet
def ring(tau, dull): t = T(1.2); return sum(a * np.exp(-t / (tau * d)) * np.sin(2 * np.pi * f * dull * t) for f, d, a in [(430, 1, 1), (690, .8, .8), (1120, .6, .7), (1710, .45, .5), (2480, .36, .4), (3390, .28, .3)])
def level(x, db): return x / np.abs(x).max() * 10 ** (db / 20)
fade = lambda x, s=.08: (x.__setitem__(slice(-int(s * SR), None), x[-int(s * SR):] * np.linspace(1, 0, int(s * SR))[:, None]), x)[1]

def crack(k):
    out = np.zeros((int([1.0, 1.25, 1.7][k] * SR), 2)); run = .13; put(out, snap(), 0, [.55, .6, .7][k]); put(out, speed(knock(['light_001', 'medium_004', 'heavy_001'][k]), [1.15, .95, .85][k]), 0, .75); put(out, speed(knock('heavy_004'), .72), 0, [.25, .4, .6][k]); put(out, thump(150, 54, [.05, .065, .09][k]), 0, [.45, .6, .85][k])
    rain(out, 'dust', run * R.random([70, 100, 170][k]) ** 1.5, .11); rain(out, 'bits', run * 1.2 * R.random([22, 34, 60][k]) ** 1.4, .10); put(out, ring([.16, .12, .08][k], [1, .94, .86][k]), 0, [.05, .035, .02][k])
    if k: rain(out, 'bits', .14 + R.exponential([0, .16, .30][k], [0, 16, 52][k]), .055, 1.1); rain(out, 'big', .16 + R.exponential(.25, [0, 2, 9][k]), .05, .8)
    return level(fade(room(out, .8, .22)), [-6, -5, -3.5][k])
def crash(s=2.6): # a whole pane comes down: it goes, and then the big ones hit the floor one after the other
    out = np.zeros((int(s * SR), 2)); rain(out, 'dust', R.exponential(.09, 800), .050); rain(out, 'bits', R.exponential(.13, 520), .070, 1.05); rain(out, 'big', R.exponential(.15, 80), .080, .9)
    for t in np.sort(.30 + .95 * R.beta(1.5, 2.6, 26)): put(out, speed(knock(R.choice(['medium_004', 'light_001', 'heavy_001'])), R.uniform(.8, 1.5)), t, R.uniform(.10, .34), R.uniform(-.8, .8)); rain(out, 'bits', t + R.exponential(.05, 14), .050, 1.0); rain(out, 'big', t + R.exponential(.04, 2), .05, .8)
    rain(out, 'dust', .35 + R.exponential(.45, 420), .030, 1.1); return out
def cut(): # the last crack: it races around every letter, and then there's a breath of nothing before it all goes
    out = np.zeros((int(1.1 * SR), 2)); put(out, snap(.0022), 0, 1); put(out, speed(knock('heavy_001'), .66), 0, .9); put(out, speed(knock('heavy_004'), .55), 0, .7); put(out, thump(150, 38, .18, 1), 0, 1.1); rain(out, 'dust', .20 * R.random(260) ** 1.2, .10); rain(out, 'bits', .18 * R.random(80) ** 1.2, .08); return level(fade(room(out, 1.0, .24), .4), -3)
def fall(): c = crash(); put(c, thump(92, 36, .24, .9), 0, .75); put(c, snap(.003), 0, .5); return level(fade(room(c, 1.5, .30), .6), -2)
def melt(s=1.9): # a soft flame, and glass ticking as it cools
    out = np.zeros((int(s * SR), 2)); t = T(s); n = R.normal(0, 1, (len(t), 2)); env = np.minimum(1, t / .16) * np.exp(-np.maximum(0, t - .55) / .34); slow_ = np.interp(t, np.arange(0, s + .05, .05), 1 + .35 * R.normal(0, 1, len(np.arange(0, s + .05, .05)))); air = band(n, 160, 620) * .9 + band(n, 620, 2100) * .30; out[:len(t)] += air * (env * slow_)[:, None] * .20; hum = sum(np.sin(2 * np.pi * f * t + p) for f, p in [(82.4, 0), (123.5, 1), (164.8, 2)]) * env * .07; out[:len(t)] += hum[:, None]
    rain(out, 'dust', .5 + R.exponential(.4, 34), .030, .9); rain(out, 'bits', .6 + R.exponential(.4, 9), .024, .7); return level(fade(room(out, 1.0, .2), .4), -9)
def pour(): # the name lets go, falls, and fills the number. A thing that fills up sounds higher and higher
    s = 2.0; out = np.zeros((int((s + .4) * SR), 2)); t = T(s); rain(out, 'dust', .02 + .55 * R.random(190) ** 1.3, .050); rain(out, 'bits', .02 + .5 * R.random(46) ** 1.3, .055); put(out, snap(), .02, .30); n = R.normal(0, 1, (len(t), 2)); u = np.clip((t - .25) / .75, 0, 1); out[:len(t)] += band(n, 500, 1700) * (u ** 2 * np.clip((1.12 - t) / .12, 0, 1))[:, None] * .055
    land = .95 + .66 * R.beta(1.25, 1.15, 1500)
    for q in land: k = (q - .95) / .66; b = BANK['dust' if R.random() < .62 else 'bits'][R.integers(160)]; put(out, speed(b, .55 + .75 * k), q, .070 * np.exp(R.normal(-.3, .8)), R.uniform(-.85, .85))
    for q in land[::14]: k = (q - .95) / .66; tt = T(.05); put(out, np.sin(2 * np.pi * (620 + 1500 * k ** 1.2) * tt) * np.exp(-tt / .012), q, .055, R.uniform(-.5, .5))
    put(out, speed(knock('light_001'), 1.3), 1.61, .20); return level(fade(room(out, .8, .22), .3), -5)
def rise(): p = pour()[:int(1.72 * SR)][::-1]; x = np.stack([speed(p[:, c], 1.9) for c in (0, 1)], 1); return level(fade(x, .05), -9)
def clink(): # two solid balls of glass
    out = np.zeros((int(.45 * SR), 2)); t = T(.4); x = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * t + p) for f, d, a, p in [(1140, .016, .8, 0), (2870, .050, 1, .4), (4690, .034, .7, 1), (7350, .018, .45, 2), (9800, .010, .3, 1)]); put(out, x, 0, .55); put(out, snap(.0008), 0, .55); put(out, speed(knock('light_001'), 1.25), 0, .30); return level(fade(room(out, .45, .16), .1), -5)
def thud(): out = np.zeros((int(.5 * SR), 2)); put(out, thump(190, 78, .045, .4), 0, 1); put(out, speed(knock('medium_004'), .62), 0, .55); put(out, snap(.0007), 0, .16); return level(fade(room(out, .4, .14), .1), -5)
def thunk(): out = np.zeros((int(1.2 * SR), 2)); put(out, thump(110, 41, .13, .8), 0, 1.2); put(out, speed(knock('heavy_001'), .46), 0, .9); put(out, speed(knock('heavy_004'), .5), .012, .6); put(out, ring(.26, .62), 0, .10); rain(out, 'big', .01 + .06 * R.random(5), .04, .6); return level(fade(room(out, .9, .22), .4), -4)
def bell(): # a wine glass, E5
    t = T(2.6); x = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * 659.26 * r * t) for r, d, a in [(1, .85, 1), (1.003, .8, .35), (2.32, .34, .34), (4.25, .16, .20), (6.63, .08, .12)]) * np.minimum(1, t / .003); out = np.stack([x, x], 1); out[:len(snap())] += snap()[:, None] * .10; return level(fade(room(out, 1.8, .30), .6), -7)
def tink():
    out = np.zeros((int(.9 * SR), 2)); t = T(.8); put(out, sum(a * np.exp(-t / d) * np.sin(2 * np.pi * 1318.5 * r * t) for r, d, a in [(1, .16, 1), (2.41, .09, .5), (4.4, .045, .32), (6.9, .02, .2)]), 0, .5); put(out, knock('light_001'), 0, .35); rain(out, 'dust', .02 + R.exponential(.07, 26), .05); rain(out, 'bits', .03 + R.exponential(.10, 9), .05); return level(fade(room(out, .6, .22)), -6)
def leave(): out = np.zeros((int(1.3 * SR), 2)); put(out, snap(), 0, .8); put(out, speed(knock('heavy_001'), .8), 0, .8); put(out, thump(140, 48, .10), 0, .8); out += crash()[:len(out)] * .85; return level(fade(room(out, .9, .25), .35), -4)

parts = dict(crack0=crack(0), crack1=crack(1), crack2=crack(2), cut=cut(), fall=fall(), melt=melt(), pour=pour(), rise=rise(), bell=bell(), tink=tink(), clink=clink(), thud=thud(), thunk=thunk(), leave=leave()); at, x, gap = {}, [np.zeros((int(.05 * SR), 2))], .06; pos = .05
for k, v in parts.items(): at[k] = [round(pos, 4), round(len(v) / SR, 4)]; x += [v, np.zeros((int(gap * SR), 2))]; pos += (len(v) + int(gap * SR)) / SR
x = np.concatenate(x); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', '-joint_stereo', '1', '../glass.mp3'], input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
open('../sounds.js', 'w').write('// written by bake/sounds.py: where each sound starts in glass.mp3, and how long it is\nexport const SOUNDS = ' + json.dumps(at, separators=(',', ':')) + ';\n'); print(at, round(pos, 2), 's', os.path.getsize('../glass.mp3') // 1024, 'KB')
if os.environ.get('WAV'): 
    import wave
    for k, v in parts.items(): w = wave.open(f"{os.environ['WAV']}/{k}.wav", 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(v, -1, 1) * 32767).astype('<i2').tobytes())
