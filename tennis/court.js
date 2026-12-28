/* 코트 그림 엔진
   좌표는 실제 치수(미터). x: 왼쪽 복식 사이드라인 0 → 오른쪽 10.97
   y: 위쪽(상대) 베이스라인 0 → 네트 11.885 → 아래쪽(우리) 베이스라인 23.77
   우리 팀은 늘 화면 아래쪽에 둡니다.

   장면(scene) 데이터
   p: [[id, 'us'|'op', x, y, '이름표', 'me'?], ...]   선수
   b: [x, y]                                          공
   a: [[x1, y1, x2, y2, 'shot'|'lob'|'mu'|'mo'], ...] 화살표 (공 경로, 로브, 우리 팀 이동, 상대 이동)
   z: [[x1, y1, x2, y2, 'ok'|'hint'|'bad', '글자'], ...] 강조 영역
   g: [[[x, y], [x, y], ...], 'us'|'us2'|'op'|'fan', '글자'], ...] 다각형 영역 (맡는 구역, 각도)
   n: [[x, y, '첫 줄\n둘째 줄', 'us'|'op'|''], ...] 설명 상자 (왼쪽 위 모서리 기준. 선수를 가리면 자동으로 비켜남)
   v: { a, pose } 3D 영상에서만 쓰는 값 (video/auto.js) */
const CT = { W: 10.97, L: 23.77, NET: 11.885, SB: 5.485, SL: 1.37 };

let courtN = 0;
function courtSVG(label) {
  const u = 'c' + (++courtN), { W, L, NET, SL } = CT, s1 = NET - 6.4, s2 = NET + 6.4, cx = W / 2;
  const ln = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  return `<svg class="court" viewBox="-2 -2.6 14.97 28.97" role="img" aria-label="${label || '테니스 코트 그림'}">
  <defs><pattern id="${u}-hatch" class="hatch" width=".7" height=".7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2=".7"/></pattern>${['shot', 'lob', 'mu', 'mo'].map(k => `<marker id="${u}-${k}" class="ah-${k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker>`).join('')}</defs>
  <rect class="out" x="-2" y="-2.6" width="14.97" height="28.97"/>
  <rect class="in" x="0" y="0" width="${W}" height="${L}"/>
  <g class="lines">${ln(0, 0, W, 0)}${ln(0, L, W, L)}${ln(0, 0, 0, L)}${ln(W, 0, W, L)}${ln(SL, 0, SL, L)}${ln(W - SL, 0, W - SL, L)}
    ${ln(SL, s1, W - SL, s1)}${ln(SL, s2, W - SL, s2)}${ln(cx, s1, cx, s2)}${ln(cx, 0, cx, .3)}${ln(cx, L - .3, cx, L)}</g>
  <text class="side op" transform="translate(-1.05 5.95) rotate(-90)">상대 팀</text><text class="side us" transform="translate(-1.05 17.8) rotate(-90)">우리 팀</text>
  <g class="polys"></g>
  <line class="net" x1="-.5" y1="${NET}" x2="${W + .5}" y2="${NET}"/>
  <g class="zones" data-u="${u}"></g><g class="arrows"></g><g class="players"></g><g class="labs"></g><g class="notes"></g><g class="tapmark"></g></svg>`;
}

function arrowPath(x1, y1, x2, y2, k) {
  if (k !== 'lob') return `M${x1} ${y1}L${x2} ${y2}`;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  return `M${x1} ${y1}Q${mx - dy / d * 3.5} ${my + dx / d * 3.5} ${x2} ${y2}`;
}

const escS = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 보기 순서: 문제마다 고정된 순서로 섞어 원래 번호 배열을 돌려줍니다(다시 열어도 같은 순서) */
function optOrder(n, seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* 글자 자리 정하기: 선수·공·설명 상자와 겹치지 않게 이름표를 옮깁니다. 상자는 [왼쪽, 위, 오른쪽, 아래] (미터) */
const textW = (t, fs) => [...String(t)].reduce((a, c) => a + (c === ' ' ? .3 : c.charCodeAt(0) > 0x2000 ? 1 : .66), 0) * fs;
const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
function layout(sc) {
  const VIEW = [-1.9, -2.5, 12.87, 26.3], ps = sc.p || [];
  const body = ([, t, x, y]) => t === 'op' ? [x - 1.45, y - .7, x + .95, y + 1.4] : [x - .95, y - 1.4, x + 1.45, y + .7];
  const tag = ([, , x, y, lab], up) => { const w = textW(lab || '', .82) / 2; return up ? [x - w, y - 2.1, x + w, y - 1.35] : [x - w, y + 1.05, x + w, y + 1.85]; };
  const sum = (b, list) => list.reduce((a, o) => a + over(b, o), 0);
  const off = b => { const w = (b[2] - b[0]) * (b[3] - b[1]); return w - over(b, VIEW); };
  // 1) 선수 이름: 기본은 아래, 다른 선수와 겹치면 위로
  const up = new Set(), tags = [];
  ps.forEach((p, i) => {
    if (!p[4]) return;
    const rest = [...ps.filter((_, j) => j !== i).map(body), ...tags], dn = tag(p, false), hi = tag(p, true);
    const bad = sum(dn, rest) + off(dn);
    if (bad > .15 && sum(hi, rest) + off(hi) < bad - .1) { up.add(p[0]); tags.push(hi); } else tags.push(dn);
  });
  const solid = [...ps.map(body), ...tags];
  if (sc.b) solid.push([sc.b[0] - .4, sc.b[1] - .4, sc.b[0] + .4, sc.b[1] + .4]);
  // 2) 설명 상자: 적어 둔 자리에서 시작해, 선수를 가리면 가장 가까운 빈 자리로
  const notes = [];
  for (const [x0, y0, t, k] of sc.n || []) {
    const ls = String(t).split('\n'), fs = .56, w = Math.max(...ls.map(l => textW(l, fs))) + .7, h = ls.length * fs * 1.4 + .45;
    const sx = Math.max(-1.9, Math.min(12.85 - w, x0));
    let best = null;
    for (let dy = -7; dy <= 7; dy += .5) for (let dx = -7; dx <= 7; dx += .5) {
      const x = Math.max(-1.9, Math.min(12.85 - w, sx + dx)), y = y0 + dy, b = [x, y, x + w, y + h];
      const cost = (sum(b, solid) + sum(b, notes.map(n => n.box)) * 2 + off(b) * 4) * 6 + Math.hypot(x - sx, dy) * .5;
      if (!best || cost < best.cost - 1e-6) best = { cost, x, y, box: b };
    }
    notes.push({ x: best.x, y: best.y, box: best.box, w, h, ls, fs, k });
  }
  notes.forEach(n => solid.push(n.box));
  // 3) 영역·다각형 이름: 안쪽 가운데가 먼저, 가리면 안쪽 다른 자리, 그래도 없으면 바로 바깥
  const labs = [];
  const place = (t, cls, fs, cands) => {
    let best = null;
    for (const [x, y, pen, vert] of cands) {
      const w = textW(t, fs) / 2 + .1, h = fs * .58, b = vert ? [x - h, y - w, x + h, y + w] : [x - w, y - h, x + w, y + h];
      const cost = (sum(b, solid) + off(b) * 3) * 5 + pen;
      if (!best || cost < best.cost - 1e-6) best = { cost, x, y, vert, b };
    }
    solid.push(best.b); labs.push({ t, cls, x: best.x, y: best.y, vert: best.vert });
  };
  for (const [x1, y1, x2, y2, , t] of sc.z || []) {
    if (!t) continue;
    const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1), cx = x + w / 2, cy = y + h / 2, fs = .68, tw = textW(t, fs), c = [];
    if (tw > w + .2 && h > w && h >= tw) for (let v = y + tw / 2; v <= y + h - tw / 2 + .01; v += .3) c.push([cx, v, Math.abs(v - cy) * .1, true]);   // 좁고 긴 영역은 세로로
    const wide = tw > w + .3 ? .8 : 0, room = Math.max(0, (w - tw) / 2);
    for (let v = y + .5; v <= y + h - .4; v += .3) for (const dx of [0, -room, room]) c.push([cx + dx, v, wide + Math.abs(v - cy) * .1 + (dx ? .15 : 0)]);
    c.push([cx, cy, wide]);
    for (const dx of [0, -.8, .8, -1.6, 1.6]) for (const d of [0, .5, 1]) { c.push([cx + dx, y - .45 - d, .6 + d * .5 + Math.abs(dx) * .3]); c.push([cx + dx, y + h + .5 + d, .7 + d * .5 + Math.abs(dx) * .3]); }
    place(t, 'zt', fs, c);
  }
  for (let [pts, , t] of sc.g || []) {
    if (!t) continue;
    if (/^(서버|전위|후위|리시버|파트너)$/.test(t)) t += ' 구역';   // 선수 이름표와 헷갈리지 않게
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), c = [[cx, cy, 0]], hw = textW(t, .62) / 2;
    for (let y = Math.min(...ys) + .5; y < Math.max(...ys); y += .4) for (let x = Math.min(...xs) + .4; x < Math.max(...xs); x += .4)
      if (inPoly(x, y, pts)) c.push([x, y, Math.hypot(x - cx, y - cy) * .12 + (inPoly(x - hw, y, pts) && inPoly(x + hw, y, pts) ? 0 : .5)]);
    place(t, 'pt', .62, c);
  }
  return { up, notes, labs };
}

/* 그려진 svg에 장면을 입힙니다. 같은 id의 선수는 자리만 옮겨서 움직임이 이어집니다. */
function drawScene(svg, sc) {
  sc = sc || {};
  const NS = 'http://www.w3.org/2000/svg', q = s => svg.querySelector(s);
  const L = layout(sc);
  q('.polys').innerHTML = (sc.g || []).map(([pts, k]) =>
    `<g class="poly ${k || 'us'}"><polygon points="${pts.map(p => p.join(',')).join(' ')}"${k === 'us2' ? ` fill="url(#${q('.zones').dataset.u}-hatch)"` : ''}/></g>`).join('');
  q('.labs').innerHTML = L.labs.map(l => `<text class="${l.cls}" transform="translate(${l.x.toFixed(2)} ${l.y.toFixed(2)})${l.vert ? ' rotate(-90)' : ''}" y=".24">${escS(l.t)}</text>`).join('');
  q('.notes').innerHTML = L.notes.map(({ x, y, w, h, ls, fs, k }) => {
    return `<g class="note ${k || ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".25"/>${ls.map((l, i) => `<text x="${x + .35}" y="${y + .3 + fs * (1.05 + i * 1.4)}">${escS(l)}</text>`).join('')}</g>`;
  }).join('');
  q('.zones').innerHTML = (sc.z || []).map(([x1, y1, x2, y2, k]) =>
    `<g class="zone ${k || 'hint'}"><rect x="${Math.min(x1, x2)}" y="${Math.min(y1, y2)}" width="${Math.abs(x2 - x1)}" height="${Math.abs(y2 - y1)}" rx=".3"/></g>`).join('');
  q('.arrows').innerHTML = (sc.a || []).map(([x1, y1, x2, y2, k]) => {
    // 화살촉이 선수·공 그림에 가리지 않게 끝을 조금 줄입니다
    const cut = k === 'mu' || k === 'mo' ? .85 : .4, d = Math.hypot(x2 - x1, y2 - y1) || 1, r = Math.max(0, 1 - cut / d);
    x2 = +(x1 + (x2 - x1) * r).toFixed(2); y2 = +(y1 + (y2 - y1) * r).toFixed(2);
    return `<path class="ar ${k}" d="${arrowPath(x1, y1, x2, y2, k)}" marker-end="url(#${q('.zones').dataset.u}-${k})"/>`;
  }).join('');
  const g = q('.players'), seen = new Set();
  const items = (sc.p || []).map(([id, t, x, y, lab, me]) => ({ id, cls: `pl ${t}${me ? ' me' : ''}`, x, y, lab, up: L.up.has(id) }));
  if (sc.b) items.push({ id: '_ball', cls: 'ball', x: sc.b[0], y: sc.b[1] });
  for (const it of items) {
    seen.add(it.id);
    let e = g.querySelector(`[data-id="${it.id}"]`);
    if (!e) {
      e = document.createElementNS(NS, 'g');
      e.dataset.id = it.id;
      // 위에서 내려다본 선수: 어깨, 머리, 오른손 라켓. 우리 팀은 네트(위)를, 상대 팀은 아래를 봅니다.
      e.innerHTML = it.id === '_ball' ? '<circle r=".3"/>' : `<circle class="ring" r="1.15"/><g class="fig" transform="scale(1.3)${/\bop\b/.test(it.cls) ? ' rotate(180)' : ''}">
        <line class="rk" x1=".5" y1=".02" x2=".78" y2="-.42"/><ellipse class="rkh" cx=".9" cy="-.82" rx=".27" ry=".37" transform="rotate(16 .9 -.82)"/>
        <ellipse class="arm" cx=".5" cy="-.02" rx=".14" ry=".2"/><ellipse class="body" cx="0" cy=".06" rx=".66" ry=".33"/><circle class="head" cx="0" cy="-.04" r=".27"/><path class="nose" d="M-.09 -.28 0 -.42 .09 -.28z"/></g><text y="1.75"></text>`;
      e.style.transform = `translate(${it.x}px,${it.y}px)`;
      g.appendChild(e);
    }
    e.setAttribute('class', it.cls);
    e.style.transitionDuration = ''; e.style.transitionTimingFunction = '';
    e.style.transform = `translate(${it.x}px,${it.y}px)`;
    const tx = e.querySelector('text');
    if (tx) { tx.textContent = it.lab || ''; tx.setAttribute('y', it.up ? -1.42 : 1.75); }
  }
  g.querySelectorAll('[data-id]').forEach(e => { if (!seen.has(e.dataset.id)) e.remove(); });
}

/* 화면을 누른 곳을 코트 좌표(미터)로 바꿉니다 */
function svgPoint(svg, ev) {
  // getScreenCTM은 일부 휴대폰 브라우저(iframe 안, 스크롤 중)에서 어긋나므로 화면 상자와 viewBox로 직접 계산합니다
  const t = ev.touches && ev.touches[0] || ev.changedTouches && ev.changedTouches[0] || ev;
  const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  const k = Math.min(r.width / vb.width, r.height / vb.height);
  const ox = r.left + (r.width - vb.width * k) / 2, oy = r.top + (r.height - vb.height * k) / 2;
  const x = (t.clientX - ox) / k + vb.x, y = (t.clientY - oy) / k + vb.y;
  return [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
}

function markTap(svg, x, y, cls) {
  svg.querySelector('.tapmark').innerHTML = `<g class="tap ${cls || ''}" style="transform:translate(${x}px,${y}px)"><circle r=".62"/><path d="M-.9 0H.9M0-.9V.9"/></g>`;
}

/* 점과 사각형 영역 사이 거리(미터), 안에 있으면 0 */
function distToZone(x, y, [x1, y1, x2, y2]) {
  const dx = Math.max(Math.min(x1, x2) - x, 0, x - Math.max(x1, x2));
  const dy = Math.max(Math.min(y1, y2) - y, 0, y - Math.max(y1, y2));
  return Math.hypot(dx, dy);
}
