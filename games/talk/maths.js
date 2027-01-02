// 더하기·빼기·곱하기·나누기 퀴즈 (네 친구 모두)
//
// 문제는 미리 정한 것(BANK)만 낸다. 문제와 답을 읽는 문장을 문제마다 하나씩 녹음해 두기 때문이다 (한 문제 = 친구마다 2개)
// 쉬운 단계부터 내고, 이어서 두 번 맞히면 한 단계 올리고 답을 알려 준 문제가 나오면 한 단계 내린다. 단계는 기기에 남긴다(talk-math)
// 대화와 이어지는 부분은 index.html의 mathTurn, pickNumber에 있다. 시험: node tools/talk-check/maths.js
// '십팔'이 들어가는 문제(18, 28, 48 …)는 한국어 소리가 욕처럼 들려서 내지 않는다
// 단계는 섞어서 풀 때의 순서다. 하나만 골라 풀면 그 셈이 있는 단계끼리 오르내린다
window.TALK_MATH = (() => {
  // ── 문제 ── [단계, 식들]
  const LEVELS = [
    '1+1 2+1 1+2 2+2 3+1 1+4 3+2 2+3',
    '2-1 3-1 3-2 4-1 4-2 5-1 5-2 5-3',
    '3+3 4+2 5+1 4+3 5+2 4+4 5+3 6+2 5+4 6+3 5+5 7+3',
    '6-1 6-3 7-2 7-3 8-2 8-4 9-1 9-4 10-5 10-3 10-2',
    '1x3 2x2 2x3 3x2 2x4 2x5 5x2 3x3',
    '9+2 8+3 8+4 7+5 6+6 9+5 7+7 8+7 10+5 9+8 10+10',
    '3x4 4x3 4x4 3x5 5x3 4x5 5x5 10x2 10x3',
    '11-2 11-3 12-3 12-5 13-4 14-7 15-6 16-8 17-9 20-10',
    '4/2 6/2 8/2 10/2 6/3 9/3 8/4 10/5',
    '2x6 2x7 2x8 6x4 7x3 5x6 5x7 6x6 8x5 9x3 7x7 8x8 9x9',
    '12/2 12/3 12/4 14/2 15/3 15/5 16/4 20/4 20/5 24/4 25/5 30/5',
  ].map(s => s.split(' '));
  const OP = { '+': ['plus', '더하기', '+'], '-': ['minus', '빼기', '−'], x: ['times', '곱하기', '×'], '/': ['divided by', '나누기', '÷'] };
  const EN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const en = n => n <= 20 ? EN[n] : Object.keys(TENS).find(k => TENS[k] === n - n % 10) + (n % 10 ? '-' + EN[n % 10] : '');
  const DIGIT = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const ko = n => n === 0 ? '영' : (n >= 10 ? (n >= 20 ? DIGIT[Math.floor(n / 10)] : '') + '십' : '') + DIGIT[n % 10];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const eun = w => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '은' : '는');
  const BANK = LEVELS.flatMap((list, i) => list.map(id => {
    const [, a, op, b] = /^(\d+)([-+x/])(\d+)$/.exec(id).map((x, k) => k === 1 || k === 3 ? +x : x), ans = op === '+' ? a + b : op === '-' ? a - b : op === '/' ? a / b : a * b;
    const e = `${en(a)} ${OP[op][0]} ${en(b)}`, k = `${ko(a)} ${OP[op][1]} ${eun(ko(b))}`;
    return { id, lv: i + 1, op, a, b, ans, say: `What is ${e}?`, ko: `${k} 얼마일까?`, done: [`${cap(e)} is ${en(ans)}!`, `${k} ${ko(ans)}!`] };
  }));
  const levelsOf = op => [...new Set(BANK.filter(p => !op || p.op === op).map(p => p.lv))];
  // 한 단계 위나 아래 (더하기만 골랐으면 더하기가 있는 단계끼리)
  const step = (lv, dir, op) => { const l = levelsOf(op), i = l.indexOf(lv) + dir; return l[Math.max(0, Math.min(l.length - 1, i))]; };

  // ── 친구가 하는 말 ──
  const LINES = {
    start: [["Yay! Let's do some math!", '야호! 셈 놀이 하자!']],
    right: [['You got it!', '딩동댕!'], ['Yes! Great job!', '맞아! 정말 잘했어!'], ['Wow! You are good at math!', '우와! 너 셈을 정말 잘한다!']],
    hint: [['Good try! Look at the picture and count again!', '좋은 생각이야! 그림을 보면서 다시 세어 봐!']],
    box: [['Count the dots in one box!', '한 상자에 몇 개가 있는지 세어 봐!']],
    help: [['Look at the picture and count slowly!', '그림을 보면서 천천히 세어 봐!']],
    learn: [["That's okay! Let's learn it together.", '괜찮아! 같이 알아보자.']],
    unclear: [['I want to hear your number again! What is it?', '숫자를 다시 듣고 싶어! 몇이야?']],
    tap: [['You can tap the number, too!', '숫자를 눌러도 돼!']],
    up: [["Let's try a harder one!", '이번에는 조금 더 어려운 거야!']],
    stop: [['Okay! That was fun math!', '좋아! 셈 놀이 재밌었어!']],
  };
  const OFFER = { id: 'ma_offer', type: 'math', menu: true, say: 'Do you want to do a math quiz with me?', ko: '나랑 셈 퀴즈 해 볼래?', sug: [["Yes! Let's do it!", '응, 해 볼래!'], ['No, not now.', '아니, 지금은 싫어.']] };
  const MORE = { id: 'ma_more', type: 'math', menu: true, say: 'Do you want more math?', ko: '셈 퀴즈 더 할래?', sug: [['Yes, more!', '응, 더 할래!'], ['No, all done.', '아니, 그만할래.']] };

  // ── 문제 고르기 ── lv에 맞는 것 가운데 아직 안 낸 것. 더하기·빼기·곱하기를 골랐으면 그 안에서 가장 가까운 단계로
  function next(lv, op, asked, ok = () => true) {
    const some = BANK.filter(p => !op || p.op === op), spoken = some.filter(ok), all = spoken.length ? spoken : some, left = all.filter(p => !asked.has(p.id)), pool = left.length ? left : all;
    const gap = Math.min(...pool.map(p => Math.abs(p.lv - lv))), list = pool.filter(p => Math.abs(p.lv - lv) === gap);
    return question(list[Math.floor(Math.random() * list.length)]);
  }
  function question(p) {
    const others = [p.ans + 1, p.ans - 1, p.ans + 2, p.ans - 2].filter(n => n >= 0).sort(() => Math.random() - .5).slice(0, 2);
    return { ...p, mid: p.id, id: 'ma_' + p.id, type: 'math', wrong: 0, miss: 0, seen: false, sug: [p.ans, ...others].sort((a, b) => a - b).map(n => [cap(en(n)) + '!', String(n)]) };
  }

  // ── 아이의 숫자 ── { n, sure }. sure가 아니면 소리만 비슷한 것이다. 숫자가 없으면 null
  // 답이 무엇인지는 보지 않는다. 답에 맞추어 들으면 틀린 답도 맞다고 하게 된다
  const SOUND = { won: 1, wan: 1, juan: 1, to: 2, too: 2, tu: 2, tree: 3, free: 3, for: 4, fore: 4, ford: 4, fife: 5, hive: 5, vibe: 5, sex: 6, sicks: 6, sick: 6, seeks: 6, heaven: 7, ate: 8, aid: 8, nein: 9, mine: 9, line: 9, pen: 10, then: 10, tan: 10, tin: 10, ken: 10, hen: 10, leaven: 11, shelf: 12 };
  function readEn(raw) {
    let t = ` ${raw.toLowerCase().replace(/[^a-z0-9가-힣' ]/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim()} `;
    const word = [...EN, ...Object.keys(TENS)].join('|'), num = `(?:\\d+|${word})`;
    t = t.replace(new RegExp(`${num} (?:plus|minus|times|divided by|and|take away|from) ${num}`, 'g'), ' ');
    let got = null;
    for (const m of t.matchAll(new RegExp(` (${Object.keys(TENS).join('|')}) (${EN.slice(1, 10).join('|')})(?= )| (${num})(?= )`, 'g'))) got = m[1] ? TENS[m[1]] + EN.indexOf(m[2]) : /\d/.test(m[3]) ? +m[3] : TENS[m[3]] ?? EN.indexOf(m[3]);
    if (got !== null) return { n: got, sure: true };
    const rest = t.replace(/ (?:um|uh|oh|so|it|is|its|i|think|the|answer|maybe|a|an|number)(?= )/g, '').trim();
    return rest && !rest.includes(' ') && rest in SOUND ? { n: SOUND[rest], sure: false } : null;
  }
  const ONES = { 하나: 1, 한: 1, 둘: 2, 두: 2, 셋: 3, 세: 3, 넷: 4, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 여덜: 8, 아홉: 9 }, TEN = { 열: 10, 스물: 20, 스무: 20, 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 일흔: 70, 여든: 80, 아흔: 90 };
  const WHOLE = new RegExp(`^(?:(${Object.keys(TEN).join('|')})?(${Object.keys(ONES).join('|')})?|([이삼사오육칠팔구])?(십)?([일이삼사오육칠팔구])?|(\\d+)|영|빵)(?:개|명|마리)?(?:이야|야|이지|지|이요|요|이에요|예요|입니다|인가|인 것 같아|같아)?$`);
  function readKo(raw) {
    let s = raw.replace(/[^가-힣0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    s = s.replace(/^.*(?:더하기|빼기|곱하기|나누기) ?\S+[은는이가] ?(?=\S)/, '').replace(/(열|스물|이십|삼십|십) (?=(?:하나|한|둘|두|셋|세|넷|네|다섯|여섯|일곱|여덟|아홉|[일이삼사오육칠팔구])(?:$| |개|이|야))/g, '$1').replace(/(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|\d) (?=(?:개|명|마리))/g, '$1');
    let got = null;
    const words = s.split(' ');
    for (const w of words) {
      const m = WHOLE.exec(w);
      if (!m || /^(?:이|이야|이지|이요|이에요|개|명|마리|요|야|지|예요|입니다|인가|같아|네|네요|한|세|두|사이|오이|일이|이이)$/.test(w) && words.length > 1) continue;
      const n = m[6] ? +m[6] : m[1] || m[2] ? (TEN[m[1]] || 0) + (ONES[m[2]] || 0) : m[3] || m[4] || m[5] ? (m[4] ? (m[3] ? DIGIT.indexOf(m[3]) : 1) * 10 : 0) + (m[4] || !m[3] ? DIGIT.indexOf(m[5] || '') : DIGIT.indexOf(m[3])) : /^(?:영|빵)/.test(w) ? 0 : null;
      if (n !== null) got = n;
    }
    return got === null ? null : { n: got, sure: true };
  }
  const read = (raw, korean) => korean || /[가-힣]/.test(raw) ? readKo(raw) : readEn(raw);
  // 인식기에 알려 줄 말: 모든 숫자를 똑같이 알려 준다 (답만 알려 주면 답으로 들린다)
  const KO_WORDS = '하나,둘,셋,넷,다섯,여섯,일곱,여덟,아홉,열,열하나,열둘,열셋,열넷,열다섯,열여섯,열일곱,열여덟,열아홉,스물,스물다섯,서른,십,십일,십이,십삼,십사,십오,십육,십칠,십팔,십구,이십,이십오,삼십'.split(',').concat([...new Set(BANK.map(p => p.ans))].filter(n => n > 20 && n !== 25 && n !== 30).map(ko));
  const same = { thirteen: 30, fourteen: 40, fifteen: 50, sixteen: 60, eighteen: 80, nineteen: 90 };
  const twins = (a, b) => [[a, b], [b, a]].some(([x, y]) => same[EN[x]] === y);   // fifteen과 fifty처럼 늘 헷갈리는 짝

  // ── 퀴즈를 내 달라는 말 ── { op } 또는 null
  function want(raw, t) {
    if (/[가-힣]/.test(raw)) {
      const b = raw.replace(/[^가-힣]/g, '');
      if (/수수께끼|넌센스|난센스|싫|안할|하지마|그만|봤어|했어|였어|어려웠/.test(b)) return null;
      const op = /더하기|덧셈/.test(b) ? '+' : /빼기|뺄셈/.test(b) ? '-' : /곱하기|곱셈|구구단/.test(b) ? 'x' : /나누기|나눗셈/.test(b) ? '/' : null;
      return /퀴즈/.test(b) || ((op || /수학|산수|숫자|계산|셈/.test(b)) && /문제|놀이|게임|하자|할래|해줘|해볼래|내줘|내봐|내볼래/.test(b)) || /문제(?:를)?(?:하나|좀|더)*(?:내|풀)(?:줘|봐|볼래|래|자|고싶)/.test(b) ? { op } : null;
    }
    if (/ (had|did|school|hate|stop|no|not|dont|finish|finished) /.test(t) || / what (is|are) /.test(t)) return null;
    const OPS = [['+', 'plus|add|adding|addition'], ['-', 'minus|subtract|subtracting|subtraction|take away'], ['x', 'times|multiply|multiplying|multiplication'], ['/', 'divide|divided|dividing|division']];
    const hit = OPS.find(([, w]) => new RegExp(` (?:${w}) `).test(t)), op = hit ? hit[0] : null;
    const about = new RegExp(` (?:math|maths|number|numbers|${OPS.map(o => o[1]).join('|')}) `).test(t);
    return (/ (quiz|quizzes) /.test(t) && (t.trim().split(' ').length <= 3 || / (give|do|play|want|let|lets|can|could|ask|more|another|start|quiz me) /.test(t))) || / test me /.test(t) || (about && / (question|questions|problem|problems|game|games|time|please|lets|let us|play|do|give|ask|more|try) /.test(t)) ? { op } : null;
  }

  // ── 그림 ── 식과 동그라미. 빼기는 뺄 만큼 지우고, 곱하기는 묶음(줄)로 놓는다. 나누기는 상자마다 똑같이 나눠 담는다
  function picture(q, solved, plain) {
    const dots = [], put = (x, y, c, off) => dots.push(`<circle cx="${x}" cy="${y}" r="7" fill="${c}"${off ? ' opacity=".28"' : ''}/>${off ? `<path d="M${x - 7} ${y - 7}L${x + 7} ${y + 7}" stroke="#d6336c" stroke-width="3" stroke-linecap="round"/>` : ''}`);
    let w = 0, h = 0;
    const grid = (n, x0, cols, c, off = () => false) => { for (let i = 0; i < n; i++) { const x = x0 + 9 + i % cols * 18, y = 47 + Math.floor(i / cols) * 18; put(x, y, c, off(i)); w = Math.max(w, x + 9); h = Math.max(h, y + 9); } };
    if (plain) { w = 130; h = 32; }
    else if (q.op === '+') { grid(q.a, 0, 5, '#ff8fab'); grid(q.b, Math.min(q.a, 5) * 18 + 14, 5, '#5c9dff'); }
    else if (q.op === '-') grid(q.a, 0, 5, '#ff8fab', i => i >= q.ans);
    else if (q.op === '/') for (let i = 0; i < q.b; i++) {
      const x = i * 30 + 1;
      dots.push(`<rect x="${x}" y="38" width="26" height="${q.ans * 18 + 6}" rx="8" fill="#fff" opacity=".8"/>`);
      for (let k = 0; k < q.ans; k++) put(x + 13, 50 + k * 18, i % 2 ? '#5c9dff' : '#ff8fab');
      w = x + 27; h = q.ans * 18 + 45;
    }
    else for (let r = 0; r < Math.min(q.a, q.b); r++) for (let c = 0; c < Math.max(q.a, q.b); c++) { const x = 9 + c * 18, y = 47 + r * 18; put(x, y, r % 2 ? '#5c9dff' : '#ff8fab'); w = Math.max(w, x + 9); h = Math.max(h, y + 9); }
    const W = Math.max(w, 130), text = `${q.a} ${OP[q.op][2]} ${q.b} = ${solved ? q.ans : '?'}`;
    return `<svg viewBox="0 0 ${W} ${h + 2}" class="two-rows" role="img" aria-label="${text}"><rect x="0" y="0" width="${W}" height="32" rx="10" fill="#fff" opacity=".92"/><text x="${W / 2}" y="24" text-anchor="middle" font-size="23" font-weight="800" fill="#4a3b63">${text}</text><g transform="translate(${(W - w) / 2} 0)">${dots.join('')}</g></svg>`;
  }

  const all = [...Object.values(LINES).flat(), ...[OFFER, MORE].map(q => [q.say, q.ko]), ...BANK.flatMap(p => [[p.say, p.ko], p.done])];
  return { LEVELS: LEVELS.length, BANK, LINES, OFFER, MORE, KO_WORDS, next, question, step, read, twins, want, picture, voiceLines: () => all };
})();
