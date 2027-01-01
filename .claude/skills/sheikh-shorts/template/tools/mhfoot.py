"""mhfoot.py <folder with the MakeHuman files> - <out dir> : MakeHuman (CC0) right foot -> mh-foot.json, sole y = 0, toes +z, ankle over the origin"""
import sys, json, struct, glob, numpy as np
src, old, out = sys.argv[1:4]
V, F, g = [], [], ''
for l in open(src + '/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'g': g = p[1]
    elif p[0] == 'f' and g == 'body': F.append([int(x.split('/')[0]) - 1 for x in p[1:]])
V = np.array(V)
for t in glob.glob(src + '/*.target'):
    for l in open(t):
        p = l.split()
        if len(p) == 4 and p[0] != '#': V[int(p[0])] += [float(x) for x in p[1:]]
V *= .1
sk = json.load(open(src + '/default.mhskel')); W0 = json.load(open(src + '/default_weights.mhw'))['weights']; J = lambda n: V[sk['joints'][n]].mean(0)
FN = {'thumb': 'finger1', 'index-finger': 'finger2', 'middle-finger': 'finger3', 'ring-finger': 'finger4', 'pinky-finger': 'finger5'}; S = '.R'
w = np.zeros(len(V))
for n, l in W0.items():
    if n.endswith('.R') and (n.startswith('foot') or n.startswith('toe') or n.startswith('lowerleg')):
        for a, b in l: w[a] += b
y0 = V[w > .5][:, 1].min(); an = J('foot.R____head'); keep = (w > .5) & (V[:, 1] < y0 + .2)
F = [f for f in F if all(keep[i] for i in f)]; ids = sorted({i for f in F for i in f}); mp = {v: i for i, v in enumerate(ids)}; F = [[mp[i] for i in f] for f in F]; P = V[ids] - [an[0], y0, an[2]]; W = np.zeros((len(P), 1))
def cc(P, W, F):  # Catmull-Clark, weights carried along; an open wrist edge stays put
    X = np.hstack([P, W]); fp = np.array([X[f].mean(0) for f in F]); E = {}
    for k, f in enumerate(F):
        for i in range(len(f)): E.setdefault(tuple(sorted((f[i], f[(i + 1) % len(f)]))), []).append(k)
    ek = {e: i for i, e in enumerate(E)}; ep = np.array([(X[a] + X[b] + sum(fp[k] for k in fs)) / 4 if len(fs) == 2 else (X[a] + X[b]) / 2 for (a, b), fs in E.items()])
    nf, ne = {}, {}
    for k, f in enumerate(F):
        for v in f: nf.setdefault(v, []).append(k)
    for (a, b), fs in E.items():
        for v in (a, b): ne.setdefault(v, []).append(((a, b), len(fs)))
    Y = X.copy()
    for v in range(len(X)):
        bd = [e for e, c in ne[v] if c == 1]
        if bd: Y[v] = .75 * X[v] + .125 * sum(X[a] + X[b] - X[v] for a, b in bd); continue
        n = len(nf[v]); Y[v] = (sum(fp[k] for k in nf[v]) / n + 2 * sum((X[a] + X[b]) / 2 for (a, b), _ in ne[v]) / len(ne[v]) + (n - 3) * X[v]) / n
    o1, o2 = len(X), len(X) + len(ep); G = []
    for k, f in enumerate(F):
        for i in range(len(f)): G.append([f[i], o1 + ek[tuple(sorted((f[i], f[(i + 1) % len(f)])))], o2 + k, o1 + ek[tuple(sorted((f[i - 1], f[i])))]])
    Z = np.vstack([Y, ep, fp]); return Z[:, :3], Z[:, 3:], G
for _ in range(2): P, W, F = cc(P, W, F)

toe = J('toe2-1.R____head') - an; a = np.arctan2(toe[0], toe[2]); c, q = np.cos(a), np.sin(a); P = P @ np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]]); I = [t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]
print('foot', len(P), P.min(0).round(3), P.max(0).round(3)); json.dump({'pos': np.round(P, 5).reshape(-1).tolist(), 'idx': np.array(I).reshape(-1).tolist()}, open(out + '/mh-foot.json', 'w'))
