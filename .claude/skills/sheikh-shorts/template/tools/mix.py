"""mix.py <id>: the speaker's own voice plus quiet effects, about -15 LUFS. No music, no generated voice."""
import glob, json, os, subprocess, sys, numpy as np, soundfile as sf
SR, R = 48000, np.random.default_rng(5); k = sys.argv[1]; F = json.load(open(f'out/{k}.json')); a0, a1 = F['from'], F['to']; va, vb = F['voice']
def load(f):
    x, r = sf.read(f); x = x.mean(1) if x.ndim > 1 else x
    return np.interp(np.arange(0, len(x), r / SR), np.arange(len(x)), x) if r != SR else x
def clink():
    n = int(.22 * SR); t = np.arange(n) / SR; f = R.uniform(3200, 5200); x = sum(np.sin(2 * np.pi * f * m * t + R.uniform(0, 6)) * np.exp(-t * (28 + 14 * i)) / (i + 1) for i, m in enumerate((1, 1.51, 2.13, 2.74)))
    return x / abs(x).max() * np.minimum(1, t * 3000)
def lufs(f): return float(subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('I:')[-1].split('LUFS')[0])
os.makedirs('audio', exist_ok=True); v0, raw, end = f'audio/{k}-v.wav', f'audio/{k}-raw.wav', f'audio/{k}.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(va), '-to', str(vb), '-i', f"source/{F['source']}.wav", '-ac', '1', '-ar', str(SR), '-af', (F.get('af') or 'highpass=f=70') + (',acompressor=threshold=-28dB:ratio=4:attack=5:release=120:makeup=4' if os.environ.get('PEAKY') else ''), v0], check=True)
v = load(v0); v = v - v.mean(); n = int(.06 * SR); v[:n] *= np.linspace(0, 1, n); m = int(.3 * SR); v[-m:] *= np.linspace(1, 0, m); v *= .5 / np.sort(abs(v))[int(len(v) * .9995)]
N = int((a1 - a0) * SR); o = np.zeros(N); i = int((va - a0) * SR); o[i:i + len(v)] = v[:N - i]
def hold(x, d):
    n, f = int(d * SR), int(.8 * SR); x = np.tile(x, int(np.ceil(n / len(x))))[:n].copy(); f = min(f, n // 2); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
def put(t, x, db):
    i = int((t - a0) * SR); e = min(N, i + len(x)); x = x / abs(x).max() * 10 ** (db / 20)
    if 0 <= i < e: o[i:e] += x[:e - i]
for t, s, db, *d in F['sfx']:
    if s in ('steps', 'gravel', 'sand'): continue  # no footsteps, user rule
    x = load(f'sfx/{s}.wav'); put(t, hold(x, d[0]) if d else x, db)
for a, b, c in F['coins']:
    for t in R.uniform(a, b, c): put(t, clink(), R.uniform(-38, -31))
sf.write(raw, o, SR, subtype='FLOAT'); I = lufs(raw)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={-14.5 - I:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=4:release=60:level=0,aresample=48000', '-ac', '2', end], check=True); os.remove(v0); os.remove(raw); I = lufs(end); print(k, 'mix', I, 'LUFS', flush=True)
if I < -16.4 and 'acompressor' not in (F.get('af') or '') and not os.environ.get('PEAKY'): os.environ['PEAKY'] = '1'; print('peaky voice: compressing and mixing again', flush=True); os.execv(sys.executable, [sys.executable, *sys.argv])
