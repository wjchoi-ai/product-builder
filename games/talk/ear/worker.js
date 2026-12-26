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
// 가장 그럴듯한 글자 조각 셋을 [번호, 1등과의 점수 차이]로. skipEnd면 '끝' 표시를 뺀다
function best(logits, skipEnd) {
  const ids = [];
  for (let i = 0; i < logits.length; i++) {
    if (skipEnd && i === END) continue;
    if (ids.length === 3 && logits[i] <= logits[ids[2]]) continue;
    ids.push(i);
    ids.sort((a, b) => logits[b] - logits[a]);
    if (ids.length > 3) ids.pop();
  }
  return ids.map(i => [i, logits[ids[0]] - logits[i]]);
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
const GAP = 3, FORKS = 4, EXTRA_MS = 500;
// 16kHz 소리 → 후보 문장들. 첫 후보는 가장 그럴듯한 문장이고, 나머지는 가장 헷갈린 자리(최대 넷)에서
// 다음으로 그럴듯한 조각을 골라 다시 읽은 문장이다 ("Is art hot?" / "Is earth hot?")
async function hear(pcm) {
  const state = (await enc.run({ input_values: new ort.Tensor('float32', pcm, [1, pcm.length]) })).last_hidden_state;
  const max = Math.min(120, Math.ceil(pcm.length / 16000 * 6.5) + 3);
  // out: 지금까지 고른 조각, past: 마지막 조각을 넣기 직전의 기억
  const read = async (out, past, forks) => {
    while (out.length < max) {
      const o = await step(out.length ? out[out.length - 1] : START, state, past);
      past = keep(o, past);
      const [[top], ...rest] = best(o.logits.data, !out.length);
      if (forks && top !== END) {
        for (const [id, gap] of rest) if (gap < GAP && id !== END) forks.push({ gap, out: [...out, id], past });
        forks.sort((a, b) => a.gap - b.gap);
        forks.length = Math.min(forks.length, FORKS);
      }
      if (top === END) break;
      out.push(top);
    }
    return toText(out);
  };
  const forks = [];
  const t0 = performance.now();
  const texts = [await read([], null, forks)];
  const t1 = performance.now(), once = t1 - t0;
  for (const f of forks) {
    if (performance.now() - t1 + once > EXTRA_MS) break;   // 긴 말은 후보를 덜 읽어 대답이 늦지 않게
    texts.push(await read(f.out, f.past, null));
  }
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
