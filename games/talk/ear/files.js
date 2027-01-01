// 모델 파일을 받아 기기에 두고(Cache API) 받은 만큼을 알려 준다. worker.js와 worker-ko.js가 함께 쓴다
// 배포 서버의 파일 크기 제한(25MB) 때문에 큰 파일은 20MB씩 나눠 두고 받아서 이어 붙인다
self.FILES = (cacheName, total) => {
  let got = 0, shown = -1;
  async function part(name) {
    let cache = null;
    try { cache = await caches.open(cacheName); } catch (e) { /* 저장할 수 없는 창이면 매번 받는다 */ }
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
      const pct = Math.min(99, Math.floor(got / total * 100));
      if (pct !== shown) postMessage({ type: 'progress', pct: shown = pct });
    }
    const bytes = await new Blob(chunks).arrayBuffer();
    if (cache && !hit) await cache.put(name, new Response(bytes)).catch(() => {});
    return bytes;
  }
  // [조각 이름들, 모두 합친 크기(0이면 재지 않음)] → Uint8Array
  return async ([parts, size]) => {
    const bufs = [];
    for (const p of parts) bufs.push(new Uint8Array(await part(p)));
    const all = new Uint8Array(bufs.reduce((n, b) => n + b.length, 0));
    let at = 0;
    for (const b of bufs) { all.set(b, at); at += b.length; }
    if (size && all.length !== size) { await caches.delete(cacheName).catch(() => {}); throw new Error('size'); }
    return all;
  };
};
