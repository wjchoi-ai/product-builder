// 토끼 스도쿠 문제를 만들어 games/bunny/puzzles.js에 쓴다: node tools/bunny/make.js
// 모든 문제는 답이 하나뿐이고, logic.js의 힌트만으로(찍지 않고) 끝까지 풀린다.
const fs = require('fs'), path = require('path');
const L = require('../../games/bunny/logic.js');

let seed = 20270102;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const any = a => a[Math.floor(rnd() * a.length)];
const near4 = (n, c) => [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1].filter(d => d >= 0 && d < n * n);

// 답을 줄 순서로 찾는다 (limit개까지). 답 = 가로줄마다 세로 번호
function answers(n, room, limit = 2) {
  const found = [], cols = [], used = new Set(), rooms = new Set();
  (function go(r) {
    if (found.length >= limit) return;
    if (r === n) { found.push([...cols]); return; }
    for (let x = 0; x < n; x++) {
      const g = room[r * n + x];
      if (used.has(x) || rooms.has(g) || (r && Math.abs(cols[r - 1] - x) < 2)) continue;
      used.add(x); rooms.add(g); cols.push(x);
      go(r + 1);
      used.delete(x); rooms.delete(g); cols.pop();
    }
  })(0);
  return found;
}
const joined = (n, room, g) => {
  const mine = room.map((v, c) => v === g ? c : -1).filter(c => c >= 0), seen = new Set([mine[0]]), q = [mine[0]];
  while (q.length) for (const d of near4(n, q.pop())) if (room[d] === g && !seen.has(d)) { seen.add(d); q.push(d); }
  return seen.size === mine.length;
};
function make(n) {
  let ans;
  do { ans = [...Array(n).keys()].sort(() => rnd() - .5); } while (ans.some((x, r) => r && Math.abs(x - ans[r - 1]) < 2));
  const room = Array(n * n).fill(-1);
  ans.forEach((x, r) => room[r * n + x] = r);
  // 방마다 자라는 빠르기를 달리해 크고 작은 방이 섞이게 한다
  const speed = ans.map(() => .3 + rnd() * .7);
  while (room.includes(-1)) {
    const c = Math.floor(rnd() * n * n);
    if (room[c] < 0) continue;
    const e = near4(n, c).filter(d => room[d] < 0);
    if (e.length && rnd() < speed[room[c]]) room[any(e)] = room[c];
  }
  // 다른 답이 있으면 그 답에만 있는 칸을 옆방으로 넘겨 막는다
  for (let t = 0; t < 60; t++) {
    const other = answers(n, room).find(a => a.some((x, r) => x !== ans[r]));
    if (!other) return room;
    const cells = other.map((x, r) => r * n + x).filter((c, r) => other[r] !== ans[r]);
    let ok = false;
    for (let k = 0; k < 12 && !ok; k++) {
      const c = any(cells), old = room[c], to = near4(n, c).map(d => room[d]).filter(g => g !== old);
      if (!to.length) continue;
      room[c] = any(to);
      if (joined(n, room, old)) ok = true; else room[c] = old;
    }
    if (!ok) return null;
  }
  return null;
}
// 돌리거나 뒤집은 것은 같은 문제로 본다
function shape(n, room) {
  const turn = f => { const m = {}; let k = 0; return room.map((_, c) => { const g = room[f(c / n | 0, c % n)]; return m[g] ??= k++; }).join(''); };
  const e = n - 1;
  return [(r, x) => r * n + x, (r, x) => x * n + e - r, (r, x) => (e - r) * n + e - x, (r, x) => (e - x) * n + r,
    (r, x) => r * n + e - x, (r, x) => x * n + r, (r, x) => (e - r) * n + x, (r, x) => (e - x) * n + e - r].map(turn).sort()[0];
}
const used = new Set();
// 크기 n, 가장 어려운 생각 단계가 min~max인 문제 count개를 쉬운 것부터. pool에서 고르게 뽑는다
function floor(n, count, [min, max], part = [0, 1]) {
  const pool = [], want = count * (n < 5 ? 3 : 8);
  for (let t = 0; pool.length < want && t < 400000; t++) {
    const room = make(n);
    if (!room) continue;
    const s = L.solve(n, room), key = shape(n, room);
    if (!s || s.top < min || s.top > max || used.has(key)) continue;
    const size = Array(n).fill(0); room.forEach(g => size[g]++);
    if (size.filter(x => x === 1).length > (n < 6 ? 1 : 2)) continue;   // 한 칸짜리 방이 많으면 싱겁다
    used.add(key); pool.push({ room, hard: s.hard, top: s.top });
  }
  pool.sort((a, b) => a.hard - b.hard);
  const cut = pool.slice(Math.floor(pool.length * part[0]), Math.ceil(pool.length * part[1]));
  if (cut.length < count) throw Error(`${n}칸 문제가 모자람 ${cut.length}`);
  const out = Array.from({ length: count }, (_, i) => cut[Math.round(i * (cut.length - 1) / (count - 1))]);
  console.log(n, 'x', n, out.map(p => `${p.hard}(${p.top})`).join(' '));
  return out.map(p => p.room.map(g => g.toString(36)).join(''));
}

// 아파트 층: 한 층에 여섯 집
const FLOORS = [
  floor(4, 6, [1, 2], [0, .8]), floor(5, 6, [1, 2], [.1, .8]), floor(5, 6, [2, 2], [.3, 1]),
  floor(6, 6, [2, 2], [0, .5]), floor(6, 6, [2, 3], [.4, 1]),
  floor(7, 6, [2, 2], [0, .6]), floor(7, 6, [2, 3], [.4, 1]),
  floor(8, 6, [2, 3], [0, .6]), floor(8, 6, [3, 4], [.3, 1]), floor(9, 6, [2, 4], [.4, 1])
];
const DAILY = floor(6, 40, [2, 3], [.3, 1]);   // 오늘의 집: 날짜에 따라 하나를 골라 돌리거나 뒤집어 쓴다
fs.writeFileSync(path.join(__dirname, '../../games/bunny/puzzles.js'),
  `// tools/bunny/make.js가 만든 문제. 글자 하나 = 칸 하나가 들어 있는 방 번호\nconst BUNNY_FLOORS = ${JSON.stringify(FLOORS, null, 1)};\nconst BUNNY_DAILY = ${JSON.stringify(DAILY, null, 1)};\n`);

// 확인: 답이 하나이고 힌트로 풀리며 방이 모두 이어져 있는지
for (const p of [...FLOORS.flat(), ...DAILY]) {
  const n = Math.sqrt(p.length), room = [...p].map(x => parseInt(x, 36)), a = answers(n, room, 3), s = L.solve(n, room);
  if (a.length !== 1 || a[0].some((x, r) => r * n + x !== s.rabbits[r]) || !room.every(g => joined(n, room, g))) throw Error('잘못된 문제 ' + p);
}
console.log('모두 확인:', FLOORS.flat().length, '+', DAILY.length);
