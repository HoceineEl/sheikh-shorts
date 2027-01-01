"""deliver.py <id>... [--to folder]: put the newest checked video of each film in the delivery folder, named by its full title.
One title, one file: an older one of the same title is replaced there (also inside subfolders), and older versions in videos/ go to the Trash.
The folder is remembered in out/deliver-to."""
import glob, os, re, shutil, subprocess as sp, sys, time, unicodedata
a = sys.argv[1:]; note = 'out/deliver-to'
if '--to' in a: i = a.index('--to'); os.makedirs('out', exist_ok=True); open(note, 'w').write(os.path.abspath(a[i + 1])); del a[i:i + 2]
to = open(note).read().strip() if os.path.exists(note) else os.path.abspath('finals'); os.makedirs(to, exist_ok=True)
norm = lambda s: unicodedata.normalize('NFC', s); ver = lambda p: int(re.findall(r'-v(\d+)\.mp4$', p)[0])
def title(id): h = re.search(r"hook: '([^']*)'", open(f'films/{id}.js').read())[1]; return norm(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h)).strip().replace('/', '-').replace(':', '،'))
def trash(p): d = os.path.expanduser('~/.Trash/sheikh-shorts old versions'); os.makedirs(d, exist_ok=True); q = os.path.join(d, os.path.basename(p)); q = q if not os.path.exists(q) else f"{q[:-4]} {time.time_ns()}.mp4"; shutil.move(p, q)
versions = lambda id: sorted((p for p in glob.glob(f'videos/{id}-v*.mp4') if re.fullmatch(re.escape(id) + r'-v\d+\.mp4', os.path.basename(p))), key=ver)
for id in a:
    v = versions(id) or sys.exit(f'{id}: no video'); t = title(id); src = v[-1]; base = re.sub(r'-(deep|day|shadow|paper|mini|ink|sand)$', '', id)
    was = versions(base) if base != id and os.path.exists(f'films/{base}.js') and title(base) == t else []  # the same film in its former style
    same = [p for p in glob.glob(glob.escape(to) + '/**/*.mp4', recursive=True) if norm(os.path.basename(p))[:-4] == t or re.fullmatch(f'({re.escape(id)}|{re.escape(base)})' + r'-v\d+\.mp4', os.path.basename(p))]
    dst = os.path.join(os.path.dirname(same[0]) if same else to, t + '.mp4'); tmp = dst + '.part'
    sp.run(['cp', '-c', src, tmp]).returncode and shutil.copy2(src, tmp)
    if os.path.getsize(tmp) != os.path.getsize(src): sys.exit(f'{id}: copy failed')
    for p in same: trash(p)
    os.replace(tmp, dst); [trash(p) for p in v[:-1] + was]; print(f'{id} -> {os.path.relpath(dst, to)}' + (f' (replaced {len(same)})' if same else '') + (f', {len(v) - 1 + len(was)} older in Trash' if len(v) + len(was) > 1 else ''))
