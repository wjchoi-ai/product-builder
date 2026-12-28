/* 레슨의 '그림으로 보기' 장면(2D 데이터)을 3D 영상 대본으로 바꿉니다.
   - 선수: 이동 화살표(mu/mo)가 끝나는 선수는 화살표 시작점에서 출발해 달려갑니다.
   - 공: shot/lob 화살표. 끝이 다른 화살표의 시작과 이어지면 한 랠리로 잇고, 아니면 차례로 보여 줍니다.
   - 치는 사람: 화살표 시작점에서 가장 가까운 선수. 오른손잡이 기준으로 공이 오는 쪽에 따라
     포핸드(volley)·백핸드(bh)·몸 앞 블록(block)을 고르고, 공이 라켓 머리에 닿게 공 길을 맞춥니다.
   - 영역(z)·다각형(g)은 바닥 색칠, 설명 상자(n)는 자막 아래 말풍선, 그림 설명(c)은 자막이 됩니다. */
const NET = 11.885;
// 라켓 머리 위치(몸 기준: x 왼쪽, h 높이, z 앞). player.js 자세에서 잰 값
export const RK = { volley: [-.72, 1.44, .66], bh: [.52, 1.4, .73], block: [.22, 1.53, .71], fhg: [-.8, 1.03, .5], bhg: [.63, 1.04, .53], serve: [-.2, 2.4, .11], smash: [-.2, 2.4, .11] };
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function racketAt(pl, kind) {
  const [bx, h, bz] = RK[kind], us = pl.team === 'us';
  return [pl.x + (us ? -bx : bx), pl.y + (us ? -bz : bz), h];
}
// 공(반지름 .035)이 네트를 넘는 구간이면 네트 위 .2m 이상 지나가게 볼록함(arc)을 키웁니다. 공 높이: h1→h2 직선 + 4·arc·u(1-u)
const netH = x => .914 + .156 * Math.min(1, Math.abs(x - 5.485) / 5.485);
export function clearNet(sg) {
  const [x1, y1, h1, x2, y2, h2] = sg;
  if ((y1 - NET) * (y2 - NET) >= 0) return sg;
  const u = (NET - y1) / (y2 - y1), need = netH(x1 + (x2 - x1) * u) + .235 - (h1 + (h2 - h1) * u);
  sg[7] = Math.max(sg[7], need / (4 * u * (1 - u)));
  return sg;
}
const nearNet = pl => Math.abs(pl.y - NET) < 6;
function sideKind(pl, from, lob) {
  // from: 공이 그 선수 앞을 지나는 점. 오른손잡이: 우리 팀은 +x가 오른쪽, 상대 팀은 -x가 오른쪽
  // 네트 근처는 발리(포핸드 volley·백핸드 bh·몸 앞 block), 로브가 오면 스매시, 뒤쪽은 그라운드 스트로크(fhg·bhg)
  const lat = (from[0] - pl.x) * (pl.team === 'us' ? 1 : -1);
  if (nearNet(pl)) { if (lob) return 'smash'; return lat > .35 ? 'volley' : lat < -.35 ? 'bh' : 'block'; }
  return lat < -.35 ? 'bhg' : 'fhg';
}
// 영상 자막에서는 출처 괄호(LTA, ITF, 일반적인 코칭 등)를 뺍니다. 말로 읽기 어렵고 화면을 가립니다(레슨 본문에는 그대로 있음)
const CITE = /\s*\((?=[^()]*(?:LTA|ITF|USTA|Tennis Australia|TENNIS\.com|Tennis Tribe|일반적인 코칭|레슨 \d+|테니스 규칙))[^()]*\)/g;
const sentences = c => String(c).replace(/\n/g, ' ').replace(CITE, '').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
// 역할 이름만 적힌 구역 이름표는 '○○가 맡는 곳'으로(혼자 떠 있으면 선수 이름표처럼 보였음)
const ROLE = /^(서버|전위|후위|리시버|파트너|나)$/;

export function fromLesson(L, no) {
  const cast = {}, order = [];
  for (const f of L.frames) for (const q of f.s.p || []) { const key = q[1] + ':' + q[0]; if (!cast[key]) { cast[key] = [q[1], q[2], q[3], q[4]]; order.push(key); } }
  const scenes = L.frames.map((f, k) => frameScene(L, f, k, no, cast));
  return { title: L.title, voice: L.id, cast, scenes };   // 설명 음성: voice/<레슨 id>/
}

/* 카메라 맞춤: 우리 코트 뒤 위에서, 주어진 점(발·머리)이 제목 아래와 버튼 위 사이에 다 들어오는
   가장 가까운 거리를 찾습니다. 화면은 세로 휴대폰(가로/세로 약 0.47, 세로 시야 50도)으로 가정합니다. */
export function fitCam(pts, cx, overview) {
  const VT = Math.tan(25 * Math.PI / 180), HT = VT * .47, TOP = .42, BOT = -.8, SIDE = .76;  // SIDE: 선수 몸·라켓 폭과, 장면 끝에 카메라가 조금 다가가고 옆으로 흘러도 선수가 화면 밖으로 잘리지 않게 여유
  // 멀리 있는 상대 선수는 머리까지 자막 상자 아래(FAR)에 들어와야 함(가리지 않게)
  const FAR = .3;
  const P3 = []; for (const [x, y, far] of pts) { if (far) P3.push([x, y, 0, FAR], [x, y, 1.8, FAR]); else P3.push([x, y, 0, TOP], [x, y, 1.85, TOP]); }
  const ys = pts.map(p => p[1]), ymid = (Math.min(...ys) + Math.max(...ys)) / 2;
  let best = null;
  // 기본 각도에서 안 맞으면(멀리 있는 상대가 자막에 가리는 등) 조금씩 더 위에서 내려다봄
  for (let ed = (overview ? 40 : 33); ed <= 62 && !best; ed += 4) { const e = ed * Math.PI / 180;
  for (let D = 8; D <= 44 && !best; D += .5) for (let sh = -4; sh <= 4 && !best; sh += .5) {
    const L = [cx, ymid + sh, 0], c = [cx, L[1] + D * Math.cos(e), D * Math.sin(e)];
    // 앞(f), 오른쪽(r), 위(u). 코트 좌표: x 오른쪽, y 우리 쪽(카메라 쪽), z 위
    const f = [L[0] - c[0], L[1] - c[1], L[2] - c[2]], fl = Math.hypot(...f); f.forEach((v, i) => f[i] = v / fl);
    const r = [-f[1], f[0], 0], rl = Math.hypot(...r); r.forEach((v, i) => r[i] = v / rl);
    // 화면 오른쪽이 코트 +x가 되도록(카메라가 +y 쪽에서 -y를 봄)
    if (r[0] < 0) r.forEach((v, i) => r[i] = -v);
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    if (u[2] < 0) u.forEach((v, i) => u[i] = -v);
    const ok = P3.every(([x, y, z, top]) => { const d = [x - c[0], y - c[1], z - c[2]], zz = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; if (zz < 1) return false;
      const sx = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / zz / HT, sy = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / zz / VT;
      return Math.abs(sx) < SIDE && sy < top && sy > BOT; });
    if (ok) best = { c, L };
  } }
  if (!best) { console.warn('fitCam: no fit'); const e = 40 * Math.PI / 180, D = 30, L = [cx, ymid, 0]; best = { c: [cx, ymid + D * Math.cos(e), D * Math.sin(e)], L }; }
  return best;
}

function frameScene(L, f, k, no, cast) {
  // s.v: 영상에서만 다르게 할 것. a: 화살표 대신 쓸 것(그림은 그대로), pose: { 선수 id: 자세 이름 또는 [자세 이름, 끝나는 초] }
  const v = f.s.v || {}, s = v.a ? Object.assign({}, f.s, { a: v.a, b: undefined }) : f.s, P = {};
  // 같은 id라도 대형에 따라 팀이 다를 수 있어서(SERVE의 R은 상대, RETURN의 R은 우리) 팀:id로 구분
  for (const q of s.p || []) { const key = q[1] + ':' + q[0]; P[key] = { id: key, team: q[1], x: q[2], y: q[3], me: q[5] === 'me', role: q[4], server: /서버/.test(q[4] || '') }; }
  const sc = { set: {}, moves: [], swings: [], balls: [], zones: [], arrows: [], rings: [], labels: [], poses: {}, hide: Object.keys(cast).filter(id => !P[id]) };
  // 1) 이동: 화살표 끝 근처의 선수는 시작점에서 출발
  let moveEnd = 0; const arrive = {}, labeled = new Set();
  for (const a of (s.a || []).filter(a => a[4] === 'mu' || a[4] === 'mo')) {
    const end = [a[2], a[3]];
    let who = null, best = .9;
    for (const pl of Object.values(P)) { const d = d2(end, [pl.x, pl.y]); if (d < best) { best = d; who = pl; } }
    if (!who) {
      // 그림에 따라서는 선수가 출발점에 서 있고 화살표가 갈 곳을 가리킵니다
      best = .9; for (const pl of Object.values(P)) { const d = d2([a[0], a[1]], [pl.x, pl.y]); if (d < best) { best = d; who = pl; } }
      if (!who) continue;
      who.x = a[2]; who.y = a[3];
    }
    const dist = d2([a[0], a[1]], [who.x, who.y]), dur = clamp(dist / 4.2, .5, 1.6);
    sc.set[who.id] = [a[0], a[1]];
    sc.moves.push([who.id, .7, dur, who.x, who.y, dist > 1.6 ? 'run' : undefined]);
    moveEnd = Math.max(moveEnd, .7 + dur); arrive[who.id] = .7 + dur;
    if (who.team === 'us') sc.arrows.push({ from: [a[0], a[1]], to: [a[2], a[3]], color: 'us', t0: .3, t1: 99 });
    // 움직이는 선수 머리 위에 역할 이름(화살표가 누구 움직임인지 보이게)
    const role = who.role;
    if (role && !who.me && !labeled.has(who.id)) { labeled.add(who.id); sc.labels.push({ at: who.id, text: String(role).replace(/\n/g, ' '), kind: (who.team === 'op' ? 'op' : 'us') + ' small', t0: .3 }); }
  }
  for (const pl of Object.values(P)) if (!sc.set[pl.id]) sc.set[pl.id] = [pl.x, pl.y];
  // 2) 공: 이어지는 화살표끼리 묶기
  const shots = (s.a || []).filter(a => a[4] === 'shot' || a[4] === 'lob').map(a => ({ a: [a[0], a[1]], b: [a[2], a[3]], lob: a[4] === 'lob' }));
  const chains = [];
  for (const sh of shots) { const c = chains.find(c => d2(c[c.length - 1].b, sh.a) < 1.6); c ? c.push(sh) : chains.push([sh]); }
  const nearest = (pt, max) => { let w = null, b = max; for (const pl of Object.values(P)) { const d = d2(pt, [pl.x, pl.y]); if (d < b) { b = d; w = pl; } } return w; };
  let t = Math.max(1.1, moveEnd - .9), lastBall = 0;
  for (const chain of chains) {
   // 달려가서 치는 선수가 도착하기 전에 공을 치거나 받지 않게: 한 번 계산해 보고 늦춰야 할 만큼 공 시작을 미룸
   let segs, swings0, tt;
   for (let pass = 0; pass < 2; pass++) {
    segs = []; swings0 = []; let need = 0;
    let cur = null, first = true; tt = t;
    chain.forEach((sh, i) => {
      const hitter = nearest(sh.a, 2.2), next = chain[i + 1];
      let start, h0;
      if (cur) { start = cur; }
      else if (hitter) {
        const serve = first && hitter.server && (hitter.y > 22.6 || hitter.y < 1.2) && !sh.lob && Math.abs(sh.b[1] - NET) < 7.2;
        const kind = serve ? 'serve' : nearNet(hitter) ? 'volley' : 'fhg';
        start = racketAt(hitter, kind);
        swings0.push([hitter.id, tt - (kind === 'serve' ? .3 : kind === 'fhg' ? 0 : .05), kind]);
        if (arrive[hitter.id]) need = Math.max(need, arrive[hitter.id] + .15 - tt);
      } else start = [sh.a[0], sh.a[1], 1];
      // 끝: 다음 화살표를 칠 선수가 있으면 그 선수의 라켓으로
      let end, recv = next ? nearest(next.a, 2.2) : nearest(sh.b, 1.3);
      if (recv && (next || d2(sh.b, [recv.x, recv.y]) < 1.3)) {
        // 공이 그 선수 앞을 지나는 x로 포핸드·백핸드를 정합니다
        const dy = sh.b[1] - sh.a[1], cx = Math.abs(dy) > .5 ? sh.a[0] + (sh.b[0] - sh.a[0]) * (recv.y - sh.a[1]) / dy : sh.b[0];
        const kind = sideKind(recv, [cx, recv.y], sh.lob);
        end = racketAt(recv, kind);
        recv._kind = kind;
      } else end = [sh.b[0], sh.b[1], 0];
      const dist = d2(start, end), dur = sh.lob ? dist / 9 + .7 : dist / 15 + .3;
      segs.push(clearNet([start[0], start[1], start[2], end[0], end[1], end[2], dur, sh.lob ? 4.2 : clamp(dist / 40, .15, .5)]));
      tt += dur;
      if (recv && recv._kind) { swings0.push([recv.id, tt - (recv._kind === 'smash' ? .3 : recv._kind.endsWith('g') ? 0 : .05), recv._kind]); if (arrive[recv.id]) need = Math.max(need, arrive[recv.id] + .1 - tt); recv._kind = null; }
      cur = end; first = false;
    });
    if (need <= .01) break;
    t += need;
   }
   sc.swings.push(...swings0);
    // 마지막 공이 바닥에 닿으면 한 번 튀어 나가게
    const L_ = segs[segs.length - 1];
    if (L_[5] === 0) { const dx = L_[3] - L_[0], dy = L_[4] - L_[1], d = Math.hypot(dx, dy) || 1; segs.push([L_[3], L_[4], 0, L_[3] + dx / d * 2.4, L_[4] + dy / d * 2.4, .5, .35, .35]); tt += .35; }
    sc.balls.push({ t0: t, segs, hold: .4 });
    lastBall = tt + .4; t = tt + .9;
  }
  if (!chains.length && s.b) sc.balls.push({ t0: 0, segs: [[s.b[0], s.b[1], 1, s.b[0], s.b[1], 1, 999, 0]] });
  for (const pl of Object.values(P)) { const ps = (v.pose || {})[pl.id.split(':')[1]]; if (ps) sc.poses[pl.id] = ps; }
  // 3) 바닥 표시
  const zc = { ok: 'mint', hint: 'y', bad: 'op' };
  for (const z of s.z || []) {
    const [x1, y1, x2, y2, kind, lab] = z;
    sc.zones.push({ poly: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color: zc[kind] || 'mint', op: .45, t0: .4 });
    if (!lab) continue;
    // 구역 안에 선수가 서 있으면 이름표를 발 아래쪽(또는 옆)으로 옮겨 몸을 가리지 않게
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, on = Object.values(P).filter(q => Math.abs(q.x - cx) < 1.7 && q.y > cy - 1.2 && q.y < cy + 1.9);
    const low = on.length ? Math.max(cy, ...on.map(q => q.y)) + 1.5 : cy;
    // 아래가 화면 끝이거나 다른 구역이면 코트 안쪽 옆으로
    const side = on.length && (low > 21 || (s.z || []).some(o => o !== z && low > o[1] - .3 && low < o[3] + 1.2 && cx > o[0] && cx < o[2]));
    sc.labels.push({ at: side ? [cx + (cx < 5.485 ? 2.2 : -2.2), Math.min(cy + .8, 22.6), .05] : [cx, low, .05], text: lab, kind: 'small', t0: .6 });
  }
  const gc = { us: ['us', .38], us2: ['us', .16], op: ['op', .3], fan: ['y', .22] };
  for (const g of s.g || []) {
    const [pts, kind, lab] = g, [col, op] = gc[kind] || ['mint', .3];
    sc.zones.push({ poly: pts, color: col, op, t0: Math.max(.5, moveEnd - .3) });
    if (lab) {
      // 구역 안에서 선수·선수 머리 위 이름표와 가장 먼 곳에 이름표(선수 몸을 가리지 않게)
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      const cand = [[cx, cy], ...pts.map(p => [cx + (p[0] - cx) * .6, cy + (p[1] - cy) * .6])];
      const far = c => Math.min(9, ...Object.values(P).flatMap(q => [d2(c, [q.x, q.y]), d2(c, [q.x, q.y - 2.8])]));
      const at = cand.reduce((b, c) => far(c) > far(b) + .3 ? c : b);
      const text = ROLE.test(lab) ? lab + (lab === '나' ? '의' : '가') + ' 맡는 곳' : lab;
      sc.labels.push({ at: [at[0], at[1], .05], text, kind: kind === 'op' ? 'op small' : 'us small', t0: Math.max(.7, moveEnd) });
    }
  }
  for (const pl of Object.values(P)) if (pl.me) { sc.rings.push({ id: pl.id, t0: .2 }); sc.labels.push({ at: pl.id, text: '나', kind: 'us', t0: .3, t1: 2.2 }); }
  // 4) 글자
  const notes = (s.n || []).map(n => String(n[2]).replace(/\n/g, ' '));
  const sents = sentences(f.c);
  let big = '';
  if (k === 0) big = L.title;
  else if (notes[0] && notes[0].length <= 20) big = notes.shift();
  const readT = sents.reduce((a, x) => a + x.length, 0) / 8.5;
  const dur = Math.max(6, readT + 1.6, lastBall + 1.4);
  let tS = .4; sc.subs = sents.map(x => { const r = [tS, x]; tS += Math.max(2.2, x.length / 8.5); return r; });
  notes.forEach((n, i) => sc.labels.push({ call: true, text: n, t0: 1.2 + i * 2.2 }));
  // 5) 카메라: 우리 코트 뒤 위에서, 움직임·공이 모이는 곳이 화면에 다 들어오게
  const pts = [];
  for (const m of sc.moves) { const far = P[m[0]] && P[m[0]].team === 'op' ? 'far' : 0; pts.push([m[3], m[4], far], [...sc.set[m[0]], far]); }
  for (const b of sc.balls) for (const sg of b.segs) if (sg[6] < 100) pts.push([sg[0], sg[1]], [sg[3], sg[4]]);
  for (const pl of Object.values(P)) if (pl.me || pl.team === 'us') pts.push([pl.x, pl.y]);
  const overview = !sc.moves.length && !sc.balls.some(b => b.segs[0][6] < 100);
  if (overview) for (const pl of Object.values(P)) if (pl.team !== 'op') pts.push([pl.x, pl.y]);
  // 치는 상대 선수도 화면에 넣습니다
  const hitters = new Set(sc.swings.map(w => w[0]));
  for (const pl of Object.values(P)) if (pl.team === 'op') pts.push([pl.x, pl.y, 'far']);   // 치지 않는 상대도 자막에 가리지 않게
  const cx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2;
  const fit = fitCam(pts, cx, overview);
  const cam = (k, dx = 0) => [[fit.c[0] + dx, fit.L[1] + (fit.c[1] - fit.L[1]) * k, fit.c[2] * k], fit.L];
  const a0 = cam(1.1, .4), a1 = cam(1), a2 = cam(.96, -.15);
  sc.cam = [[0, ...a0], [Math.min(2, dur * .3), ...a1], [dur, ...a2]];
  Object.assign(sc, { dur, kicker: `레슨 ${no} · 장면 ${k + 1}/${L.frames.length}`, big });
  return sc;
}

/* 영상 맨 앞 '이런 상황에서 써요' 장면: 첫 장면 자리에서 멈춘 채 레슨이 어떤 경기 상황인지 먼저 알려 줍니다.
   음성은 voice/<레슨>/index.json 의 intro(있으면) */
export const introLine = L => `${L.when} 쓰는 방법입니다.`;
export function withIntro(script, L, no) {
  if (!L || !L.when) return script;
  const s0 = script.scenes[0], c0 = s0.cam[0].slice(1), line = introLine(L);
  const dur = Math.max(5, line.length / 8.5 + 1.6);
  const intro = { set: s0.set, hide: s0.hide, labels: [], subs: [[.3, line]], dur, cam: [[0, ...c0], [dur, ...c0]],
    kicker: `레슨 ${no} · 이런 상황에서 써요`, big: L.title, intro: true };
  return Object.assign({}, script, { scenes: [intro, ...script.scenes] });
}
