"""qa.py <id> <file.mp4>: size, loudness, black or frozen parts, captions against the speech in the finished file."""
import difflib, json, re, subprocess, sys
from asr import transcribe
k, f = sys.argv[1:3]; F = json.load(open(f'out/{k}.json')); D = F['to'] - F['from']; bad = []
p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', f], capture_output=True, text=True).stdout)['streams']; v = next(s for s in p if s['codec_type'] == 'video')
if (v['width'], v['height'], v['r_frame_rate']) != (1080, 1920, '30/1'): bad.append('size or fps')
if abs(float(v['duration']) - D) > .2: bad.append('length')
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vf', 'fps=10,scale=180:-1,blackdetect=d=0.1:pix_th=0.04,freezedetect=n=0.0005:d=1.2', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
if not -16.5 < I < -13: bad.append('loudness')
if P > -1: bad.append('peak')
bad += [x for x in ('black_start', 'freeze_start') if x in e]
c = lambda s: re.sub('[إأآ]', 'ا', re.sub('[^ء-ي]', '', s)); w = f'out/{k}-qa.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '16000', w], check=True)
r = transcribe(w)
H = [(c(x['word']), x['start'], x['end']) for s in r['segments'] for x in s['words'] if c(x['word'])]; C = [(c(q.split('@')[0]), float(q.split('@')[1]) - F['from']) for l in F['caps'] for q in l.split()]
late, miss = [], []
for op, a, b, x, y in difflib.SequenceMatcher(None, [q[0] for q in C], [q[0] for q in H], autojunk=False).get_opcodes():
    if op == 'equal': late += [f'{C[i][0]} caption {C[i][1]:.2f} heard {H[x + i - a][1]:.2f}-{H[x + i - a][2]:.2f}' for i in range(a, b) if not H[x + i - a][1] - .35 <= C[i][1] <= H[x + i - a][2] + .1]
    else: miss.append(f"caption «{' '.join(q[0] for q in C[a:b])}» heard «{' '.join(q[0] for q in H[x:y])}»")
print('OK' if not bad else 'BAD ' + ', '.join(bad), f'{D:.1f}s {I} LUFS peak {P} dB'); print('timing:', late or 'fine'); print('words to check by reading:', *(miss or ['none']), sep='\n  ')
