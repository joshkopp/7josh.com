"""What the glass sounds like. python3 sounds.py   writes ../glass.mp3 and ../sounds.js (needs ffmpeg)

A pane breaking is thousands of small pieces, and each of them rings for a moment at its own high note. So that's how it's made: a bank of little ringing shards,
thrown together at the same times as in the picture. A crack takes as long to run as the one you see, and when time stops the crash slows down with it.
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
def crash(slow): # slow: time runs down to a stop from a quarter of a second in, the way the picture does
    out = np.zeros((int(3.2 * SR), 2)); rain(out, 'dust', R.exponential(.10, 900), .055); rain(out, 'bits', R.exponential(.15, 620), .075, 1.05); rain(out, 'big', R.exponential(.17, 95), .085, .9); rain(out, 'bits', .25 + R.exponential(.5, 160), .04, 1.1); rain(out, 'big', .3 + R.exponential(.5, 26), .04, .8)
    if not slow: return out
    t = T(1.5); u = np.clip((t - .14) / .56, 0, 1); rate = 1 - .94 * u * u * (3 - 2 * u); at = np.cumsum(rate) / SR; y = np.stack([np.interp(at * SR, np.arange(len(out)), out[:, c]) for c in (0, 1)], 1) * (np.clip((1.35 - t) / .5, 0, 1) ** 1.2)[:, None]; air = out[:len(y)] * np.exp(-t / .22)[:, None]; return y * .85 + air * .55
def last():
    out = np.zeros((int(2.5 * SR), 2)); put(out, snap(.0022), 0, 1); put(out, speed(knock('heavy_001'), .62), 0, .9); put(out, speed(knock('heavy_004'), .5), 0, .8); put(out, thump(150, 33, .26, 1.2), 0, 1.25); rain(out, 'dust', .09 * R.random(170) ** 1.3, .10); rain(out, 'bits', .10 * R.random(60) ** 1.3, .09); c = crash(True); i = int(.10 * SR); out[i:i + len(c)] += c; put(out, thump(90, 40, .16), .10, .7); return level(fade(room(out, 1.7, .34), .5), -1.5)
def gather(s=1.55): # everything flies back: a breath in, and more and more small clicks as the pieces land
    out = np.zeros((int((s + .1) * SR), 2)); t = T(s); u = t / s; n = R.normal(0, 1, (len(t), 2)); air = sum(band(n, lo, hi) * np.exp(-((u - c) / .20) ** 2)[:, None] for lo, hi, c in [(300, 700, .35), (600, 1500, .55), (1300, 3200, .75), (2600, 6500, .92)]); out[:len(t)] += air * (u ** 1.6 * np.clip((1 - u) / .06, 0, 1))[:, None] * .16
    land = .62 + .80 * R.beta(2.6, 1.7, 420); 
    for q in land: b = BANK['dust' if R.random() < .72 else 'bits'][R.integers(160)]; put(out, speed(b, .72 + .5 * (q - .6)), q, .075 * np.exp(R.normal(-.3, .8)), R.uniform(-.9, .9))
    return level(room(out, .7, .25), -8)
def bell(): # a wine glass, E5
    t = T(2.6); x = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * 659.26 * r * t) for r, d, a in [(1, .85, 1), (1.003, .8, .35), (2.32, .34, .34), (4.25, .16, .20), (6.63, .08, .12)]) * np.minimum(1, t / .003); out = np.stack([x, x], 1); out[:len(snap())] += snap()[:, None] * .10; return level(fade(room(out, 1.8, .30), .6), -7)
def tink():
    out = np.zeros((int(.9 * SR), 2)); t = T(.8); put(out, sum(a * np.exp(-t / d) * np.sin(2 * np.pi * 1318.5 * r * t) for r, d, a in [(1, .16, 1), (2.41, .09, .5), (4.4, .045, .32), (6.9, .02, .2)]), 0, .5); put(out, knock('light_001'), 0, .35); rain(out, 'dust', .02 + R.exponential(.07, 26), .05); rain(out, 'bits', .03 + R.exponential(.10, 9), .05); return level(fade(room(out, .6, .22)), -6)
def flow(s=2.4): # loops
    out = np.zeros((int((s + 1) * SR), 2)); rain(out, 'dust', s * R.random(820), .06, .9, 1); rain(out, 'bits', s * R.random(190), .035, .9, 1); n = int(s * SR); out[:len(out) - n] += out[n:]; return level(band(out[:n], 1500), -11)
def leave(): out = np.zeros((int(1.3 * SR), 2)); put(out, snap(), 0, .8); put(out, speed(knock('heavy_001'), .8), 0, .8); put(out, thump(140, 48, .10), 0, .8); c = crash(False)[:len(out)]; out += c * .85; return level(fade(room(out, .9, .25), .35), -4)

parts = dict(crack0=crack(0), crack1=crack(1), crack2=crack(2), last=last(), gather=gather(), bell=bell(), tink=tink(), flow=flow(), leave=leave()); at, x, gap = {}, [np.zeros((int(.05 * SR), 2))], .06; pos = .05
for k, v in parts.items(): at[k] = [round(pos, 4), round(len(v) / SR, 4)]; x += [v, np.zeros((int(gap * SR), 2))]; pos += (len(v) + int(gap * SR)) / SR
x = np.concatenate(x); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', '-joint_stereo', '1', '../glass.mp3'], input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
open('../sounds.js', 'w').write('// written by bake/sounds.py: where each sound starts in glass.mp3, and how long it is\nexport const SOUNDS = ' + json.dumps(at, separators=(',', ':')) + ';\n'); print(at, round(pos, 2), 's', os.path.getsize('../glass.mp3') // 1024, 'KB')
if os.environ.get('WAV'): 
    import wave
    for k, v in parts.items(): w = wave.open(f"{os.environ['WAV']}/{k}.wav", 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(v, -1, 1) * 32767).astype('<i2').tobytes())
