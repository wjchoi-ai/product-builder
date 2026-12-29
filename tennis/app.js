/* 복식 전술 가이드: 레슨 · 그림 퀴즈 · 간격 복습 · 실전 연습
   기록은 localStorage 'tennis-v1' 하나에 둡니다. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };

/* ───────── 저장 ───────── */
const KEY = 'tennis-v1';
let S = { lessons: {}, cards: {}, drills: {} };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ───────── 복습 간격 ───────── */
const GAPS = [1, 3, 7, 14, 30];
function grade(k, ok) {
  const c = S.cards[k] || (S.cards[k] = { box: 0 });
  c.box = ok ? c.box + 1 : 0;
  if (c.box >= GAPS.length) { c.done = 1; c.due = ''; }
  else { delete c.done; c.due = addDays(today(), GAPS[c.box]); }
}
const dueKeys = () => Object.keys(S.cards).filter(k => !S.cards[k].done && S.cards[k].due <= today() && getQ(k));
function getQ(k) { const [lid, i] = k.split(':'); const L = LESSONS.find(l => l.id === lid); return L && L.quiz[+i] ? [L, L.quiz[+i]] : null; }

/* ───────── 퀴즈 한 문제 ───────── */
const isRight = (q, a) => q.tap ? distToZone(a[0], a[1], q.tap) <= .35 : a === q.a;
function qHtml(q, key, a, label) {
  const done = a !== undefined, ok = done && isRight(q, a);
  let body = '';
  if (q.tap) body = `<p class="hint">${done ? '' : '코트를 눌러 답하세요.'}</p>`;
  else body = `<div class="opts">${optOrder(q.o.length, q.q + q.o[0]).map(j => [q.o[j], j]).map(([o, j]) => `<button data-o="${j}" ${done ? 'disabled' : ''} class="${done && j === q.a ? 'right' : done && j === a ? 'wrong' : ''}">${esc(o)}</button>`).join('')}</div>`;
  return `<div class="q${q.tap && !done ? ' tapq' : ''}" data-k="${esc(key)}">
    ${label ? `<small class="mute">${esc(label)}</small>` : ''}<p>${esc(q.q)}</p><p class="tw">${termHelp(q.q)}</p>
    <div class="qgrid">${q.s || q.tap ? `<div class="cw">${courtSVG('퀴즈 상황 그림')}</div>` : ''}<div>${body}
    ${done ? `<div class="ex ${ok ? 'good' : 'bad'}"><b>${ok ? '정답' : '아쉬워요'}</b>${esc(q.e)}</div>` : ''}</div></div></div>`;
}
function hydrate(root) {
  [root, ...root.querySelectorAll('.q')].filter(el => el.matches('.q')).forEach(el => {
    const svg = el.querySelector('svg'); if (!svg) return;
    const q = QUIZ[el.dataset.k][0], a = QUIZ[el.dataset.k][1]();
    const sc = Object.assign({}, q.s);
    if (q.tap && a !== undefined) { sc.z = [...(sc.z || []), [...q.tap, 'ok', '정답']]; }
    drawScene(svg, sc);
    if (q.tap && a !== undefined) markTap(svg, a[0], a[1], isRight(q, a) ? 'right' : 'wrong');
  });
}
// 화면에 나온 문제: key → [문제, 지금 답 읽기, 답 쓰기]
let QUIZ = {};

/* ───────── 화면 전환 ───────── */
const VIEWS = ['top', 'sit', 'home', 'lesson', 'review', 'game'];
function show(v) { VIEWS.forEach(x => $(x).classList.toggle('hide', x !== v)); scrollTo(0, 0); }
function route() {
  if (drill) { drill.stop(); drill = null; }
  $('s-yt').innerHTML = '';   // 화면을 옮기면 재생 중이던 유튜브 영상을 끔
  const h = location.hash.slice(1), m = h.match(/^l-(\d+)$/), pm = h.match(/^p-(\d+)(?:-(back|net))?$/);
  if (m && LESSONS[+m[1] - 1]) return openLesson(+m[1]);
  if (pm && LESSONS[+pm[1] - 1]) { openLesson(+pm[1], 4, pm[2]); return; }
  if (h === 'review') return openReview();
  if (h === 'game') return openGame();
  const sm = h.match(/^s-(\d+)$/);
  if (sm && SITS()[+sm[1] - 1]) return openSit(+sm[1]);
  cur = null;
  if (h === 'learn') { drawHome(); show('home'); return; }
  drawTop(); show('top');
}
addEventListener('hashchange', route);

/* ───────── 첫 화면: 상황별 대응법 ───────── */
const lessonNo = id => LESSONS.findIndex(l => l.id === id) + 1;
const SITS = () => [...TOP, ...RIVALS];   // #s-1~14: 경기 중 이럴 때, 그 뒤: 상대 유형
function drawTop() {
  const card = (t, k, no) => `<li><a href="#s-${k}"><span class="tn">${no}</span><span><b>${esc(t.t)}</b><small>${esc(t.a)}</small></span><i aria-hidden="true">›</i></a></li>`;
  $('tlist').innerHTML = TOP.map((t, i) => card(t, i + 1, i + 1)).join('');
  $('rlist').innerHTML = RIVALS.map((t, i) => card(t, TOP.length + i + 1, String.fromCharCode(65 + i))).join('');
  const doneN = LESSONS.filter(l => (S.lessons[l.id] || {}).done).length;
  $('learn-sub').textContent = `7단원 ${LESSONS.length}개 레슨 · 3D 영상 · 그림 퀴즈 · 실전 연습${doneN ? ` · ${doneN}개 마침` : ''}`;
}
function openSit(n) {
  const ALL = SITS(), T = ALL[n - 1], [pl, pf] = T.pic, PL = LESSONS.find(l => l.id === pl), rv = n > TOP.length;
  $('s-no').textContent = rv ? `상대가 이럴 때 ${String.fromCharCode(64 + n - TOP.length)} / ${RIVALS.length}` : `경기 중 이럴 때 ${n} / ${TOP.length}`;
  $('s-note').innerHTML = [T.note ? esc(T.note) : '', (T.src || []).length ? '근거: ' + T.src.map(k => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join(', ') : ''].filter(Boolean).join('<br>');
  $('s-title').textContent = T.t;
  $('s-ans').textContent = T.a;
  $('s-cw').innerHTML = courtSVG(T.t);
  $('s-do').innerHTML = T.do.map(d => `<li>${esc(d)}</li>`).join('');
  const vid = hasVideo(T.les[0]) ? T.les[0] : null;   // 첫 관련 레슨의 영상만(다른 주제 영상은 띄우지 않음)
  $('s-btns').innerHTML = (vid ? `<button class="pri" data-vid="${vid}">▶ 3D 영상으로 보기</button>` : '') + `<a class="btn" href="#l-${lessonNo(T.les[0])}">레슨으로 배우기 →</a>`;
  $('s-les').innerHTML = T.les.map(id => { const L = LESSONS.find(l => l.id === id), st = S.lessons[id] || {};
    return `<li><a href="#l-${lessonNo(id)}"><b>레슨 ${lessonNo(id)} · ${esc(L.title)}${st.done ? ' ✓' : ''}</b><small>${esc(L.when)}</small></a></li>`; }).join('');
  $('s-yt').innerHTML = matchHTML(T.id);
  $('s-nav').innerHTML = (n > 1 ? `<a class="btn" href="#s-${n - 1}">← 이전</a>` : '<a class="btn" href="#">← 처음</a>') + (n < ALL.length ? `<a class="btn pri" href="#s-${n + 1}">다음 →</a>` : '<a class="btn pri" href="#learn">레슨 목록 →</a>');
  show('sit');
  drawScene(document.querySelector('#s-cw svg'), PL.frames[pf].s);
}
// 실제 여자복식 경기 영상(data/matches.js). 클로드 미리보기 안에서는 유튜브 삽입이 막혀 링크만 보여 줌
const YT_EMBED = self === top && !/claude/.test(location.hostname);
const ytFrame = (v, auto) => `<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${v.id}?playsinline=1&rel=0&start=${v.s}&end=${v.e}${auto ? '&autoplay=1' : ''}" title="${esc(v.t)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
function matchHTML(id) {
  const vs = MATCH[id] || [];
  if (!vs.length) return '';
  const mm = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  return `<h2 class="sh2">실제 여자복식 경기에서 보기</h2><p class="mute">${YT_EMBED ? '이 상황에 맞는 장면만 재생됩니다.' : '이 미리보기 안에서는 영상이 바로 재생되지 않습니다. 원본 링크를 누르면 해당 장면부터 열립니다.'}</p><div class="ytl">${vs.map((v, i) => `<div class="ytc">${
    YT_EMBED ? `<div class="ytf${v.p ? ' p' : ''}">${ytFrame(v)}</div>` : ''}
    <b>${esc(v.t)}</b><p>${esc(v.w)}</p>${YT_EMBED ? `<button class="btn ytr" data-yt="${id}:${i}">↺ 이 장면 다시 보기 (${v.e - v.s}초)</button>` : ''}
    <small>출처: ${esc(v.ch)}, 「${esc(v.o)}」 ${mm(v.s)}~${mm(v.e)}${v.lang ? ` · ${v.lang}` : ''}${v.near ? ' · 상황이 비슷한 경기' : ''}</small>
    <a href="https://www.youtube.com/watch?v=${v.id}${v.s ? `&t=${v.s}s` : ''}" target="_blank" rel="noopener">유튜브 원본 보기 ↗</a></div>`).join('')}</div>`;
}
// 끝까지 본 뒤 유튜브의 다시 재생은 구간을 지키지 않으므로, 틀을 새로 만들어 같은 구간을 다시 재생
document.addEventListener('click', e => {
  const b = e.target.closest('[data-yt]'); if (!b) return;
  const [id, i] = b.dataset.yt.split(':');
  b.closest('.ytc').querySelector('.ytf').innerHTML = ytFrame(MATCH[id][+i], 1);
});
document.addEventListener('click', e => { const b = e.target.closest('[data-vid]'); if (b) playVideo(b.dataset.vid); });

/* ───────── 레슨 목록 ───────── */
const nextLesson = () => LESSONS.find(l => !(S.lessons[l.id] || {}).done);
function drawHome() {
  const nx = nextLesson(), due = dueKeys().length, doneN = LESSONS.filter(l => (S.lessons[l.id] || {}).done).length;
  $('cta').innerHTML = nx
    ? `<a class="btn pri" href="#l-${LESSONS.indexOf(nx) + 1}">레슨 ${LESSONS.indexOf(nx) + 1} 시작: ${esc(nx.title)}</a><p class="mute nxw">이럴 때 써요: ${esc(nx.when)}</p>`
    : `<a class="btn pri" href="#game">실전 연습 모음</a>`;
  $('cta').innerHTML += due ? `<a class="btn" href="#review">복습 ${due}문제</a>` : '';
  $('st-l').textContent = `${doneN} / ${LESSONS.length}`;
  $('st-r').textContent = due;
  $('st-g').textContent = `${Object.values(S.drills || {}).filter(v => v >= .99).length} / ${LESSONS.length * 2}`;
  const openU = (nx || LESSONS[LESSONS.length - 1]).unit;
  $('units').innerHTML = UNITS.map(u => {
    const ls = LESSONS.filter(l => l.unit === u.id), dn = ls.filter(l => (S.lessons[l.id] || {}).done).length;
    return `<details class="unit"${u.id === openU ? ' open' : ''}><summary><h3>${esc(u.title)}</h3><span class="up">${dn} / ${ls.length}</span>
      <span class="mute">${esc(u.sub)}</span><span class="ubar"><i style="width:${dn / ls.length * 100}%"></i></span></summary><ol class="lessons">${
    ls.map(l => {
      const n = LESSONS.indexOf(l) + 1, st = S.lessons[l.id] || {};
      return `<li><a href="#l-${n}"><span class="ln ${st.done ? 'done' : l === nx ? 'next' : ''}">${n}</span>
        <span class="lt">${esc(l.title)}<span class="lw">${esc(l.when)}</span><small>${l.tags.map(esc).join(' · ')} · 약 ${l.min}분</small></span>
        <span class="ls">${st.done ? `${st.score}/${l.quiz.length} 정답` : l === nx ? '다음 레슨' : ''}</span></a></li>`;
    }).join('')}</ol></details>`;
  }).join('');
  $('gloss').innerHTML = Object.values(GLOSS).map(([t, d, lid]) => `<div><dt>${esc(t)}<small>레슨 ${LESSONS.findIndex(l => l.id === lid) + 1}</small></dt><dd>${esc(d)}</dd></div>`).join('');
  $('srcs').innerHTML = Object.values(SRC).map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
  drawScene($('hero').querySelector('svg'), { p: SERVE(), a: [[8.2, 24.3, 2.2, 8.4, 'shot']], b: [2.2, 8.4] });
}

/* ───────── 레슨 ───────── */
const STEPS = ['1. 오늘의 상황', '2. 그림으로 보기', '3. 그림 퀴즈', '4. 핵심 요약', '5. 실전 연습'];
// 3D 영상이 있는 레슨은 1단계가 '영상 보기'
const stepName = (s, i, id) => i === 0 && hasVideo(id) ? '영상 보기' : s.replace(/^\d+\. /, '');
let drill = null;
let cur = null; // {L, n, step, f(장면 번호), ans:[]}
function openLesson(n, step, role) {
  const L = LESSONS[n - 1];
  const fresh = !cur || cur.L !== L;
  if (fresh) cur = { L, n, step: 0, f: 0, ans: [] };
  if (step !== undefined) { cur.step = step; cur.role = role; }
  show('lesson'); drawLesson();
  // 영상이 메인: 레슨을 처음 열면 영상을 바로 재생
  if (fresh && step === undefined && hasVideo(L.id)) playVideo(L.id);
}
function drawLesson() {
  const { L, n, step, ans } = cur, st = S.lessons[L.id] || {};
  const allAns = L.quiz.every((q, i) => ans[i] !== undefined);
  const U = UNITS.find(u => u.id === L.unit);
  $('l-no').textContent = `레슨 ${n} / ${LESSONS.length}${U ? ` · ${U.title}` : ''}`;
  $('l-title').textContent = L.title;
  $('l-when').innerHTML = `<b>이럴 때 써요</b>${esc(L.when)}`;
  $('l-steps').innerHTML = STEPS.map((s, i) => `<li class="${i === step ? 'on' : i < step ? 'ok' : ''}"><b>${i + 1}</b><span>${stepName(s, i, L.id)}</span></li>`).join('');
  QUIZ = {};
  let body = '';
  // 3D 영상이 있는 레슨은 1단계가 '영상 보기': 레슨을 열면 영상이 바로 재생되고, 닫으면 영상 카드와 오늘 배울 것이 보임
  const intro = `<h2>오늘 배울 것</h2><ul class="goal">${L.goal.map((g, i) => `<li><b>${i + 1}</b><span>${esc(g)}</span></li>`).join('')}</ul>
      <div class="box"><b>왜 배우나요?</b>${esc(L.why)}</div>
      <div class="box"><b>${esc(L.ana[0])}</b>${esc(L.ana[1])}</div>`;
  if (step === 0) {
    body = hasVideo(L.id)
      ? `<div class="split"><div class="vmain"><button class="vcard" id="v3btn" aria-label="3D 영상 보기"><span class="vposter">${courtSVG('영상 첫 장면')}</span><span class="vplay" aria-hidden="true">▶</span>
          <span class="vinfo"><b>3D 영상으로 배우기</b><small>장면 ${L.frames.length}개 · 🔊 AI 음성 설명 · 다시 보려면 누르세요</small></span></button></div><div>${intro}</div></div>`
      : `<div class="split"><div class="cw">${courtSVG('오늘의 상황')}</div><div>${intro}</div></div>`;
  } else if (step === 1) {
    const frames = `<div class="frames"><div class="fh"><h2>그림으로 보기</h2><p class="fno mute" id="fno"></p><p class="cap" id="cap" aria-live="polite"></p><p class="tw" id="captw"></p></div>
      <div class="cw">${courtSVG('장면 그림')}</div>
      <div class="fs"><div class="fnav"><button id="fprev">← 이전 장면</button><button id="fnext" class="pri">다음 장면 →</button></div>
      <p class="legend"><span><i class="dot us"></i> 우리 팀</span><span><i class="dot op"></i> 상대 팀</span><span><i class="dot ball"></i> 공</span><span>점선은 공이 가는 길, 실선은 선수의 움직임</span></p></div></div>`;
    body = frames;
  } else if (step === 2) {
    body = `<h2>그림 퀴즈</h2><p class="mute">요약을 보기 전에 먼저 풀어 봅니다. 틀린 문제는 내일부터 간격을 두고 다시 나옵니다.</p>
      ${L.quiz.map((q, i) => { QUIZ[`${L.id}:${i}`] = [q, () => cur.ans[i], v => { cur.ans[i] = v; }]; return qHtml(q, `${L.id}:${i}`, ans[i]); }).join('')}`;
  } else if (step === 4) {
    body = `<h2>실전 연습</h2><p class="mute">방금 배운 전술을 직접 해 봅니다. 내 선수를 움직여 자리를 잡고, 서브·리턴·발리 방향을 고르세요.</p>
      <div class="roles">${['back', 'net'].map(r => `<button data-role="${r}" class="role${cur.role === r ? ' on' : ''}"><b>${esc(ro(roleName(L.id, r)))} 하기</b><span>${esc(DRILLS[L.id][r].name)} · 장면 ${DRILLS[L.id][r].beats.length}개</span><span class="st">${stars(best(L.id, r)) || '아직 안 함'}</span></button>`).join('')}</div>
      <div id="drill"></div>`;
  } else {
    const sc = L.quiz.filter((q, i) => ans[i] !== undefined && isRight(q, ans[i])).length;
    body = `<h2>핵심 요약</h2>${allAns ? `<p><span class="score">${sc} / ${L.quiz.length}</span> <span class="mute">정답. ${sc === L.quiz.length ? '완벽해요!' : '틀린 문제는 내일 복습에 나옵니다.'}</span></p>` : ''}
      <ul class="sum">${L.sum.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="box"><b>코트에서 한 줄 다짐</b>다음 경기에서 해 볼 것 하나를 적어 두세요.
        <textarea id="note" placeholder="예) 와이드 서브를 넣으면 전위는 앨리 쪽으로 한 걸음.">${esc(st.note || '')}</textarea></div>
      <h3>출처</h3><ul class="links">${L.src.map(k => `<li><a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ul>`;
  }
  const nextBtn = step < 4
    ? `<button id="snext" class="pri" ${step === 2 && !allAns ? 'disabled title="모든 문제를 풀면 넘어갈 수 있어요"' : ''}>${step === 2 ? '요약 보기 →' : step === 3 ? '실전 연습 →' : '다음 단계 →'}</button>`
    : `<a class="btn pri" href="${n < LESSONS.length ? `#l-${n + 1}` : '#game'}">${n < LESSONS.length ? '다음 레슨 →' : '실전 연습 모음 →'}</a>`;
  $('l-body').innerHTML = body + `<div class="pnav">${step ? '<button id="sprev">← 이전 단계</button>' : '<a class="btn" href="#learn">← 레슨 목록</a>'}${nextBtn}</div>`;
  if (step === 0) drawScene($('l-body').querySelector('svg'), L.frames[0].s);
  if (step === 1) drawFrame();
  if (step === 2) hydrate($('l-body'));
  if (step === 4 && cur.role) startDrill(cur.role);
}
function startDrill(r) {
  if (drill) drill.stop();
  cur.role = r;
  document.querySelectorAll('.role').forEach(b => b.classList.toggle('on', b.dataset.role === r));
  const lid = cur.L.id;
  drill = Drill.mount($('drill'), DRILLS[lid][r], v => {
    S.drills = S.drills || {};
    S.drills[dkey(lid, r)] = Math.max(v, S.drills[dkey(lid, r)] || 0); save();
    const rc = document.querySelector(`.role[data-role="${r}"] .st`); if (rc) rc.textContent = stars(S.drills[dkey(lid, r)]);
    const o = r === 'back' ? 'net' : 'back';
    // 다른 역할을 아직 별 셋으로 못 했으면 그쪽을, 했으면 다음 레슨을 먼저 권합니다
    const n = cur.n, otherDone = best(lid, o) >= .99, nextL = n < LESSONS.length ? `#l-${n + 1}` : '#game';
    $('drill').querySelector('.fnav').innerHTML = `<button data-role="${r}">다시 ↺</button>`
      + `<button data-role="${o}"${otherDone ? '' : ' class="pri"'}>${esc(ro(roleName(lid, o)))} →</button>`
      + `<a class="btn${otherDone ? ' pri' : ''}" href="${nextL}">${n < LESSONS.length ? '다음 레슨' : '연습 모음'} →</a>`;
  });
  // 휴대폰에서는 연습 화면(질문·코트·보기)이 한 화면에 꽉 차도록 맨 위에 맞춥니다
  const top = $('drill').getBoundingClientRect().top + scrollY - (matchMedia('(max-width: 760px)').matches ? 4 : 16);
  scrollTo({ top, behavior: 'smooth' });
}
// 단계를 넘길 때: 휴대폰에서는 그림 단계가 한 화면(설명·코트·버튼)에 꽉 차게, 다른 단계는 단계 표시줄부터 보이게
/* 3D 영상: 필요할 때만 불러옵니다. */
// 레슨 2는 손으로 쓴 대본(scripts.js), 나머지는 그림 장면에서 자동으로 만듭니다(auto.js).
// t31(포인트 사이 작전)·t32(누가 어느 쪽에 설까)는 움직임이 거의 없어 3D가 도움이 안 되어 뺍니다.
const NO_VIDEO = ['t31', 't32', 't36'];
const hasVideo = id => !NO_VIDEO.includes(id);
function playVideo(id) {
  // 아이폰은 누른 순간에 소리 장치를 깨워야 나중에 소리가 납니다
  let ac = null; try { ac = playVideo.ac || (playVideo.ac = new (window.AudioContext || window.webkitAudioContext)()); ac.resume(); } catch (e) {}
  const box = document.createElement('div'); document.body.appendChild(box);
  box.innerHTML = '<div style="position:fixed;inset:0;z-index:50;background:#0b1730;color:#cfe0f5;display:grid;place-items:center">3D 장면 불러오는 중…</div>';
  const back = scrollY;
  const i = LESSONS.findIndex(L => L.id === id);
  Promise.all([import('./video/scene3d.js'), import('./video/scripts.js'), import('./video/auto.js')])
    .then(([m, d, a]) => m.play(box, Object.assign(a.withIntro(d.VIDEO[id] || a.fromLesson(LESSONS[i], i + 1), LESSONS[i], i + 1), { audioCtx: ac, onclose: () => scrollTo(0, back) })))
    .catch(err => { box.innerHTML = `<div style="position:fixed;inset:0;z-index:50;background:#0b1730;color:#fff;display:grid;place-items:center;padding:24px;text-align:center">3D 영상을 열지 못했습니다.<br>${esc(String(err.message || err))}<br><br><button onclick="this.closest('div').parentNode.remove()">닫기</button></div>`; });
}
function toStep() {
  if (!matchMedia('(max-width: 760px)').matches) return scrollTo(0, 0);
  const el = cur.step === 1 ? document.querySelector('.frames') : cur.step === 2 ? document.querySelector('.q') : $('l-steps');
  scrollTo(0, el.getBoundingClientRect().top + scrollY - (cur.step === 1 ? 4 : 10));
}
function drawFrame() {
  const { L, f } = cur, F = L.frames[f];
  drawScene(document.querySelector('.frames svg'), F.s);
  $('fno').textContent = `장면 ${f + 1} / ${L.frames.length}`;
  $('cap').textContent = F.c;
  $('captw').innerHTML = termHelp(F.c);
  $('fprev').disabled = f === 0;
  $('fnext').textContent = f === L.frames.length - 1 ? '처음부터 다시 ↺' : '다음 장면 →';
}
function finishLesson() {
  const { L, ans } = cur;
  if (!L.quiz.every((q, i) => ans[i] !== undefined)) return;
  const st = S.lessons[L.id] || (S.lessons[L.id] = {});
  st.score = L.quiz.filter((q, i) => isRight(q, ans[i])).length;
  if (!st.done) { st.done = 1; st.date = today(); L.quiz.forEach((q, i) => { if (!isRight(q, ans[i])) grade(`${L.id}:${i}`, false); }); }
  save();
}

/* ───────── 복습 ───────── */
let rv = {}; // key → 답
function openReview() {
  show('review');
  rv = {}; QUIZ = {};
  const ks = dueKeys();
  $('r-body').innerHTML = ks.length ? ks.map(k => {
    const [L, q] = getQ(k);
    QUIZ[k] = [q, () => rv[k], v => { rv[k] = v; grade(k, isRight(q, v)); save(); }];
    return qHtml(q, k, undefined, `레슨 ${LESSONS.indexOf(L) + 1} · ${L.title}`);
  }).join('') : '<p class="mute">오늘 복습할 문제가 없습니다. 레슨에서 틀린 문제가 1·3·7·14·30일 간격으로 여기에 나옵니다.</p>';
  hydrate($('r-body'));
}

/* 퀴즈 답하기 (레슨·복습 공통) */
function answer(el, v) {
  const k = el.dataset.k, Q = QUIZ[k];
  if (!Q || Q[1]() !== undefined) return;
  Q[2](v);
  const label = el.querySelector('small') ? el.querySelector('small').textContent : '';
  const tmp = document.createElement('div');
  tmp.innerHTML = qHtml(Q[0], k, v, label);
  const nw = tmp.firstElementChild;
  el.replaceWith(nw); hydrate(nw);
  // 휴대폰에서 해설이 화면 밖에 생기면 보이도록 살짝 내려 줍니다
  const ex = nw.querySelector('.ex');
  if (ex && ex.getBoundingClientRect().bottom > innerHeight) scrollBy({ top: ex.getBoundingClientRect().bottom - innerHeight + 12, behavior: 'smooth' });
  if (cur && !$('lesson').classList.contains('hide')) {
    const b = $('snext');
    if (b && cur.L.quiz.every((q, i) => cur.ans[i] !== undefined)) { b.disabled = false; b.removeAttribute('title'); }
  }
}

/* ───────── 실전 연습 모음 ───────── */
const dkey = (lid, r) => `${lid}-${r}`;
const best = (lid, r) => (S.drills || {})[dkey(lid, r)];
const roleName = (lid, r) => DRILLS[lid][r].tag || (r === 'back' ? '후위' : '전위');
// 받침에 맞춰 '로/으로'를 붙입니다 (ㄹ 받침은 '로')
const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00, j = c >= 0 && c < 11172 ? c % 28 : 0; return w + (j && j !== 8 ? '으로' : '로'); };
const stars = v => v === undefined ? '' : v >= .99 ? '★★★' : v >= .6 ? '★★☆' : '★☆☆';
function openGame() {
  show('game');
  $('g-list').innerHTML = UNITS.map(u => {
    const ls = LESSONS.filter(l => l.unit === u.id), three = ls.reduce((a, l) => a + ['back', 'net'].filter(r => best(l.id, r) >= .99).length, 0);
    return `<section class="gunit"><h2>${esc(u.title)}<small>별 셋 ${three} / ${ls.length * 2}</small></h2><ol class="glist">${ls.map(l => {
      const i = LESSONS.indexOf(l);
      return `<li><span class="lt">${i + 1}. ${esc(l.title)}</span><span class="rb">${
        ['back', 'net'].map(r => `<a class="btn" href="#p-${i + 1}-${r}">${esc(DRILLS[l.id][r].name)} <b class="st">${stars(best(l.id, r))}</b></a>`).join('')}</span></li>`;
    }).join('')}</ol></section>`;
  }).join('');
}
/* ───────── 클릭 처리 ───────── */
// 아이폰은 누른 순간에만 소리를 켤 수 있어서, 레슨 링크를 누를 때 소리 장치를 미리 깨워 둡니다(레슨을 열면 영상이 바로 재생되므로)
document.addEventListener('click', e => { if (e.target.closest('a[href^="#l-"]')) { try { const ac = playVideo.ac || (playVideo.ac = new (window.AudioContext || window.webkitAudioContext)()); ac.resume(); } catch (er) {} } }, true);
document.addEventListener('click', e => {
  const t = e.target;
  const ob = t.closest('.q button[data-o]');
  if (ob) return answer(ob.closest('.q'), +ob.dataset.o);
  const tq = t.closest('.q.tapq svg');
  if (tq) return answer(tq.closest('.q'), svgPoint(tq, e));
  const rb = t.closest('[data-role]');
  if (rb && cur) return startDrill(rb.dataset.role);
  if (t.id === 'snext') { if (cur.step === 2) finishLesson(); cur.step++; cur.role = undefined; drawLesson(); toStep(); }
  else if (t.id === 'sprev') { if (drill) { drill.stop(); drill = null; } cur.step--; drawLesson(); toStep(); }
  else if (t.closest('#v3btn')) playVideo(cur.L.id);
  else if (t.id === 'fnext') { cur.f = (cur.f + 1) % cur.L.frames.length; drawFrame(); }
  else if (t.id === 'fprev') { cur.f = Math.max(0, cur.f - 1); drawFrame(); }
  else if (t.id === 'reset' ) { $('reset-box').classList.toggle('hide'); }
  else if (t.id === 'reset-yes') { S = { lessons: {}, cards: {}, drills: {} }; save(); $('reset-box').classList.add('hide'); drawHome(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'note' && cur) { (S.lessons[cur.L.id] || (S.lessons[cur.L.id] = {})).note = e.target.value; save(); }
});
document.addEventListener('keydown', e => {
  if ($('lesson').classList.contains('hide') || !cur || cur.step !== 1 || e.target.matches('textarea,input')) return;
  if (e.key === 'ArrowRight') { cur.f = Math.min(cur.L.frames.length - 1, cur.f + 1); drawFrame(); }
  if (e.key === 'ArrowLeft') { cur.f = Math.max(0, cur.f - 1); drawFrame(); }
});
addEventListener('claude:export', e => e.detail.setRows('#units', LESSONS.map((l, i) => ({ '번호': String(i + 1), '레슨': l.title, '주제': l.tags.join(', '), '완료': (S.lessons[l.id] || {}).done ? '완료' : '' }))));

$('hero').innerHTML = courtSVG('복식 기본 대형: 우리 팀 서브');
route();
}
