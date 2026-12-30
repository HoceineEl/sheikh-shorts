"""Transcribe every source/*.wav that has no source/<id>.json, then print word timings: word@start."""
import glob, json, os, subprocess, sys, time
want = [x for x in sys.argv[1:] if x != '--serve']; serve = '--serve' in sys.argv; done = lambda i: os.path.exists(f'source/{i}.json')
def show(i): d = json.load(open(f'source/{i}.json')); print('##', i); print(' '.join(f"{w}@{a}{'?' if q < .55 else ''}" for w, a, b, q in d['words'])); print('second pass:', d['second'])
if want and all(map(done, want)): [show(i) for i in want]; sys.exit()
if want and os.path.exists('out/asr.pid') and not os.system(f"kill -0 {open('out/asr.pid').read()} 2>/dev/null"):   # a server is running: let it do the work
    for i in want:
        while not done(i) and os.path.exists(f'source/{i}.wav'): time.sleep(3)
        if done(i): show(i)
    sys.exit()
from asr import transcribe
HINT = 'درس شرعي بالعربية الفصحى.'
def work(f):
    o = f[:-4] + '.json'
    if os.path.exists(o) or f.endswith('.tmp.wav'): return
    t = f'out/{os.path.basename(f)}'; os.makedirs('out', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', '-af', 'dynaudnorm', t], check=True)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', t, '-af', 'silencedetect=n=-24dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ends = [float(x.split('silence_end:')[1].split('|')[0]) for x in e.splitlines() if 'silence_end:' in x]
    r = transcribe(t)
    p = transcribe(t, HINT, False)
    W = []
    for s in r['segments']:
        for w in s['words']:
            a, b = float(w['start']), float(w['end']); late = [x for x in ends if a < x < b - 0.08]
            W.append([w['word'].strip(), round(late[-1] if late else a, 2), round(b, 2), round(float(w['probability']), 2)])
    json.dump({'words': W, 'second': p['text'].strip()}, open(o + '.part', 'w'), ensure_ascii=False); os.rename(o + '.part', o); os.remove(t)
    print('##', os.path.basename(f)); print(' '.join(f"{w}@{a}{'?' if q < .55 else ''}" for w, a, b, q in W)); print('second pass:', p['text'].strip())
key = lambda f: (os.path.getsize(f), f)     # short clips first
if serve:
    open('out/asr.pid', 'w').write(str(os.getpid()))
    while not os.path.exists('out/ready/STOP'):
        L = [f for f in sorted(glob.glob('source/*.wav'), key=key) if not os.path.exists(f[:-4] + '.json') and not f.endswith('.tmp.wav') and time.time() - os.path.getmtime(f) > 3]
        if not L: time.sleep(3); continue
        try: work(L[0])
        except Exception as e: print('FAILED', L[0], e, flush=True); open(L[0][:-4] + '.json', 'w').write('{"words": [], "second": "FAILED"}')
        sys.stdout.flush()
else: [work(f'source/{i}.wav') for i in want] if want else [work(f) for f in glob.glob('source/*.wav')]
