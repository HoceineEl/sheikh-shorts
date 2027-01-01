"""patch.py <id> a-b [c-d ...]: re-render parts of a finished film. Times are source seconds, as in `caps` and `at`. The sound is kept."""
import glob, json, math, os, re, subprocess as sp, sys
run = lambda *c, **k: sp.run(c, check=True, **k)
id, spans = sys.argv[1], sys.argv[2:]
old = max(glob.glob(f'videos/{id}-v*.mp4'), key=lambda p: int(re.findall(r'-v(\d+)\.mp4$', p)[0]), default=None) or sys.exit('no finished video: use make.sh')
new = re.sub(r'-v(\d+)\.mp4$', lambda m: f'-v{int(m[1]) + 1}.mp4', old)
count = lambda p: int(sp.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p], text=True).strip().strip(','))
run('node', 'render.mjs', 'build', id); run('node', 'render.mjs', 'meta', id)
start, total = json.load(open(f'out/{id}.json'))['from'], count(old)
frame = lambda s: max(0, min(total, math.ceil((float(s) - start) * 30 - 1e-6)))
parts = sorted(tuple(frame(x) for x in re.fullmatch(r'(-?[\d.]+)-(-?[\d.]+)', s).groups()) for s in spans)
if any(a >= b for a, b in parts) or any(p[1] > q[0] for p, q in zip(parts, parts[1:])): sys.exit(f'spans are empty or overlap: {parts}')
files, chain, at = [], [], 0
for i, (a, b) in enumerate(parts):
    run('tools/lock.sh', 'video', '2', 'node', 'render.mjs', 'video', id, '2', env={**os.environ, 'FRAMES': f'{a}-{b}'})
    files.append(f'out/patch-{id}-{i}.mp4'); os.replace(f'out/silent-{id}.mp4', files[-1])
    if count(files[-1]) != b - a: sys.exit(f'part {i} has the wrong length')
    if a > at: chain.append(f'[0:v]trim=start_frame={at}:end_frame={a},setpts=PTS-STARTPTS')
    chain.append(f'[{i + 1}:v]setpts=PTS-STARTPTS'); at = b
if at < total: chain.append(f'[0:v]trim=start_frame={at},setpts=PTS-STARTPTS')
graph = ';'.join(f'{c}[p{i}]' for i, c in enumerate(chain)) + ';' + ''.join(f'[p{i}]' for i in range(len(chain))) + f'concat=n={len(chain)}:v=1[v]'
run('ffmpeg', '-v', 'error', '-n', '-i', old, *[x for f in files for x in ('-i', f)], '-filter_complex', graph, '-map', '[v]', '-map', '0:a', '-r', '30', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', new)
for f in files: os.remove(f)
if count(new) != total: sys.exit(f'{new}: frame count changed')
joins = sorted({max(0, min(total - 1, f + d)) for a, b in parts for f in (a, b) for d in (-1, 0)})
run('ffmpeg', '-v', 'error', '-y', '-i', new, '-vf', 'select=' + "'" + '+'.join(f'eq(n,{j})' for j in joins) + "'" + f',scale=300:-1,tile={len(joins)}x1', '-vsync', '0', '-frames:v', '1', f'stills/joins-{id}.jpg')
run('bin/py', 'tools/qa.py', id, new); print(new, f'| frames either side of each join: stills/joins-{id}.jpg')
