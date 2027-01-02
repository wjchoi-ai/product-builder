// 더하기·빼기·곱하기 퀴즈를 실제 게임 화면에서 검사한다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/maths.js [주소]   (playwright 필요)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  let bad = 0, n = 0;
  const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('✗', what, '→', JSON.stringify(got), '| 기대:', JSON.stringify(want)); } };
  p.on('pageerror', e => is('화면 오류', e.message, ''));
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  // 1) 문제의 답이 맞고 읽는 문장이 맞는지 (식을 따로 계산해 견준다)
  const bank = await p.evaluate(() => MATH.BANK);
  for (const q of bank) {
    is(q.id, q.ans, eval(q.id.replace('x', '*')));
    const done = await p.evaluate(q => [MATH.read(q.done[0].replace(/^.* is /, '')).n, MATH.read(q.done[1], true).n], q);
    is(q.done.join(' / '), done, [q.ans, q.ans]);
  }
  // 2) 숫자 읽기. 답이 무엇인지 모르고 읽는다
  const nums = { 'Five.': 5, "It's five": 5, 'Pen.': 10, 'two plus two is four': 4, 'I think it is twenty five': 25, 'For.': 4, 'I want to go': null, 'One two three four five': 5, 15: 15, 'then we go': null, 'What is two plus three': null,
    다섯: 5, '다섯 개': 5, '5개': 5, 오: 5, 이: 2, 사야: 4, '열 둘': 12, 열둘이야: 12, 이십오: 25, '이 더하기 삼은 오야': 5, '정답은 오': 5, '음 일곱이요': 7, 네: 4, '네 개': 4, '세 개야': 3, '하나 둘 셋': 3, '엄마 이거 봐': null, 이십: 20, 둘이야: 2, '스물 다섯': 25, '이 빼기 일은': null, '네 알겠어': null };
  const read = await p.evaluate(list => list.map(s => { const r = MATH.read(s); return r ? r.n : null; }), Object.keys(nums));
  Object.entries(nums).forEach(([s, want], i) => is(s, read[i], want));
  // 3) 대화: [친구, 질문(식이나 대화 질문), 아이의 말(후보 여럿은 배열), 기대]
  const cases = [
    ['tori', '', 'Give me a quiz', 'start'], ['tori', '', 'math please', 'start'], ['tori', '', 'I like math', ''], ['tori', '', 'I had a quiz today', ''], ['tori', '', 'What is two plus three?', ''], ['tori', '', 'Can we do a plus quiz?', 'start+'],
    ['mimi', '', '퀴즈 내 줘', 'start'], ['mimi', '', '곱하기 문제 내 줘', 'startx'], ['mimi', '', '구구단 하자', 'startx'], ['mimi', '', '빼기 퀴즈 할래', 'start-'], ['mimi', '', '문제 없어', ''], ['mimi', '', '이 더하기 삼은 뭐야?', ''], ['mimi', '', '수수께끼 내 줘', 'other'], ['mimi', '', '퀴즈 싫어', ''],
    ['tori', '', 'Can we do a division quiz?', 'start/'], ['mimi', '', '나눗셈 하자', 'start/'], ['tori', '6/2', 'Six divided by two is three', 'right'], ['mimi', '6/2', '육 나누기 이는 삼', 'right'], ['mimi', '7x7', '사십구', 'right'], ['tori', '6x6', 'Thirty six', 'right'],
    ['tori', '2+3', 'Five', 'right'], ['tori', '2+3', 'Six', 'wrong'], ['tori', '2+3', ['Hive.'], 'right'], ['tori', '5+5', ['Pen.', 'Ten.'], 'right'], ['tori', '5+5', ['Pen.', 'Then.'], 'right'], ['tori', '2+3', ['Nine.', 'Five.'], 'unclear'], ['tori', '2+3', ['Nine.', 'Night.'], 'wrong'], ['tori', '2+3', ['Fine.', 'Find.'], 'unclear'],
    ['tori', '3x5', ['Fifty.'], 'unclear'], ['tori', '3x5', ['Fifteen.', 'Fifty.'], 'right'], ['tori', '2+3', 'I do not know', 'help'], ['tori', '2+3', 'stop', 'stop'], ['tori', '2+3', 'bye', 'end'], ['tori', '2+3', 'How old are you?', 'other'], ['tori', '2+3', 'harder minus quiz', 'start-'], ['tori', '2+3', '다섯', 'right'], ['tori', '2+3', 'My tummy hurts', 'other'],
    ['mimi', '2+3', '오', 'right'], ['mimi', '2+3', '다섯 개!', 'right'], ['mimi', '2+3', '5', 'right'], ['mimi', '2+3', '여섯', 'wrong'], ['mimi', '2+3', '몰라', 'help'], ['mimi', '2+3', '그만할래', 'stop'], ['mimi', '2+3', '어 다', 'unclear'], ['mimi', '2+3', '배가 아파', 'other'], ['mimi', '2+3', '너 몇 살이야?', 'other'], ['mimi', '5-1', '네', 'right'], ['mimi', '3-1', '이', 'right'],
    ['mimi', '2+3', { texts: ['어'], fixes: [['다섯', .6], ['여섯', 1.5]] }, 'right'], ['mimi', '2+3', { texts: ['어'], fixes: [['다섯', .6], ['여섯', .8]] }, 'unclear'], ['mimi', '2+3', { texts: ['여섯'], fixes: [['여섯', .3], ['다섯', .5]] }, 'wrong'], ['mimi', '2+3', { texts: ['다섯'], fixes: [['여섯', .2], ['다섯', .9]] }, 'unclear'],
    ['tori', 'offer', 'Yes!', 'start'], ['tori', 'offer', 'No, thank you.', 'stop'], ['mimi', 'offer', '응, 해 볼래!', 'start'], ['mimi', 'offer', '아니', 'stop'], ['mimi', 'more', '더', 'start'], ['tori', 'more', 'One more!', 'start'],
  ];
  const got = await p.evaluate(cases => cases.map(([who, id, said]) => {
    friend = FRIENDS[who]; friendKey = who; level = 0; used = new Set(); lastFact = null; tries = 0; numberUnsure = false;
    const M = MATH.LINES, s = { op: null, lv: 1, n: 0, streak: 0, asked: new Set() };
    cur = !id ? Q.food || Object.values(Q).find(q => q.type !== 'name' && q.type !== 'age') : id === 'offer' ? MATH.OFFER : id === 'more' ? MATH.MORE : { ...MATH.question(MATH.BANK.find(x => x.id === id || x.ans === eval(id.replace('x', '*')) && x.op === id.match(/[-+x/]/)[0])), s };
    const text = typeof said === 'string' ? said : pickHeard(Array.isArray(said) ? said : Object.assign(said.texts, { fixes: said.fixes.map(([text, off]) => ({ text, word: text, off, all: true })) }));
    const r = respond(text), has = list => r.say && list.some(l => r.say[1].startsWith(l[1]));
    numberUnsure = false;
    if (r.then === 'end') return 'end';
    if (has(M.start)) return 'start' + (r.follow.s.op || '');
    if (id && has(M.stop)) return 'stop';
    if (r.wrong) return 'wrong';
    if (has(M.right)) return 'right';
    if (has(M.help)) return 'help';
    if (r.unheard) return 'unclear';
    return id || (r.follow && r.follow.type === 'riddle') ? 'other' : '';
  }), cases);
  cases.forEach((c, i) => is(c.slice(0, 3).map(x => JSON.stringify(x)).join(' '), got[i], c[3]));
  // 4) 이어서 풀기: 모두 맞히면 어려워지고, 두 번 틀리면 답을 알려 주고 쉬워진다. 다섯 문제마다 더 할지 묻는다
  const run = await p.evaluate(async () => {
    const out = [];
    for (const who of ['tori', 'mimi']) for (const good of [true, false]) {
      friend = FRIENDS[who]; friendKey = who; level = 0; localStorage.removeItem('talk-math');
      startWaiting = () => {}; speak = async () => true;
      queue = buildQueue(true); used = new Set(); memory = []; cur = Q.food || Object.values(Q)[2]; answered = 0; busy = false;
      await handleInput(who === 'mimi' ? '수학 퀴즈 내 줘' : 'math quiz please');
      const lvs = [], seen = [];
      for (let i = 0; i < 40 && cur.type === 'math' && !cur.menu; i++) { lvs.push(cur.lv); seen.push(cur.mid); await handleInput(String(good ? cur.ans : cur.ans + 1)); }
      const end = cur.id;
      await handleInput(who === 'mimi' ? '응' : 'yes');
      out.push({ who, good, lvs, twice: seen.length - new Set(seen).size, end, next: cur.type, saved: localStorage.getItem('talk-math') });
    }
    return out;
  });
  for (const r of run) {
    is(`${r.who} ${r.good ? '모두 맞힘' : '모두 틀림'} 단계`, r.lvs, r.good ? [1, 1, 2, 2, 3] : [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
    is('끝나면 더 할지 묻기', [r.end, r.next, r.saved], ['ma_more', 'math', r.good ? '0,3' : '0,1']);
  }
  console.log(`더하기·빼기·곱하기: ${n - bad}/${n}`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
