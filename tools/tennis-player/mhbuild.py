"""MakeHuman(CC0) 몸·옷·머리카락을 합쳐 테니스 선수 모델을 만들고, 지금 쓰는 Quaternius UAL(CC0) 뼈대에 다시 묶어
   player.glb와 같은 뼈 이름·동작을 가진 glb로 저장합니다. 그래서 자세(POSE)·라켓·동작 코드가 그대로 동작합니다.

필요한 재료(모두 CC0):
  MH      = makehuman 저장소(github.com/makehumancommunity/makehuman)의 makehuman/data (base.obj, rigs, targets)
  ASSETS  = files.makehumancommunity.org/asset_packs 의 makehuman_system_assets, shirts01, pants01, hair01 압축을 푼 폴더
  UAL     = tennis/video/player.glb (뼈대·동작을 가져올 원본)
실행: python mhbuild.py <설정이름> <출력.glb>   (설정은 아래 CONFIGS)
"""
import json, os, sys, re, io
import numpy as np
from PIL import Image
from pygltflib import GLTF2

MH = os.environ.get('MH', '/tmp/av/mh/makehuman/data')
AS = os.environ.get('ASSETS', '/tmp/mha')
UAL = os.environ.get('UAL', os.path.join(os.path.dirname(__file__), '..', '..', 'tennis', 'video', 'player.glb'))

def find(name, ext):
    for root, _, files in os.walk(AS):
        if name + ext in files: return os.path.join(root, name + ext)
    raise FileNotFoundError(name + ext)

CONFIGS = {
  'male': dict(targets=[('universal-male-young-averagemuscle-averageweight', .85), ('universal-male-young-maxmuscle-averageweight', .15), ('asian-male-young', .7), ('caucasian-male-young', .3)],
               skin='young_asian_male', drape=True, flatchest=True, fit=(.2, 1), parts=[('namuhekam_male_polo_shirt', 'shirt'), ('cortu_cargo_pants', 'shorts', 'knee'), ('shoes05', 'shoe'), ('short02', 'hair'), ('eyebrow001', 'brow'), ('low-poly', 'eye')]),
  'female': dict(targets=[('universal-female-young-averagemuscle-averageweight', .6), ('universal-female-young-maxmuscle-averageweight', .4), ('asian-female-young', .7), ('caucasian-female-young', .3)],
               skin='young_asian_female', drape=True, taper=.15, fit=(.12, .8), parts=[('namuhekam_male_polo_shirt', 'shirt'), ('cortu_cargo_pants', 'shorts', 'knee'), ('shoes05', 'shoe'), ('ponytail01', 'hair'), ('eyebrow010', 'brow'), ('low-poly', 'eye')]),
}

# ---------- MakeHuman 읽기 ----------
def read_obj(path):
    V, VT, F, groups, g = [], [], [], [], None
    for ln in open(path):
        if ln.startswith('v '): V.append([float(x) for x in ln.split()[1:4]])
        elif ln.startswith('vt '): VT.append([float(x) for x in ln.split()[1:3]])
        elif ln.startswith('g '): g = ln.split()[1]
        elif ln.startswith('f '):
            idx = [p.split('/') for p in ln.split()[1:]]
            F.append(([int(a[0]) - 1 for a in idx], [int(a[1]) - 1 if len(a) > 1 and a[1] else -1 for a in idx])); groups.append(g)
    return np.array(V), np.array(VT) if VT else np.zeros((0, 2)), F, groups

def read_target(name, n):
    d = np.zeros((n, 3))
    p = os.path.join(MH, 'targets', 'macrodetails', name + '.target')
    for ln in open(p):
        if ln[0].isdigit():
            a = ln.split(); d[int(a[0])] = [float(x) for x in a[1:4]]
    return d

def read_mhclo(path):
    H = {'verts': [], 'delete': [], 'scale': {}}
    lines = open(path).read().splitlines(); i = 0; mode = None
    for ln in lines:
        s = ln.strip()
        if not s or s.startswith('#'): continue
        k = s.split()
        if k[0] in ('obj_file', 'material', 'name'): H[k[0]] = s.split(None, 1)[1]; continue
        if k[0] in ('x_scale', 'y_scale', 'z_scale'): H['scale'][k[0][0]] = (int(k[1]), int(k[2]), float(k[3])); continue
        if k[0] == 'verts': mode = 'v'; continue
        if k[0] == 'delete_verts': mode = 'd'; continue
        if k[0] == 'weights': mode = 'w'; continue
        if k[0][0].isalpha(): continue
        if mode == 'v' and k[0][0].isdigit() or (mode == 'v' and k[0][0] == '-'):
            if len(k) == 1: H['verts'].append(([int(k[0])] * 3, [1, 0, 0], [0, 0, 0]))
            else: H['verts'].append(([int(x) for x in k[:3]], [float(x) for x in k[3:6]], [float(x) for x in k[6:9]]))
        elif mode == 'd':
            for m in re.finditer(r'(\d+)(?:\s*-\s*(\d+))?', s):
                a_, b_ = int(m.group(1)), int(m.group(2) or m.group(1)); H['delete'] += list(range(a_, b_ + 1))
    return H

def read_mhmat(path):
    M = {}
    for ln in open(path):
        k = ln.split()
        if len(k) >= 2: M[k[0]] = ' '.join(k[1:])
    return M


# ---------- 옷 다듬기 ----------
def subdivide(P, F, UV, W):
    """Catmull-Clark 한 번(옷 밑단·주름을 매끈하게). 가중치는 선형으로 나눔"""
    N = len(P); edges = {}
    for fi, (fv, _) in enumerate(F):
        for i in range(len(fv)):
            k = tuple(sorted((fv[i], fv[(i + 1) % len(fv)]))); edges.setdefault(k, []).append(fi)
    ek = list(edges); eid = {k: i for i, k in enumerate(ek)}
    fp = np.array([P[fv].mean(0) for fv, _ in F]); fw = np.array([W[fv].mean(0) for fv, _ in F])
    ep = np.zeros((len(ek), 3)); ew = np.zeros((len(ek), W.shape[1]), np.float32); bnd = np.zeros(len(ek), bool)
    for i, (a, b) in enumerate(ek):
        fs = edges[(a, b)]; ew[i] = (W[a] + W[b]) / 2
        if len(fs) == 2: ep[i] = (P[a] + P[b] + fp[fs[0]] + fp[fs[1]]) / 4
        else: ep[i] = (P[a] + P[b]) / 2; bnd[i] = True
    # 꼭짓점 옮기기
    vf = [[] for _ in range(N)]; ve = [[] for _ in range(N)]
    for fi, (fv, _) in enumerate(F):
        for v in fv: vf[v].append(fi)
    for i, (a, b) in enumerate(ek): ve[a].append(i); ve[b].append(i)
    NP = P.copy()
    for v in range(N):
        if not vf[v]: continue
        be = [e for e in ve[v] if bnd[e]]
        if be:
            nb = [ek[e][0] if ek[e][1] == v else ek[e][1] for e in be]
            if len(nb) == 2: NP[v] = (6 * P[v] + P[nb[0]] + P[nb[1]]) / 8
        else:
            n = len(vf[v]); Q = fp[vf[v]].mean(0); R = np.mean([(P[ek[e][0]] + P[ek[e][1]]) / 2 for e in ve[v]], 0)
            NP[v] = (Q + 2 * R + (n - 3) * P[v]) / n
    P2 = np.vstack([NP, ep, fp]); W2 = np.vstack([W, ew, fw])
    UV2 = []; F2 = []
    uvk = {}
    def uvi(u):
        k = (round(float(u[0]), 5), round(float(u[1]), 5))
        if k not in uvk: uvk[k] = len(UV2); UV2.append(u)
        return uvk[k]
    for fi, (fv, ft) in enumerate(F):
        k = len(fv); cu = [UV[t] if t >= 0 else np.zeros(2) for t in ft]
        cuv = uvi(np.mean(cu, 0)); cidx = N + len(ek) + fi
        euv = [uvi((cu[i] + cu[(i + 1) % k]) / 2) for i in range(k)]; cnr = [uvi(cu[i]) for i in range(k)]
        eidx = [N + eid[tuple(sorted((fv[i], fv[(i + 1) % k])))] for i in range(k)]
        for i in range(k):
            F2.append(([fv[i], eidx[i], cidx, eidx[i - 1]], [cnr[i], euv[i], cuv, euv[i - 1]]))
    return P2, F2, np.array(UV2), W2

def drape(P, F, top, body=None, taper=.05):
    """셔츠 앞·옆판을 몸 굴곡에서 떼어 천처럼 떨어지게 함.
       (1) 가슴에서 아래로: 몸통 둘레 방향마다 가슴 높이의 반지름을 재서, 그 아래는 그보다 거의 줄지 않게(조금만 좁아지게) 밖으로 폄
           → 가슴이 튀어나오고 배가 들어가 보이던 몸에 달라붙은 모양 대신 가슴에서 배로 곧게 떨어짐
       (2) 오목한 곳(가슴 사이 골·가슴 아래 주름)은 이웃보다 낮으면 올려서 메움. 앞으로만 부풀고 안으로는 들어가지 않음"""
    nb = [set() for _ in range(len(P))]
    for fv, _ in F:
        for i in range(len(fv)): a, b = fv[i], fv[(i + 1) % len(fv)]; nb[a].add(b); nb[b].add(a)
    nb = [np.array(sorted(x)) for x in nb]
    bnd = np.array(sorted(boundary_verts(F)))
    zc = np.median(P[:, 2])
    # (0) 가슴 앞판의 둥근 근육 모양을 펴서 판판하게: 앞쪽(z) 값을 이웃 평균으로 여러 번 고르게(옆선·목·소매 쪽은 약하게)
    wc = np.clip((1.45 - np.abs(P[:, 0])) / .45, 0, 1) * np.clip((top + .1 - P[:, 1]) / .5, 0, 1) * np.clip((P[:, 1] - (top - 2.2)) / .5, 0, 1) * np.clip((P[:, 2] - zc) / .5, 0, 1)
    wc[bnd] = 0; z = P[:, 2].copy(); z0 = z.copy()
    # 몸을 뚫고 들어가지 않게: 처음 셔츠와 몸 사이 틈에서 4mm는 남김
    if body is not None:
        from scipy.spatial import cKDTree
        d0, _ = cKDTree(body).query(P); floor = z0 - np.clip(d0 - .04, 0, None)
    else: floor = z0
    for _ in range(120):
        avg = np.array([z[n].mean() if len(n) else z[i] for i, n in enumerate(nb)])
        z = np.maximum(z + .6 * wc * (avg - z), floor)
    P = P.copy(); P[:, 2] = z
    th = np.arctan2(P[:, 0], P[:, 2] - zc); r = np.hypot(P[:, 0], P[:, 2] - zc)
    yc = top - .8                                   # 가슴 높이(가장 앞으로 나온 곳 근처)
    band = (np.abs(P[:, 1] - yc) < .45) & (np.abs(P[:, 0]) < 1.75)
    bins = np.linspace(-np.pi, np.pi, 73); bi = np.clip(np.digitize(th, bins) - 1, 0, 71)
    rmax = np.zeros(72)
    for b in range(72):
        m = band & (bi == b)
        if m.any(): rmax[b] = r[m].max()
    # 빈 칸·튀는 값 정리: 둥글게 이웃 평균
    for _ in range(3): rmax = np.maximum(rmax, (np.roll(rmax, 1) + np.roll(rmax, -1)) / 2 * (rmax > 0))
    rmax = (np.roll(rmax, 1) + 2 * rmax + np.roll(rmax, -1)) / 4
    below = np.clip((yc - P[:, 1]) / .3, 0, 1)                       # 가슴 높이에서 아래로 서서히
    side = np.clip((np.radians(70) - np.abs(th)) / np.radians(30), 0, 1)   # 앞판만(옆구리·등은 몸 따라 허리가 들어가게, 통처럼 보이지 않게)
    torso = np.clip((1.95 - np.abs(P[:, 0])) / .25, 0, 1) * (P[:, 1] < top)  # 소매 제외
    w = below * side * torso
    want = rmax[bi] - taper * np.clip(yc - P[:, 1], 0, None)       # 아래로 갈수록 조금 좁아짐(남 1dm에 0.5cm, 여자는 더)
    grow = np.clip(want - r, 0, None) * w
    P = P.copy(); u = np.stack([np.sin(th), np.zeros_like(th), np.cos(th)], 1)
    P += u * grow[:, None]
    # 펴진 곳 매끄럽게(바뀐 곳 주변만)
    act = np.zeros(len(P)); act[grow > 1e-4] = 1
    for _ in range(4): act = np.maximum(act, np.array([act[n].max() if len(n) else 0 for n in nb]))
    act[bnd] = 0
    for _ in range(8):
        avg = np.array([P[n].mean(0) if len(n) else P[i] for i, n in enumerate(nb)])
        P += (avg - P) * (.5 * act)[:, None]
    # 오목한 곳 메우기(앞쪽 z만)
    wx = np.clip((1.75 - np.abs(P[:, 0])) / .5, 0, 1); wy = np.clip((top - P[:, 1]) / .6, 0, 1); wz = np.clip((P[:, 2] - zc) / .4, 0, 1)
    wf = wx * wy * wz; wf[bnd] = 0; z = P[:, 2].copy()
    for _ in range(60):
        avg = np.array([z[n].mean() if len(n) else z[i] for i, n in enumerate(nb)])
        z = np.where(avg > z, z + wf * (avg - z), z)
    P[:, 2] = z
    return P

def fit_waist(P, F, body, top, cap, short):
    """등·옆구리에서 셔츠가 몸에서 cap보다 멀리 뜨지 않게 당김(허리 굴곡이 보이게, 네모난 통처럼 보이지 않게).
       short<1이면 허리 아래 셔츠 길이를 그 비율로 줄임(몸통이 길어 보이지 않게)"""
    from scipy.spatial import cKDTree
    P = P.copy(); zc = np.median(P[:, 2]); bnd = np.array(sorted(boundary_verts(F)))
    ywaist = top - 2.6
    if short < 1:
        lo = P[:, 1] < ywaist; P[lo, 1] = ywaist - (ywaist - P[lo, 1]) * short
    th = np.arctan2(P[:, 0], P[:, 2] - zc); hem = P[:, 1].min()
    # 밑단 근처는 당기지 않음(밑단이 바지에 겹쳐 들쭉날쭉해 보이지 않게): 허리선에서 가장 세고 밑단 쪽으로 줄어듦
    w = np.clip((np.abs(th) - np.radians(45)) / np.radians(30), 0, 1) * np.clip((top - .9 - P[:, 1]) / .5, 0, 1) * (np.abs(P[:, 0]) < 2.0) * np.clip((P[:, 1] - hem - .35) / .6, 0, 1)
    t = cKDTree(body)
    for _ in range(2):
        d, k = t.query(P); g = P - body[k]
        over = np.clip(d - cap, 0, None) * w
        P -= g / (d[:, None] + 1e-9) * over[:, None]
    nb = [set() for _ in range(len(P))]
    for fv, _ in F:
        for i in range(len(fv)): a, b = fv[i], fv[(i + 1) % len(fv)]; nb[a].add(b); nb[b].add(a)
    nb = [np.array(sorted(x)) if x else np.array([i]) for i, x in enumerate(nb)]
    ws = w.copy(); ws[bnd] = 0
    for _ in range(6):
        avg = np.array([P[n].mean(0) for n in nb]); P += (avg - P) * (.5 * ws)[:, None]
    return P

def smooth_chest_weights(P, F, W, bones, top):
    """셔츠 앞판 뼈 가중치 정리(팔을 내릴 때 가슴에 둥근 불룩함·주름이 생기지 않게)
       (1) 몸통 앞쪽에 섞인 위팔 가중치는 쇄골로 옮김(팔을 내려도 가슴 천이 끌려 내려가지 않음)
       (2) 가슴 근육 뼈가 만든 얼룩진 가중치를 이웃끼리 고르게 퍼뜨림"""
    W = W.copy(); zc = np.median(P[:, 2])
    front = np.clip((1.6 - np.abs(P[:, 0])) / .7, 0, 1) * np.clip((P[:, 2] - zc + .3) / .4, 0, 1) * (P[:, 1] < top + .5)
    for side in ('L', 'R'):
        cl = bones.index('clavicle.' + side); sx = 1 if side == 'L' else -1
        arm = [i for i, b in enumerate(bones) if (b.startswith('upperarm') or b.startswith('shoulder01')) and b.endswith('.' + side)]
        m = front * (P[:, 0] * sx > -.2)
        for a in arm: mv = W[:, a] * m; W[:, a] -= mv; W[:, cl] += mv
    nb = [set() for _ in range(len(P))]
    for fv, _ in F:
        for i in range(len(fv)): a, b = fv[i], fv[(i + 1) % len(fv)]; nb[a].add(b); nb[b].add(a)
    nb = [np.array(sorted(x)) if x else np.array([i]) for i, x in enumerate(nb)]
    wt = front * np.clip((top + .2 - P[:, 1]) / .4, 0, 1)
    for _ in range(40):
        avg = np.array([W[n].mean(0) for n in nb])
        W += (.5 * wt)[:, None] * (avg - W)
    return W

def vnormals(P, F):
    n = np.zeros_like(P)
    for fv, _ in F:
        for i in range(1, len(fv) - 1):
            c = np.cross(P[fv[i]] - P[fv[0]], P[fv[i + 1]] - P[fv[0]]); n[fv[0]] += c; n[fv[i]] += c; n[fv[i + 1]] += c
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def boundary_verts(F):
    cnt = {}
    for fv, _ in F:
        for i in range(len(fv)): k = tuple(sorted((fv[i], fv[(i + 1) % len(fv)]))); cnt[k] = cnt.get(k, 0) + 1
    return set(v for k, c in cnt.items() if c == 1 for v in k)

# ---------- 만들기 ----------
def build(cfg):
    V0, VT0, F0, G0 = read_obj(os.path.join(MH, '3dobjs', 'base.obj'))
    V = V0.copy()
    for t, w in cfg['targets']: V += w * read_target(t, len(V))
    skel = json.load(open(os.path.join(MH, 'rigs', 'default.mhskel')))
    J = {k: V[v].mean(0) for k, v in skel['joints'].items()}
    if cfg.get('flatchest'):
        # 남자: 가슴 근육 굴곡을 펴서 보통 체형으로(셔츠가 이 몸을 따라 만들어지므로 셔츠도 함께 판판해짐). 셔츠에 가려지는 곳만
        top = J[skel['bones']['clavicle.L']['head']][1] - .4
        bf = [fv for (fv, _), g in zip(F0, G0) if g == 'body']
        nb = [set() for _ in range(len(V))]
        for fv in bf:
            for i in range(len(fv)): a, b = fv[i], fv[(i + 1) % len(fv)]; nb[a].add(b); nb[b].add(a)
        idx = np.array([i for i in range(13380) if nb[i]]); nbl = {i: np.array(sorted(nb[i])) for i in idx}
        B = V[idx]; zc = np.median(B[:, 2])
        wc = np.clip((1.45 - np.abs(B[:, 0])) / .45, 0, 1) * np.clip((top - .2 - B[:, 1]) / .5, 0, 1) * np.clip((B[:, 1] - (top - 2.2)) / .5, 0, 1) * np.clip((B[:, 2] - zc) / .5, 0, 1)
        for _ in range(150):
            avg = np.array([V[nbl[i], 2].mean() for i in idx])
            V[idx, 2] += .6 * wc * (avg - V[idx, 2])
    head = {b: J[d['head']] for b, d in skel['bones'].items()}; tail = {b: J[d['tail']] for b, d in skel['bones'].items()}
    W = json.load(open(os.path.join(MH, 'rigs', 'default_weights.mhw')))['weights']
    bones = list(skel['bones']); bi = {b: i for i, b in enumerate(bones)}
    Wm = np.zeros((len(V), len(bones)), np.float32)
    for b, lst in W.items():
        for v, w in lst: Wm[v, bi[b]] = w
    parts = []
    deleted = set()
    # 옷·머리카락
    knee = J[skel['bones']['lowerleg01.L']['head']][1]
    for name, kind, *opt in cfg['parts']:
        p = find(name, '.mhclo'); C = read_mhclo(p); d = os.path.dirname(p)
        # 'knee': 긴 바지를 무릎 위에서 잘라 반바지로(무릎 위 몸만 지움)
        cut = knee + .45 if opt and opt[0] == 'knee' else None
        if kind in ('shirt', 'shorts'): deleted |= set(v for v in C['delete'] if cut is None or V[v][1] > cut + .25)
        Vc, VTc, Fc, _ = read_obj(os.path.join(d, C['obj_file']))
        ref = np.array([r for r, _, _ in C['verts']]); wts = np.array([w for _, w, _ in C['verts']]); off = np.array([o for _, _, o in C['verts']])
        sc = np.ones(3)
        for ax, i in zip('xyz', range(3)):
            if ax in C['scale']: a, b, s = C['scale'][ax]; sc[i] = abs(V[a][i] - V[b][i]) / s
        P = (V[ref] * wts[..., None]).sum(1) + off * sc
        Wc = (Wm[ref] * wts[..., None]).sum(1)
        if kind == 'shoe':
            # 신발 목(양말 부분) 위쪽 4cm 안의 다리는 남김: 다 지우면 신발 목과 다리 사이로 바닥이 비쳐 파란 띠처럼 보였음
            deleted |= set(v for v in C['delete'] if V[v][1] < P[:, 1].max() - .4)
        if cut is not None:
            Fc = [(fv, ft) for fv, ft in Fc if min(P[v][1] for v in fv) > cut]
        mat = read_mhmat(os.path.join(d, C['material'])) if 'material' in C else {}
        tex = mat.get('diffuseTexture'); tex = os.path.join(d, os.path.basename(tex)) if tex else None
        if kind == 'eye':
            em = os.path.join(AS, 'makehuman_system_assets', 'eyes', 'materials', 'brown_eye.png'); tex = em
        if kind in ('shirt', 'shorts'):
            used = sorted(set(v for fv, _ in Fc for v in fv)); m = {v: i for i, v in enumerate(used)}
            P, Wc = P[used], Wc[used]; Fc = [([m[v] for v in fv], ft) for fv, ft in Fc]
            # 같은 자리에 겹친 꼭짓점(이음새)을 하나로 합쳐야 나눌 때 틈이 안 생김
            _, first, inv = np.unique(np.round(P, 4), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
            P, Wc = P[first], Wc[first]; Fc = [([int(inv[v]) for v in fv], ft) for fv, ft in Fc]
            Fc = [(fv, ft) for fv, ft in Fc if len(set(fv)) == len(fv)]
            # 따로 붙은 조각(밑단 띠·깃·단추)은 본판보다 4mm 바깥에 두고 가중치를 본판과 맞춤(겹친 곳이 깜빡이거나 뚫려 보이지 않게)
            from scipy.sparse import coo_matrix
            from scipy.sparse.csgraph import connected_components
            from scipy.spatial import cKDTree
            rr = [a for fv, _ in Fc for a in fv]; cc = [fv[(i + 1) % len(fv)] for fv, _ in Fc for i in range(len(fv))]
            ncomp, lab = connected_components(coo_matrix((np.ones(len(rr)), (rr, cc)), shape=(len(P), len(P))), directed=False)
            if ncomp > 1:
                main = np.bincount(lab).argmax(); Nn = vnormals(P, Fc); ctr_ = np.array([0, np.median(P[:, 1]), np.median(P[:, 2])])
                mi = np.where(lab == main)[0]; mt = cKDTree(P[mi])
                for cidx in range(ncomp):
                    if cidx == main: continue
                    vs = np.where(lab == cidx)[0]; nn = Nn[vs]
                    if np.mean(np.sum((P[vs] - ctr_) * [1, 0, 1] * nn, 1)) < 0: nn = -nn
                    _, kk = mt.query(P[vs], k=3)
                    # 조각 안의 이음매(띠의 두 끝)가 살짝 벌어져 있으면 붙임(등 가운데에 마름모 구멍처럼 보였음)
                    rm = {}
                    for a_, b_ in cKDTree(P[vs]).query_pairs(.012):
                        A_, B_ = vs[a_], vs[b_]
                        while A_ in rm: A_ = rm[A_]
                        while B_ in rm: B_ = rm[B_]
                        if A_ != B_: rm[max(A_, B_)] = min(A_, B_)
                    if rm:
                        def _r(v):
                            while v in rm: v = rm[v]
                            return v
                        Fc = [([_r(v) for v in fv], ft) for fv, ft in Fc]; Fc = [(fv, ft) for fv, ft in Fc if len(set(fv)) == len(fv)]
                    P[vs] += nn * .025; Wc[vs] = Wc[mi[kk]].mean(1)
                    # 밑단 띠: 위 가장자리를 조금 올려 본판 끝과 넉넉히 겹치게
                    if kind == 'shirt' and P[vs, 1].mean() < np.percentile(P[:, 1], 10):
                        yv = P[vs, 1]; med = np.median(yv); top_ = yv.max()
                        P[vs, 1] += .1 * np.clip((yv - med) / (top_ - med + 1e-9), 0, 1)
            P, Fc, VTc, Wc = subdivide(P, Fc, VTc, Wc)
            if kind == 'shirt' and cfg.get('drape'):
                top = J[skel['bones']['clavicle.L']['head']][1] - .4
                P = drape(P, Fc, top, V[:13380], cfg.get('taper', .05))
                if cfg.get('fit'): P = fit_waist(P, Fc, V[:13380], top, *cfg['fit'])
                Wc = smooth_chest_weights(P, Fc, Wc, bones, top)
        parts.append(dict(kind=kind, P=P, UV=VTc, F=Fc, W=Wc, tex=tex))
    # 겹치는 곳 정리(셔츠를 바지 위로 내어 입음):
    #  (1) 셔츠 밑단에 덮인 바지 허리는 셔츠 안쪽 1.5cm로 당기고, 그 부분의 뼈 가중치를 셔츠와 똑같이 맞춤
    #      → 어떤 자세에서도 둘이 함께 움직여 바지가 셔츠를 뚫고 나오지 않음
    #  (2) 셔츠·바지가 덮는 몸은 지움(가장자리 근처는 남김)
    from scipy.spatial import cKDTree
    sh = [p for p in parts if p['kind'] == 'shirt']; pa = [p for p in parts if p['kind'] == 'shorts']
    hidden = set()
    ang = lambda Q, c: np.arctan2(Q[:, 0] - c[0], Q[:, 2] - c[2])
    def outward(P, F):
        N = vnormals(P, F); c = np.array([0, 0, np.median(P[:, 2])])
        if np.mean(np.sum((P - c) * [1, 0, 1] * N, 1)) < 0: N = -N
        return N, c
    if sh and pa:
        S, A = sh[0], pa[0]; SP, AP = S['P'], A['P']
        SN, ctr = outward(SP, S['F']); sb = np.array(sorted(boundary_verts(S['F'])))
        hem = np.percentile(SP[:, 1], 2); ring = sb[SP[sb, 1] < hem + 1.6]
        dif = np.abs((ang(AP, ctr)[:, None] - ang(SP[ring], ctr)[None, :] + np.pi) % (2 * np.pi) - np.pi)
        yh = SP[ring, 1][np.argmin(dif, 1)]
        stree = cKDTree(SP); d, k = stree.query(AP, k=6)
        for i in range(len(AP)):
            u = np.clip((AP[i, 1] - (yh[i] + .03)) / .15, 0, 1)
            if u <= 0: continue
            q = SP[k[i]]; n = SN[k[i]].mean(0); n /= np.linalg.norm(n) + 1e-9
            depth = (AP[i] - q.mean(0)) @ n; lim = -.18 * u
            if depth > lim: AP[i] -= n * (depth - lim)
            A['W'][i] = (1 - u) * A['W'][i] + u * S['W'][k[i]].mean(0)
        # 셔츠에 완전히 덮인 바지 윗부분은 지움(보이지 않고, 남겨 두면 셔츠를 뚫고 나올 수 있음)
        A['F'] = [(fv, ft) for fv, ft in A['F'] if not all(AP[v, 1] > yh[v] + .35 for v in fv)]
        # 마지막 확인: 셔츠 밑단보다 위에서 셔츠 겉면에 3cm보다 가까운 바지 꼭짓점은 안으로 넣음
        d1, k1 = cKDTree(SP).query(AP); sd1 = np.sum((AP - SP[k1]) * SN[k1], 1)
        fx = np.where((sd1 > -.03) & (AP[:, 1] > yh + .05) & (d1 < .3))[0]
        AP[fx] -= SN[k1[fx]] * (sd1[fx] + .03)[:, None]
        # 허리 고리·단추 같은 작은 조각은 셔츠 밑단 근처까지 올라오면 지움(셔츠 등 가운데에 검은 점처럼 비쳤음)
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        rr = [a for fv, _ in A['F'] for a in fv]; cc = [fv[(i + 1) % len(fv)] for fv, _ in A['F'] for i in range(len(fv))]
        _, lab = connected_components(coo_matrix((np.ones(len(rr)), (rr, cc)), shape=(len(AP), len(AP))), directed=False)
        used_ = np.array(sorted(set(rr))); main_ = np.bincount(lab[used_]).argmax()
        A['F'] = [(fv, ft) for fv, ft in A['F'] if lab[fv[0]] == main_ or not any(AP[v, 1] > yh[v] - .3 for v in fv)]
        # 등 가운데 허리(벨트 고리·솔기가 몰린 곳)는 셔츠 밑단 위로는 지움
        A['F'] = [(fv, ft) for fv, ft in A['F'] if not any(AP[v, 1] > yh[v] + .2 and abs(AP[v, 0]) < .35 and AP[v, 2] < ctr[2] for v in fv)]
    top_ = J[skel['bones']['clavicle.L']['head']][1] - .4
    allc = [p for p in parts if p['kind'] in ('shirt', 'shorts')]
    if allc:
        inside = np.zeros(13380, bool)
        for C in allc:
            CP = C['P']; CN, _ = outward(CP, C['F']); cb = np.array(sorted(boundary_verts(C['F'])))
            # 조각끼리 맞붙은 이음매(소매·깃·밑단 띠 가장자리)는 '열린 가장자리'가 아님: 거기 밑의 몸은 지워도 됨(어깨에서 피부가 비쳤음)
            from scipy.sparse import coo_matrix as _coo
            from scipy.sparse.csgraph import connected_components as _cc
            rr = [a for fv, _ in C['F'] for a in fv]; cc_ = [fv[(i + 1) % len(fv)] for fv, _ in C['F'] for i in range(len(fv))]
            _, clab = _cc(_coo((np.ones(len(rr)), (rr, cc_)), shape=(len(CP), len(CP))), directed=False)
            dd, kk = cKDTree(CP).query(CP[cb], k=24)
            seam = np.array([any(clab[j] != clab[v] and d_ < .07 for d_, j in zip(dd[i], kk[i])) for i, v in enumerate(cb)])
            sv = cb[seam]; cb = cb[~seam]
            t = cKDTree(CP); d, k = t.query(V[:13380]); db, _ = cKDTree(CP[cb]).query(V[:13380])
            if C['kind'] == 'shirt' and cfg.get('drape'):
                # 셔츠 밑의 몸이 셔츠 밖으로 나오거나 3mm보다 가까우면 안쪽으로 넣음(보이지 않는 곳, 어깨·등 포함)
                zc_ = np.median(CP[:, 2]); sd = np.sum((V[:13380] - CP[k]) * CN[k], 1)
                neck_ = (V[:13380, 1] > top_ - .2) & (np.abs(V[:13380, 0]) < 1.2)   # 목둘레는 건드리지 않음(깃 밑 피부가 비치거나 구멍이 났음)
                fix = np.where((sd > -.03) & (d < .3) & (db > .15) & ~neck_)[0]   # 앞뿐 아니라 어깨·등도(자세를 잡으면 어깨에서 피부가 비쳤음)
                V[fix] -= CN[k[fix]] * (sd[fix] + .03)[:, None]
                d, k = t.query(V[:13380])
            ins = (np.sum((V[:13380] - CP[k]) * CN[k], 1) < 0) & (d < .4)
            inside |= ins & (db > (.42 if C['kind'] == 'shirt' else .7))
            sv = sv[np.abs(CP[sv, 0]) > 1.1]   # 소매 이음매만(깃 이음매 밑은 목이라 지우면 구멍이 남)
            if len(sv):
                # 이음매 바로 밑의 몸도 지움(자세를 잡으면 이음매가 살짝 벌어져 그 사이로 피부가 보였음)
                dsv, _ = cKDTree(CP[sv]).query(V[:13380]); inside |= (dsv < .22) & (d < .4)
            if C['kind'] == 'shirt' and cfg.get('drape'):
                # 셔츠 가중치를 고쳤으니 그 밑의 몸도 셔츠와 같이 움직이게(가슴 앞쪽, 가장자리에서 떨어진 곳) → 자세를 잡아도 몸이 셔츠를 뚫지 않음
                zc_ = np.median(CP[:, 2]); sel = np.where(ins & (db > .15) & ~neck_)[0]
                _, kk = t.query(V[sel], k=4); Wm[sel] = C['W'][kk].mean(1)
        hidden = set(np.where(inside)[0])
    # 몸: body 그룹만, 옷 밑 꼭짓점 지움
    keep_f = [(fv, ft) for (fv, ft), g in zip(F0, G0) if g == 'body' and not any(v in deleted for v in fv) and not all(v in hidden for v in fv)]
    sk = os.path.join(AS, 'makehuman_system_assets', 'skins', cfg['skin'])
    stex = [os.path.join(sk, f) for f in os.listdir(sk) if f.endswith('_diffuse.png') or (f.endswith('.png') and 'diffuse' in f)]
    parts.insert(0, dict(kind='skin', P=V, UV=VT0, F=keep_f, W=Wm, tex=stex[0] if stex else None))
    return parts, bones, head, tail, skel

# ---------- 면을 꼭짓점 하나에 UV 하나인 삼각형 배열로 ----------
def flatten(part):
    P, UV, F, W = part['P'], part['UV'], part['F'], part['W']
    key = {}; pos, uv, wt, idx = [], [], [], []
    for fv, ft in F:
        tri = []
        for v, t in zip(fv, ft):
            k = (v, t)
            if k not in key:
                key[k] = len(pos); pos.append(P[v]); uv.append(UV[t] if t >= 0 and len(UV) else [0, 0]); wt.append(W[v])
            tri.append(key[k])
        for i in range(1, len(tri) - 1): idx += [tri[0], tri[i], tri[i + 1]]
    return np.array(pos, np.float64), np.array(uv, np.float32), np.array(wt, np.float32), np.array(idx, np.uint32)


# ---------- UAL 뼈대 ----------
def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def mat2q(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; return np.array([(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, .25 * s])
    i = np.argmax(np.diag(R))
    if i == 0: s = np.sqrt(1 + R[0, 0] - R[1, 1] - R[2, 2]) * 2; return np.array([.25 * s, (R[0, 1] + R[1, 0]) / s, (R[0, 2] + R[2, 0]) / s, (R[2, 1] - R[1, 2]) / s])
    if i == 1: s = np.sqrt(1 + R[1, 1] - R[0, 0] - R[2, 2]) * 2; return np.array([(R[0, 1] + R[1, 0]) / s, .25 * s, (R[1, 2] + R[2, 1]) / s, (R[0, 2] - R[2, 0]) / s])
    s = np.sqrt(1 + R[2, 2] - R[0, 0] - R[1, 1]) * 2; return np.array([(R[0, 2] + R[2, 0]) / s, (R[1, 2] + R[2, 1]) / s, .25 * s, (R[1, 0] - R[0, 1]) / s])
def trs(n):
    M = np.eye(4)
    if n.matrix: return np.array(n.matrix).reshape(4, 4).T
    R = qmat(n.rotation) if n.rotation else np.eye(3); S = np.array(n.scale) if n.scale else np.ones(3)
    M[:3, :3] = R * S; M[:3, 3] = n.translation or [0, 0, 0]; return M
def rot_between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b
    if c < -.9999: return -np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)

def ual_skeleton(g):
    par = {}
    for i, n in enumerate(g.nodes):
        for c in n.children or []: par[c] = i
    world = {}
    def W(i):
        if i not in world: world[i] = (W(par[i]) if i in par else np.eye(4)) @ trs(g.nodes[i])
        return world[i]
    for j in g.skins[0].joints: W(j)
    return par, world

# MakeHuman 뼈 → UAL 뼈 (가중치 합치기)
def mh2ual(b):
    s = b.replace('.L', 'L').replace('.R', 'R'); side = 'L' if b.endswith('.L') else 'R' if b.endswith('.R') else ''
    if b in ('root',) or b.startswith('pelvis') or b == 'spine05': return 'hips'
    if b in ('spine04', 'spine03'): return 'spine.001'
    if b == 'spine02': return 'spine.002'
    if b == 'spine01' or b.startswith('breast'): return 'spine.003'
    if b.startswith('neck'): return 'neck'
    if b.startswith('clavicle'): return 'shoulder.' + side
    if b.startswith('shoulder01') or b.startswith('upperarm'): return 'upper_arm.' + side
    if b.startswith('lowerarm'): return 'forearm.' + side
    if b.startswith('wrist') or b.startswith('metacarpal'): return 'hand.' + side
    m = re.match(r'finger(\d)-(\d)\.', b)
    if m:
        f, k = int(m.group(1)), int(m.group(2))
        return ('thumb' if f == 1 else 'f_' + ['', '', 'index', 'middle', 'ring', 'pinky'][f]) + '.0%d.' % k + side
    if b.startswith('upperleg'): return 'thigh.' + side
    if b.startswith('lowerleg'): return 'shin.' + side
    if b.startswith('foot'): return 'foot.' + side
    if b.startswith('toe'): return 'toe.' + side
    return 'head'
# UAL 뼈 머리 위치를 가져올 MakeHuman 뼈(머리)
def ual_src(u):
    side = '.' + u[-1] if u[-2] == '.' else ''
    base = u[:-2] if side else u
    M = {'hips': ('root', 'head'), 'spine.001': ('spine04', 'head'), 'spine.002': ('spine02', 'head'), 'spine.003': ('spine01', 'head'), 'neck': ('neck01', 'head'), 'head': ('head', 'head'),
         'shoulder': ('clavicle', 'head'), 'upper_arm': ('upperarm01', 'head'), 'forearm': ('lowerarm01', 'head'), 'hand': ('wrist', 'head'),
         'thigh': ('upperleg01', 'head'), 'shin': ('lowerleg01', 'head'), 'foot': ('foot', 'head'), 'toe': ('foot', 'tail')}
    if base in M: b, e = M[base]; return (b + side, e)
    m = re.match(r'(thumb|f_index|f_middle|f_ring|f_pinky)\.0(\d)', base)
    f = {'thumb': 1, 'f_index': 2, 'f_middle': 3, 'f_ring': 4, 'f_pinky': 5}[m.group(1)]
    return ('finger%d-%s%s' % (f, m.group(2), side), 'head')

# ---------- 다시 묶기 ----------
def rebind(parts, head, tail, g):
    par, world = ual_skeleton(g)
    joints = g.skins[0].joints; jn = [g.nodes[j].name.replace('DEF-', '') for j in joints]; ji = {n: i for i, n in enumerate(jn)}
    UW = {jn[i]: world[j] for i, j in enumerate(joints)}
    # 크기·위치: 엉덩이 높이를 맞춤
    ymin = min(p['P'][:, 1].min() for p in parts if p['kind'] in ('skin', 'shoe'))
    s = UW['hips'][1, 3] / (head['root'][1] - ymin)
    tf = lambda x: (np.asarray(x) - [0, ymin, 0]) * s
    for p in parts: p['P'] = tf(p['P'])
    H = {b: tf(v) for b, v in head.items()}; Tl = {b: tf(v) for b, v in tail.items()}
    piv = {}
    for u in jn:
        if u == 'root': piv[u] = UW['root'][:3, 3].copy(); continue
        b, e = ual_src(u); piv[u] = (H if e == 'head' else Tl)[b]
    # UAL 그룹별 가중치
    bones = list(head)
    gidx = np.array([ji[mh2ual(b)] for b in bones])
    for p in parts:
        Wu = np.zeros((len(p['P']), len(jn)), np.float32)
        np.add.at(Wu.T, gidx, p['W'].T)
        sm = Wu.sum(1, keepdims=True); sm[sm == 0] = 1; p['Wu'] = Wu / sm
    # 자세 맞추기(MakeHuman A자세 → UAL T자세): 뼈마다 부모 변환을 받은 뒤 방향을 UAL 뼈 방향으로 돌림
    upar = {jn[i]: (g.nodes[par[j]].name.replace('DEF-', '') if par.get(j) in joints else None) for i, j in enumerate(joints)}
    kids = {u: [c for c in jn if upar[c] == u] for u in jn}
    def child_of(u):
        pref = {'hand': 'f_middle.01', 'spine.003': 'neck', 'hips': 'spine.001', 'foot': 'toe'}
        base = u[:-2] if u[-2] == '.' else u; side = u[-2:] if u[-2] == '.' else ''
        if base in pref: return pref[base] + side
        return kids[u][0] if len(kids[u]) == 1 else None
    R = {}; Pp = {}
    order = []; seen = set()
    def visit(u):
        if u in seen: return
        if upar[u]: visit(upar[u])
        seen.add(u); order.append(u)
    for u in jn: visit(u)
    for u in order:
        pu = upar[u]
        Rp = R[pu] if pu else np.eye(3)
        Pp[u] = (Rp @ (piv[u] - piv[pu]) + Pp[pu]) if pu else piv[u].copy()
        c = child_of(u)
        if c is None or u in ('hips', 'root') or u.startswith('spine') or u in ('neck', 'head'):
            R[u] = Rp; continue
        if u.startswith('toe'):
            R[u] = Rp; continue
        dmh = Rp @ (piv[c] - piv[u]); dua = UW[c][:3, 3] - UW[u][:3, 3]
        Ra = rot_between(dmh, dua)
        if u.startswith('hand'):
            sd = u[-2:]; a2 = Ra @ Rp @ (piv['f_pinky.01' + sd] - piv['f_index.01' + sd]); b2 = UW['f_pinky.01' + sd][:3, 3] - UW['f_index.01' + sd][:3, 3]
            ax = dua / np.linalg.norm(dua)
            a2 -= ax * (a2 @ ax); b2 -= ax * (b2 @ ax)
            Ra = rot_between(a2, b2) @ Ra
        R[u] = Ra @ Rp
    for p in parts:
        P = p['P']; out = np.zeros_like(P)
        for i, u in enumerate(jn):
            w = p['Wu'][:, i]
            if not w.any(): continue
            out += w[:, None] * ((P - piv[u]) @ R[u].T + Pp[u])
        p['P'] = out
    return Pp, jn, joints, par, world

def tex_bytes(path, size, kind, uvtri=None):
    im = Image.open(path); alpha = im.mode in ('RGBA', 'LA', 'P') and kind in ('hair', 'brow')
    im = im.convert('RGBA' if alpha else 'RGB'); im.thumbnail((size, size))
    if uvtri is not None:
        # 옷 UV가 쓰는 곳 밖(빈 곳)을 가장 가까운 옷 색으로 채움: 밑단·이음새에 검은 띠가 비치지 않게
        from PIL import ImageDraw
        from scipy.ndimage import distance_transform_edt, binary_dilation
        w, h = im.size; m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
        for t in uvtri: d.polygon([(u * w, (1 - v) * h) for u, v in t], fill=255)
        mask = binary_dilation(np.asarray(m) > 0, iterations=1)
        a = np.asarray(im).copy(); _, (iy, ix) = distance_transform_edt(~mask, return_indices=True)
        a = a[iy, ix]; im = Image.fromarray(a)
    if kind in ('shirt', 'shorts'):
        # 팀 색을 곱해서 쓰도록 밝은 회색조로(주름·끝단 무늬는 남김)
        gray = np.asarray(im.convert('L'), np.float32); gray = 255 * np.clip(.55 + .45 * gray / max(1, np.percentile(gray, 95)), 0, 1)
        im = Image.fromarray(gray.astype(np.uint8)).convert('RGB')
    b = io.BytesIO()
    if alpha: im.save(b, 'PNG'); return b.getvalue(), 'image/png', True
    im.save(b, 'JPEG', quality=85); return b.getvalue(), 'image/jpeg', False

def normals(P, idx):
    # 같은 위치 꼭짓점끼리 노멀을 합쳐 이음새가 보이지 않게
    key = np.round(P, 5); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    tri = idx.reshape(-1, 3); fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
    acc = np.zeros((inv.max() + 1, 3)); 
    for k in range(3): np.add.at(acc, inv[tri[:, k]], fn)
    n = acc[inv]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; return n.astype(np.float32)

def write_glb(parts, Pp, jn, joints, par, world, g, out, style):
    import pygltflib as G
    blob = bytearray(); views = []; accs = []
    def add(arr, target=None, comp=None, typ=None, minmax=False):
        arr = np.ascontiguousarray(arr)
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(arr.tobytes())
        views.append(G.BufferView(buffer=0, byteOffset=off, byteLength=arr.nbytes, target=target))
        a = G.Accessor(bufferView=len(views) - 1, componentType=comp, count=len(arr), type=typ)
        if minmax: a.min = arr.min(0).tolist(); a.max = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    F, U8, U16, U32 = 5126, 5121, 5123, 5125
    # 뼈: 회전은 그대로, 위치만 새로
    newW = {}
    for i, j in enumerate(joints):
        M = world[j].copy(); M[:3, 3] = Pp[jn[i]]; newW[j] = M
    nodes = [G.Node(**{k: v for k, v in n.to_dict().items() if k in ('name', 'children', 'translation', 'rotation', 'scale', 'matrix')}) for n in g.nodes]
    for j in joints:
        pw = newW.get(par.get(j)) if par.get(j) in newW else world[par[j]] if j in par else np.eye(4)
        L = np.linalg.inv(pw) @ newW[j]; nodes[j].translation = L[:3, 3].tolist()
    ibm = np.array([np.linalg.inv(newW[j]).T.ravel() for j in joints], np.float32)
    # 재질
    mats, images, textures, samplers = [], [], [], [G.Sampler(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)]
    size = {'skin': 1024, 'shirt': 512, 'shorts': 512, 'shoe': 512, 'hair': 512, 'brow': 256, 'eye': 128}
    prims = []
    for p in parts:
        P, UV, Wt, idx = flatten(p)
        # flatten은 p['W']를 쓰므로 UAL 가중치로 다시
        p2 = dict(p, W=p['Wu']); P, UV, Wt, idx = flatten(p2)
        N = normals(P, idx)
        top = np.argsort(-Wt, axis=1)[:, :4]; tw = np.take_along_axis(Wt, top, 1); tw /= tw.sum(1, keepdims=True) + 1e-9
        mat = G.Material(name=p['kind'], doubleSided=p['kind'] in ('hair', 'brow', 'shirt', 'shorts'))
        pbr = G.PbrMetallicRoughness(metallicFactor=0, roughnessFactor=.75 if p['kind'] != 'eye' else .3)
        if p['tex'] and style == 'real':
            data, mime, alpha = tex_bytes(p['tex'], size[p['kind']], p['kind'], UV[idx.reshape(-1, 3)] if p['kind'] in ('shirt', 'shorts', 'shoe') else None)
            while len(blob) % 4: blob.append(0)
            off = len(blob); blob.extend(data); views.append(G.BufferView(buffer=0, byteOffset=off, byteLength=len(data)))
            images.append(G.Image(bufferView=len(views) - 1, mimeType=mime)); textures.append(G.Texture(source=len(images) - 1, sampler=0))
            pbr.baseColorTexture = G.TextureInfo(index=len(textures) - 1)
            if alpha: mat.alphaMode = 'MASK'; mat.alphaCutoff = .4
        elif p['tex'] and p['kind'] in ('hair', 'brow', 'eye'):
            data, mime, alpha = tex_bytes(p['tex'], size[p['kind']], p['kind'])
            while len(blob) % 4: blob.append(0)
            off = len(blob); blob.extend(data); views.append(G.BufferView(buffer=0, byteOffset=off, byteLength=len(data)))
            images.append(G.Image(bufferView=len(views) - 1, mimeType=mime)); textures.append(G.Texture(source=len(images) - 1, sampler=0))
            pbr.baseColorTexture = G.TextureInfo(index=len(textures) - 1)
            if alpha: mat.alphaMode = 'MASK'; mat.alphaCutoff = .4
        mat.pbrMetallicRoughness = pbr; mats.append(mat)
        attrs = G.Attributes(POSITION=add(P.astype(np.float32), 34962, F, 'VEC3', True), NORMAL=add(N, 34962, F, 'VEC3'),
                             TEXCOORD_0=add(np.c_[UV[:, 0], 1 - UV[:, 1]].astype(np.float32), 34962, F, 'VEC2'),
                             JOINTS_0=add(top.astype(np.uint16), 34962, U16, 'VEC4'), WEIGHTS_0=add(tw.astype(np.float32), 34962, F, 'VEC4'))
        prims.append(G.Primitive(attributes=attrs, indices=add(idx.astype(np.uint16), 34963, U16, 'SCALAR') if len(P) < 65536 else add(idx, 34963, U32, 'SCALAR'), material=len(mats) - 1))
    skin_ibm = add(ibm, None, F, 'MAT4')
    # 동작: 엉덩이 말고는 위치·크기 트랙을 뺌(뼈 길이가 바뀌었으므로)
    hips = [j for j in joints if g.nodes[j].name == 'DEF-hips'][0]
    anims = []
    def copy_acc(i):
        a = g.accessors[i]; bv = g.bufferViews[a.bufferView]; data = g.binary_blob()
        nc = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a.type]; arr = np.frombuffer(data, np.float32, a.count * nc, bv.byteOffset + (a.byteOffset or 0)).reshape(a.count, nc)
        k = add(arr.copy(), None, F, a.type); accs[k].min = a.min; accs[k].max = a.max; return k
    for an in g.animations:
        ch, sm, cache = [], [], {}
        for c in an.channels:
            if c.target.path == 'scale' or (c.target.path == 'translation' and c.target.node != hips): continue
            s0 = an.samplers[c.sampler]
            if c.sampler not in cache:
                cache[c.sampler] = len(sm); sm.append(G.AnimationSampler(input=copy_acc(s0.input), output=copy_acc(s0.output), interpolation=s0.interpolation))
            ch.append(G.AnimationChannel(sampler=cache[c.sampler], target=G.AnimationChannelTarget(node=c.target.node, path=c.target.path)))
        anims.append(G.Animation(name=an.name, channels=ch, samplers=sm))
    mesh_node = [i for i, n in enumerate(g.nodes) if n.mesh is not None][0]
    nodes[mesh_node].mesh = 0; nodes[mesh_node].skin = 0
    out_g = G.GLTF2(asset=G.Asset(version='2.0', generator='mhbuild.py'), scene=0, scenes=[G.Scene(nodes=g.scenes[0].nodes)], nodes=nodes,
                    meshes=[G.Mesh(name='Player', primitives=prims)], skins=[G.Skin(joints=joints, inverseBindMatrices=skin_ibm, skeleton=g.skins[0].skeleton)],
                    animations=anims, materials=mats, images=images, textures=textures, samplers=samplers, accessors=accs, bufferViews=views,
                    buffers=[G.Buffer(byteLength=len(blob))])
    out_g.set_binary_blob(bytes(blob)); out_g.save_binary(out)
    print('saved', out, len(blob) // 1024, 'KB')

def main():
    name, out = sys.argv[1], sys.argv[2]; style = sys.argv[3] if len(sys.argv) > 3 else 'real'
    parts, bones, head, tail, skel = build(CONFIGS[name])
    g = GLTF2().load(UAL)
    Pp, jn, joints, par, world = rebind(parts, head, tail, g)
    write_glb(parts, Pp, jn, joints, par, world, g, out, style)

if __name__ == '__main__': main()
