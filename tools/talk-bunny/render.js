// 토리·토희 그림을 만드는 도구 → games/talk/img/<이름>-<층>.webp
// 봉제 인형 모양(타원체 묶음과 귀 곡면)에 굵은 털실을 한 올씩 심고, 빛·그림자를 계산해 그린다.
// 게임에서 귀가 흔들리고 눈을 깜빡이도록 몸(body)·귀(earl, earr)·머리(head)·눈가와 코 위 털(front)로 층을 나눈다.
// 실행: node tools/talk-bunny/render.js   (Playwright와 크로미움 필요)
// 끝나면 각 층의 위치(x y 너비 높이, SVG 200×220 좌표)를 보여 준다 → index.html의 BUNNY_BOX에 넣는다
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.env.OUT || path.resolve(__dirname, '../../games/talk/img');

const COLORS = {
  tori: { base: [194, 206, 207], root: [112, 126, 131], tip: [224, 234, 234] },
  tohee: { base: [242, 235, 224], root: [182, 166, 149], tip: [255, 251, 243] }
};

function paint(c) {
  const PX = 4, W = 200, H = 220, M = 12;         // 1칸 = 4픽셀, 가장자리 여유 12칸
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  // 부드러운 잡음: 털이 뭉치는 방향을 만든다
  const wob = (p, s, o) => Math.sin(p[0] / s + o + 1.7 * Math.sin(p[1] / s * .8 + o * 2)) + Math.sin(p[1] / s * 1.3 - o + 1.3 * Math.sin((p[0] + p[2]) / s * .9 + o));

  // ── 모양: 타원체 { c 중심, r 반지름, rot 기울기(도), taper 아래쪽이 넓은 정도 }. y는 아래로, z는 보는 사람 쪽으로 커진다
  const E = (layer, cx, cy, cz, rx, ry, rz, rot, flow, len, taper = 0) => {
    const a = rot * Math.PI / 180;
    return { layer, c: [cx, cy, cz], r: [rx, ry, rz], cos: Math.cos(a), sin: Math.sin(a), flow, len, taper };
  };
  const NOSE = [100, 79, 66], EYES = [[75, 66], [125, 66]];
  const down = () => [0, 1, .15];
  const fromNose = p => { const d = [p[0] - NOSE[0], p[1] - NOSE[1] + 3, p[2] - NOSE[2]]; return unit(d); };
  const parts = [E('body', 100, 153, 4, 34, 49, 30, 0, down, 9, .24)];
  for (const s of [-1, 1]) {
    parts.push(E('body', 100 + s * 41, 149, 16, 9.8, 34, 11, s * -21, () => [s * .38, 1, .1], 8, .14));   // 팔
    parts.push(E('body', 100 + s * 22, 194, 6, 16, 15, 15, 0, () => [s * .3, 1, .4], 8));
    parts.push(E('body', 100 + s * 30, 204, 22, 22, 11.5, 19, s * 12, () => [s * .8, .35, .5], 7.5));   // 발
  }
  parts.push(E('head', 100, 66, 20, 43, 39, 37, 0, fromNose, 8.5), E('head', 100, 83, 40, 29, 21, 24, 0, fromNose, 7.5));

  // 귀: 가운데 선을 따라 잎사귀 모양, 앞면은 살짝 오목하다
  const bez = (a, b, d, e, t) => { const k = 1 - t; return a.map((_, i) => k * k * k * a[i] + 3 * k * k * t * b[i] + 3 * k * t * t * d[i] + t * t * t * e[i]); };
  function earAt(s, t, u) {
    const f = q => { const p = bez([33, 46, 12], [58, 44, 20], [76, 86, 30], [83, 134, 32], q); return [100 + s * p[0], p[1], p[2]]; };
    const p = f(t), q = f(t + .01), tan = unit(add(q, p, -1));
    const side = unit(cross(tan, [s * -.25, 0, 1]));
    const w = 19.5 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .895 * Math.pow(t, .9))), .6);
    const fold = 6 * u * u - 2.5 * Math.exp(-u * u * 14);
    return { p: add(add(p, side, w * u), [0, 0, 1], fold), tan, side, w };
  }
  const blockers = parts.slice();
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const e = earAt(s, (i + .5) / 9, 0);
    blockers.push(E(s < 0 ? 'earl' : 'earr', e.p[0], e.p[1], e.p[2] - 6, Math.max(5, e.w * .9), 9, 4, 0));
  }

  const local = (e, v) => [v[0] * e.cos + v[1] * e.sin, -v[0] * e.sin + v[1] * e.cos, v[2]];
  const world = (e, v) => [v[0] * e.cos - v[1] * e.sin, v[0] * e.sin + v[1] * e.cos, v[2]];
  function hit(p, d, max, skip) {
    for (const e of blockers) {
      if (e.layer === skip) continue;
      const o = local(e, add(p, e.c, -1)).map((v, i) => v / e.r[i]), q = local(e, d).map((v, i) => v / e.r[i]);
      const A = dot(q, q), B = dot(o, q), C = dot(o, o) - 1, D = B * B - A * C;
      if (D <= 0) continue;
      const t = (-B - Math.sqrt(D)) / A;
      if (t > .5 && t < max) return true;
    }
    return false;
  }
  const inside = (p, me, k) => parts.some(e => e !== me && e.layer === me.layer && (() => { const o = local(e, add(p, e.c, -1)).map((v, i) => v / e.r[i]); return dot(o, o) < k; })());
  const LIGHT = unit([-.42, -.78, .72]);
  function light(p, n, skip) {
    const o = add(p, n, 2.5);
    let sun = 0, sky = 0;
    for (let i = 0; i < 10; i++) if (!hit(o, unit(add(LIGHT, [rnd() - .5, rnd() - .5, rnd() - .5], .7)), 200, skip)) sun++;
    for (let i = 0; i < 14; i++) if (!hit(o, unit(add(n, unit([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]), .95)), 46, skip)) sky++;
    return .58 + .32 * (sky / 14) * (.8 - .2 * n[1]) + .34 * (sun / 10) * Math.max(0, (dot(n, LIGHT) + .3) / 1.3);
  }

  // ── 털 심기
  const strands = { body: [], earl: [], earr: [], head: [], front: [] };
  function plant(layer, p, n, flow, len, under, lift = .5, skip) {
    const t = add(flow, n, -dot(flow, n));
    const side = cross(n, unit(t));
    let d = add(add(unit(t), n, lift), side, .6 * wob(p, 7.5, 1) + (rnd() - .5) * .95);
    d = unit(add(d, n, .24 * wob(p, 6, 4)));
    const L = len * (.72 + rnd() * .5) * (under ? .8 : 1);
    const mid = add(add(p, d, L * .55), n, .7), tip = add(add(p, d, L), [(rnd() - .5) * 2.6, 1.3, 0]);
    strands[layer].push({ p, mid, tip, z: p[2] + d[2] * L * .4 + (under ? -7 : 0) + rnd() * 1.5, k: light(p, n, skip) * (.88 + rnd() * .2) * (1 + .055 * wob(p, 7.5, 2.6)), under, w: (under ? 2.3 : .8) + rnd() * .5 });
  }
  const noseIn = (p, g) => { const x = Math.abs(p[0] - 100), y = p[1] - 73; return p[2] > 40 && y > -g && y < 14.5 + g && x < (14.5 + g) * (1 - Math.max(0, y) / 17 * .62); };
  for (const e of parts) {
    const [a, b, d] = e.r, area = 4 * Math.PI * Math.pow((Math.pow(a * b, 1.6) + Math.pow(a * d, 1.6) + Math.pow(b * d, 1.6)) / 3, 1 / 1.6);
    const n0 = Math.round(area * 1.75);
    for (let i = 0; i < n0; i++) {
      const s = unit([rnd() + rnd() + rnd() + rnd() - 2, rnd() + rnd() + rnd() + rnd() - 2, rnd() + rnd() + rnd() + rnd() - 2]);
      const n = world(e, unit(s.map((v, j) => v / e.r[j])));
      if (n[2] < -.3) continue;
      const p = add(e.c, world(e, [s[0] * e.r[0] * (1 + e.taper * s[1]), s[1] * e.r[1], s[2] * e.r[2]]));
      if (inside(p, e, .93)) continue;
      const under = i % 4 === 0;
      let layer = e.layer, len = e.len;
      if (layer === 'head') {
        if (noseIn(p, .5)) continue;
        const ed = Math.min(...EYES.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])));
        if (ed < 6.7 && p[2] > 20) { if (!under) continue; }
        else if (!under && p[2] > 20 && (ed < 8.8 || (p[1] < 73 && noseIn(p, 5)))) { layer = 'front'; len *= ed < 8.8 ? .3 : .45; }
        if (p[1] > 90 && Math.abs(p[0] - 100) < 14) len *= .7;
      }
      plant(layer, p, n, e.flow(p), len, under);
    }
  }
  for (const s of [-1, 1]) {
    const layer = s < 0 ? 'earl' : 'earr';
    for (let i = 0; i < 8200; i++) {
      const t = rnd() * .985, rim = i % 5 === 0, u = rim ? (rnd() < .5 ? -1 : 1) * (.93 + rnd() * .07) : rnd() * 2 - 1;
      const e = earAt(s, t, u), a = earAt(s, t, u + .03).p, b = earAt(s, t, u - .03).p;
      let n = unit(cross(unit(add(a, b, -1)), e.tan));
      if (n[2] < 0) n = n.map(v => -v);
      if (rim) n = unit(add(n, e.side, 1.3 * Math.sign(u)));
      const edge = Math.pow(Math.abs(u), 3);
      // 안쪽은 짧고 매끈하게, 가장자리와 위쪽은 길고 복슬복슬하게
      plant(layer, rim ? add(e.p, [0, 0, 1], -2) : e.p, n, add(e.tan, e.side, u * .5), 4.6 + 3.6 * edge + 2.5 * Math.max(0, .3 - t), i % 4 === 1, .25 + .3 * edge, layer);
      const last = strands[layer].at(-1);
      last.k *= .93 + .13 * edge + .1 * Math.min(1, Math.abs(u) * 2);
    }
  }

  // ── 그리기
  const rgb = a => `rgb(${a.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')})`;
  const res = {};
  for (const [layer, list] of Object.entries(strands)) {
    const cv = document.createElement('canvas');
    cv.width = (W + 2 * M) * PX; cv.height = (H + 2 * M) * PX;
    const g = cv.getContext('2d');
    g.scale(PX, PX); g.translate(M, M);
    g.lineCap = 'round';
    list.sort((a, b) => a.z - b.z);
    const stroke = (s, w, col, dx = 0, dy = 0) => {
      g.beginPath(); g.moveTo(s.p[0] + dx, s.p[1] + dy);
      g.quadraticCurveTo(s.mid[0] + dx, s.mid[1] + dy, s.tip[0] + dx, s.tip[1] + dy);
      g.lineWidth = w; g.strokeStyle = col; g.stroke();
    };
    const tone = (col, k) => col.map((v, i) => v * Math.pow(Math.min(1.1, k), [1.06, 1, .92][i]));
    let nosed = layer !== 'head';
    const nose = () => {
      nosed = true;
      const shape = () => { g.beginPath(); g.moveTo(86, 73.5); g.quadraticCurveTo(100, 67.5, 114, 73.5); g.quadraticCurveTo(116.5, 76.5, 112.5, 81.5); g.quadraticCurveTo(105.5, 89, 100, 89); g.quadraticCurveTo(94.5, 89, 87.5, 81.5); g.quadraticCurveTo(83.5, 76.5, 86, 73.5); g.closePath(); };
      g.save(); g.shadowColor = 'rgba(50,38,42,.6)'; g.shadowBlur = 3.2 * PX; g.shadowOffsetY = PX; shape(); g.fillStyle = '#b98488'; g.fill(); g.restore();
      g.save(); shape(); g.clip();
      const l = g.createRadialGradient(95, 74, 1, 100, 79, 18);
      l.addColorStop(0, '#dcb6b5'); l.addColorStop(.5, '#c69a9b'); l.addColorStop(1, '#9c7276');
      g.fillStyle = l; g.fillRect(80, 60, 40, 34);
      for (let i = 0; i < 2600; i++) {               // 스웨이드 결
        g.fillStyle = rnd() < .5 ? 'rgba(255,232,228,.2)' : 'rgba(110,60,68,.16)';
        g.fillRect(83 + rnd() * 34, 67 + rnd() * 23, .3 + rnd() * .5, .3 + rnd() * .3);
      }
      g.restore();
      shape(); g.lineWidth = .7; g.strokeStyle = 'rgba(120,72,78,.65)'; g.stroke();
      g.lineWidth = 1.3; g.strokeStyle = 'rgba(60,46,54,.8)'; g.beginPath(); g.moveTo(100, 89); g.lineTo(100, 94); g.stroke();
    };
    for (const s of list) {
      if (!nosed && s.z > 66) nose();
      const base = mix(c.base, c.root, rnd() * .2);
      if (s.under) { stroke(s, s.w, rgb(tone(c.root, s.k * .86))); continue; }
      stroke(s, s.w + .42, rgb(tone(mix(c.root, c.base, .28), s.k * .88)), .16, .28);
      const l = g.createLinearGradient(s.p[0], s.p[1], s.tip[0] + .01, s.tip[1]);
      l.addColorStop(0, rgb(tone(mix(c.root, base, .5), s.k)));
      l.addColorStop(.45, rgb(tone(base, s.k)));
      l.addColorStop(1, rgb(tone(mix(base, c.tip, .55), s.k * 1.02)));
      stroke(s, s.w, l);
    }
    if (!nosed) nose();
    // 빈 곳 잘라 내기
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 4) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const o = document.createElement('canvas');
    o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, -x0, -y0);
    res[layer] = { url: o.toDataURL('image/webp', .84), box: [x0 / PX - M, y0 / PX - M, o.width / PX, o.height / PX] };
  }
  return res;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  await Promise.all(Object.entries(COLORS).map(async ([name, c]) => {
    const p = await b.newPage();
    const res = await p.evaluate(paint, c);
    for (const [layer, r] of Object.entries(res)) {
      const buf = Buffer.from(r.url.split(',')[1], 'base64');
      fs.writeFileSync(path.join(OUT, `${name}-${layer}.webp`), buf);
      console.log(name, layer, r.box.join(' '), Math.round(buf.length / 1024) + 'KB');
    }
  }));
  await b.close();
})();
