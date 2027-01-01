// 기기 안에서 한국어 말소리를 글자로 바꾸는 일꾼 (Web Worker). 소리는 기기 밖으로 나가지 않는다
// 모델: SenseVoice Small (FunASR, Alibaba), 한국어 조각만 남긴 것. 만드는 법: tools/talk-ear/make_ko.py
// 실행기: ONNX Runtime Web 1.18 (Microsoft, MIT). 이 모델을 쓸 수 없는 기기에서는 worker-ko.js가 듣는다
// 주고받는 말: load → progress·ready·failed,  hear { id, pcm, hints } → heard { id, texts, fixes, why, ms }
//   hints: 지금 질문에 나올 만한 낱말들.  fixes: 들은 말에서 그 낱말과 소리가 비슷한 곳을 바꾼 문장 [{ text, word, off }] (off가 작을수록 비슷하다)
importScripts('ort.js', 'files.js');

const CACHE = 'talk-ear-1', WASM = [['ort-wasm-simd.wasm'], 10595041];
let net, words, mean, scale, tail, LANG, NORM;

async function load() {
  ort.env.wasm.numThreads = 1;
  const info = JSON.parse(new TextDecoder().decode(await self.FILES(CACHE, 1e12)([['ko2/info.json'], 0])));
  ({ words, mean, scale, lang: LANG, norm: NORM } = info);
  const fetchFile = self.FILES(CACHE, WASM[1] + info.packed);
  ort.env.wasm.wasmBinary = (await fetchFile(WASM)).buffer;
  // 메모리를 아끼려고 조각을 하나씩 받아 풀면서 한 덩어리에 채운다
  const model = new Uint8Array(info.size), zip = new DecompressionStream('gzip'), put = zip.writable.getWriter(), get = zip.readable.getReader();
  const fill = (async () => { let at = 0; for (;;) { const { done, value } = await get.read(); if (done) return at; model.set(value, at); at += value.length; } })();
  const feed = (async () => { for (let i = 0; i < info.parts; i++) await put.write(await fetchFile([[`ko2/net.${i}.bin`], 0])); await put.close(); })();
  const [at] = await Promise.all([fill, feed]);
  if (at !== info.size) { await caches.delete(CACHE).catch(() => {}); throw new Error('size'); }
  postMessage({ type: 'opening' });
  net = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], enableCpuMemArena: false });
  // 글자 → 그 글자로 시작하는 조각들 (낱말을 소리와 견줄 때 쓴다)
  tail = new Map();
  words.forEach((w, i) => { const t = w.replace('▁', ''); if (/^[가-힣]/.test(t)) { if (!tail.has(t[0])) tail.set(t[0], []); tail.get(t[0]).push([t, i]); } });
  await hear(new Float32Array(16000), []);   // 첫 실행은 느려서 미리 한 번 돌려 둔다
}

// ── 소리 → 80칸 로그 멜 (kaldi fbank와 같은 계산. 모델을 배울 때 쓴 값이라 바꾸지 않는다) ──
const FRAME = 400, HOP = 160, FFT = 512, MELS = 80, STACK = 7, SKIP = 6;
const win = Float64Array.from({ length: FRAME }, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (FRAME - 1)));
const mel = f => 1127 * Math.log(1 + f / 700);
const bank = (() => {
  const lo = mel(20), step = (mel(8000) - lo) / (MELS + 1), out = [];
  for (let m = 0; m < MELS; m++) {
    const left = lo + m * step, mid = left + step, right = mid + step, w = [];
    for (let k = 0; k < FFT / 2; k++) {
      const x = mel(k * 16000 / FFT);
      if (x > left && x < right) w.push([k, x <= mid ? (x - left) / step : (right - x) / step]);
    }
    out.push(w);
  }
  return out;
})();
const COS = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.cos(2 * Math.PI * i / FFT));
const SIN = Float64Array.from({ length: FFT / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / FFT));
function fft(re, im) {
  for (let i = 1, j = 0; i < FFT; i++) {
    let b = FFT >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; }   // im은 모두 0이라 바꿀 것이 없다
  }
  for (let n = 2; n <= FFT; n <<= 1) for (let i = 0, half = n >> 1, gap = FFT / n; i < FFT; i += n) for (let k = 0; k < half; k++) {
    const c = COS[k * gap], s = SIN[k * gap], a = i + k, b = a + half;
    const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
    re[b] = re[a] - x; im[b] = im[a] - y;
    re[a] += x; im[a] += y;
  }
}
// 멜 7줄을 이어 붙인 것을 6줄 간격으로 뽑고 평균과 크기를 맞춘다
function features(pcm) {
  const n = 1 + Math.floor((pcm.length - FRAME) / HOP), mels = new Float32Array(n * MELS);
  const re = new Float64Array(FFT), im = new Float64Array(FFT), x = new Float64Array(FRAME);
  for (let f = 0; f < n; f++) {
    let sum = 0;
    for (let i = 0; i < FRAME; i++) sum += x[i] = pcm[f * HOP + i] * 32768;
    sum /= FRAME;
    for (let i = 0; i < FRAME; i++) x[i] -= sum;
    re.fill(0); im.fill(0);
    for (let i = FRAME - 1; i >= 0; i--) re[i] = (x[i] - .97 * x[Math.max(0, i - 1)]) * win[i];
    fft(re, im);
    for (let m = 0; m < MELS; m++) {
      let e = 0;
      for (const [k, w] of bank[m]) e += (re[k] * re[k] + im[k] * im[k]) * w;
      mels[f * MELS + m] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
  const rows = Math.ceil(n / SKIP), dim = MELS * STACK, out = new Float32Array(rows * dim), left = (STACK - 1) / 2;
  for (let r = 0; r < rows; r++) for (let s = 0; s < STACK; s++) {
    const f = Math.min(n - 1, Math.max(0, r * SKIP + s - left));
    for (let m = 0; m < MELS; m++) { const d = s * MELS + m; out[r * dim + d] = (mels[f * MELS + m] + mean[d]) * scale[d]; }
  }
  return [out, rows, dim];
}

// ── 글자 읽기 ── (CTC) 칸마다 조각의 확률이 나온다. 같은 조각이 이어지면 하나, 0은 빈칸
const BEAM = 8, LAG = 5, add = (a, b) => { if (a === -Infinity) return b; const m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); };
const write = ids => ids.map(t => words[t]).join('').replace(/▁/g, ' ').replace(/\s+/g, ' ').replace('왜냐하면냐면', '왜냐면').trim();   // '왜냐면'을 겹쳐 적는 버릇이 있다
function nbest(P, T, V) {
  let beams = new Map([['', { ids: [], b: 0, n: -Infinity }]]);
  for (let t = 0; t < T; t++) {
    const row = P.subarray(t * V, (t + 1) * V), next = new Map(), on = [];
    for (let v = 1; v < V; v++) if (row[v] > -6) on.push(v);
    const at = (ids, key) => { let x = next.get(key); if (!x) next.set(key, x = { ids, b: -Infinity, n: -Infinity }); return x; };
    for (const [key, { ids, b, n }] of beams) {
      const all = add(b, n), last = ids[ids.length - 1], me = at(ids, key);
      me.b = add(me.b, all + row[0]);
      if (last) me.n = add(me.n, n + row[last]);
      for (const v of on) { const x = at([...ids, v], key + ',' + v); x.n = add(x.n, (v === last ? b : all) + row[v]); }
    }
    beams = new Map([...next].sort((a, b) => add(b[1].b, b[1].n) - add(a[1].b, a[1].n)).slice(0, BEAM));
  }
  const list = [...beams.values()].map(x => ({ ids: x.ids, p: add(x.b, x.n) }));
  return list.filter(x => x.p > list[0].p - LAG).map(x => x.ids);
}
// 낱말 하나가 들은 소리의 어느 곳과 가장 비슷한지 찾는다. 가장 그럴듯한 읽기보다 얼마나 덜 그럴듯한지(off)와 그 자리를 돌려준다
function spot(word, P, T, V, best) {
  const n = word.length, arcs = [];
  for (let i = 0; i < n; i++) for (const [t, id] of tail.get(word[i]) || []) if (word.startsWith(t, i)) arcs.push({ from: i, to: i + t.length, id });
  // 상태: 글자 자리 사이의 빈칸(gap[i])과 조각(arcs[k]). 값은 [점수, 시작한 칸]
  let gap = Array(n + 1).fill(null), on = Array(arcs.length).fill(null), top = null;
  const better = (a, b) => !a ? b : !b ? a : a[0] >= b[0] ? a : b;
  for (let t = 0; t < T; t++) {
    const row = t * V, was = gap, on0 = on, base = best[t];
    const ends = Array(n + 1).fill(null);
    arcs.forEach((a, k) => { ends[a.to] = better(ends[a.to], on0[k]); });
    on = arcs.map((a, k) => {
      let from = a.from === 0 ? [0, t] : was[a.from];
      for (let j = 0; a.from && j < arcs.length; j++) if (arcs[j].to === a.from && arcs[j].id !== a.id) from = better(from, on0[j]);
      const x = better(from, on0[k]);
      return x && [x[0] + P[row + a.id] - base, x[1]];
    });
    gap = was.map((g, i) => { const x = i && i < n ? better(g, ends[i]) : null; return x && [x[0] + P[row] - base, x[1]]; });
    arcs.forEach((a, k) => { if (a.to === n && on[k] && (!top || on[k][0] > top.score)) top = { score: on[k][0], from: on[k][1], to: t }; });
  }
  return top;
}
async function hear(pcm, hints) {
  const wide = new Float32Array(pcm.length + 4800);
  wide.set(pcm, 1600);
  const [x, rows, dim] = features(wide), one = v => new ort.Tensor('int32', Int32Array.from([v]), [1]);
  const { logits } = await net.run({ x: new ort.Tensor('float32', x, [1, rows, dim]), x_length: one(rows), language: one(LANG), text_norm: one(NORM) });
  const V = logits.dims[2], T = logits.dims[1] - 4, P = logits.data.subarray(4 * V);   // 앞 네 칸은 말의 종류나 기분을 나타내는 표시다
  const best = new Float32Array(T), path = [];
  for (let t = 0; t < T; t++) {
    const row = P.subarray(t * V, (t + 1) * V);
    let m = 0, all = 0;
    for (let v = 1; v < V; v++) if (row[v] > row[m]) m = v;
    for (const v of row) all += Math.exp(v - row[m]);
    all = row[m] + Math.log(all);
    for (let v = 0; v < V; v++) row[v] -= all;
    best[t] = row[m];
    path.push(m);
  }
  const bare = s => s.replace(/[^가-힣0-9]/g, ''), texts = nbest(P, T, V).map(write).filter((s, i, l) => s && l.findIndex(x => bare(x) === bare(s)) === i);   // 띄어쓰기만 다른 것은 하나로
  const plain = path.map((id, t) => ({ id, t })).filter(({ id, t }) => id && id !== path[t - 1]), fixes = [];
  const whole = write(plain.map(p => p.id)).replace(/[^가-힣]/g, '');
  for (const hint of hints || []) {
    const w = hint.replace(/[^가-힣]/g, '');
    if (!w || whole.includes(w)) continue;
    const hit = spot(w, P, T, V, best);
    if (!hit) continue;
    const inside = plain.filter(p => p.t >= hit.from && p.t <= hit.to), before = plain.filter(p => p.t < hit.from), after = plain.filter(p => p.t > hit.to);
    const head = write(before.map(p => p.id)), rest = write(after.map(p => p.id));
    // 조각이 낱말 앞뒤에 붙어 있었는지(띄어쓰기) 그대로 둔다
    const lead = inside.length && words[inside[0].id][0] !== '▁' ? '' : ' ', trail = inside.length && after.length && words[after[0].id][0] !== '▁' ? '' : ' ';
    fixes.push({ text: (head + (head ? lead : '') + hint + trail + rest).replace(/\s+/g, ' ').trim(), word: hint, off: +(-hit.score / w.length).toFixed(2), all: !head && !rest.replace(/[^가-힣]/g, '') });
  }
  return { texts, fixes: fixes.sort((a, b) => a.off - b.off).slice(0, 6) };
}

let line = Promise.resolve();
onmessage = ({ data }) => {
  if (data.type === 'load') {
    line = load().then(() => postMessage({ type: 'ready' }), e => postMessage({ type: 'failed', why: String(e && e.message || e) }));
  } else if (data.type === 'hear') {
    line = line.then(async () => {
      const t = performance.now();
      let out = { texts: [], fixes: [] }, why = '';
      try { out = await hear(data.pcm, data.hints); } catch (e) { why = String(e && e.message || e); }
      postMessage({ type: 'heard', id: data.id, ...out, why, ms: Math.round(performance.now() - t) });
    });
  }
};
