// 토끼 스도쿠의 규칙과 생각하는 순서. 게임(힌트)과 문제 만드는 도구(tools/bunny/make.js)가 함께 쓴다.
// 판: n×n칸, room[칸] = 방 번호(0~n-1). 가로줄·세로줄·방마다 토끼 한 마리, 토끼끼리는 대각선으로도 닿지 않는다.
(function (root) {
  const cache = {};
  // 칸 c에 토끼가 있으면 같은 줄이나 바로 옆이라서 토끼가 살 수 없는 칸들 (같은 방은 seen에서 더한다)
  function around(n, c) {
    const key = n * 100 + c;
    if (cache[key]) return cache[key];
    const r = c / n | 0, k = c % n, s = [];
    for (let d = 0; d < n * n; d++) {
      const y = d / n | 0, x = d % n;
      if (d !== c && (y === r || x === k || (Math.abs(y - r) < 2 && Math.abs(x - k) < 2))) s.push(d);
    }
    return cache[key] = s;
  }
  function seen(n, room, c) {
    const s = new Set(around(n, c));
    room.forEach((g, d) => { if (g === room[c] && d !== c) s.add(d); });
    return s;
  }
  // 토끼 한 마리씩 들어갈 묶음들: 방 → 가로줄 → 세로줄
  function units(n, room) {
    const u = [];
    for (const [kind, of] of [['room', c => room[c]], ['row', c => c / n | 0], ['col', c => c % n]])
      for (let i = 0; i < n; i++) u.push({ kind, i, cells: room.map((_, c) => c).filter(c => of(c) === i) });
    return u;
  }

  // 다음에 알 수 있는 것 하나. rabbits: 놓은 칸(Set), out: ✕인 칸(Set, 저절로 표시된 것 포함)
  // {type: 'put', cell, unit} 또는 {type: 'cross', cells, why, ...}. why: near · only · block · set
  function next(n, room, rabbits, out) {
    for (const c of rabbits) {
      const cells = [...seen(n, room, c)].filter(d => !out.has(d) && !rabbits.has(d));
      if (cells.length) return { type: 'cross', why: 'near', cells, from: c, level: 0 };
    }
    const all = units(n, room).filter(u => !u.cells.some(c => rabbits.has(c)))
      .map(u => ({ ...u, free: u.cells.filter(c => !out.has(c)) }));
    for (const u of all) if (u.free.length === 1) return { type: 'put', cell: u.free[0], unit: u, level: 1 };

    const line = { row: c => c / n | 0, col: c => c % n, room: c => room[c] };
    // 한 묶음의 남은 자리가 모두 다른 묶음 안에 있으면, 그 묶음의 나머지 칸은 ✕
    for (const u of all) for (const k of u.kind === 'room' ? ['row', 'col'] : ['room']) {
      const i = line[k](u.free[0]);
      if (!u.free.every(c => line[k](c) === i)) continue;
      const v = all.find(v => v.kind === k && v.i === i);
      const cells = v ? v.free.filter(c => !u.free.includes(c)) : [];
      if (cells.length) return { type: 'cross', why: 'only', cells, unit: u, into: v, level: 2 };
    }
    // 여기에 살면 어떤 묶음에 자리가 하나도 남지 않는 칸은 ✕ (남은 자리가 적은 묶음부터)
    for (const u of [...all].sort((a, b) => a.free.length - b.free.length)) {
      const cells = [];
      for (let c = 0; c < n * n; c++) {
        if (out.has(c) || rabbits.has(c) || u.free.includes(c)) continue;
        const s = seen(n, room, c);
        if (u.free.every(d => s.has(d))) cells.push(c);
      }
      if (cells.length) return { type: 'cross', why: 'block', cells, unit: u, level: 2 };
    }
    // 방 k개의 남은 자리가 줄 k개 안에 모두 있으면 그 줄들의 나머지 칸은 ✕ (반대도 같다)
    for (let k = 2; k <= 4; k++) for (const [a, b] of [['room', 'row'], ['room', 'col'], ['row', 'room'], ['col', 'room']]) {
      const A = all.filter(u => u.kind === a);
      const pick = (from, set) => {
        if (set.length === k) {
          const into = new Set(set.flatMap(u => u.free.map(line[b])));
          if (into.size !== k) return null;
          const mine = new Set(set.flatMap(u => u.free));
          const cells = all.filter(u => u.kind === b && into.has(u.i)).flatMap(u => u.free).filter(c => !mine.has(c));
          return cells.length ? { type: 'cross', why: 'set', cells, units: set, kind: a, into: b, k, level: k + 1 } : null;
        }
        for (let i = from; i < A.length; i++) { const r = pick(i + 1, [...set, A[i]]); if (r) return r; }
        return null;
      };
      const r = pick(0, []);
      if (r) return r;
    }
    return null;
  }

  // 힌트만 따라가서 끝까지 풀어 본다. 못 풀면 null
  function solve(n, room) {
    const rabbits = new Set(), out = new Set();
    let hard = 0, top = 0;
    while (rabbits.size < n) {
      const h = next(n, room, rabbits, out);
      if (!h) return null;
      if (h.type === 'put') rabbits.add(h.cell); else h.cells.forEach(c => out.add(c));
      hard += [0, 1, 4, 10, 16, 24][h.level];
      top = Math.max(top, h.level);
    }
    return { rabbits: [...rabbits].sort((a, b) => a - b), hard, top };
  }

  const api = { around, seen, units, next, solve };
  if (typeof module !== 'undefined') module.exports = api; else root.BUNNY_LOGIC = api;
})(this);
