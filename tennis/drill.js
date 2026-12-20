/* 실전 연습 엔진: 레슨에서 배운 전술을 바로 해 봅니다.
   Drill.mount(el, def, done)
   - def: DRILLS[레슨 id][역할] = { name, beats: [...] }  (data/lessons.js 설명 참고)
   - done(점수 0~1): 마지막 장면을 마치면 부릅니다. */
const Drill = (() => {
  const SPEED = 4.5;   // 선수가 달리는 속도 (m/초, 화면 시간)
  const PASS = .4;     // 영역 밖이어도 이만큼(m) 가까우면 성공
  const pts = v => v === true ? 1 : v === 'meh' ? .5 : 0;
  const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function ballAt(b, u) {
    const [x1, y1, x2, y2, k] = b;
    if (k !== 'lob') return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / d * 3.5, cy = my + dx / d * 3.5, v = 1 - u;
    return [v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2];
  }

  function mount(el, def, done) {
    const st = { i: 0, score: [], phase: 'ready', pos: null, tgt: null, raf: 0, drag: false };
    el.innerHTML = `<div class="dgame">
      <div class="dhead"><p class="mute" id="d-no"></p><h2 id="d-say" class="say"></h2></div>
      <div class="cw" id="d-svg">${courtSVG('실전 연습 코트')}</div>
      <div class="dside">
        <p id="d-help" class="mute"></p>
        <div id="d-opts" class="opts"></div>
        <div class="tbar" id="d-tbar"><i id="d-bar"></i></div>
        <div id="d-res" aria-live="polite"></div>
        <div class="pad hide" id="d-pad" aria-label="방향 버튼"><button data-d="0,-1" aria-label="위">▲</button><button data-d="-1,0" aria-label="왼쪽">◀</button><button data-d="0,1" aria-label="아래">▼</button><button data-d="1,0" aria-label="오른쪽">▶</button></div>
        <div class="fnav"><button id="d-go" class="pri">시작</button><button id="d-retry" class="hide">다시 해 보기 ↺</button></div>
        <ol class="dots" id="d-dots"></ol>
      </div></div>`;
    const $ = id => el.querySelector('#' + id), svg = el.querySelector('svg');
    const B = () => def.beats[st.i];
    const node = id => svg.querySelector(`.players [data-id="${id}"]`);
    const put = (n, x, y) => { if (n) n.style.transform = `translate(${x}px,${y}px)`; };

    function scene(extra) {
      const b = B(), sc = Object.assign({}, b.s, extra || {});
      sc.p = b.s.p.map(q => q[0] === b.me ? [q[0], q[1], q[2], q[3], `나(${def.name})`, 'me'] : q);
      if (b.k === 'pick' && st.phase === 'ready') sc.z = [...(sc.z || []), ...b.opts.filter(o => o.z).map(o => [...o.z, 'hint', o.t])];
      return sc;
    }
    function dots() {
      $('d-dots').innerHTML = def.beats.map((b, j) => `<li class="${j === st.i ? 'on' : st.score[j] === undefined ? '' : st.score[j] >= 1 ? 'ok' : st.score[j] > 0 ? 'meh' : 'bad'}"></li>`).join('');
    }
    function start() {
      cancelAnimationFrame(st.raf);
      const b = B();
      st.phase = 'ready'; st.drag = false;
      const me = b.me && b.s.p.find(q => q[0] === b.me);
      st.pos = me ? [me[2], me[3]] : null; st.tgt = st.pos && st.pos.slice();
      drawScene(svg, scene());
      svg.querySelector('.tapmark').innerHTML = '';
      $('d-no').textContent = `${def.name} · 장면 ${st.i + 1} / ${def.beats.length}`;
      $('d-say').textContent = b.say;
      $('d-res').innerHTML = '';
      $('d-retry').classList.add('hide');
      $('d-bar').style.width = '100%';
      $('d-tbar').classList.toggle('hide', b.k !== 'run');
      if (b.k === 'run') {
        $('d-help').textContent = `코트에서 갈 곳을 누르거나 끌면 내 선수(노란 테두리)가 그쪽으로 달립니다. 아래 방향 버튼을 누르고 있어도 됩니다. 누르는 순간 ${b.ball ? '공이 날아가기' : `${b.t}초가 흐르기`} 시작합니다.`;
        $('d-opts').innerHTML = '';
        $('d-go').textContent = '시작'; $('d-go').classList.remove('hide');
      } else {
        $('d-help').textContent = (b.opts.some(o => o.z) ? '보기를 누르거나 코트의 영역을 누르세요. ' : '보기에서 고르세요. ') + '이 장면은 고르는 장면이라 선수는 움직이지 않습니다.';
        $('d-opts').innerHTML = b.opts.map((o, j) => `<button data-j="${j}">${e(o.t)}</button>`).join('');
        $('d-go').classList.add('hide');
      }
      svg.classList.toggle('placing', b.k === 'run');
      $('d-pad').classList.toggle('hide', b.k !== 'run');
      dots();
    }
    function run() {
      const b = B(), dur = (b.ball ? b.ball[5] : b.t) * 1000, t0 = performance.now();
      st.phase = 'run';
      $('d-go').classList.add('hide');
      (b.moves || []).forEach(([id, x, y]) => { const n = node(id); if (n) { n.style.transitionDuration = dur + 'ms'; n.style.transitionTimingFunction = 'linear'; put(n, x, y); } });
      let ball = node('_ball');
      if (b.ball) {
        if (!ball) { drawScene(svg, scene({ b: b.ball.slice(0, 2) })); ball = node('_ball'); }
        ball.classList.add('live'); put(ball, b.ball[0], b.ball[1]);
      }
      const me = node(b.me); me.classList.add('live');
      let last = t0;
      const tick = now => {
        const u = Math.min(1, (now - t0) / dur), dt = (now - last) / 1000; last = now;
        if (b.ball) put(ball, ...ballAt(b.ball, u));
        const dx = st.tgt[0] - st.pos[0], dy = st.tgt[1] - st.pos[1], d = Math.hypot(dx, dy), step = SPEED * dt;
        if (st.dir) st.tgt = [st.pos[0] + st.dir[0] * 3, st.pos[1] + st.dir[1] * 3];
        if (d > .01) { const r = Math.min(1, step / d); st.pos = [st.pos[0] + dx * r, st.pos[1] + dy * r]; put(me, ...st.pos); }
        $('d-bar').style.width = `${(1 - u) * 100}%`;
        if (u < 1) st.raf = requestAnimationFrame(tick); else judgeRun();
      };
      st.raf = requestAnimationFrame(tick);
    }
    function judgeRun() {
      const b = B(), d = distToZone(st.pos[0], st.pos[1], b.zone), ok = d <= PASS;
      finish(ok, ok ? b.ok : b.bad, [[...b.zone, ok ? 'ok' : 'bad', ok ? '성공' : '여기까지 와야 해요']]);
    }
    function pick(j) {
      if (st.phase !== 'ready') return;
      const b = B(), o = b.opts[j];
      el.querySelectorAll('#d-opts button').forEach((x, k) => { x.disabled = true; if (k === j) x.classList.add(o.ok === true ? 'right' : o.ok === 'meh' ? 'meh' : 'wrong'); });
      st.next = o.go;
      const z = o.z ? [[...o.z, o.ok === true ? 'ok' : 'bad', o.t]] : [];
      finish(o.ok, o.fb, z);
      if (o.ball) {
        drawScene(svg, scene({ b: o.ball.slice(0, 2), z, a: [] }));
        const ball = node('_ball'), t0 = performance.now(), dur = o.ball[5] * 1000;
        ball.classList.add('live');
        const tick = now => { const u = Math.min(1, (now - t0) / dur); put(ball, ...ballAt(o.ball, u)); if (u < 1) st.raf = requestAnimationFrame(tick); };
        st.raf = requestAnimationFrame(tick);
      }
    }
    function finish(v, msg, z) {
      st.phase = 'done';
      if (st.score[st.i] === undefined) st.score[st.i] = pts(v);
      const b = B();
      if (b.k === 'run') { const sc = scene({ z: [...(b.s.z || []), ...z] }); drawScene(svg, sc); (b.moves || []).forEach(([id, x, y]) => put(node(id), x, y)); put(node(b.me), ...st.pos); if (b.ball) { drawScene(svg, Object.assign(sc, { b: b.ball.slice(2, 4) })); put(node(b.me), ...st.pos); } }
      const cls = v === true ? 'good' : v === 'meh' ? 'meh' : 'bad';
      $('d-res').innerHTML = `<div class="ex ${cls}"><b>${v === true ? '좋아요' : v === 'meh' ? '아쉬워요' : '다시 생각해 봐요'}</b>${e(msg)}</div>`;
      $('d-retry').classList.toggle('hide', v === true);
      const last = (st.next === -1) || (st.next === undefined && st.i >= def.beats.length - 1);
      $('d-go').textContent = last ? '결과 보기' : '다음 장면 →';
      $('d-go').classList.remove('hide');
      svg.classList.remove('placing');
      $('d-pad').classList.add('hide'); st.dir = null;
      dots();
    }
    function next() {
      const n = st.next !== undefined ? st.next : (B().go !== undefined ? B().go : st.i + 1);
      st.next = undefined;
      if (n === -1 || n >= def.beats.length) return end();
      st.i = n; start();
    }
    function end() {
      st.phase = 'end';
      const played = st.score.filter(v => v !== undefined), r = played.reduce((a, b) => a + b, 0) / (played.length || 1);
      const stars = r >= .99 ? 3 : r >= .6 ? 2 : 1;
      $('d-no').textContent = `${def.name} · 연습 끝`;
      $('d-say').textContent = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${Math.round(r * 100)}점`;
      $('d-help').textContent = stars === 3 ? '완벽합니다. 다른 역할로도 해 보세요.' : '처음 시도한 결과로 점수를 매깁니다. 다시 하면 새로 매깁니다.';
      $('d-opts').innerHTML = ''; $('d-res').innerHTML = ''; $('d-tbar').classList.add('hide');
      st.i = -1; dots();
      $('d-go').classList.add('hide'); $('d-retry').classList.add('hide');
      done(r);
    }
    function aim(ev) {
      if (st.phase !== 'run') return;
      const [x, y] = svgPoint(svg, ev);
      st.tgt = [Math.max(-1.5, Math.min(12.4, x)), Math.max(-2, Math.min(25.8, y))];
      markTap(svg, st.tgt[0], st.tgt[1], '');
    }
    // 휴대폰에서 포인터 이벤트가 오지 않는 경우를 대비해 터치 이벤트도 받습니다
    const down = ev => {
      const b = B();
      if (b.k === 'pick' && st.phase === 'ready') {
        const [x, y] = svgPoint(svg, ev), j = b.opts.findIndex(o => o.z && distToZone(x, y, o.z) === 0);
        if (j >= 0) pick(j);
        return;
      }
      if (st.phase === 'ready' && b.k === 'run') run();
      st.drag = true; try { svg.setPointerCapture(ev.pointerId); } catch (_) {}
      aim(ev); if (ev.cancelable) ev.preventDefault();
    };
    let lastTouch = 0;
    svg.addEventListener('touchstart', ev => { lastTouch = Date.now(); down(ev); }, { passive: false });
    svg.addEventListener('touchmove', ev => { if (st.drag) { aim(ev); ev.preventDefault(); } }, { passive: false });
    svg.addEventListener('touchend', () => { st.drag = false; });
    svg.addEventListener('pointerdown', ev => { if (Date.now() - lastTouch > 600) down(ev); });
    svg.addEventListener('pointermove', ev => { if (st.drag && Date.now() - lastTouch > 600) aim(ev); });
    addEventListener('pointerup', () => { st.drag = false; });
    // 방향 버튼: 누르고 있는 동안 그쪽으로 달립니다
    const padDown = ev => {
      const bt = ev.target.closest('#d-pad button'); if (!bt) return;
      if (ev.cancelable) ev.preventDefault();
      if (st.phase === 'ready' && B().k === 'run') run();
      if (st.phase !== 'run') return;
      st.dir = bt.dataset.d.split(',').map(Number);
    };
    const padUp = () => { if (st.dir) { st.dir = null; st.tgt = st.pos.slice(); } };
    $('d-pad').addEventListener('touchstart', padDown, { passive: false });
    $('d-pad').addEventListener('mousedown', padDown);
    $('d-pad').addEventListener('touchend', padUp); $('d-pad').addEventListener('touchcancel', padUp);
    addEventListener('mouseup', padUp);
    el.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('#d-opts button')) return pick(+t.closest('button').dataset.j);
      if (t.id === 'd-go') { if (st.phase === 'ready') run(); else if (st.phase === 'done') next(); }
      if (t.id === 'd-retry') { st.next = undefined; start(); }
    });
    el.addEventListener('keydown', ev => {
      if (st.phase !== 'run' || !/^Arrow/.test(ev.key)) return;
      const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
      st.tgt = [st.tgt[0] + m[0], st.tgt[1] + m[1]]; markTap(svg, st.tgt[0], st.tgt[1], ''); ev.preventDefault();
    });
    start();
    return { stop: () => cancelAnimationFrame(st.raf) };
  }
  return { mount };
})();
