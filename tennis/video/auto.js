/* 레슨의 '그림으로 보기' 장면(2D 데이터)을 3D 영상 대본으로 바꿉니다.
   - 선수: 이동 화살표(mu/mo)가 끝나는 선수는 화살표 시작점에서 출발해 달려갑니다.
   - 공: shot/lob 화살표. 끝이 다른 화살표의 시작과 이어지면 한 랠리로 잇고, 아니면 차례로 보여 줍니다.
   - 치는 사람: 화살표 시작점에서 가장 가까운 선수. 오른손잡이 기준으로 공이 오는 쪽에 따라
     포핸드(volley)·백핸드(bh)·몸 앞 블록(block)을 고르고, 공이 라켓 머리에 닿게 공 길을 맞춥니다.
   - 영역(z)·다각형(g)은 바닥 색칠, 설명 상자(n)는 자막 아래 말풍선, 그림 설명(c)은 자막이 됩니다. */
const NET = 11.885;
// 라켓 머리 위치(몸 기준: x 왼쪽, h 높이, z 앞). player.js 자세에서 잰 값
export const RK = { volley: [-.77, 1.42, .67], bh: [.51, 1.38, .78], block: [.2, 1.5, .75], serve: [-.3, 2.6, .3] };
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function racketAt(pl, kind) {
  const [bx, h, bz] = RK[kind], us = pl.team === 'us';
  return [pl.x + (us ? -bx : bx), pl.y + (us ? -bz : bz), h];
}
function sideKind(pl, from) {
  // from: 공이 오는 점(또는 공이 지나갈 점). 오른손잡이: 우리 팀은 +x가 오른쪽, 상대 팀은 -x가 오른쪽
  const lat = (from[0] - pl.x) * (pl.team === 'us' ? 1 : -1);
  if (lat > .35) return 'volley';
  if (lat < -.35) return 'bh';
  return Math.abs(pl.y - NET) < 5 ? 'block' : 'volley';
}
const sentences = c => String(c).replace(/\n/g, ' ').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);

export function fromLesson(L, no) {
  const cast = {}, order = [];
  for (const f of L.frames) for (const q of f.s.p || []) { const key = q[1] + ':' + q[0]; if (!cast[key]) { cast[key] = [q[1], q[2], q[3], q[4]]; order.push(key); } }
  const scenes = L.frames.map((f, k) => frameScene(L, f, k, no, cast));
  return { title: L.title, cast, scenes };
}

function frameScene(L, f, k, no, cast) {
  const s = f.s, P = {};
  // 같은 id라도 대형에 따라 팀이 다를 수 있어서(SERVE의 R은 상대, RETURN의 R은 우리) 팀:id로 구분
  for (const q of s.p || []) { const key = q[1] + ':' + q[0]; P[key] = { id: key, team: q[1], x: q[2], y: q[3], me: q[5] === 'me', server: /서버/.test(q[4] || '') }; }
  const sc = { set: {}, moves: [], swings: [], balls: [], zones: [], arrows: [], rings: [], labels: [], hide: Object.keys(cast).filter(id => !P[id]) };
  // 1) 이동: 화살표 끝 근처의 선수는 시작점에서 출발
  let moveEnd = 0;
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
    moveEnd = Math.max(moveEnd, .7 + dur);
    if (who.team === 'us') sc.arrows.push({ from: [a[0], a[1]], to: [a[2], a[3]], color: 'us', t0: .3, t1: 99 });
  }
  for (const pl of Object.values(P)) if (!sc.set[pl.id]) sc.set[pl.id] = [pl.x, pl.y];
  // 2) 공: 이어지는 화살표끼리 묶기
  const shots = (s.a || []).filter(a => a[4] === 'shot' || a[4] === 'lob').map(a => ({ a: [a[0], a[1]], b: [a[2], a[3]], lob: a[4] === 'lob' }));
  const chains = [];
  for (const sh of shots) { const c = chains.find(c => d2(c[c.length - 1].b, sh.a) < 1.6); c ? c.push(sh) : chains.push([sh]); }
  const nearest = (pt, max) => { let w = null, b = max; for (const pl of Object.values(P)) { const d = d2(pt, [pl.x, pl.y]); if (d < b) { b = d; w = pl; } } return w; };
  let t = Math.max(1.1, moveEnd - .9), lastBall = 0;
  for (const chain of chains) {
    const segs = [];
    let cur = null, first = true, tt = t;
    chain.forEach((sh, i) => {
      const hitter = nearest(sh.a, 2.2), next = chain[i + 1];
      let start, h0;
      if (cur) { start = cur; }
      else if (hitter) {
        const serve = first && hitter.server && (hitter.y > 22.6 || hitter.y < 1.2) && !sh.lob && Math.abs(sh.b[1] - NET) < 7.2;
        const kind = serve ? 'serve' : 'volley';
        start = racketAt(hitter, kind);
        sc.swings.push([hitter.id, tt - (kind === 'serve' ? .3 : .05), kind]);
      } else start = [sh.a[0], sh.a[1], 1];
      // 끝: 다음 화살표를 칠 선수가 있으면 그 선수의 라켓으로
      let end, recv = next ? nearest(next.a, 2.2) : nearest(sh.b, 1.3);
      if (recv && (next || d2(sh.b, [recv.x, recv.y]) < 1.3)) {
        // 공이 그 선수 앞을 지나는 x로 포핸드·백핸드를 정합니다
        const dy = sh.b[1] - sh.a[1], cx = Math.abs(dy) > .5 ? sh.a[0] + (sh.b[0] - sh.a[0]) * (recv.y - sh.a[1]) / dy : sh.b[0];
        const kind = sideKind(recv, [cx, recv.y]);
        end = racketAt(recv, kind);
        recv._kind = kind;
      } else end = [sh.b[0], sh.b[1], 0];
      const dist = d2(start, end), dur = sh.lob ? dist / 9 + .7 : dist / 15 + .3;
      segs.push([start[0], start[1], start[2], end[0], end[1], end[2], dur, sh.lob ? 4.2 : clamp(dist / 40, .15, .5)]);
      tt += dur;
      if (recv && recv._kind) { sc.swings.push([recv.id, tt - .05, recv._kind]); recv._kind = null; }
      cur = end; first = false;
    });
    // 마지막 공이 바닥에 닿으면 한 번 튀어 나가게
    const L_ = segs[segs.length - 1];
    if (L_[5] === 0) { const dx = L_[3] - L_[0], dy = L_[4] - L_[1], d = Math.hypot(dx, dy) || 1; segs.push([L_[3], L_[4], 0, L_[3] + dx / d * 2.4, L_[4] + dy / d * 2.4, .5, .35, .35]); tt += .35; }
    sc.balls.push({ t0: t, segs, hold: .4 });
    lastBall = tt + .4; t = tt + .9;
  }
  if (!chains.length && s.b) sc.balls.push({ t0: 0, segs: [[s.b[0], s.b[1], 1, s.b[0], s.b[1], 1, 999, 0]] });
  // 3) 바닥 표시
  const zc = { ok: 'mint', hint: 'y', bad: 'op' };
  for (const z of s.z || []) {
    const [x1, y1, x2, y2, kind, lab] = z;
    sc.zones.push({ poly: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color: zc[kind] || 'mint', op: .45, t0: .4 });
    if (lab) sc.labels.push({ at: [(x1 + x2) / 2, (y1 + y2) / 2, .05], text: lab, kind: 'small', t0: .6 });
  }
  const gc = { us: ['us', .38], us2: ['us', .16], op: ['op', .3], fan: ['y', .22] };
  for (const g of s.g || []) {
    const [pts, kind, lab] = g, [col, op] = gc[kind] || ['mint', .3];
    sc.zones.push({ poly: pts, color: col, op, t0: Math.max(.5, moveEnd - .3) });
    if (lab) { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; sc.labels.push({ at: [cx, cy, .05], text: lab, kind: kind === 'op' ? 'op small' : 'us small', t0: Math.max(.7, moveEnd) }); }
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
  for (const m of sc.moves) pts.push([m[3], m[4]], sc.set[m[0]]);
  for (const b of sc.balls) for (const sg of b.segs) if (sg[6] < 100) pts.push([sg[0], sg[1]], [sg[3], sg[4]]);
  for (const pl of Object.values(P)) if (pl.me || pl.team === 'us') pts.push([pl.x, pl.y]);
  const overview = !sc.moves.length && !sc.balls.some(b => b.segs[0][6] < 100);
  if (overview) for (const pl of Object.values(P)) pts.push([pl.x, pl.y]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cx = (x0 + x1) / 2, cy = (y0 * .38 + y1 * .62), w = x1 - x0 + 3.4, dp = y1 - y0 + 2;
  const D = clamp(Math.max(2.0 * w, dp * 1.2 + 3), 11, overview ? 26 : 23), e = (D > 15 ? 38 : 31) * Math.PI / 180;
  const cam = (dd, dx = 0) => [[cx + dx, cy + dd * Math.cos(e), dd * Math.sin(e)], [cx, cy + .6, 0]];
  const a0 = cam(D * 1.12, .5), a1 = cam(D), a2 = cam(D * .9, -.2);
  sc.cam = [[0, ...a0], [Math.min(2, dur * .3), ...a1], [dur, ...a2]];
  Object.assign(sc, { dur, kicker: `레슨 ${no} · 장면 ${k + 1}/${L.frames.length}`, big });
  return sc;
}
