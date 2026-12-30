"""sounds.py [name "query" min max] : real CC0 recordings from Freesound, best rated, into sfx/<name>.wav (credits in sfx/credits.json)"""
import sys, os, json, subprocess, concurrent.futures as cf
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..'); sys.path.insert(0, 'tools'); from sfx import search, curl
L = {'wind': ('desert wind ambience', 15, 60), 'fire': ('campfire crackling', 15, 60), 'birds': ('morning birds ambience', 15, 60), 'river': ('river stream flowing', 15, 60), 'sea': ('calm sea waves', 15, 60), 'rain': ('rain ambience', 15, 60), 'night': ('night crickets ambience', 15, 60), 'market': ('market crowd ambience', 15, 60), 'room': ('quiet room tone', 15, 60), 'shipcreak': ('wooden ship creaking', 5, 40), 'doorcreak': ('old wooden door creak open', 1, 6), 'dooropen': ('heavy wooden door open', 1, 6), 'doorshut': ('heavy wooden door close', 1, 5), 'sheep': ('sheep flock bleating', 3, 30), 'growl': ('dog growl', 1, 6), 'wolf': ('wolf growl snarl', 1, 6), 'donkey': ('donkey bray', 1, 10), 'camel': ('camel grunt', 1, 12), 'coins': ('coins drop table', 1, 4), 'hammer': ('hammer stone chisel', 1, 8), 'pour': ('pouring water jug', 2, 10), 'drip': ('water drop single', 0.3, 3), 'splash': ('water splash small', 0.5, 3), 'thunder': ('distant thunder', 3, 20), 'leaves': ('leaves rustle tree wind', 3, 20), 'clock': ('clock ticking slow', 4, 20), 'heart': ('heartbeat slow', 3, 20), 'wings': ('bird wings flapping', 1, 6), 'thud': ('soft thud', 0.3, 2), 'breath': ('deep breath man', 1, 5), 'chainmetal': ('iron gate open', 1, 6), 'page': ('page turn book', 0.5, 3), 'eat': ('eating fruit bite', 0.5, 4), 'forge': ('blacksmith bellows fire', 3, 30)}
def one(n, q, a, b):
    o = f'sfx/{n}.wav'
    if os.path.exists(o): return
    for x in search(q, a, b)[:3]:
        t = f'out/{n}.{x["url"][-3:]}'; curl(x['url'], t)
        if os.path.exists(t) and not subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-t', '40', '-ac', '1', '-ar', '48000', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB', o]).returncode and os.path.getsize(o) > 20000: json.dump({**x, 'licence': 'CC0', 'query': q}, open(o + '.json', 'w'), ensure_ascii=False); print(n, x['id'], round(x['dur'], 1), x['title'][:50], flush=True); return
    print('NONE', n, flush=True)
if len(sys.argv) > 2: one(sys.argv[1], sys.argv[2], *(sys.argv[3:5] or (1, 20)))
else:
    with cf.ThreadPoolExecutor(3) as e: list(e.map(lambda k: one(k, *L[k]), L))
