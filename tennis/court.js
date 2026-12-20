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
   n: [[x, y, '첫 줄\n둘째 줄', 'us'|'op'|''], ...] 설명 상자 (왼쪽 위 모서리 기준) */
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
  <g class="zones" data-u="${u}"></g><g class="arrows"></g><g class="players"></g><g class="notes"></g><g class="tapmark"></g></svg>`;
}

function arrowPath(x1, y1, x2, y2, k) {
  if (k !== 'lob') return `M${x1} ${y1}L${x2} ${y2}`;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  return `M${x1} ${y1}Q${mx - dy / d * 3.5} ${my + dx / d * 3.5} ${x2} ${y2}`;
}

const escS = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 그려진 svg에 장면을 입힙니다. 같은 id의 선수는 자리만 옮겨서 움직임이 이어집니다. */
function drawScene(svg, sc) {
  sc = sc || {};
  const NS = 'http://www.w3.org/2000/svg', q = s => svg.querySelector(s);
  q('.polys').innerHTML = (sc.g || []).map(([pts, k, t]) => {
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    return `<g class="poly ${k || 'us'}"><polygon points="${pts.map(p => p.join(',')).join(' ')}"${k === 'us2' ? ` fill="url(#${q('.zones').dataset.u}-hatch)"` : ''}/>${t ? `<text x="${cx}" y="${cy + .2}">${escS(t)}</text>` : ''}</g>`;
  }).join('');
  q('.notes').innerHTML = (sc.n || []).map(([x, y, t, k]) => {
    const ls = String(t).split('\n'), fs = .56, w = Math.max(...ls.map(l => l.length)) * fs * .98 + .7, h = ls.length * fs * 1.4 + .45;
    x = Math.max(-1.9, Math.min(12.85 - w, x));
    return `<g class="note ${k || ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".25"/>${ls.map((l, i) => `<text x="${x + .35}" y="${y + .3 + fs * (1.05 + i * 1.4)}">${escS(l)}</text>`).join('')}</g>`;
  }).join('');
  q('.zones').innerHTML = (sc.z || []).map(([x1, y1, x2, y2, k, t]) => {
    const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
    // 좁고 긴 영역은 글자가 옆 영역과 겹치지 않게 세로로 씁니다
    const tw = t ? String(t).length * .68 : 0, vert = t && tw > w + .2 && h > w && h >= tw;
    const label = !t ? '' : vert ? `<text transform="translate(${x + w / 2 + .24} ${y + h / 2}) rotate(-90)">${escS(t)}</text>`
      : `<text x="${x + w / 2}" y="${h < 2 ? y - .3 : y + h / 2 + .28}">${escS(t)}</text>`;
    return `<g class="zone ${k || 'hint'}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".3"/>${label}</g>`;
  }).join('');
  q('.arrows').innerHTML = (sc.a || []).map(([x1, y1, x2, y2, k]) => {
    // 화살촉이 선수·공 그림에 가리지 않게 끝을 조금 줄입니다
    const cut = k === 'mu' || k === 'mo' ? .85 : .4, d = Math.hypot(x2 - x1, y2 - y1) || 1, r = Math.max(0, 1 - cut / d);
    x2 = +(x1 + (x2 - x1) * r).toFixed(2); y2 = +(y1 + (y2 - y1) * r).toFixed(2);
    return `<path class="ar ${k}" d="${arrowPath(x1, y1, x2, y2, k)}" marker-end="url(#${q('.zones').dataset.u}-${k})"/>`;
  }).join('');
  const g = q('.players'), seen = new Set();
  const items = (sc.p || []).map(([id, t, x, y, lab, me]) => ({ id, cls: `pl ${t}${me ? ' me' : ''}`, x, y, lab }));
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
    if (tx) tx.textContent = it.lab || '';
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
