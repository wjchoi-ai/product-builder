// 기기 안에서 한국어 말소리를 글자로 바꾸는 일꾼 (Web Worker). 소리는 기기 밖으로 나가지 않는다
// 모델: 한국어 Zipformer transducer (icefall, Apache 2.0), 실행기: ONNX Runtime Web 1.18 (Microsoft, MIT)
// 주고받는 말은 worker.js와 같다: load → progress·ready·failed, hear { id, pcm } → heard { id, texts, why, ms }
importScripts('ort.js', 'files.js');

const CACHE = 'talk-ear-1';   // worker.js와 같은 곳. 실행기 파일(wasm)을 함께 쓴다
const PARTS = {
  wasm: [['ort-wasm-simd.wasm'], 10595041],
  enc: [['ko/enc.0.bin', 'ko/enc.1.bin', 'ko/enc.2.bin', 'ko/enc.3.bin'], 70784728],
  dec: [['ko/dec.0.bin'], 2844692],
  join: [['ko/join.0.bin'], 2581421],
  words: [['ko/words.json'], 0],
};
const fetchFile = self.FILES(CACHE, Object.values(PARTS).reduce((n, [, size]) => n + size, 0));
let enc, dec, join, words;

async function load() {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = (await fetchFile(PARTS.wasm)).buffer;
  const opt = { executionProviders: ['wasm'] };
  words = JSON.parse(new TextDecoder().decode(await fetchFile(PARTS.words)));
  enc = await ort.InferenceSession.create(await fetchFile(PARTS.enc), opt);
  dec = await ort.InferenceSession.create(await fetchFile(PARTS.dec), opt);
  join = await ort.InferenceSession.create(await fetchFile(PARTS.join), opt);
  await hear(new Float32Array(16000));   // 첫 실행은 느려서 미리 한 번 돌려 둔다
}

// ── 소리 → 80칸 로그 멜 (kaldi fbank와 같은 계산. 모델을 배울 때 쓴 값이라 바꾸지 않는다) ──
const FRAME = 400, HOP = 160, FFT = 512, MELS = 80;
const win = Float64Array.from({ length: FRAME }, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / (FRAME - 1))) ** .85);
const mel = f => 1127 * Math.log(1 + f / 700);
const bank = (() => {
  const lo = mel(20), step = (mel(7600) - lo) / (MELS + 1), out = [];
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
function fbank(pcm) {
  const n = Math.floor((pcm.length + HOP / 2) / HOP), out = new Float32Array(n * MELS);
  const re = new Float64Array(FFT), im = new Float64Array(FFT), x = new Float64Array(FRAME);
  const at = i => pcm[i < 0 ? -i - 1 : i >= pcm.length ? 2 * pcm.length - 1 - i : i] || 0;   // 양 끝은 거울처럼 접는다
  for (let f = 0; f < n; f++) {
    const start = f * HOP + HOP / 2 - FRAME / 2;
    let sum = 0;
    for (let i = 0; i < FRAME; i++) sum += x[i] = at(start + i);
    sum /= FRAME;
    for (let i = 0; i < FRAME; i++) x[i] -= sum;
    re.fill(0); im.fill(0);
    for (let i = FRAME - 1; i >= 0; i--) re[i] = (x[i] - .97 * x[Math.max(0, i - 1)]) * win[i];
    fft(re, im);
    for (let m = 0; m < MELS; m++) {
      let e = 0;
      for (const [k, w] of bank[m]) e += (re[k] * re[k] + im[k] * im[k]) * w;
      out[f * MELS + m] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
  return [out, n];
}

// ── 글자 읽기 ── 그럴듯한 문장 넷을 함께 끌고 가며 읽는다 (beam search)
const BEAM = 4, BLANK = 0, UNK = 2, DIM = 512;
const memo = new Map();   // 앞 두 조각 → 다음 조각을 고를 때 쓰는 값
async function after(a, b) {
  const key = a * 10000 + b;
  if (!memo.has(key)) {
    if (memo.size > 3000) memo.clear();
    memo.set(key, (await dec.run({ y: new ort.Tensor('int64', BigInt64Array.from([a, b], BigInt), [1, 2]) })).decoder_out.data.slice());
  }
  return memo.get(key);
}
const add = (a, b) => { const m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); };
async function hear(pcm) {
  const wide = new Float32Array(pcm.length + 6400);   // 끝 글자가 잘리지 않게 조용한 틈을 붙인다
  wide.set(pcm, 1600);
  const [mels, n] = fbank(wide);
  const o = await enc.run({ x: new ort.Tensor('float32', mels, [1, n, MELS]), x_lens: new ort.Tensor('int64', BigInt64Array.from([BigInt(n)]), [1]) });
  const state = o.encoder_out.data, frames = Number(o.encoder_out_lens.data[0]);
  let beams = [{ out: [], p: 0 }];
  for (let f = 0; f < frames; f++) {
    const one = state.subarray(f * DIM, (f + 1) * DIM), k = beams.length;
    const E = new Float32Array(k * DIM), D = new Float32Array(k * DIM);
    for (let i = 0; i < k; i++) {
      const s = beams[i].out;
      E.set(one, i * DIM);
      D.set(await after(s[s.length - 2] ?? (s.length ? BLANK : -1), s[s.length - 1] ?? BLANK), i * DIM);
    }
    const { logit } = await join.run({ encoder_out: new ort.Tensor('float32', E, [k, DIM]), decoder_out: new ort.Tensor('float32', D, [k, DIM]) });
    const V = logit.dims[1], next = new Map();
    for (let i = 0; i < k; i++) {
      const row = logit.data.subarray(i * V, (i + 1) * V);
      let top = -Infinity, all = 0;
      for (const v of row) if (v > top) top = v;
      for (const v of row) all += Math.exp(v - top);
      const base = beams[i].p - top - Math.log(all);
      for (let t = 0; t < V; t++) {
        if (row[t] < top - 7 && t !== BLANK) continue;
        const out = t === BLANK || t === UNK ? beams[i].out : [...beams[i].out, t], key = out.join();
        const old = next.get(key), p = base + row[t];
        if (old) old.p = add(old.p, p); else next.set(key, { out, p });
      }
    }
    beams = [...next.values()].sort((a, b) => b.p - a.p).slice(0, BEAM);
  }
  const texts = beams.sort((a, b) => b.p - a.p).map(b => b.out.map(t => words[t]).join('').replace(/▁/g, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
  return texts.filter((t, i) => t && texts.indexOf(t) === i);
}

let line = Promise.resolve();
onmessage = ({ data }) => {
  if (data.type === 'load') {
    line = load().then(() => postMessage({ type: 'ready' }), e => postMessage({ type: 'failed', why: String(e && e.message || e) }));
  } else if (data.type === 'hear') {
    line = line.then(async () => {
      const t = performance.now();
      let texts = [], why = '';
      try { texts = await hear(data.pcm); } catch (e) { why = String(e && e.message || e); }
      postMessage({ type: 'heard', id: data.id, texts, why, ms: Math.round(performance.now() - t) });
    });
  }
};
