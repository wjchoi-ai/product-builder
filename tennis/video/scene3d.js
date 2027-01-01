/* 3D 전술 영상: 대본(script)을 받아 코트·선수·공·자막을 실시간으로 그립니다.
   play(root, script) → { close }
   좌표는 2D 그림과 같습니다(미터). x: 왼쪽 복식 사이드라인 0 → 10.97, y: 상대 베이스라인 0 → 우리 베이스라인 23.77, h: 높이.
   대본 형식은 scripts.js 맨 위 설명을 보세요. */
import * as T from './three-lib.js';
import { makePlayer, POSE, mixPose, LOOKS } from './player.js';

const W = 10.97, L = 23.77, NET = 11.885;
const V = (x, y, h = 0) => new T.Vector3(x - W / 2, h, y - NET);
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const COL = { us: 0xff6a3d, op: 0x9b6cff, mint: 0x3ef0c0, ball: 0xdcf53a, court: 0x2f64a8, apron: 0x214a80 };

let glbPromise = null;
const glbCache = {}; const loadBot = url => glbCache[url] || (glbCache[url] = new T.GLTFLoader().loadAsync(url));

/* ───────── 코트 ───────── */
function courtTexture() {
  const PX = 80, cw = 12.8, ch = 25.6, c = document.createElement('canvas');
  c.width = Math.round(cw * PX); c.height = Math.round(ch * PX);
  const g = c.getContext('2d'), ox = (cw - W) / 2, oy = (ch - L) / 2, X = x => (x + ox) * PX, Y = y => (y + oy) * PX;
  g.fillStyle = '#244f88'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#2f64a8'; g.fillRect(X(0), Y(0), W * PX, L * PX);
  // 살짝 얼룩진 하드코트 질감
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; g.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2); }
  g.strokeStyle = '#f4f7fb'; g.lineWidth = .055 * PX; g.lineCap = 'square';
  const ln = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke(); };
  ln(0, 0, W, 0); ln(0, L, W, L); ln(0, 0, 0, L); ln(W, 0, W, L); ln(1.37, 0, 1.37, L); ln(W - 1.37, 0, W - 1.37, L);
  ln(1.37, NET - 6.4, W - 1.37, NET - 6.4); ln(1.37, NET + 6.4, W - 1.37, NET + 6.4); ln(W / 2, NET - 6.4, W / 2, NET + 6.4);
  ln(W / 2, 0, W / 2, .2); ln(W / 2, L - .2, W / 2, L);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return [t, cw, ch];
}
function netMesh() {
  const g = new T.Group(), c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const x = c.getContext('2d'); x.strokeStyle = 'rgba(20,24,32,.85)'; x.lineWidth = 1.4;
  for (let i = 0; i <= 512; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); }
  for (let j = 0; j <= 64; j += 6) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); }
  const tex = new T.CanvasTexture(c); tex.wrapS = T.RepeatWrapping; tex.repeat.set(4, 1);
  const net = new T.Mesh(new T.PlaneGeometry(W + 1.8, .95), new T.MeshStandardMaterial({ map: tex, transparent: true, side: T.DoubleSide, roughness: 1, depthWrite: false }));
  net.position.set(0, .95 / 2, 0); g.add(net);
  const tape = new T.Mesh(new T.BoxGeometry(W + 1.8, .07, .03), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }));
  tape.position.set(0, .93, 0); tape.castShadow = true; g.add(tape);
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.07, 12), new T.MeshStandardMaterial({ color: 0x1b2230, metalness: .4, roughness: .5 }));
    p.position.set(s * (W / 2 + .914), 1.07 / 2, 0); p.castShadow = true; g.add(p);
  }
  return g;
}

/* ───────── 라켓 ───────── */
function racket() {
  const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: 0x1d2330, roughness: .4, metalness: .3 });
  const frameM = new T.MeshStandardMaterial({ color: 0xf2f4f8, roughness: .35, metalness: .2 });
  const handle = new T.Mesh(new T.CylinderGeometry(.016, .018, .2, 10), dark); handle.position.y = .1; g.add(handle);
  const throat = new T.Mesh(new T.CylinderGeometry(.01, .012, .12, 8), frameM); throat.position.y = .25; g.add(throat);
  const head = new T.Mesh(new T.TorusGeometry(.12, .011, 8, 32), frameM); head.scale.set(.82, 1.08, 1); head.position.y = .43; g.add(head);
  const str = new T.Mesh(new T.CircleGeometry(.118, 24), new T.MeshStandardMaterial({ color: 0xe9f0f7, transparent: true, opacity: .35, side: T.DoubleSide }));
  str.scale.copy(head.scale); str.position.copy(head.position); g.add(str);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* ───────── 바닥 표시 ───────── */
function groundPoly(pts, color, op = .38) {
  const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x - W / 2, -(y - NET))));
  const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 2;
  return m;
}
function groundArrow(from, to, color) {
  const [x1, y1] = from, [x2, y2] = to, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, w = .16, hw = .42, hl = .55;
  const ux = dx / d, uy = dy / d, px = -uy, py = ux, bx = x2 - ux * hl, by = y2 - uy * hl;
  const pts = [[x1 + px * w, y1 + py * w], [bx + px * w, by + py * w], [bx + px * hw, by + py * hw], [x2, y2], [bx - px * hw, by - py * hw], [bx - px * w, by - py * w], [x1 - px * w, y1 - py * w]];
  return groundPoly(pts, color, .92);
}
function ring(color) {
  const m = new T.Mesh(new T.RingGeometry(.55, .7, 40), new T.MeshBasicMaterial({ color, transparent: true, opacity: .9, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .015; m.renderOrder = 3; return m;
}

/* ───────── 공 궤적 ───────── */
function ballAt(segs, t) {
  // segs: [[x1,y1,h1, x2,y2,h2, 초, 볼록함], ...] 이어진 비행 구간
  let t0 = 0;
  for (const s of segs) {
    const [x1, y1, h1, x2, y2, h2, d, arc = 0] = s;
    if (t <= t0 + d) { const u = clamp((t - t0) / d, 0, 1); return [lerp(x1, x2, u), lerp(y1, y2, u), lerp(h1, h2, u) + 4 * arc * u * (1 - u)]; }
    t0 += d;
  }
  const s = segs[segs.length - 1]; return [s[3], s[4], s[5]];
}
const segsDur = segs => segs.reduce((a, s) => a + s[6], 0);

/* ───────── 화면 글자 ───────── */
const css = `
.v3{position:fixed;inset:0;z-index:50;background:#0b1730;color:#fff;font-family:"Noto Sans KR",system-ui,sans-serif;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.v3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.v3-top{position:absolute;left:0;right:0;top:0;padding:max(10px,env(safe-area-inset-top)) 12px 0;display:flex;gap:10px;align-items:center;z-index:3}
.v3-bars{flex:1;display:flex;gap:4px}.v3-bars i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.28);overflow:hidden}.v3-bars i b{display:block;height:100%;width:0;background:#fff}
.v3-snd{height:40px;border-radius:20px;border:0;background:rgba(0,0,0,.35);color:#fff;font-size:15px;padding:0 12px;display:flex;gap:6px;align-items:center;cursor:pointer;font-weight:700}.v3-snd small{font-size:10px;opacity:.75;font-weight:600}
.v3-x{width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.35);color:#fff;font-size:22px;line-height:1;display:grid;place-items:center;cursor:pointer}
.v3-cap{position:absolute;left:0;right:0;top:calc(max(10px,env(safe-area-inset-top)) + 52px);padding:0 16px;z-index:2;text-shadow:0 2px 10px rgba(0,0,0,.55);pointer-events:none}
.v3-kick{font-weight:800;font-size:clamp(18px,5.2vw,26px);opacity:0;transform:translateY(8px);transition:.35s}
.v3-big{font-weight:900;font-size:clamp(30px,9vw,50px);line-height:1.12;letter-spacing:-.02em;margin-top:2px;opacity:0;transform:translateY(10px);transition:.4s .08s}
.v3-big em{font-style:normal;color:#3ef0c0}.v3-big .o{color:#ffb08f}
.v3-cap.on .v3-kick,.v3-cap.on .v3-big{opacity:1;transform:none}
.v3-sub{margin-top:8px;min-height:2.9em;text-shadow:none}
.v3-call{margin-top:6px;min-height:36px}.v3-call b{display:inline-block;font-weight:800;font-size:clamp(15px,4.3vw,19px);padding:6px 14px;border-radius:999px;border:2px solid #3ef0c0;background:rgba(6,20,30,.82);color:#dffef4;text-shadow:none;animation:v3pop .3s}
@keyframes v3pop{from{transform:scale(.85);opacity:0}}
.v3-sub span{display:inline-block;background:rgba(6,14,30,.6);border-radius:10px;padding:6px 10px;font-size:clamp(14px,3.9vw,17px);line-height:1.45;font-weight:600;opacity:0;transition:opacity .3s}
.v3-sub span.on{opacity:1}
.v3-lab{position:absolute;left:0;top:0;z-index:2;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;font-weight:800;font-size:clamp(14px,4vw,18px);padding:5px 12px;border-radius:999px;border:2px solid #3ef0c0;background:rgba(6,20,30,.78);color:#dffef4;transition:opacity .25s}
.v3-lab.us{border-color:#ff8a63;color:#ffe3d8}.v3-lab.op{border-color:#b98cff;color:#efe3ff}.v3-lab.y{border-color:#dcf53a;color:#f6ffc4;background:rgba(20,26,6,.78)}
.v3-lab.small{font-size:12px;padding:2px 8px;border-width:1.5px;font-weight:700}
.v3-ctl{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:14px;z-index:3}
.v3-ctl button{min-width:52px;height:48px;border-radius:24px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:17px;font-weight:700;padding:0 16px;cursor:pointer;backdrop-filter:blur(6px)}
.v3-ctl button.pp{background:#ff6a3d;min-width:64px}
.v3-load{position:absolute;inset:0;display:grid;place-items:center;font-size:16px;color:#cfe0f5;z-index:4;background:#0b1730;transition:opacity .4s}
.v3.cap *{transition:none!important}
.v3-tap{position:absolute;top:22%;bottom:22%;width:30%;z-index:1}.v3-tap.l{left:0}.v3-tap.r{right:0}
`;
const fmt = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/_(.+?)_/g, '<span class="o">$1</span>').replace(/\n/g, '<br>');

/* ───────── 재생 ───────── */
export async function play(root, script, base = new URL('.', import.meta.url).href) {
  if (!document.getElementById('v3-css')) { const st = document.createElement('style'); st.id = 'v3-css'; st.textContent = css; document.head.appendChild(st); }
  root.className = 'v3';
  root.innerHTML = `<canvas></canvas><div class="v3-tap l"></div><div class="v3-tap r"></div>
    <div class="v3-top"><div class="v3-bars">${script.scenes.map(() => '<i><b></b></i>').join('')}</div>${script.voice ? '<button class="v3-snd" aria-label="설명 소리 켜기/끄기"></button>' : ''}<button class="v3-x" aria-label="닫기">×</button></div>
    <div class="v3-cap"><div class="v3-kick"></div><div class="v3-big"></div><div class="v3-sub"><span></span></div><div class="v3-call"></div></div><div class="v3-labs"></div>
    <div class="v3-ctl"><button class="pv" aria-label="이전 장면">◀</button><button class="pp" aria-label="재생/멈춤">❚❚</button><button class="nx" aria-label="다음 장면">▶</button></div>
    <div class="v3-load">3D 장면 불러오는 중…</div>`;
  const q = s => root.querySelector(s), canvas = q('canvas');
  /* 설명 음성: 장면마다 자막 한 줄 = mp3 한 개(voice/<레슨>/index.json). 말이 끝나기 전에 다음 자막 시점에 닿으면
     동작을 천천히 흘려서 말과 맞춥니다. 소리를 끄면 원래 속도로 갑니다. */
  const VO = { on: false, idx: null, buf: {}, wait: 0, src: null, li: -1, st: 0, dur: 0, ac: null };
  if (script.voice && !script.capture) {
    VO.on = localStorage.getItem('tennis-voice') !== 'off';
    VO.ac = script.audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const vbase = new URL(`voice/${script.voice}/`, base).href;
    fetch(vbase + 'index.json').then(r => r.json()).then(ix => { VO.idx = ix;
      if (script.scenes[0].intro) ix.scenes = [ix.intro ? [ix.intro] : [], ...ix.scenes];   // 맨 앞 '이런 상황' 장면
      ix.scenes.forEach((row, i) => row.forEach(([f], j) => fetch(vbase + f).then(r => r.arrayBuffer()).then(b => VO.ac.decodeAudioData(b)).then(a => { VO.buf[i + '_' + j] = a; }).catch(() => {}))); }).catch(() => {});
  }
  const voStop = () => { if (VO.src) { try { VO.src.stop(); } catch (e) {} VO.src = null; } VO.li = -1; };
  const voRemain = () => VO.src ? Math.max(0, VO.st + VO.dur - VO.ac.currentTime) : 0;
  const voPlay = (i, j) => {
    voStop(); VO.li = j; const b = VO.buf[i + '_' + j]; if (!VO.on || !b) return;
    if (VO.ac.state === 'suspended') VO.ac.resume();
    const s = VO.ac.createBufferSource(); s.buffer = b; s.connect(VO.ac.destination); s.start(); VO.src = s; VO.st = VO.ac.currentTime; VO.dur = b.duration;
    s.onended = () => { if (VO.src === s) VO.src = null; };
  };
  const sndBtn = q('.v3-snd');
  const sndDraw = () => { if (sndBtn) sndBtn.innerHTML = (VO.on ? '🔊' : '🔇') + '<small>AI 음성</small>'; };
  if (sndBtn) { sndDraw(); sndBtn.onclick = () => { VO.on = !VO.on; localStorage.setItem('tennis-voice', VO.on ? 'on' : 'off'); if (VO.on) VO.ac.resume(); else voStop(); sndDraw(); }; }

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!script.capture });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(); scene.background = new T.Color(0x0d1f3d); scene.fog = new T.Fog(0x0d1f3d, 30, 70);
  const cam = new T.PerspectiveCamera(42, 1, .1, 200);

  // 빛: 하늘빛 + 해(그림자)
  scene.add(new T.HemisphereLight(0xcfe3ff, 0x1a2a44, 1.05));
  const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(-7, 16, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 16, bottom: -16, near: 1, far: 50 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 4; scene.add(sun);

  // 바닥과 코트
  const [tex, cw, ch] = courtTexture();
  const apron = new T.Mesh(new T.PlaneGeometry(60, 80), new T.MeshStandardMaterial({ color: 0x1b3f73, roughness: .95 }));
  apron.rotation.x = -Math.PI / 2; apron.receiveShadow = true; scene.add(apron);
  const court = new T.Mesh(new T.PlaneGeometry(cw, ch), new T.MeshStandardMaterial({ map: tex, roughness: .85 }));
  court.rotation.x = -Math.PI / 2; court.position.y = .004; court.receiveShadow = true; scene.add(court);
  scene.add(netMesh());
  // 경기장: 양쪽 끝 높은 벽(위로 갈수록 어두운 그라데이션)과 옆 관중석 띠
  const wallTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#081530'); gr.addColorStop(.55, '#123063'); gr.addColorStop(.86, '#1d4b8f'); gr.addColorStop(.87, '#e9eef6'); gr.addColorStop(.885, '#1a3f78'); gr.addColorStop(1, '#16386c');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const wallM = new T.MeshBasicMaterial({ map: wallTex, fog: false });
  for (const s of [-1, 1]) {
    const wall = new T.Mesh(new T.PlaneGeometry(46, 16), wallM); wall.position.set(0, 8 - 1.2, s * 19); if (s > 0) wall.rotation.y = Math.PI; scene.add(wall);
    const side = new T.Mesh(new T.PlaneGeometry(40, 16), wallM); side.position.set(s * 12.5, 8 - 1.2, 0); side.rotation.y = -s * Math.PI / 2; scene.add(side);
  }
  // 조명탑 느낌의 은은한 빛 번짐
  scene.fog.near = 34; scene.fog.far = 90;

  // 선수
  // 선수 모델: script.models가 있으면 [남, 여] 두 모델을 번갈아 씀(비교 시험용), script.toon이면 단순한 색 칠하기
  const models = await Promise.all((script.models || ['player-m.glb', 'player-f.glb']).map(f => loadBot(base + f)));
  const players = {}, nlook = { us: 0, op: 0 };
  for (const [id, [team, x, y, name]] of Object.entries(script.cast)) {
    const n = nlook[team]++, look = Object.assign({}, LOOKS[team][n % 2], script.toon ? { toon: true } : {});
    const P = makePlayer(models[n % models.length], team, look), o = P.holder;
    const shadowBlob = new T.Mesh(new T.CircleGeometry(.45, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16, depthWrite: false }));
    shadowBlob.rotation.x = -Math.PI / 2; shadowBlob.position.y = .008; scene.add(shadowBlob);
    scene.add(o);
    players[id] = { id, team, name, o, P, bones: P.bones, mixer: P.mixer, acts: P.acts, home: [x, y], pos: [x, y], yaw: team === 'us' ? Math.PI : 0, blob: shadowBlob, racket: P.racket, gait: 0 };
  }

  // 공
  const ball = new T.Mesh(new T.SphereGeometry(.085, 20, 14), new T.MeshStandardMaterial({ color: COL.ball, emissive: 0x6c7a10, emissiveIntensity: .5, roughness: .6 }));
  ball.castShadow = true; scene.add(ball);
  const ballShadow = new T.Mesh(new T.CircleGeometry(.09, 16), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  ballShadow.rotation.x = -Math.PI / 2; ballShadow.position.y = .01; scene.add(ballShadow);
  // 공 꼬리: 카메라를 향한 띠
  const TRAIL = 26, trailPos = new Float32Array(TRAIL * 2 * 3), trailCol = new Float32Array(TRAIL * 2 * 4), trailIdx = [];
  for (let i = 0; i < TRAIL - 1; i++) { const a = i * 2; trailIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const trailGeo = new T.BufferGeometry(); trailGeo.setAttribute('position', new T.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new T.BufferAttribute(trailCol, 4)); trailGeo.setIndex(trailIdx);
  const trail = new T.Mesh(trailGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  trail.frustumCulled = false; scene.add(trail);

  const fx = new T.Group(); scene.add(fx);   // 장면마다 바뀌는 바닥 표시

  /* ── 장면 상태 ── */
  const GS = { fhg: ['fhgBack', 'fhg', 'fhgFollow'], bhg: ['bhgBack', 'bhg', 'bhgFollow'] };
  let callShown = '', si = 0, t = 0, playing = true, last = 0, raf = 0, closed = false, built = -1, fxItems = [];
  const S = () => script.scenes[si];
  function build() {
    built = si; fx.clear(); fxItems = [];
    const sc = S();
    for (const z of sc.zones || []) { const m = groundPoly(z.poly, z.color === 'op' ? COL.op : z.color === 'us' ? COL.us : z.color === 'y' ? COL.ball : COL.mint, z.op || .5); fx.add(m); fxItems.push([m, z.t0 || 0, z.t1 ?? 1e9, z.op || .5]); }
    for (const a of sc.arrows || []) { const m = groundArrow(a.from, a.to, a.color === 'us' ? COL.us : COL.mint); fx.add(m); fxItems.push([m, a.t0 || 0, a.t1 ?? 1e9, .92]); }
    for (const r of sc.rings || []) { const m = ring(r.color === 'y' ? COL.ball : COL.mint); m.userData.follow = r.id; fx.add(m); fxItems.push([m, r.t0 || 0, r.t1 ?? 1e9, .9]); }
    callShown = ''; q('.v3-call').innerHTML = '';
    root.querySelector('.v3-labs').innerHTML = (sc.labels || []).map((l, i) => `<div class="v3-lab ${l.kind || ''}" data-i="${i}">${fmt(l.text)}</div>`).join('');
    q('.v3-kick').innerHTML = fmt(sc.kicker || ''); q('.v3-big').innerHTML = fmt(sc.big || '');
    q('.v3-cap').classList.remove('on'); void q('.v3-cap').offsetWidth; q('.v3-cap').classList.add('on');
    Object.values(players).forEach(p => { const st = (sc.set || {})[p.id] || p.home; p.pos = st.slice(); p.yaw = p.team === 'us' ? Math.PI : 0; });
    for (let i = 0; i < TRAIL; i++) trailHist[i] = null;
  }
  const trailHist = new Array(TRAIL).fill(null);

  function posAt(p, sc, tt) {
    let [x, y] = (sc.set || {})[p.id] || p.home, moving = 0, dir = null, run = false;
    for (const [id, t0, d, nx, ny, kind] of sc.moves || []) {
      if (id !== p.id || tt < t0) continue;
      const u = clamp((tt - t0) / d, 0, 1), e = ease(u), px = x, py = y;
      x = lerp(px, nx, e); y = lerp(py, ny, e);
      if (u > 0 && u < 1) { moving = Math.sin(Math.PI * u); dir = [nx - px, ny - py]; run = kind === 'run'; }
    }
    return { x, y, moving, dir, run };
  }
  function swingAmt(p, sc, tt) {
    for (const [id, t0, kind] of sc.swings || []) {
      if (id !== p.id) continue;
      if (GS[kind]) { const d = tt - t0; if (d > -.75 && d < .95) return [kind, d]; continue; }
      const u = (tt - t0) / (kind === 'serve' || kind === 'smash' ? .9 : .45);
      if (u > -.6 && u < 1) return [kind, u];
    }
    return null;
  }

  const tmpV = new T.Vector3();
  function update(dt) {
    const sc = S(), tt = t;
    if (built !== si) build();
    // 카메라: 키프레임 사이를 부드럽게
    const ks = sc.cam; let k = 0; while (k < ks.length - 1 && tt > ks[k + 1][0]) k++;
    const a = ks[k], b = ks[Math.min(k + 1, ks.length - 1)], u = b === a ? 0 : ease((tt - a[0]) / (b[0] - a[0] || 1));
    const cp = V(lerp(a[1][0], b[1][0], u), lerp(a[1][1], b[1][1], u), lerp(a[1][2], b[1][2], u));
    const cl = V(lerp(a[2][0], b[2][0], u), lerp(a[2][1], b[2][1], u), lerp(a[2][2], b[2][2], u));
    // 손으로 든 카메라처럼 아주 조금 흔들림
    cp.x += Math.sin(tt * .9 + si) * .05; cp.y += Math.sin(tt * 1.3) * .03;
    cam.position.copy(cp); cam.lookAt(cl);
    if (script.debugCam) { cam.position.copy(V(...script.debugCam[0])); cam.lookAt(V(...script.debugCam[1])); }

    // 선수
    for (const p of Object.values(players)) {
      const s = posAt(p, sc, tt), face = p.team === 'us' ? Math.PI : 0;
      let want = face;
      if (s.dir && s.moving > .05) { want = Math.atan2(s.dir[0], s.dir[1]); }
      // 각도 보간(가까운 쪽으로)
      let d = want - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 9);
      p.o.position.copy(V(s.x, s.y)); p.o.rotation.y = p.yaw;
      const hid = (sc.hide || []).includes(p.id); p.o.visible = !hid; p.blob.visible = !hid;
      p.blob.position.set(p.o.position.x, .008, p.o.position.z);
      const g = s.moving > .05 ? 1 : 0; p.gait += (g - p.gait) * Math.min(1, dt * 8);
      p.acts.idle.setEffectiveWeight(1 - p.gait); p.acts.walk.setEffectiveWeight(s.run ? 0 : p.gait); p.acts.run.setEffectiveWeight(s.run ? p.gait : 0);
      p.mixer.update(dt);
      // 준비 자세·스윙: 정해 둔 자세(POSE)를 걷기 동작 위에 섞습니다
      const sw = swingAmt(p, sc, tt), ready = (1 - p.gait);
      let pose = POSE.ready, w = ready;
      if (sw) {
        const [kind, su] = sw;
        if (GS[kind]) {
          // 시간(초) 기준: 준비 → 테이크백(-.75~-.3) → 임팩트(0) → 팔로스루(.35) → 준비(.95)
          const [B, C, F] = GS[kind], d = su;
          pose = d < -.3 ? mixPose(POSE.ready, POSE[B], ease((d + .75) / .45)) : d < 0 ? mixPose(POSE[B], POSE[C], ease((d + .3) / .3)) : d < .35 ? mixPose(POSE[C], POSE[F], ease(d / .35)) : mixPose(POSE[F], POSE.ready, ease((d - .35) / .6));
          w = 1;
        } else if (kind === 'serve' || kind === 'smash') { pose = su < 0 ? mixPose(POSE.stand, POSE.trophy, ease((su + .6) / .6)) : su < .3 ? mixPose(POSE.trophy, POSE.contact, ease(su / .3)) : mixPose(POSE.contact, POSE.follow, ease((su - .3) / .5)); w = 1; }
        else { const v = su < 0 ? ease((su + .6) / .6) : 1 - ease((su - .15) / .85); pose = mixPose(POSE.ready, POSE[kind] || POSE.volley, v); w = Math.max(w, v); }
      } else if ((sc.still || script.still || []).includes(p.id)) pose = POSE.stand;
      else if ((sc.poses || {})[p.id]) {
        // 고정 자세. [자세, 끝나는 초]면 그때부터 .4초 동안 준비 자세로 풀립니다
        const [name, till] = [].concat(sc.poses[p.id]);
        pose = till === undefined ? POSE[name] : mixPose(POSE[name], POSE.ready, ease((tt - till) / .4));
      }
      p.P.pose(pose, w);
    }
    // 바닥 표시
    for (const [m, t0, t1, op] of fxItems) {
      const f = clamp(Math.min((tt - t0) / .35, (t1 - tt) / .35), 0, 1);
      m.visible = f > 0; m.material.opacity = op * f;
      if (m.userData.follow) { const pl = players[m.userData.follow]; m.position.x = pl.o.position.x; m.position.z = pl.o.position.z; const s = 1 + .08 * Math.sin(tt * 6); m.scale.set(s, s, s); }
    }
    // 공
    let bp = null;
    for (const bl of sc.balls || []) { const d = segsDur(bl.segs); if (tt >= bl.t0 && tt <= bl.t0 + d + (bl.hold ?? .6)) bp = ballAt(bl.segs, tt - bl.t0); }
    ball.visible = ballShadow.visible = !!bp;
    if (bp) { ball.position.copy(V(bp[0], bp[1], Math.max(.085, bp[2]))); ballShadow.position.set(ball.position.x, .01, ball.position.z); ballShadow.material.opacity = .35 / (1 + bp[2] * .6); }
    trailHist.pop(); trailHist.unshift(bp ? ball.position.clone() : null);
    for (let i = 0; i < TRAIL; i++) {
      const pnt = trailHist[i] || trailHist.find(Boolean) || ball.position, nxt = trailHist[Math.min(i + 1, TRAIL - 1)] || pnt;
      tmpV.subVectors(pnt, nxt); const side = new T.Vector3().crossVectors(tmpV, tmpV.clone().subVectors(cam.position, pnt)).normalize();
      const w = .075 * (1 - i / TRAIL), al = trailHist[i] ? (1 - i / TRAIL) * .9 : 0;
      for (const [j, sg] of [[0, 1], [1, -1]]) {
        trailPos.set([pnt.x + side.x * w * sg, pnt.y + side.y * w * sg, pnt.z + side.z * w * sg], (i * 2 + j) * 3);
        trailCol.set([.86 * al, .96 * al, .23 * al, al], (i * 2 + j) * 4);
      }
    }
    trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;

    renderer.render(scene, cam);

    // 말풍선·자막
    const rw = canvas.clientWidth, rh = canvas.clientHeight;
    const top = q('.v3-cap').getBoundingClientRect().bottom + 30, bot = q('.v3-ctl').getBoundingClientRect().top - 4;
    (sc.labels || []).forEach((l, i) => {
      const el = root.querySelector(`.v3-lab[data-i="${i}"]`); if (!el) return;
      if (l.call) return;
      const on = tt >= (l.t0 || 0) && tt <= (l.t1 ?? 1e9);
      let w3;
      if (typeof l.at === 'string') { const pl = players[l.at]; w3 = pl.o.position.clone(); w3.y = l.h ?? 2.25; }
      else if (l.at === 'ball') w3 = ball.position.clone().add(new T.Vector3(0, .5, 0));
      else w3 = V(l.at[0], l.at[1], l.at[2] ?? 0);
      const pr = w3.project(cam), sy = (1 - pr.y) / 2 * rh, vis = on && pr.z < 1 && sy > top && sy < bot;
      el.style.opacity = vis ? 1 : 0;
      if (vis) { const hw = el.offsetWidth / 2 + 6; el.style.transform = `translate(${clamp((pr.x + 1) / 2 * rw, hw, rw - hw)}px,${(1 - pr.y) / 2 * rh}px) translate(-50%,-100%)`; }
    });
    const sub = (sc.subs || []).filter(([t0]) => tt >= t0).pop(), sp = q('.v3-sub span');
    const txt = sub ? sub[1] : ''; if (sp.dataset.t !== txt) { sp.dataset.t = txt; sp.innerHTML = fmt(txt); }
    sp.classList.toggle('on', !!txt);
    const cll = (sc.labels || []).filter(l => l.call && tt >= (l.t0 || 0) && tt <= (l.t1 ?? 1e9)).pop(), ct = cll ? cll.text : '';
    if (ct !== callShown) { callShown = ct; q('.v3-call').innerHTML = ct ? `<b>${fmt(ct)}</b>` : ''; }
    // 진행 막대
    root.querySelectorAll('.v3-bars b').forEach((bb, i) => { bb.style.width = (i < si ? 100 : i > si ? 0 : clamp(tt / sc.dur, 0, 1) * 100) + '%'; });
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < .7 ? 50 : 40; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  function go(n) { si = clamp(n, 0, script.scenes.length - 1); t = 0; voStop(); build(); playing = true; q('.pp').textContent = '❚❚'; if (VO.ac && VO.on) VO.ac.resume(); }
  function loop(now) {
    if (closed) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    if (playing) {
      const sl = (S().slow || []).find(([a, b]) => t >= a && t < b);
      let k = sl ? sl[2] : 1;
      if (VO.on && script.voice && !VO.idx && VO.wait < 2) { VO.wait += dt; k = 0; }
      else if (VO.on && VO.idx) {
        // 지금 말할 자막 줄이 바뀌면 그 줄의 음성을 틉니다
        const subs = S().subs || [], j = subs.filter(([s0]) => t >= s0).length - 1;
        // 음성 파일이 아직 안 왔으면 잠깐(최대 2초) 기다립니다
        if (j >= 0 && j !== VO.li) { if (VO.buf[si + '_' + j] || VO.wait > 2) { VO.wait = 0; voPlay(si, j); } else { VO.wait += dt; k = 0; } }
        // 다음 자막(또는 장면 끝)까지 남은 동작 시간보다 말이 길면 동작을 늦춥니다(최소 0.2배)
        const rem = voRemain(), next = j + 1 < subs.length ? subs[j + 1][0] : S().dur;
        if (rem > 0) k = Math.min(k, clamp((next - t) / (rem + .15), .2, 1));
        if (t + dt * k > next && rem > 0) k = 0;
      }
      t += dt * k;
      if (t > S().dur) { if (si < script.scenes.length - 1) go(si + 1); else { t = S().dur; playing = false; q('.pp').textContent = '↺'; } }
    }
    update(playing ? dt : 0);
    raf = requestAnimationFrame(loop);
  }
  q('.pp').onclick = () => { if (!playing && si === script.scenes.length - 1 && t >= S().dur) go(0); else { playing = !playing; q('.pp').textContent = playing ? '❚❚' : '▶'; if (VO.ac) playing ? VO.ac.resume() : VO.ac.suspend(); } };
  q('.nx').onclick = q('.v3-tap.r').onclick = () => go(si + 1);
  q('.pv').onclick = q('.v3-tap.l').onclick = () => go(t > 1.2 ? si : si - 1);
  const close = () => { voStop(); if (VO.ac && !script.audioCtx) VO.ac.close(); closed = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); renderer.dispose(); root.remove(); script.onclose && script.onclose(); };
  q('.v3-x').onclick = close;

  build();
  q('.v3-load').style.opacity = 0; setTimeout(() => { const l = q('.v3-load'); l && l.remove(); }, 450);
  // 확인용(헤드리스 캡처): 시간을 직접 정해 한 장면만 그립니다
  const seek = (n, tt) => { si = n; if (built !== si) build(); playing = false; const steps = Math.ceil(tt / .05); t = 0; for (let i = 0; i < steps; i++) { t = Math.min(tt, t + .05); update(.05); } };
  if (script.capture) { root.classList.add('cap'); playing = false; window.__v3 = { seek, players, cam, ball, render: () => renderer.render(scene, cam) }; update(0); }
  else raf = requestAnimationFrame(loop);
  return { close, seek };
}
