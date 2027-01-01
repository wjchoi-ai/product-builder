// 게임이 직접 듣는 귀. 브라우저 음성 인식이 두 번째부터 멈추는 아이폰에서 쓴다
// 마이크 소리를 받아 말이 끝난 곳을 찾고, 기기 안의 모델(worker.js)로 글자로 바꾼다. 소리는 밖으로 나가지 않는다
// EAR.Rec은 SpeechRecognition과 같은 모양(start·stop·abort·onresult·onerror·onend)이라 바꿔 끼울 수 있다
// 친구가 말하는 동안 마이크를 켜 두면 아이폰이 소리를 통화용으로 줄이므로, 차례마다 열고 말이 끝나면 바로 닫는다
window.EAR = (() => {
  const RATE = 16000, LOG_KEY = 'talk-ear-log', LOG_MAX = 60;
  // 켜지는 데 0.2~0.8초(아이폰)가 걸려, 그 사이에 말하면 첫부분이 잘린다. 켜지면 '딩' 소리로 말할 때를 알린다
  const DING_MS = 320;    // 딩 소리가 마이크로 되돌아오는 시간까지
  const EARLY_MS = 400;   // 이보다 일찍 시작된 말은 켜지기 전에 시작한 것으로 본다
  const MAX_MS = 20000;   // 한 번에 듣는 가장 긴 말
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ok = !!(navigator.mediaDevices?.getUserMedia && Ctx && window.Worker && window.WebAssembly);

  // ── 모델 ──
  let worker = null, loading = null, ready = false, pct = 0, nextId = 1, lang = 'en', drop = null;
  const waiting = new Map(), watchers = new Set();
  // 한국어는 worker-ko2.js(더 정확함, 약 155MB)가 듣는다. 읽어 들이다 화면이 꺼졌거나(메모리 부족) 오류가 난 기기에서는 작은 worker-ko.js를 쓴다
  // 읽는 동안 TRY_KEY를 켜 두고 끝나면 지운다. 두 번 이어서 켜진 채로 남아 있으면 그 기기에는 무리인 것이다
  const TRY_KEY = 'talk-ear-ko2', tries = () => { try { return +localStorage.getItem(TRY_KEY) || 0; } catch (e) { return 0; } };
  const mark = n => { try { if (n) localStorage.setItem(TRY_KEY, n); else localStorage.removeItem(TRY_KEY); } catch (e) { /* 무시 */ } };
  const canBig = () => typeof DecompressionStream === 'function' && tries() < 2;
  let big = false;
  // 듣는 말을 고른다 (en: worker.js, ko: worker-ko2.js). 메모리를 아끼려고 모델은 하나만 띄운다. 받은 파일은 기기에 남아 있다
  function use(next) {
    if (next === lang) return;
    lang = next;
    if (loading) drop('language');
  }
  function load() {
    if (loading) return loading;
    pct = 0;
    loading = new Promise((resolve, reject) => {
      const fail = why => {
        worker?.terminate();
        worker = loading = null;
        ready = false;
        for (const done of waiting.values()) done({ texts: [], why, ms: 0 });
        waiting.clear();
        reject(new Error(why));
      };
      drop = fail;
      big = lang === 'ko' && canBig();
      worker = new Worker(lang !== 'ko' ? 'ear/worker.js' : big ? 'ear/worker-ko2.js' : 'ear/worker-ko.js');
      worker.onerror = e => fail(e.message || 'worker');
      worker.onmessage = ({ data }) => {
        if (data.type === 'opening') mark(tries() + 1);   // 파일은 다 받았고 이제 메모리에 올린다
        else if (data.type === 'progress') { pct = data.pct; for (const w of watchers) w(pct); }
        else if (data.type === 'ready') { if (big) mark(0); ready = true; resolve(); }
        else if (data.type === 'failed') fail(data.why);
        else if (data.type === 'heard') { waiting.get(data.id)?.(data); waiting.delete(data.id); }
      };
      worker.postMessage({ type: 'load' });
    });
    return loading;
  }
  const hear = (pcm, hints) => new Promise(resolve => {
    if (!ready) return resolve({ texts: [], why: 'worker', ms: 0 });
    const id = nextId++;
    // 20초가 지나도 답이 없으면 일꾼이 멈춘 것이니 새로 시작하게 한다
    const slow = setTimeout(() => {
      waiting.delete(id);
      worker?.terminate();
      worker = loading = null;
      ready = false;
      resolve({ texts: [], why: 'slow', ms: 20000 });
    }, 20000);
    waiting.set(id, data => { clearTimeout(slow); resolve(data); });
    worker.postMessage({ type: 'hear', id, pcm, hints }, [pcm.buffer]);
  });

  // ── 기록 (부모님께 화면에 보여 준다. 이 기기에만 둔다) ──
  const list = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) { return []; } };
  function record(entry) {
    try { localStorage.setItem(LOG_KEY, JSON.stringify([...list(), { at: Date.now(), ...entry }].slice(-LOG_MAX))); } catch (e) { /* 저장할 수 없으면 넘어간다 */ }
  }
  // 마지막으로 들은 말에 질문과 대답을 덧붙인다 (글자는 맞는데 대답이 엉뚱했는지 볼 수 있게)
  function note(more) {
    const l = list();
    if (!l.length || l[l.length - 1].sec === undefined) return;
    Object.assign(l[l.length - 1], more);
    try { localStorage.setItem(LOG_KEY, JSON.stringify(l)); } catch (e) { /* 무시 */ }
  }
  function clear() { try { localStorage.removeItem(LOG_KEY); } catch (e) { /* 무시 */ } }

  // ── 소리 다듬기 ──
  function join(blocks) {
    const all = new Float32Array(blocks.reduce((n, b) => n + b.length, 0));
    let at = 0;
    for (const b of blocks) { all.set(b, at); at += b.length; }
    return all;
  }
  // 높은 소리를 걸러 내며 16kHz로 줄인다 (창을 씌운 sinc)
  function resample(x, from) {
    if (from === RATE) return x;
    const ratio = from / RATE, cut = Math.min(1, 1 / ratio), half = Math.ceil(12 / cut);
    const out = new Float32Array(Math.floor(x.length / ratio));
    for (let i = 0; i < out.length; i++) {
      const c = i * ratio, a = Math.max(0, Math.ceil(c - half)), b = Math.min(x.length - 1, Math.floor(c + half));
      let s = 0;
      for (let j = a; j <= b; j++) {
        const d = j - c, p = Math.PI * d * cut;
        s += x[j] * (p ? Math.sin(p) / p : 1) * (.5 + .5 * Math.cos(Math.PI * d / half));
      }
      out[i] = s * cut;
    }
    return out;
  }
  // 작은 목소리는 키우고, 너무 짧으면 뒤에 조용한 틈을 붙인다
  function prepare(blocks, from) {
    const x = resample(join(blocks), from);
    let peak = 0;
    for (const v of x) peak = Math.max(peak, Math.abs(v));
    const gain = peak ? Math.min(30, .7 / peak) : 1;
    const out = new Float32Array(Math.max(RATE, x.length + RATE * .2));
    for (let i = 0; i < x.length; i++) out[i] = x[i] * gain;
    return out;
  }

  // 모델은 짧은 소음이나 못 알아들은 소리에서 그럴듯한 긴 문장을 지어낸다. 소리 길이로 보아 할 수 없는 말을 거른다
  // 아이폰 기록: 소리 0.4초에 "I'm going to buy a shrimp on top of the house", 2.7초에 "5." 하나
  const MADE_UP = /thank(s| you)( very much)? for (watching|your time|listening)|transcript|subtitle|infected with/i;
  function possible(texts, loud) {
    const sec = loud / 1000;
    if (lang === 'ko') return texts.filter(t => { const n = (t.match(/[가-힣]/g) || []).length; return n && n <= 3 + sec * 9 && !(sec > 2.5 && n < 3); });
    const count = t => t.trim().split(/\s+/).length;
    const thanks = /^(thank you|thanks|you)\W*$/i, doubt = texts.some(t => MADE_UP.test(t));
    return texts.filter(t => !MADE_UP.test(t) && count(t) <= 1.5 + sec * 5 && !(sec > 2 && count(t) < 2) && !(doubt && thanks.test(t)));
  }
  // 마이크가 켜지자마자 난 짧은 소리(0.13초 이하, 낱말보다 짧다)와 다음 말 사이에 틈이 있으면 그 소리를 뗀다
  function trimStart(blocks, marks, ms) {
    const on = marks.indexOf(true), off = marks.indexOf(false, on), next = marks.indexOf(true, off);
    if (on < 0 || off < 0 || next < 0 || (off - on) * ms > 130 || (next - off) * ms < 170) return blocks;
    return blocks.slice(Math.max(off, next - Math.ceil(300 / ms)));
  }

  function audioSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* 없는 브라우저 */ } }

  function ding(ctx) {
    const t = ctx.currentTime + .01, g = ctx.createGain();
    g.connect(ctx.destination);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.18, t + .01);
    g.gain.exponentialRampToValueAtTime(.001, t + .13);
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(988, t);
    o.frequency.setValueAtTime(1319, t + .05);
    o.connect(g);
    o.start(t);
    o.stop(t + .14);
  }

  let tapFirst = false;
  // 아이폰은 마이크를 1분 넘게 안 쓰면, 누르지 않고 켜는 것을 막는다. 한 번 막히면 누를 때까지 계속 막힌다
  // (WebKit UserMediaPermissionRequestManagerProxy: 누른 순간에 켜면 괜찮다). 그래서 화면을 누른 그 순간에 잠깐 켰다가 끈다
  const IDLE_MS = 45000;
  let usedAt = 0, blocked = false, waking = null;
  const needsWake = () => ok && (blocked || !usedAt || Date.now() - usedAt > IDLE_MS);
  function wake() {
    if (waking) return waking;
    audioSession('play-and-record');
    const t0 = performance.now();
    return waking = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(async stream => {
      await new Promise(r => setTimeout(r, 150));   // 켜졌다는 것을 브라우저가 알아챌 틈
      stream.getTracks().forEach(t => t.stop());
      usedAt = Date.now();
      blocked = false;
      return true;
    }, e => { record({ why: `wake ${e.name} ${Math.round(performance.now() - t0)}ms` }); return false; }).finally(() => { waking = null; audioSession('playback'); });
  }
  class Rec {
    constructor() {
      this.quietMs = 900;     // 말이 이만큼 멈추면 끝난 것으로 본다
      this.state = 'idle';    // load(모델 준비) → open(마이크 켜기) → listen(듣기) → hear(알아듣기)
      this.over = false;
      this.reopened = false;
      this.denied = false;
      this.clipped = false;   // 켜지기 전에 말을 시작한 것 같을 때
    }
    get speaking() { return this.state === 'listen' && !!this.loud; }
    // 기다리는 시간을 재지 않아야 할 때
    get holding() { return this.state !== 'listen' || this.speaking; }
    set(state) { this.state = state; this.onstate?.(state, pct); }

    start() {
      if (tapFirst) this.ctx = new Ctx();   // 누른 순간에 만들어야 소리를 받을 수 있는 브라우저
      this.run();
    }
    async run() {
      try {
        if (!ready) {
          this.set('load');
          const w = p => { if (!this.over) this.onstate?.('load', p); };
          watchers.add(w);
          try { await load(); } catch (e) { return this.fail('model', e.message); } finally { watchers.delete(w); }
        }
        if (!this.over) await this.open();
      } catch (e) {
        this.fail(e.name === 'NotAllowedError' ? 'not-allowed' : e.name === 'BlockedAgain' ? 'blocked-again' : 'audio-capture', e.name === 'BlockedAgain' ? `마이크를 ${e.idle}초 안 씀` : `${e.name} ${e.message}`);
      }
    }
    async open() {
      this.set('open');
      if (waking) await waking;
      if (this.over) return;
      const t0 = performance.now(), idle = usedAt ? Math.round((Date.now() - usedAt) / 1000) : -1;
      audioSession('play-and-record');
      // 통화용 소리 처리(echoCancellation)를 켜면 아이폰이 다른 소리를 줄이므로 끈다
      this.stuck = setTimeout(() => this.fail('audio-capture', 'open timeout'), 30000);
      const ask = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const stream = await ask().catch(async e => {
        // 전에 잘 쓰던 마이크가 막히는 것은 화면을 오갈 때 잠깐 그런 것일 수 있다. 한 번만 다시 해 본다
        if (e.name !== 'NotAllowedError' || !list().some(x => x.sec !== undefined)) throw e;
        await new Promise(r => setTimeout(r, 700));
        return ask().catch(e2 => { throw Object.assign(new Error(e2.message), { name: e2.name === 'NotAllowedError' ? 'BlockedAgain' : e2.name, idle }); });
      });
      clearTimeout(this.stuck);
      blocked = false;
      usedAt = Date.now();
      this.gumMs = Math.round(performance.now() - t0);
      this.stream = stream;
      if (this.over) return this.close();
      const ctx = this.ctx = this.ctx || new Ctx();
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]);
      if (this.over) return this.close();
      if (ctx.state !== 'running') { tapFirst = true; return this.fail('needs-tap', ctx.state); }
      this.pre = []; this.blocks = []; this.marks = []; this.head = ''; this.loud = 0; this.quiet = 0; this.peak = 0; this.floor = .0015; this.alive = false;
      this.source = ctx.createMediaStreamSource(stream);
      this.node = ctx.createScriptProcessor(2048, 1, 1);
      this.node.onaudioprocess = e => this.take(new Float32Array(e.inputBuffer.getChannelData(0)));
      this.source.connect(this.node);
      this.node.connect(ctx.destination);
      this.openMs = Math.round(performance.now() - t0);
      this.openAt = performance.now();
      this.dinging = true;
      ding(ctx);
      // 마이크가 켜졌는데 소리가 전혀 안 들어오면 한 번 다시 열어 본다
      this.watch = setTimeout(() => {
        if (this.alive || this.state !== 'listen') return;
        if (this.reopened) return this.fail('no-sound', '');
        this.reopened = true;
        this.close();
        this.open().catch(e => this.fail('audio-capture', `${e.name} ${e.message}`));
      }, 2500);
      this.set('listen');
    }
    take(block) {
      if (this.state !== 'listen') return;
      let sum = 0;
      for (const v of block) sum += v * v;
      const rms = Math.sqrt(sum / block.length), ms = block.length / this.ctx.sampleRate * 1000;
      if (rms > 0) this.alive = true;
      if (this.head.length < 24) this.head += Math.min(9, Math.round(rms * 100));   // 켜진 뒤 1초쯤의 소리 크기 (기록용)
      this.onlevel?.(Math.min(1, rms * 12));
      const talking = rms > Math.max(.0035, this.floor * 3, this.peak * .08);   // 아이폰에서 잰 목소리 크기는 .012~.17
      if (this.dinging) {
        // 딩 소리가 나는 동안은 말로 치지 않는다. 끝났을 때 이미 말하고 있으면 그 앞소리까지 함께 쓴다
        this.pre.push(block);
        if (performance.now() - this.openAt < DING_MS) return;
        this.dinging = false;
        if (talking) this.pre.pop(); else { this.pre = []; return; }
      }
      if (!this.loud) {
        // 주변 소음 크기를 따라간다. 조용해지면 빨리, 시끄러워지면 천천히
        this.floor = rms < this.floor ? this.floor * .7 + rms * .3 : Math.min(.05, this.floor * 1.02 + 1e-6);
        this.pre.push(block);
        while (this.pre.length * ms > 600) this.pre.shift();
        if (!talking) return;
        this.blocks = this.pre;
        this.marks = this.pre.map((_, i) => i === this.pre.length - 1);
        this.pre = [];
        this.gap = Math.round(performance.now() - this.openAt);   // 0에 가까우면 마이크가 켜지기 전에 말을 시작한 것이다
        this.clipped = this.gap < EARLY_MS;
        this.loud = ms;
        this.quiet = 0;
        this.peak = rms;
        return;
      }
      this.blocks.push(block);
      this.marks.push(talking);
      this.peak = Math.max(this.peak, rms);
      if (talking) { this.loud += ms; this.quiet = 0; } else this.quiet += ms;
      const long = this.blocks.length * ms > MAX_MS;
      if (this.loud < 120 && this.quiet > 400) { this.pre = this.blocks.slice(-8); this.blocks = []; this.loud = 0; this.peak = 0; }   // 딸깍 소리
      else if (this.quiet > this.quietMs || long) this.finish();
    }
    async finish() {
      const { peak, openMs, loud, floor, gap, gumMs: gum, head } = this, rate = this.ctx.sampleRate;
      const sec = this.blocks.reduce((n, b) => n + b.length, 0) / rate;
      const blocks = this.clipped ? trimStart(this.blocks, this.marks, this.blocks[0].length / rate * 1000) : this.blocks;
      this.blocks = [];
      this.loud = 0;
      this.set('hear');
      this.close();   // 토리가 대답하기 전에 마이크를 먼저 닫는다
      const { texts: all, fixes = [], why, ms } = await hear(prepare(blocks, rate), this.hints?.() || []);
      const texts = possible(all, loud), drop = all.filter(t => !texts.includes(t));
      record({ sec: +sec.toFixed(1), ms, openMs, peak: +peak.toFixed(3), loud: Math.round(loud), floor: +floor.toFixed(4), gap, gum, head, drop, text: texts[0] || '', more: texts.slice(1), near: fixes.slice(0, 3).map(f => `${f.text} ${f.off}`), why });
      if (this.over) return;
      if (why) return this.fail('model', why);
      const said = texts.filter(t => /[a-z0-9가-힣]/i.test(t));
      if (!said.length || (this.accept && !this.accept(said, { loud, peak }))) {   // 말이 아니었으면 이어서 듣는다
        this.onmiss?.();
        return this.open().catch(e => this.fail('audio-capture', `${e.name} ${e.message}`));
      }
      this.onresult?.({ results: [Object.assign(said.map(transcript => ({ transcript })), { isFinal: true, fixes })] });
      this.end();
    }
    stop() {
      if (this.state === 'listen' && this.loud) this.finish();
      else if (this.state !== 'hear') this.end();
    }
    abort() { this.end(); }
    close() {
      clearTimeout(this.watch);
      clearTimeout(this.stuck);
      if (this.node) { this.node.onaudioprocess = null; this.node.disconnect(); this.source.disconnect(); }
      if (this.stream) usedAt = Date.now();
      this.stream?.getTracks().forEach(t => t.stop());
      this.ctx?.close().catch(() => {});
      this.node = this.source = this.stream = this.ctx = null;
      this.onlevel?.(0);
      audioSession('playback');   // 목소리가 다시 크게 나오게
    }
    fail(error, detail) {
      if (this.over) return;
      if (error === 'blocked-again' || error === 'not-allowed') blocked = true;
      record({ why: `${error} ${detail || ''}`.trim() });
      this.onerror?.({ error });
      this.end();
    }
    end() {
      if (this.over) return;
      this.over = true;
      this.state = 'idle';
      this.close();
      setTimeout(() => this.onend?.(), 0);
    }
  }
  return { ok, needsWake, wake, use, load, Rec, list, note, clear, possible, isReady: () => ready, size: () => lang === 'ko' && canBig() ? 165 : 85 };
})();
