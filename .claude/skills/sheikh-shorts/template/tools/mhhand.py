"""mhhand.py <folder with base.obj, default.mhskel, default_weights.mhw, *.target> <old hand-right.glb> <out dir>
MakeHuman (CC0) hand -> hand-left/right.glb with WebXR bone names, same frame as the old hand."""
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
bones, mh = ['wrist'], [['wrist' + S, 'lowerarm02' + S, 'lowerarm01' + S]]; pos = [J(f'wrist{S}____head')]
for i, (n, m) in enumerate(FN.items()):
    if n == 'thumb': L = [('metacarpal', 'finger1-1'), ('phalanx-proximal', 'finger1-2'), ('phalanx-distal', 'finger1-3')]
    else: L = [('metacarpal', f'metacarpal{i}'), ('phalanx-proximal', m + '-1'), ('phalanx-intermediate', m + '-2'), ('phalanx-distal', m + '-3')]
    for a, b in L: bones.append(f'{n}-{a}'); mh.append([b + S]); pos.append(J(f'{b}{S}____head'))
    e = J(f'{L[-1][1]}{S}____tail'); bones.append(f'{n}-tip'); mh.append([]); pos.append(pos[-1] + .5 * (e - pos[-1]))
pos = np.array(pos); W = np.zeros((len(V), len(bones)))
for k, ns in enumerate(mh):
    for n in ns:
        for i, w in W0.get(n, []): W[i, k] += w
hand = W.sum(1); fore = np.zeros(len(V)); 
for i, w in W0['lowerarm02' + S] + W0['lowerarm01' + S]: fore[i] += w
# old skeleton, to keep its frame
b = open(old, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); a = j['accessors'][j['skins'][0]['inverseBindMatrices']]; bv = j['bufferViews'][a['bufferView']]; o = 28 + n + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
OLD = {}
for i, q in enumerate(j['skins'][0]['joints']): OLD[j['nodes'][q]['name']] = np.linalg.inv(np.frombuffer(b[o + i * 64:o + i * 64 + 64], '<f4').reshape(4, 4).T.astype(float))
sc = np.linalg.norm(OLD['wrist'][:3, 3] - OLD['middle-finger-tip'][:3, 3]) / np.linalg.norm(pos[0] - pos[bones.index('middle-finger-tip')]); print('scale', round(sc, 3)); V *= sc; pos *= sc
key = ['wrist'] + [f'{f}-phalanx-proximal' for f in list(FN)[1:]]; A = np.array([pos[bones.index(k)] for k in key]); B = np.array([OLD[k][:3, 3] for k in key]); ca, cb = A.mean(0), B.mean(0); U, D, Vt = np.linalg.svd((A - ca).T @ (B - cb)); d = np.sign(np.linalg.det(Vt.T @ U.T)); Rm = Vt.T @ np.diag([1, 1, d]) @ U.T
print('size old/new', round(np.linalg.norm(B[0] - B[2]) / np.linalg.norm(A[0] - A[2]), 3), 'fit mm', (np.abs((A - ca) @ Rm.T + cb - B) * 1000).max().round(1))
T = lambda x: (x - ca) @ Rm.T + cb
P, pos = T(V), T(pos); wr = pos[0]; keep = (hand > .5) & ((P[:, 1] - wr[1]) < .06)
F = [f for f in F if all(keep[i] for i in f)]; ids = sorted({i for f in F for i in f}); mp = {v: i for i, v in enumerate(ids)}; F = [[mp[i] for i in f] for f in F]; P, W = P[ids], W[ids]
print('hand verts', len(P), 'faces', len(F))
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
nx = np.array([1., 0, 0]); M = []
for k, name in enumerate(bones):
    f = name.rsplit('-phalanx', 1)[0].replace('-metacarpal', '').replace('-tip', ''); nxt = pos[k + 1] if name != 'wrist' and not name.endswith('tip') else None; dr = np.array([0, -1., 0]) if name == 'wrist' else (nxt - pos[k] if nxt is not None else pos[k] - pos[k - 1]); dr = dr / np.linalg.norm(dr); up = OLD['thumb-phalanx-distal'][:3, 1] if f == 'thumb' else nx; y = up - dr * (up @ dr); y /= np.linalg.norm(y); m = np.eye(4); m[:3, 0] = np.cross(y, -dr); m[:3, 1] = y; m[:3, 2] = -dr; m[:3, 3] = pos[k]; M.append(m)
def quat(m):
    w = np.linalg.eigh(np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]]) / 3); return w[1][:, 3].tolist()
def save(side):
    s = -1 if side == 'left' else 1; X = P * [s, 1, 1]; T3 = [t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]; I = np.array(T3)
    n = np.zeros_like(X); a = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); c = X[I].mean(1)
    if (a * (c - X.mean(0))).sum() < 0: I = I[:, ::-1]; a = -a
    for k in range(3): np.add.at(n, I[:, k], a)
    n /= np.linalg.norm(n, axis=1, keepdims=True); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True); MM = []
    for m in M:
        m = m.copy()
        if s < 0: m[0, 1:] *= -1; m[:3, 0] = np.cross(m[:3, 1], m[:3, 2])
        MM.append(m)
    ib = np.array([np.linalg.inv(m).T for m in MM]); B = [X.astype('<f4'), n.astype('<f4'), np.zeros((len(X), 2), '<f4'), o.astype('<u2'), w.astype('<f4'), I.astype('<u4').reshape(-1), ib.astype('<f4')]; buf, bvs = b'', []
    for x in B: bvs.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': x.nbytes}); buf += x.tobytes(); buf += b'\0' * (-len(buf) % 4)
    ac = [(5126, 'VEC3', len(X)), (5126, 'VEC3', len(X)), (5126, 'VEC2', len(X)), (5123, 'VEC4', len(X)), (5126, 'VEC4', len(X)), (5125, 'SCALAR', I.size), (5126, 'MAT4', len(M))]; acc = [{'bufferView': i, 'componentType': c, 'type': t, 'count': k} for i, (c, t, k) in enumerate(ac)]; acc[0].update(min=X.min(0).tolist(), max=X.max(0).tolist())
    nodes = [{'name': b, 'translation': m[:3, 3].tolist(), 'rotation': quat(m[:3, :3])} for b, m in zip(bones, MM)]; K = len(nodes); nodes += [{'name': 'hand', 'mesh': 0, 'skin': 0}, {'name': 'root', 'children': list(range(K + 1))}]
    js = json.dumps({'asset': {'version': '2.0', 'copyright': 'CC0, MakeHuman base mesh'}, 'scene': 0, 'scenes': [{'nodes': [K + 1]}], 'nodes': nodes, 'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2, 'JOINTS_0': 3, 'WEIGHTS_0': 4}, 'indices': 5, 'material': 0}]}], 'materials': [{'name': 'skin'}], 'skins': [{'joints': list(range(K)), 'inverseBindMatrices': 6}], 'accessors': acc, 'bufferViews': bvs, 'buffers': [{'byteLength': len(buf)}]}).encode(); js += b' ' * (-len(js) % 4)
    open(f'{out}/mh-hand-{side}.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + buf); print(side, len(X), 'verts')
save('left'); save('right')
for k, n in enumerate(bones):
    if n in OLD: print(n, 'off mm', (np.linalg.norm(pos[k] - OLD[n][:3, 3]) * 1000).round(0), end=' | ')
