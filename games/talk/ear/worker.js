// 기기 안에서 영어 말소리를 글자로 바꾸는 일꾼 (Web Worker). 소리는 기기 밖으로 나가지 않는다
// 모델: Moonshine base (Useful Sensors, MIT), 실행기: ONNX Runtime Web 1.18 (Microsoft, MIT)
// 배포 서버의 파일 크기 제한(25MB) 때문에 모델은 20MB씩 나눠 두고 받아서 이어 붙인다
importScripts('ort.js');

const CACHE = 'talk-ear-1';   // 모델 파일을 바꾸면 숫자를 올린다
const FILES = {
  wasm: [['ort-wasm-simd.wasm'], 10595041],
  enc: [['enc.0.bin', 'enc.1.bin'], 20513063],
  dec: [['dec.0.bin', 'dec.1.bin', 'dec.2.bin'], 42498870],
  words: [['words.json'], 0],
};
const TOTAL = Object.values(FILES).reduce((n, [, size]) => n + size, 0);
const LAYERS = 8, HEADS = 8, HEAD_DIM = 52, START = 1, END = 2;
let enc, dec, words, got = 0, shown = -1;

async function fetchPart(name) {
  let cache = null;
  try { cache = await caches.open(CACHE); } catch (e) { /* 저장할 수 없는 창이면 매번 받는다 */ }
  const hit = cache && await cache.match(name);
  const res = hit || await fetch(name);
  if (!res.ok) throw new Error(`${name} ${res.status}`);
  const chunks = [];
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    const pct = Math.min(99, Math.floor(got / TOTAL * 100));
    if (pct !== shown) postMessage({ type: 'progress', pct: shown = pct });
  }
  const bytes = await new Blob(chunks).arrayBuffer();
  if (cache && !hit) await cache.put(name, new Response(bytes)).catch(() => {});
  return bytes;
}
async function fetchFile([parts, size]) {
  const bufs = [];
  for (const p of parts) bufs.push(new Uint8Array(await fetchPart(p)));
  const all = new Uint8Array(bufs.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of bufs) { all.set(b, at); at += b.length; }
  if (size && all.length !== size) { await caches.delete(CACHE).catch(() => {}); throw new Error('size'); }
  return all;
}
async function load() {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = (await fetchFile(FILES.wasm)).buffer;
  const opt = { executionProviders: ['wasm'] };
  words = JSON.parse(new TextDecoder().decode(await fetchFile(FILES.words)));
  enc = await ort.InferenceSession.create(await fetchFile(FILES.enc), opt);
  dec = await ort.InferenceSession.create(await fetchFile(FILES.dec), opt);
  await hear(new Float32Array(16000));   // 첫 실행은 느려서 미리 한 번 돌려 둔다
}

const ids = list => new ort.Tensor('int64', BigInt64Array.from(list, BigInt), [1, list.length]);
const flag = on => new ort.Tensor('bool', [on], [1]);
function step(token, state, past) {
  const feeds = { input_ids: ids([token]), encoder_hidden_states: state, use_cache_branch: flag(!!past) };
  for (let i = 0; i < LAYERS; i++) for (const who of ['decoder', 'encoder']) for (const kv of ['key', 'value']) {
    feeds[`past_key_values.${i}.${who}.${kv}`] = past ? past[`${i}.${who}.${kv}`] : new ort.Tensor('float32', new Float32Array(0), [1, HEADS, 0, HEAD_DIM]);
  }
  return dec.run(feeds);
}
function keep(out, past) {
  const next = {};
  for (let i = 0; i < LAYERS; i++) for (const who of ['decoder', 'encoder']) for (const kv of ['key', 'value']) {
    const k = `${i}.${who}.${kv}`;
    next[k] = past && who === 'encoder' ? past[k] : out[`present.${k}`];   // 소리 쪽 값은 처음 한 번만 나온다
  }
  return next;
}
// 가장 그럴듯한 글자 조각 n개. 확률이 1등의 1/20보다 낮으면 버린다
function best(logits, n, skipEnd) {
  const top = [];
  for (let i = 0; i < logits.length; i++) {
    if (skipEnd && i === END) continue;
    if (top.length < n || logits[i] > top[top.length - 1][1]) {
      top.push([i, logits[i]]);
      top.sort((a, b) => b[1] - a[1]);
      if (top.length > n) top.pop();
    }
  }
  return top.filter(t => t[1] > top[0][1] - 3).map(t => t[0]);
}
function toText(tokens) {
  const bytes = [];
  const utf8 = new TextEncoder();
  for (const t of tokens) {
    const w = words[t] || '';
    const hex = /^<0x([0-9A-F]{2})>$/.exec(w);
    if (hex) bytes.push(parseInt(hex[1], 16)); else bytes.push(...utf8.encode(w.replace(/▁/g, ' ')));
  }
  return new TextDecoder().decode(new Uint8Array(bytes)).trim();
}
// 16kHz 소리 → 후보 문장들. 첫 조각이 갈리는 후보를 셋까지 끝까지 읽어 본다
async function hear(pcm) {
  const state = (await enc.run({ input_values: new ort.Tensor('float32', pcm, [1, pcm.length]) })).last_hidden_state;
  const max = Math.min(60, Math.ceil(pcm.length / 16000 * 6.5) + 3);
  const first = await step(START, state, null);
  const past0 = keep(first, null);
  const texts = [];
  for (const t0 of best(first.logits.data, 3, true)) {
    const out = [t0];
    let past = past0;
    while (out.length < max) {
      const o = await step(out[out.length - 1], state, past);
      past = keep(o, past);
      const t = best(o.logits.data, 1)[0];
      if (t === END) break;
      out.push(t);
    }
    const text = toText(out);
    if (text && !texts.includes(text)) texts.push(text);
  }
  return texts;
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
