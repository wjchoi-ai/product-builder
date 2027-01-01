/* 3D 선수: Quaternius Universal Animation Library(CC0)의 사람 모델과 동작을 씁니다.
   모델은 옷 구분이 없는 한 덩어리라서, 뼈 가중치로 부위를 나눠 피부·셔츠·반바지·양말·신발 색을 칠하고
   머리카락·모자·라켓은 직접 만들어 붙입니다.
   자세(POSE)는 몸 기준 방향으로 적습니다: +Z 앞, +Y 위, +X 왼쪽. 각 뼈를 그 방향으로 돌려 맞춥니다(뼈 축과 상관없음). */
import * as T from './three-lib.js';

const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);

/* 자세: 뼈 이름 → 몸 기준 방향. drop은 엉덩이를 낮추는 높이(m), rk는 라켓 방향 */
const B_ = { spine: ['spine001', 'neck'], thighL: ['thighL', 'shinL'], thighR: ['thighR', 'shinR'], shinL: ['shinL', 'footL'], shinR: ['shinR', 'footR'],
  footL: ['footL', 'toeL'], footR: ['footR', 'toeR'], uarmL: ['upper_armL', 'forearmL'], uarmR: ['upper_armR', 'forearmR'], farmL: ['forearmL', 'handL'], farmR: ['forearmR', 'handR'], head: ['neck', 'head'] };
const ORDER = ['spine', 'head', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'uarmL', 'uarmR', 'farmL', 'farmR'];
export const POSE = {
  stand: { drop: 0, rk: [-.3, .35, .9], spine: [0, 1, .06], head: [0, 1, .1], thighL: [.06, -1, .03], thighR: [-.06, -1, .03], shinL: [0, -1, -.04], shinR: [0, -1, -.04], footL: [.1, -.5, 1], footR: [-.1, -.5, 1],
    uarmL: [.12, -1, .2], farmL: [-.1, -.35, 1], uarmR: [-.15, -1, .15], farmR: [-.05, -.2, 1] },
  ready: { drop: .17, rk: [.05, .85, .55], spine: [0, .82, .55], head: [0, .9, .45], thighL: [.28, -.75, .62], thighR: [-.28, -.75, .62], shinL: [.05, -.95, -.3], shinR: [-.05, -.95, -.3], footL: [.15, -.3, 1], footR: [-.15, -.3, 1],
    uarmL: [.3, -.8, .5], farmL: [-.55, .05, .85], uarmR: [-.3, -.8, .5], farmR: [.45, .1, .9] },
  signal: { drop: .15, rk: [.05, .85, .55], spine: [0, .8, .6], head: [0, .9, .45], thighL: [.28, -.75, .6], thighR: [-.28, -.75, .6], shinL: [.05, -.95, -.3], shinR: [-.05, -.95, -.3], footL: [.15, -.3, 1], footR: [-.15, -.3, 1],
    uarmL: [.35, -.75, -.55], farmL: [-.95, -.1, -.15], uarmR: [-.3, -.8, .5], farmR: [.45, .1, .9] },
  // I 포메이션: 네트 앞에서 네트보다 낮게 웅크림
  low: { drop: .47, rk: [.05, .5, .85], spine: [0, .42, .9], head: [0, .55, .85], thighL: [.4, -.22, .9], thighR: [-.4, -.22, .9], shinL: [.05, -.78, -.62], shinR: [-.05, -.78, -.62], footL: [.15, -.35, 1], footR: [-.15, -.35, 1],
    uarmL: [.25, -.75, .6], farmL: [-.5, .1, .85], uarmR: [-.25, -.75, .6], farmR: [.4, .1, .9] },
  // 스매시 준비: 몸을 옆으로 돌리고 라켓은 어깨 높이, 왼손은 공 쪽으로
  turn: { drop: .14, turn: -1.15, rk: [-.15, .95, -.25], spine: [0, 1, -.04], head: [.35, .9, .35], thighL: [.3, -.88, .35], thighR: [-.3, -.88, -.1], shinL: [.05, -.96, -.25], shinR: [-.05, -.96, -.25], footL: [.25, -.3, 1], footR: [-.3, -.3, 1],
    uarmL: [.75, .55, .35], farmL: [.45, .85, .2], uarmR: [-.9, -.05, -.4], farmR: [-.05, .95, -.2] },
  volley: { drop: .2, turn: -.4, rk: [-.6, .55, .6], spine: [-.12, .82, .5], head: [-.05, .9, .45], thighL: [.2, -.65, .75], thighR: [-.35, -.85, .05], shinL: [0, -1, -.15], shinR: [-.05, -.85, -.5], footL: [.1, -.3, 1], footR: [-.4, -.2, 1],
    uarmL: [.6, -.45, .65], farmL: [.1, 0, 1], uarmR: [-.75, -.3, .6], farmR: [-.35, .25, .9] },
  fh: null,
  bh: { drop: .2, turn: .55, rk: [.55, .55, .55], spine: [.1, .84, .5], head: [-.1, .9, .45], thighL: [.3, -.85, .05], thighR: [.12, -.65, .75], shinL: [.05, -.85, -.5], shinR: [0, -1, -.15], footL: [.45, -.2, 1], footR: [.1, -.3, 1],
    uarmL: [.7, -.55, -.35], farmL: [.5, -.6, -.3], uarmR: [.3, -.55, .75], farmR: [.6, .2, .75] },
  block: { drop: .2, turn: .2, rk: [.3, .78, .55], spine: [0, .84, .5], head: [0, .9, .45], thighL: [.3, -.78, .55], thighR: [-.25, -.75, .62], shinL: [.05, -.95, -.3], shinR: [-.05, -.95, -.3], footL: [.15, -.3, 1], footR: [-.15, -.3, 1],
    uarmL: [.25, -.65, .7], farmL: [-.45, .3, .85], uarmR: [.02, -.6, .8], farmR: [.55, .4, .75] },
  // 그라운드 스트로크(베이스라인): 테이크백 → 임팩트 → 팔로스루. 포핸드는 오픈 스탠스, 백핸드는 양손에 오른발을 내딛는 자세
  fhgBack: { drop: .2, turn: -.9, rk: [-.5, .5, -.7], spine: [-.05, .9, .35], head: [0, .9, .45], thighL: [.3, -.8, .4], thighR: [-.35, -.8, -.1], shinL: [.05, -.95, -.25], shinR: [-.05, -.95, -.25], footL: [.2, -.3, 1], footR: [-.3, -.3, 1],
    uarmL: [.3, -.2, .9], farmL: [-.3, 0, .95], uarmR: [-.85, -.2, -.45], farmR: [-.4, .3, -.85] },
  fhg: { drop: .22, turn: -.1, rk: [-.95, .12, .3], spine: [0, .88, .4], head: [0, .9, .45], thighL: [.3, -.8, .4], thighR: [-.35, -.8, -.1], shinL: [.05, -.95, -.25], shinR: [-.05, -.95, -.25], footL: [.2, -.3, 1], footR: [-.3, -.3, 1],
    uarmL: [.6, -.6, .4], farmL: [.2, -.5, .8], uarmR: [-.75, -.55, .35], farmR: [-.35, -.25, .9] },
  fhgFollow: { drop: .18, turn: .75, rk: [.4, .5, -.75], spine: [0, .9, .3], head: [0, .9, .45], thighL: [.3, -.8, .4], thighR: [-.35, -.8, -.1], shinL: [.05, -.95, -.25], shinR: [-.05, -.95, -.25], footL: [.2, -.3, 1], footR: [-.3, -.3, 1],
    uarmL: [.5, -.8, -.2], farmL: [.3, -.6, .6], uarmR: [.6, .4, .6], farmR: [.6, .6, -.5] },
  bhgBack: { drop: .2, turn: 1.0, rk: [.5, .5, -.7], spine: [.05, .9, .35], head: [0, .9, .45], thighL: [.35, -.85, -.1], thighR: [.1, -.75, .6], shinL: [.05, -.95, -.3], shinR: [0, -.95, -.25], footL: [.4, -.3, 1], footR: [.1, -.3, 1],
    uarmL: [.6, -.6, -.4], farmL: [.3, .3, -.8], uarmR: [.4, -.5, .3], farmR: [.7, .1, -.5] },
  bhg: { drop: .22, turn: .25, rk: [.95, .12, .3], spine: [0, .88, .4], head: [0, .9, .45], thighL: [.35, -.85, -.1], thighR: [.1, -.75, .6], shinL: [.05, -.95, -.3], shinR: [0, -.95, -.25], footL: [.4, -.3, 1], footR: [.1, -.3, 1],
    uarmL: [.4, -.75, .45], farmL: [.6, -.2, .75], uarmR: [.35, -.6, .7], farmR: [.7, -.2, .65] },
  bhgFollow: { drop: .18, turn: -.55, rk: [-.4, .55, -.7], spine: [0, .9, .3], head: [0, .9, .45], thighL: [.35, -.85, -.1], thighR: [.1, -.75, .6], shinL: [.05, -.95, -.3], shinR: [0, -.95, -.25], footL: [.4, -.3, 1], footR: [.1, -.3, 1],
    uarmL: [-.2, .3, .9], farmL: [-.6, .5, -.4], uarmR: [-.4, .5, .7], farmR: [-.6, .6, -.3] },
  trophy: { drop: .1, rk: [-.3, .55, -.75], spine: [0, 1, -.18], head: [0, .9, .35], thighL: [.12, -.95, .25], thighR: [-.12, -.95, .2], shinL: [0, -1, -.3], shinR: [0, -1, -.3], footL: [.1, -.3, 1], footR: [-.1, -.3, 1],
    uarmL: [.15, .95, .3], farmL: [0, 1, .15], uarmR: [-.9, .3, -.35], farmR: [.1, .9, -.4] },
  contact: { drop: -.04, rk: [-.1, 1, .35], spine: [0, 1, .1], head: [0, .85, .5], thighL: [.06, -1, .05], thighR: [-.06, -1, -.05], shinL: [0, -1, 0], shinR: [0, -1, -.1], footL: [0, -.8, 1], footR: [0, -.8, 1],
    uarmL: [.35, -.6, .7], farmL: [-.35, -.2, .9], uarmR: [-.2, .95, .15], farmR: [-.05, 1, .25] },
  follow: { drop: .12, rk: [.65, -.55, .45], spine: [.15, .82, .5], head: [0, .9, .45], thighL: [.15, -.85, .45], thighR: [-.15, -.75, -.55], shinL: [0, -1, -.2], shinR: [0, -.55, -.85], footL: [.1, -.3, 1], footR: [-.1, -.9, .3],
    uarmL: [.45, -.8, .2], farmL: [0, -.5, .85], uarmR: [.45, -.55, .7], farmR: [.9, -.3, .3] },
};
POSE.fh = POSE.volley;
export const mixPose = (a, b, u) => {
  const o = { drop: lerp(a.drop, b.drop, u), turn: lerp(a.turn || 0, b.turn || 0, u) };
  for (const k of ['rk', ...ORDER]) o[k] = [0, 1, 2].map(i => lerp(a[k][i], b[k][i], u));
  return o;
};

/* 색: 부위별 */
const SKIN = [0xf0c49c, 0xc98f62, 0xe5b48a, 0x8d5a3b];
function paint(mesh, bones, look, H) {
  const g = mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position, n = pos.count;
  const names = mesh.skeleton.bones.map(b => b.name), col = new Float32Array(n * 3), c = new T.Color(), v = new T.Vector3();
  const wm = mesh.matrixWorld, shL = bones.upper_armL.getWorldPosition(new T.Vector3()), shR = bones.upper_armR.getWorldPosition(new T.Vector3());
  const hb = new T.Box3();
  for (let i = 0; i < n; i++) {
    let best = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
    const nm = names[best] || '', h = v.fromBufferAttribute(pos, i).applyMatrix4(wm).y / H;
    if (/head/.test(nm)) hb.expandByPoint(v);
    let col_ = look.skin;
    if (/foot|toe/.test(nm) || h < .055) col_ = look.shoe;
    else if (h < .14) col_ = look.sock;
    else if (/hips/.test(nm) || (/thigh/.test(nm) && h > .4)) col_ = look.shorts;
    else if (/spine|shoulder/.test(nm)) col_ = look.shirt;
    else if (/upper_arm/.test(nm)) col_ = Math.min(v.distanceTo(shL), v.distanceTo(shR)) < .15 * H / 1.8 ? look.shirt : look.skin;
    c.set(col_).toArray(col, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  return hb;
}

/* 라켓: 손잡이가 +Y */
function racket(frame) {
  const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: 0x1d2330, roughness: .5 });
  const fm = new T.MeshStandardMaterial({ color: frame, roughness: .35, metalness: .25 });
  const handle = new T.Mesh(new T.CylinderGeometry(.017, .019, .2, 10), dark); handle.position.y = .06; g.add(handle);
  for (const s of [-1, 1]) { const th = new T.Mesh(new T.CylinderGeometry(.008, .009, .16, 6), fm); th.position.set(s * .03, .23, 0); th.rotation.z = -s * .22; g.add(th); }
  const head = new T.Mesh(new T.TorusGeometry(.12, .012, 8, 36), fm); head.scale.set(.82, 1.1, 1); head.position.y = .42; g.add(head);
  const str = new T.Mesh(new T.CircleGeometry(.118, 28), new T.MeshStandardMaterial({ color: 0xf1f5f9, transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false }));
  str.scale.copy(head.scale); str.position.copy(head.position); g.add(str);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

const _v1 = new T.Vector3(), _v2 = new T.Vector3(), _t = new T.Vector3(), _q = new T.Quaternion(), _qw = new T.Quaternion(), _qp = new T.Quaternion(), _d = new T.Quaternion(), _up = new T.Vector3(0, 1, 0), _m = new T.Matrix4();

export function makePlayer(gltf, team, look) {
  const holder = new T.Group(), model = T.cloneSkinned(gltf.scene);
  holder.add(model);
  const bones = {};
  model.traverse(n => { if (n.isBone) bones[n.name.replace(/^DEF-?/, '').replace(/[.\-]/g, '')] = n; });
  // 키와 앞 방향 맞추기
  model.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(model), H = box.max.y - box.min.y, k = 1.8 / H;
  const toe = bones.toeL.getWorldPosition(new T.Vector3()), heel = bones.footL.getWorldPosition(new T.Vector3());
  model.rotation.y = toe.z < heel.z ? Math.PI : 0;
  model.scale.setScalar(k); model.position.y = -box.min.y * k;
  holder.updateMatrixWorld(true);
  // 옷을 입은 모델(MakeHuman으로 만든 것, 재질 이름이 skin/shirt/shorts/shoe/hair…)은 재질 색만 팀에 맞춥니다
  let dressed = false; model.traverse(n => { if (n.isMesh && n.material && n.material.name === 'skin') dressed = true; });
  const hb = new T.Box3();
  if (dressed) {
    const tint = { shirt: look.shirt, shorts: look.shorts, shoe: look.shoe, hair: look.hair };
    const toonCol = { skin: look.skin, shirt: look.shirt, shorts: look.shorts, shoe: look.shoe, hair: look.hair, brow: look.hair, eye: 0x2a1c12 };
    const grad = look.toon ? (() => { const d = new Uint8Array([90, 170, 255]); const t = new T.DataTexture(d, 3, 1, T.RedFormat); t.needsUpdate = true; t.minFilter = t.magFilter = T.NearestFilter; return t; })() : null;
    model.traverse(n => {
      if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true;
      const m0 = n.material, k = m0.name;
      if (look.toon) {
        const keepMap = k === 'eye' || k === 'brow' || k === 'hair';
        n.material = new T.MeshToonMaterial({ color: toonCol[k] ?? 0xffffff, gradientMap: grad, map: keepMap ? m0.map : null, alphaTest: m0.alphaTest, transparent: false, side: m0.side });
        if (keepMap && k !== 'eye') n.material.color.set(toonCol[k]);
      } else { n.material = m0.clone(); if (tint[k] != null) n.material.color.set(k === 'hair' ? 0xffffff : tint[k]); n.material.roughness = k === 'skin' ? .6 : .8; }
    });
  } else {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
  model.traverse(n => { if (n.isSkinnedMesh) { n.geometry = n.geometry.clone(); hb.union(paint(n, bones, look, 1.8)); n.material = mat; n.castShadow = true; n.receiveShadow = true; } });
  }
  // 머리카락(+모자): 머리 뼈에 붙임. 머리 크기는 머리 뼈 근처 꼭짓점에서 잽니다
  if (!dressed) {
  const head = bones.head, hc = hb.getCenter(new T.Vector3()), hsz = hb.getSize(new T.Vector3());
  const R = Math.max(hsz.x, hsz.z) / 2 * 1.06, top = hb.max.y;
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; holder.add(m); head.attach(m); };
  // 머리카락: 정수리를 덮는 반구, 뒤통수는 조금 더 내려옴
  const hairMat = new T.MeshStandardMaterial({ color: look.hair, roughness: .85 });
  const hair = new T.Mesh(new T.SphereGeometry(R, 24, 14, 0, Math.PI * 2, 0, Math.PI * .52), hairMat);
  const Hh = top - hc.y, hy = hc.y + Hh * .15;
  hair.scale.set(1, (top - hy + .012) / R, 1.04); hair.rotation.x = -.42;
  add(hair, hc.x, hy, hc.z - .012);
  if (look.cap) {
    const cm = new T.MeshStandardMaterial({ color: look.cap, roughness: .7 });
    const cap = new T.Mesh(new T.SphereGeometry(R * 1.04, 24, 12, 0, Math.PI * 2, 0, Math.PI * .42), cm);
    cap.scale.set(1, (top - hy + .025) / R, 1.04); cap.rotation.x = -.3; add(cap, hc.x, hy + Hh * .12, hc.z - .01);
    const bill = new T.Mesh(new T.CylinderGeometry(R * .85, R * .85, .012, 20, 1, false, -Math.PI * .5, Math.PI), cm);
    bill.scale.set(1, 1, 1.1); bill.rotation.x = .12; add(bill, hc.x, hc.y + Hh * .42, hc.z + R * .6);
  } else if (look.band) {
    const band = new T.Mesh(new T.CylinderGeometry(R * 1.02, R * 1.02, .03, 24, 1, true), new T.MeshStandardMaterial({ color: look.band, roughness: .7, side: T.DoubleSide }));
    band.rotation.x = -.3; add(band, hc.x, hc.y + Hh * .5, hc.z - .01);
  }
  }
  // 라켓
  const r = racket(look.frame || 0xf2f4f8); bones.handR.add(r);
  const hs = bones.handR.getWorldScale(new T.Vector3()).x; r.scale.setScalar(1 / hs); r.position.set(0, .085 / hs, .01 / hs);
  // 오른손 쥐기: 손가락을 굽힘
  for (const [nm, b] of Object.entries(bones)) if (/^f_.*R$/.test(nm)) b.rotateX(1.0); else if (/^thumb0[23]R$/.test(nm)) b.rotateX(.4);
  const fingerRest = Object.entries(bones).filter(([nm]) => /^(f_|thumb).*R$/.test(nm)).map(([, b]) => [b, b.quaternion.clone()]);

  const mixer = new T.AnimationMixer(model), clip = n => gltf.animations.find(a => a.name === n);
  const acts = { idle: mixer.clipAction(clip('Idle_Loop')), walk: mixer.clipAction(clip('Walk_Loop')), run: mixer.clipAction(clip('Jog_Fwd_Loop')) };
  Object.values(acts).forEach(a => { a.play(); a.setEffectiveWeight(0); });
  acts.idle.setEffectiveWeight(1);

  const P = { holder, model, bones, mixer, acts, racket: r, k };
  P.pose = (pose, w) => {
    holder.updateMatrixWorld(true);
    if (w > .001) {
      holder.getWorldQuaternion(_qw);
      const hq = _qw.clone();
      model.position.y = -box.min.y * k - pose.drop * w;
      model.updateMatrixWorld(true);
      for (const key of ORDER) {
        const [a, c] = B_[key], b = bones[a], ch = bones[c]; if (!b || !ch) continue;
        b.getWorldPosition(_v1); ch.getWorldPosition(_v2);
        _v2.sub(_v1).normalize(); _t.set(...pose[key]).normalize().applyQuaternion(hq);
        _d.setFromUnitVectors(_v2, _t);
        b.getWorldQuaternion(_q); _q.premultiply(_d);
        b.parent.getWorldQuaternion(_qp); _q.premultiply(_qp.invert());
        b.quaternion.slerp(_q, w);
        if (key === 'spine' && pose.turn) { b.updateMatrixWorld(true); _d.setFromAxisAngle(_t.set(0, 1, 0).applyQuaternion(hq), pose.turn * w); b.getWorldQuaternion(_q); _q.premultiply(_d); b.parent.getWorldQuaternion(_qp); b.quaternion.copy(_q.premultiply(_qp.invert())); }
        b.updateMatrixWorld(true);
      }
    } else model.position.y = -box.min.y * k;
    // 손가락은 늘 쥔 채로
    for (const [b, q] of fingerRest) b.quaternion.copy(q);
    // 라켓 방향(몸 기준)
    holder.updateMatrixWorld(true);
    holder.getWorldQuaternion(_qw);
    { const Y = _t.set(...pose.rk).normalize(), Z = _v1.set(0, 0, 1).addScaledVector(Y, -Y.z).normalize(), X = _v2.crossVectors(Y, Z);
      _q.setFromRotationMatrix(_m.makeBasis(X, Y, Z)).premultiply(_qw); }
    bones.handR.getWorldQuaternion(_qp);
    r.quaternion.copy(_qp.invert().multiply(_q));
  };
  P.head = () => r.children[3].getWorldPosition(new T.Vector3());
  return P;
}
export const LOOKS = {
  us: [{ shirt: 0xff6a3d, shorts: 0x1d2742, sock: 0xffffff, shoe: 0xf4f4f4, skin: SKIN[0], hair: 0x2a1c12, cap: 0xffffff },
    { shirt: 0xff6a3d, shorts: 0x1d2742, sock: 0xffffff, shoe: 0xf4f4f4, skin: SKIN[2], hair: 0x1a1410, band: 0xffffff }],
  op: [{ shirt: 0x9b6cff, shorts: 0xf2f2f5, sock: 0xffffff, shoe: 0x30303a, skin: SKIN[1], hair: 0x16100c, cap: 0x2a1f4a },
    { shirt: 0x9b6cff, shorts: 0xf2f2f5, sock: 0xffffff, shoe: 0x30303a, skin: SKIN[3], hair: 0x0e0a08, band: 0x2a1f4a }],
};
export { ease };
