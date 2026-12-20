/* 복식 전술 가이드: 레슨 · 그림 퀴즈 · 간격 복습 · 자리 잡기 게임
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
let S = { lessons: {}, cards: {}, game: { best: 0 } };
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
  else body = `<div class="opts">${q.o.map((o, j) => `<button data-o="${j}" ${done ? 'disabled' : ''} class="${done && j === q.a ? 'right' : done && j === a ? 'wrong' : ''}">${esc(o)}</button>`).join('')}</div>`;
  return `<div class="q${q.tap && !done ? ' tapq' : ''}" data-k="${esc(key)}">
    ${label ? `<small class="mute">${esc(label)}</small>` : ''}<p>${esc(q.q)}</p>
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
const VIEWS = ['home', 'lesson', 'review', 'game'];
function show(v) { VIEWS.forEach(x => $(x).classList.toggle('hide', x !== v)); scrollTo(0, 0); }
function route() {
  const h = location.hash.slice(1), m = h.match(/^l-(\d+)$/);
  if (m && LESSONS[+m[1] - 1]) return openLesson(+m[1]);
  if (h === 'review') return openReview();
  if (h === 'game') return openGame();
  cur = null; drawHome(); show('home');
}
addEventListener('hashchange', route);

/* ───────── 첫 화면 ───────── */
const nextLesson = () => LESSONS.find(l => !(S.lessons[l.id] || {}).done);
function drawHome() {
  const nx = nextLesson(), due = dueKeys().length, doneN = LESSONS.filter(l => (S.lessons[l.id] || {}).done).length;
  $('cta').innerHTML = nx
    ? `<a class="btn pri" href="#l-${LESSONS.indexOf(nx) + 1}">레슨 ${LESSONS.indexOf(nx) + 1} 시작: ${esc(nx.title)}</a>`
    : `<a class="btn pri" href="#game">자리 잡기 게임</a>`;
  $('cta').innerHTML += due ? `<a class="btn" href="#review">복습 ${due}문제</a>` : '';
  $('st-l').textContent = `${doneN} / ${LESSONS.length}`;
  $('st-r').textContent = due;
  $('st-g').textContent = S.game.best ? `${S.game.best}` : '–';
  $('units').innerHTML = UNITS.map(u => `<div class="unit"><h3>${esc(u.title)} <span class="mute">${esc(u.sub)}</span></h3><ol class="lessons">${
    LESSONS.filter(l => l.unit === u.id).map(l => {
      const n = LESSONS.indexOf(l) + 1, st = S.lessons[l.id] || {};
      return `<li><a href="#l-${n}"><span class="ln ${st.done ? 'done' : l === nx ? 'next' : ''}">${n}</span>
        <span class="lt">${esc(l.title)}<small>${l.tags.map(esc).join(' · ')} · 약 ${l.min}분</small></span>
        <span class="ls">${st.done ? `${st.score}/${l.quiz.length} 정답` : l === nx ? '다음 레슨' : ''}</span></a></li>`;
    }).join('')}</ol></div>`).join('');
  $('gloss').innerHTML = Object.values(GLOSS).map(([t, d, lid]) => `<div><dt>${esc(t)}<small>레슨 ${LESSONS.findIndex(l => l.id === lid) + 1}</small></dt><dd>${esc(d)}</dd></div>`).join('');
  $('srcs').innerHTML = Object.values(SRC).map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('');
  drawScene($('hero').querySelector('svg'), { p: SERVE(), a: [[8.2, 24.3, 2.2, 8.4, 'shot']], b: [2.2, 8.4] });
}

/* ───────── 레슨 ───────── */
const STEPS = ['1. 오늘의 상황', '2. 그림으로 보기', '3. 그림 퀴즈', '4. 핵심 요약'];
let cur = null; // {L, n, step, f(장면 번호), ans:[]}
function openLesson(n) {
  const L = LESSONS[n - 1];
  if (!cur || cur.L !== L) cur = { L, n, step: 0, f: 0, ans: [] };
  show('lesson'); drawLesson();
}
function drawLesson() {
  const { L, n, step, ans } = cur, st = S.lessons[L.id] || {};
  const allAns = L.quiz.every((q, i) => ans[i] !== undefined);
  $('l-no').textContent = `레슨 ${n} / ${LESSONS.length}`;
  $('l-title').textContent = L.title;
  $('l-steps').innerHTML = STEPS.map((s, i) => `<li class="${i === step ? 'on' : i < step ? 'ok' : ''}">${s}</li>`).join('');
  QUIZ = {};
  let body = '';
  if (step === 0) {
    body = `<div class="split"><div class="cw">${courtSVG('오늘의 상황')}</div><div>
      <h2>오늘 배울 것</h2><ul class="goal">${L.goal.map((g, i) => `<li><b>${i + 1}</b><span>${esc(g)}</span></li>`).join('')}</ul>
      <div class="box"><b>왜 배우나요?</b>${esc(L.why)}</div>
      <div class="box"><b>${esc(L.ana[0])}</b>${esc(L.ana[1])}</div></div></div>`;
  } else if (step === 1) {
    body = `<div class="split"><div class="cw">${courtSVG('장면 그림')}</div><div>
      <h2>그림으로 보기</h2><p class="fno mute" id="fno"></p><p class="cap" id="cap" aria-live="polite"></p>
      <div class="fnav"><button id="fprev">← 이전 장면</button><button id="fnext" class="pri">다음 장면 →</button></div>
      <p class="legend"><span class="dot us"></span>우리 팀 <span class="dot op"></span>상대 팀 <span class="dot ball"></span>공 · 점선은 공이 가는 길, 실선은 선수의 움직임</p></div></div>`;
  } else if (step === 2) {
    body = `<h2>그림 퀴즈</h2><p class="mute">요약을 보기 전에 먼저 풀어 봅니다. 틀린 문제는 내일부터 간격을 두고 다시 나옵니다.</p>
      ${L.quiz.map((q, i) => { QUIZ[`${L.id}:${i}`] = [q, () => cur.ans[i], v => { cur.ans[i] = v; }]; return qHtml(q, `${L.id}:${i}`, ans[i]); }).join('')}`;
  } else {
    const sc = L.quiz.filter((q, i) => ans[i] !== undefined && isRight(q, ans[i])).length;
    body = `<h2>핵심 요약</h2>${allAns ? `<p><span class="score">${sc} / ${L.quiz.length}</span> <span class="mute">정답. ${sc === L.quiz.length ? '완벽해요!' : '틀린 문제는 내일 복습에 나옵니다.'}</span></p>` : ''}
      <ul class="sum">${L.sum.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="box"><b>코트에서 한 줄 다짐</b>다음 경기에서 해 볼 것 하나를 적어 두세요.
        <textarea id="note" placeholder="예) 와이드 서브를 넣으면 전위는 앨리 쪽으로 한 걸음.">${esc(st.note || '')}</textarea></div>
      <h3>출처</h3><ul class="links">${L.src.map(k => `<li><a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ul>`;
  }
  const nextBtn = step < 3
    ? `<button id="snext" class="pri" ${step === 2 && !allAns ? 'disabled title="모든 문제를 풀면 넘어갈 수 있어요"' : ''}>${step === 2 ? '요약 보기 →' : '다음 단계 →'}</button>`
    : `<a class="btn pri" href="${n < LESSONS.length ? `#l-${n + 1}` : '#game'}">${n < LESSONS.length ? '다음 레슨 →' : '자리 잡기 게임 →'}</a>`;
  $('l-body').innerHTML = body + `<div class="pnav">${step ? '<button id="sprev">← 이전 단계</button>' : '<a class="btn" href="#">← 목록</a>'}${nextBtn}</div>`;
  if (step === 0) drawScene($('l-body').querySelector('svg'), L.frames[0].s);
  if (step === 1) drawFrame();
  if (step === 2) hydrate($('l-body'));
}
function drawFrame() {
  const { L, f } = cur, F = L.frames[f];
  drawScene($('l-body').querySelector('svg'), F.s);
  $('fno').textContent = `장면 ${f + 1} / ${L.frames.length}`;
  $('cap').textContent = F.c;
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
  if (cur && !$('lesson').classList.contains('hide')) {
    const b = $('snext');
    if (b && cur.L.quiz.every((q, i) => cur.ans[i] !== undefined)) { b.disabled = false; b.removeAttribute('title'); }
  }
}

/* ───────── 자리 잡기 게임 ───────── */
let gm = null; // {i, pts:[], pos:[x,y], checked}
function openGame() { show('game'); gm = { i: 0, pts: [], pos: null, checked: false }; drawRound(); }
function roundScene() {
  const R = GAME[gm.i], p = gm.pos || R.me.slice(2, 4);
  const sc = Object.assign({}, R.s, { p: [...R.s.p, [R.me[0], R.me[1], p[0], p[1], R.me[4], 'me']] });
  if (gm.checked) sc.z = [...(sc.z || []), [...R.zone, 'ok', '좋은 자리']];
  return sc;
}
function drawRound() {
  const R = GAME[gm.i], tot = gm.pts.reduce((a, b) => a + b, 0);
  if (!$('g-svg').querySelector('svg')) $('g-svg').innerHTML = courtSVG('자리 잡기 게임 코트');
  $('g-no').textContent = `${gm.i + 1} / ${GAME.length}라운드 · 점수 ${tot}`;
  $('g-title').textContent = R.t;
  $('g-help').textContent = gm.checked ? '' : `주황 테두리 선수(${R.me[4]})를 끌거나, 놓을 곳을 눌러 옮긴 뒤 확인을 누르세요.`;
  const p = gm.pts[gm.i];
  $('g-res').innerHTML = gm.checked ? `<div class="ex ${p >= 80 ? 'good' : 'bad'}"><b>${p}점</b>${esc(R.e)} <a href="#l-${LESSONS.findIndex(l => l.id === R.l) + 1}">관련 레슨 보기</a></div>` : '';
  $('g-ok').textContent = gm.checked ? (gm.i < GAME.length - 1 ? '다음 라운드 →' : '결과 보기') : '확인';
  $('g-ok').disabled = !gm.checked && !gm.pos;
  const svg = $('g-svg').querySelector('svg');
  drawScene(svg, roundScene());
  svg.classList.toggle('placing', !gm.checked);
}
function drawGameEnd() {
  const tot = gm.pts.reduce((a, b) => a + b, 0), max = GAME.length * 100;
  const best = tot > (S.game.best || 0);
  if (best) { S.game.best = tot; save(); }
  $('g-no').textContent = '게임 끝';
  $('g-title').textContent = `${tot} / ${max}점${best ? ' · 최고 기록!' : ''}`;
  $('g-help').textContent = '';
  $('g-res').innerHTML = `<ul class="rounds">${GAME.map((R, i) => `<li><span>${esc(R.t)}</span><b class="${gm.pts[i] >= 80 ? 'g' : 'r'}">${gm.pts[i]}점</b></li>`).join('')}</ul>`;
  $('g-ok').textContent = '다시 하기 ↺'; $('g-ok').disabled = false;
  gm.end = true;
}
let dragging = false;
function place(ev) {
  if (!gm || gm.checked || gm.end) return;
  const [x, y] = svgPoint($('g-svg').querySelector('svg'), ev);
  gm.pos = [Math.max(-1.5, Math.min(12.4, x)), Math.max(-2, Math.min(25.8, y))];
  drawScene($('g-svg').querySelector('svg'), roundScene());
  $('g-ok').disabled = false;
}
$('g-svg').addEventListener('pointerdown', e => { if (!e.target.closest('svg')) return; dragging = true; try { e.target.closest('svg').setPointerCapture(e.pointerId); } catch (_) {} place(e); e.preventDefault(); });
$('g-svg').addEventListener('pointermove', e => { if (dragging) place(e); });
addEventListener('pointerup', () => { dragging = false; });
$('g-ok').addEventListener('click', () => {
  if (gm.end) return openGame();
  if (!gm.checked) {
    const d = distToZone(gm.pos[0], gm.pos[1], GAME[gm.i].zone);
    gm.pts[gm.i] = d <= .35 ? 100 : Math.max(0, Math.round(100 - d * 30));
    gm.checked = true; return drawRound();
  }
  if (gm.i === GAME.length - 1) return drawGameEnd();
  gm.i++; gm.pos = null; gm.checked = false;
  $('g-svg').innerHTML = ''; drawRound();
});

/* ───────── 클릭 처리 ───────── */
document.addEventListener('click', e => {
  const t = e.target;
  const ob = t.closest('.q button[data-o]');
  if (ob) return answer(ob.closest('.q'), +ob.dataset.o);
  const tq = t.closest('.q.tapq svg');
  if (tq) return answer(tq.closest('.q'), svgPoint(tq, e));
  if (t.id === 'snext') { if (cur.step === 2) finishLesson(); cur.step++; drawLesson(); scrollTo(0, 0); }
  else if (t.id === 'sprev') { cur.step--; drawLesson(); scrollTo(0, 0); }
  else if (t.id === 'fnext') { cur.f = (cur.f + 1) % cur.L.frames.length; drawFrame(); }
  else if (t.id === 'fprev') { cur.f = Math.max(0, cur.f - 1); drawFrame(); }
  else if (t.id === 'reset' ) { $('reset-box').classList.toggle('hide'); }
  else if (t.id === 'reset-yes') { S = { lessons: {}, cards: {}, game: { best: 0 } }; save(); $('reset-box').classList.add('hide'); drawHome(); }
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
