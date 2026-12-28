/* 실전 연습 엔진: 레슨에서 배운 전술을 랠리 속에서 바로 해 봅니다.
   Drill.mount(el, def, done)
   - def: DRILLS[레슨 id][역할] = { name, beats: [...] }  (data/lessons.js 설명 참고)
   - done(점수 0~1): 마지막 장면을 마치면 부릅니다.
   공의 흐름은 구간(seg) 배열로 재생합니다: { b: [x1, y1, x2, y2, 'shot'|'lob', 초], m: [[id, x, y], ...] }
   b가 없으면 t초 동안 시간만 흐릅니다. m은 그 구간 동안 움직이는 선수입니다. */
const Drill = (() => {
  const SPEED = 4.5;   // 내 선수가 달리는 속도 (m/초, 화면 시간)
  const PASS = .4;     // 영역 밖이어도 이만큼(m) 가까우면 성공
  const pts = v => v === true ? 1 : v === 'meh' ? .5 : 0;
  const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SLOW = 1.35;   // 화면에서 공을 조금 느리게 보여 줍니다 (휴대폰에서 읽고 반응할 시간)
  const segDur = s => (s.b ? s.b[5] : s.t || 0) * 1000 * SLOW;
  let taught = false;  // 조작 안내는 처음 한 번만 길게

  function ballAt(b, u) {
    const [x1, y1, x2, y2, k] = b;
    if (k !== 'lob') return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / d * 3.5, cy = my + dx / d * 3.5, v = 1 - u;
    return [v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2];
  }

  /* 빗나간 위치를 말로 알려 줍니다: 목표 구역까지 어느 쪽으로 몇 m (우리 팀은 아래쪽, 네트는 위쪽) */
  function where(x, y, [x1, y1, x2, y2]) {
    const tx = Math.max(Math.min(x1, x2), Math.min(x, Math.max(x1, x2))), ty = Math.max(Math.min(y1, y2), Math.min(y, Math.max(y1, y2)));
    const dx = tx - x, dy = ty - y, out = [];
    if (Math.abs(dx) > .2) out.push(`${dx > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(dx).toFixed(1)}m`);
    if (Math.abs(dy) > .2) out.push(`${dy < 0 ? '앞(네트 쪽)으로' : '뒤(베이스라인 쪽)로'} ${Math.abs(dy).toFixed(1)}m`);
    return [out.join(', '), tx, ty];
  }

  function mount(el, def, done) {
    const st = { i: 0, score: [], phase: 'ready', pos: null, tgt: null, raf: 0, drag: false, ctrl: false, moved: 0 };
    el.innerHTML = `<div class="dgame">
      <div class="dhead"><p class="mute" id="d-no"></p><h2 id="d-say" class="say"></h2><p class="tw" id="d-tw"></p></div>
      <div class="cw" id="d-svg">${courtSVG('실전 연습 코트')}</div>
      <div class="dside">
        <p id="d-help" class="mute"></p>
        <div id="d-opts" class="opts"></div>
        <div class="tbar" id="d-tbar"><i id="d-bar"></i></div>
        <div id="d-res" aria-live="polite"></div>
        <div class="fnav"><button id="d-go" class="pri">시작</button><button id="d-retry" class="hide">다시 해 보기 ↺</button></div>
        <ol class="dots" id="d-dots"></ol>
      </div></div>`;
    const $ = id => el.querySelector('#' + id), svg = el.querySelector('svg');
    const B = () => def.beats[st.i];
    const node = id => svg.querySelector(`.players [data-id="${id}"]`);
    const put = (n, x, y) => { if (n) n.style.transform = `translate(${x}px,${y}px)`; };

    function scene(extra) {
      const b = B(), sc = Object.assign({}, b.s, extra || {});
      sc.p = (sc.p || b.s.p).map(q => q[0] === b.me ? [q[0], q[1], q[2], q[3], `나(${def.name})`, 'me'] : q);
      if (b.k === 'pick' && st.phase === 'ready') sc.z = [...(sc.z || []), ...b.opts.filter(o => o.z).map(o => [...o.z, 'hint', o.zl || o.t])];
      return sc;
    }
    function dots() {
      $('d-dots').innerHTML = def.beats.map((b, j) => `<li class="${j === st.i ? 'on' : st.score[j] === undefined ? '' : st.score[j] >= 1 ? 'ok' : st.score[j] > 0 ? 'meh' : 'bad'}"></li>`).join('');
    }
    // 지금 화면의 선수 위치를 장면 데이터로 (구간 재생 뒤 다시 그릴 때 위치를 잃지 않게)
    function livePlayers() {
      return B().s.p.map(q => {
        const n = node(q[0]), m = n && /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(n.style.transform);
        return m ? [q[0], q[1], +m[1], +m[2], q[4]] : q;
      });
    }

    /* 구간들을 차례로 재생. 재생하는 동안 st.ctrl이면 내 선수를 움직일 수 있습니다. */
    function play(segs, end, bar) {
      cancelAnimationFrame(st.raf);
      segs = segs.filter(Boolean);
      const total = segs.reduce((a, s) => a + segDur(s), 0) || 1, b = B();
      let k = -1, t0 = 0, done0 = 0, last = performance.now(), ball = node('_ball');
      const me = b.me && node(b.me);
      if (me && st.ctrl) me.classList.add('live');
      const nextSeg = now => {
        if (k >= 0) done0 += segDur(segs[k]);
        k++;
        if (k >= segs.length) return false;
        const s = segs[k], dur = segDur(s);
        t0 = now;
        (s.m || []).forEach(([id, x, y]) => {
          if (st.ctrl && id === b.me) return;
          const n = node(id); if (!n) return;
          n.style.transitionDuration = dur + 'ms'; n.style.transitionTimingFunction = 'ease-out'; put(n, x, y);
          if (id === b.me) st.pos = [x, y];
        });
        if (s.b) {
          if (!ball) { drawScene(svg, scene({ p: livePlayers(), b: s.b.slice(0, 2), z: [], a: [] })); ball = node('_ball'); if (me && st.ctrl) node(b.me).classList.add('live'); }
          ball.classList.add('live'); ball.style.opacity = 1; put(ball, s.b[0], s.b[1]);
        }
        return true;
      };
      const tick = now => {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (k < 0 || now - t0 >= segDur(segs[k])) {
          if (k >= 0 && segs[k].b) put(ball, segs[k].b[2], segs[k].b[3]);
          if (!nextSeg(now)) { if (bar) $('d-bar').style.width = '0%'; return end && end(); }
        }
        const s = segs[k], u = Math.min(1, (now - t0) / (segDur(s) || 1));
        if (s.b) put(ball, ...ballAt(s.b, u));
        if (st.ctrl && me) {
          const n = node(b.me), dx = st.tgt[0] - st.pos[0], dy = st.tgt[1] - st.pos[1], d = Math.hypot(dx, dy);
          if (d > .01) { const r = Math.min(1, SPEED * dt / d); st.pos = [st.pos[0] + dx * r, st.pos[1] + dy * r]; st.moved += Math.min(d, SPEED * dt); put(n, ...st.pos); }
        }
        if (bar) $('d-bar').style.width = `${(1 - (done0 + (now - t0)) / total) * 100}%`;
        st.raf = requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(st.raf);
      const b = B();
      st.phase = 'ready'; st.drag = false; st.ctrl = false; st.moved = 0; st.next = undefined;
      const me = b.me && b.s.p.find(q => q[0] === b.me);
      st.pos = me ? [me[2], me[3]] : null; st.tgt = st.pos && st.pos.slice();
      drawScene(svg, scene());
      svg.querySelector('.tapmark').innerHTML = '';
      $('d-no').textContent = `${def.name} · 장면 ${st.i + 1} / ${def.beats.length}`;
      $('d-say').textContent = b.say; $('d-tw').innerHTML = termHelp(b.say, 2);
      $('d-res').innerHTML = ''; el.querySelector('.dside').classList.remove('picked');
      $('d-retry').classList.add('hide');
      $('d-bar').style.width = '100%';
      $('d-tbar').classList.toggle('hide', b.k !== 'run');
      $('d-opts').innerHTML = '';
      if (b.k === 'run') {
        $('d-help').textContent = taught ? '코트를 누르면 시작합니다. 공이 나는 동안 갈 곳을 누르세요.' : '코트를 누르면 시작합니다. 공이 나는 동안 갈 곳을 누르거나 끌면 내 선수(노란 테두리)가 달려갑니다. 어디로 가든 자유이고, 끝나면 잘한 점과 아쉬운 점을 알려 줍니다.';
        $('d-go').textContent = '시작'; $('d-go').classList.remove('hide');
      } else if (b.pre) {
        $('d-help').textContent = '공의 흐름을 먼저 보여 드립니다.';
        $('d-go').classList.add('hide');
        st.phase = 'intro';
        play(b.pre, () => { st.phase = 'ready'; drawScene(svg, scene({ p: livePlayers(), b: b.s.b || lastBall(b.pre) })); showOpts(); });
      } else showOpts();
      svg.classList.toggle('placing', b.k === 'run');
      dots();
    }
    const lastBall = segs => { const s = [...segs].reverse().find(x => x.b); return s && [s.b[2], s.b[3]]; };
    function showOpts() {
      const b = B();
      $('d-help').textContent = (b.opts.some(o => o.z) ? '보기를 누르거나 코트의 영역을 누르세요.' : '보기에서 고르세요.');
      // 정답이 늘 첫 줄에 오지 않게 화면 순서만 섞습니다(data-j는 원래 번호)
      $('d-opts').innerHTML = optOrder(b.opts.length, b.say + b.opts[0].t).map(j => `<button data-j="${j}">${e(b.opts[j].t)}</button>`).join('');
      $('d-go').classList.add('hide');
    }
    function run() {
      const b = B();
      st.phase = 'run'; st.ctrl = true; taught = true;
      $('d-help').textContent = '갈 곳을 누르세요. 끌어도 됩니다.';
      $('d-go').classList.add('hide');
      const key = { b: b.ball, m: b.moves, t: b.t };
      play([...(b.pre || []), key], judgeRun, true);
    }
    function judgeRun() {
      const b = B();
      st.ctrl = false;
      const d = distToZone(st.pos[0], st.pos[1], b.zone), ok = d <= PASS;
      const miss = !ok && (b.miss || []).find(([r]) => distToZone(st.pos[0], st.pos[1], r) === 0);
      let msg = ok ? b.ok : b.bad;
      const sc = { p: livePlayers(), z: [...(b.s.z || []), [...b.zone, ok ? 'ok' : 'hint', ok ? '성공' : '여기로 와야 했어요']], a: [] };
      if (!ok) {
        const [w, tx, ty] = where(st.pos[0], st.pos[1], b.zone);
        msg = `${st.moved < .3 ? '거의 움직이지 않았어요. ' : ''}${miss ? miss[1] : b.bad}${w ? ` 좋은 자리까지 ${w} 더 가야 했어요.` : ''}`;
        sc.a = [[st.pos[0], st.pos[1], tx, ty, 'mu']];
      } else if (b.okWhy) msg = `${b.ok} ${b.okWhy}`;
      if (b.ball) sc.b = b.ball.slice(2, 4);
      finish(ok, msg, sc);
      const post = ok ? b.postOk : b.postBad || (b.ball && !b.postOk ? null : null);
      const tail = !ok && !b.postBad && b.ball ? [{ b: [...b.ball.slice(2, 4), b.ball[2] + (b.ball[2] - b.ball[0]) * .3, b.ball[3] + (b.ball[3] - b.ball[1]) * .3, 'shot', .5] }] : null;
      if (post || tail) play(post || tail);
    }
    function pick(j) {
      if (st.phase !== 'ready') return;
      const b = B(), o = b.opts[j];
      el.querySelectorAll('#d-opts button').forEach(x => { x.disabled = true; if (+x.dataset.j === j) x.classList.add(o.ok === true ? 'right' : o.ok === 'meh' ? 'meh' : 'wrong'); });
      st.next = o.go; st.picked = o.t;
      el.querySelector('.dside').classList.add('picked');
      const z = o.z ? [[...o.z, o.ok === true ? 'ok' : 'bad', o.zl || o.t]] : [];
      finish(o.ok, o.fb, { p: livePlayers(), z, a: [], b: undefined });
      const seq = o.seq || (o.ball ? [{ b: o.ball }] : null);
      if (seq) play(seq);
    }
    function finish(v, msg, sc) {
      st.phase = 'done';
      if (st.score[st.i] === undefined) st.score[st.i] = pts(v);
      drawScene(svg, scene(sc));
      const cls = v === true ? 'good' : v === 'meh' ? 'meh' : 'bad';
      $('d-res').innerHTML = `<div class="ex ${cls}"><b>${v === true ? '좋아요' : v === 'meh' ? '아쉬워요' : '다시 생각해 봐요'}</b>${st.picked ? `<i class="pk">고른 답: ${e(st.picked)}</i>` : ''}${e(msg)}</div>`;
      st.picked = undefined;
      $('d-retry').classList.toggle('hide', v === true);
      const last = (st.next === -1) || (st.next === undefined && (B().go === -1 || st.i >= def.beats.length - 1));
      $('d-go').textContent = last ? '결과 보기' : '다음 장면 →';
      $('d-go').classList.remove('hide');
      svg.classList.remove('placing');
      dots();
    }
    function next() {
      cancelAnimationFrame(st.raf);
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
      $('d-tw').innerHTML = ''; $('d-say').textContent = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${Math.round(r * 100)}점`;
      $('d-help').textContent = stars === 3 ? '완벽합니다. 다른 역할로도 해 보세요.' : '처음 시도한 결과로 점수를 매깁니다. 다시 하면 새로 매깁니다.';
      $('d-opts').innerHTML = ''; $('d-res').innerHTML = ''; $('d-tbar').classList.add('hide');
      $('d-go').classList.add('hide'); $('d-retry').classList.add('hide');
      st.i = -1; dots();
      done(r);
    }
    function aim(ev) {
      if (!st.ctrl) return;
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
      if (!st.ctrl) return;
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
    el.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('#d-opts button')) return pick(+t.closest('button').dataset.j);
      if (t.id === 'd-go') { if (st.phase === 'ready') run(); else if (st.phase === 'done') next(); }
      if (t.id === 'd-retry') start();
    });
    start();
    return { stop: () => cancelAnimationFrame(st.raf) };
  }
  return { mount };
})();
