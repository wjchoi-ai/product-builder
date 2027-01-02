// 상식 퀴즈(건물, 지구 …)를 실제 게임 화면에서 검사한다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/trivia.js [주소]   (playwright 필요)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  let bad = 0, n = 0;
  const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('✗', what, '→', JSON.stringify(got), '| 기대:', JSON.stringify(want)); } };
  p.on('pageerror', e => is('화면 오류', e.message, ''));
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  await p.evaluate(() => { clips = null; startWaiting = () => {}; speak = async () => true; level = 1; });
  // 1) 문제마다: 보기 셋이 저마다 자기로 읽히고, 답 문장은 정답으로 읽히고, 그림이 있다. 두 문장이 모두 끝맺는다
  for (const x of await p.evaluate(() => TRIVIA.LIST.map(x => { const q = TRIVIA.question(x), no = (s, i) => TRIVIA.read(s, q) !== i; return { id: x.id, bad: [
    ...x.opts.flatMap((o, i) => [o.en, o.ko, o.en + '!', `It is ${o.en}`, o.ko + '요'].filter(s => no(s, i))), ...x.done.filter(s => no(s, 0)),
    ...[...x.q, ...x.done, ...x.why].filter(s => !/[.!?]$/.test(s) || /undefined/.test(s)), ...(/^[a-z]/.test(x.pic) && !TALK_PICS[x.pic] ? ['그림 ' + x.pic] : []), ...(x.opts.length === 3 && [1, 2, 3].includes(x.lv) ? [] : ['짜임'])] }; }))) is(x.id, x.bad, []);
  // 2) 대화: [친구, 지금 문제, 아이의 말(후보 여럿은 배열), 기대]
  const cases = [
    ['tori', '', 'building quiz', 'start:building'], ['tori', '', "Let's do an Earth quiz", 'start:earth'], ['tori', '', 'I like buildings', ''], ['tori', '', 'country quiz', 'world'], ['tori', '', 'give me a quiz', 'math'],
    ['mimi', '', '건물 퀴즈 하자', 'start:building'], ['mimi', '', '지구 퀴즈 내 줘', 'start:earth'], ['mimi', '', '환경 퀴즈', 'start:earth'], ['mimi', '', '나라 퀴즈 하자', 'world'], ['mimi', '', '지구 이야기 하자', 'topic'],
    ['tori', 'building:eiffel', 'France', 'right'], ['tori', 'building:eiffel', 'In Paris', 'right'], ['tori', 'building:eiffel', 'Korea', 'wrong'], ['tori', 'building:eiffel', ['Franz.'], 'right'], ['tori', 'building:eiffel', ['Hello Kitty.'], 'unclear'], ['tori', 'building:eiffel', "I don't know", 'help'], ['tori', 'building:eiffel', 'stop', 'stop'], ['tori', 'building:eiffel', 'math quiz', 'math'], ['tori', 'building:eiffel', 'flag quiz', 'world'], ['tori', 'building:eiffel', 'bye', 'end'], ['tori', 'building:eiffel', 'My tummy hurts', 'other'],
    ['tori', 'earth:bear', 'They catch seals on the ice', 'right'], ['tori', 'building:lighthouse', ['Sheep.'], 'right'],
    ['mimi', 'building:eiffel', '프랑스요', 'right'], ['mimi', 'building:palace', '임금님이 살았어', 'right'], ['mimi', 'building:palace', '공룡', 'wrong'], ['mimi', 'building:cheomseongdae', '별을 봤어', 'right'], ['mimi', 'earth:bear', '물개 잡아먹으려고', 'right'], ['mimi', 'earth:tide', '달이 그래', 'right'], ['mimi', 'earth:bear', '몰라', 'help'], ['mimi', 'earth:bear', '그만할래', 'stop'], ['mimi', 'earth:bear', '배가 아파', 'other'], ['mimi', 'earth:volcano', ['용함'], 'right'],
    ['tori', '', 'animal quiz please', 'start:animal'], ['gangi', '', 'safety quiz', 'start:safety'], ['tohee', '', 'famous people quiz', 'start:people'], ['mimi', '', '동물 퀴즈 하자', 'start:animal'], ['mimi', '', '안전 퀴즈 내 줘', 'start:safety'], ['mimi', '', '위인 퀴즈 하자', 'start:people'], ['mimi', '', '동물 이야기 하자', 'topic'],
    ['tori', 'safety:fire', 'One one nine', 'right'], ['tori', 'safety:fire', ['119.'], 'right'], ['mimi', 'safety:fire', '일일구', 'right'], ['mimi', 'safety:police', '일일이요', 'right'], ['mimi', 'safety:stranger', '싫어요 하고 도망가요', 'right'], ['mimi', 'safety:stranger', '따라가', 'wrong'], ['tori', 'safety:stranger', 'Say no', 'right'], ['tori', 'safety:stranger', 'No!', 'right'],
    ['mimi', 'people:sejong', '세종대왕이요', 'right'], ['tori', 'people:yi', ['Lee Soon Shin.'], 'right'], ['tori', 'animal:octopus', 'three', 'right'], ['mimi', 'animal:spider', '여덟 개', 'right'], ['mimi', 'animal:hibernate', '겨울잠 자', 'right'],
    ['mimi', 'more', '응, 더 할래!', 'start:building'], ['tori', 'more', 'No, all done.', 'stop'],
  ];
  const got = await p.evaluate(cases => cases.map(([who, id, said]) => {
    friend = FRIENDS[who]; friendKey = who; used = new Set(); lastFact = null; tries = 0; chatTheme = 'mix';
    const M = TRIVIA.LINES, s = { kind: 'building', lv: 1, n: 0, streak: 0, asked: new Set() };
    cur = !id ? Q.food : id === 'more' ? { ...TRIVIA.MORE, s } : { ...TRIVIA.question(TRIVIA.byId[id]), s };
    const r = respond(typeof said === 'string' ? said : pickHeard(said)), has = list => r.say && list.some(l => r.say[1].startsWith(l[1])), f = r.follow;
    if (r.then === 'end') return 'end';
    if (r.theme) return 'topic';
    if (f && f.type === 'trivia' && !r.solved) return 'start:' + f.kind;
    if (f && ['math', 'world'].includes(f.type)) return f.type;
    if (id && has(M.stop)) return 'stop';
    if (r.wrong) return 'wrong';
    if (has(M.right)) return 'right';
    if (has(M.help)) return 'help';
    if (r.unheard) return 'unclear';
    return id ? 'other' : '';
  }), cases);
  cases.forEach((c, i) => is(c.slice(0, 3).map(x => JSON.stringify(x)).join(' '), got[i], c[3]));
  // 3) 첫 화면에서 골라 모두 풀기: 그 주제만 나오고, 답한 뒤 까닭을 말하고, 다 풀 때까지 같은 문제가 다시 나오지 않는다
  for (const k of await p.evaluate(() => Object.keys(TRIVIA.TOPICS))) for (const who of ['tori', 'mimi']) {
    const r = await p.evaluate(async ([k, who]) => {
      if (theme !== k) [...document.querySelectorAll('#themes button')].find(b => b.textContent === QUIZ[k].pill.join(' ')).click();
      const talk = []; speak = async s => { talk.push(s); return true; };
      await startChat(who);
      const mids = []; let why = true;
      for (let i = 0; i < 5; i++) {
        await new Promise(r => setTimeout(r));
        const q = cur; mids.push(q.mid); talk.length = 0;
        await handleInput(TRIVIA.name(q, 0, isKo()));
        why = why && talk.some(s => s.includes(TRIVIA.byId[q.mid].why[isKo() ? 1 : 0]));
      }
      await new Promise(r => setTimeout(r));
      const end = cur.id;
      document.getElementById('other').click();
      return { topic: mids.every(m => m.startsWith(k + ':')), twice: 5 - new Set(mids).size, why, end, sub: document.getElementById('quizzes').hidden };
    }, [k, who]);
    is(`${who} ${k} 이어서 풀기`, r, { topic: true, twice: 0, why: true, end: 'tr_more', sub: true });
  }
  console.log(`상식 퀴즈: ${n - bad}/${n}`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
