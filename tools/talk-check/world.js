// 나라 퀴즈와 첫 화면의 퀴즈 고르기를 실제 게임 화면에서 검사한다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/world.js [주소]   (playwright 필요)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  let bad = 0, n = 0;
  const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('✗', what, '→', JSON.stringify(got), '| 기대:', JSON.stringify(want)); } };
  p.on('pageerror', e => is('화면 오류', e.message, ''));
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  // 1) 나라마다 국기 파일이 있고, 이름이 자기 나라로만 읽힌다
  const list = await p.evaluate(async () => Promise.all(WORLD.LIST.map(async c => ({
    id: c.id, flag: (await fetch(`img/flags/${c.id}.svg`)).ok,
    read: ['flag', 'cap'].flatMap(k => c.names[k].map(x => WORLD.read(x, k))), done: [WORLD.read(c.capA[0], 'cap'), WORLD.read(c.capA[1], 'cap'), WORLD.read(c.flagA[0], 'flag'), WORLD.read(c.flagA[1], 'flag')]
  }))));
  for (const c of list) is(c.id, [c.flag, [...new Set([...c.read, ...c.done])]], [true, [c.id]]);
  // 2) 보기는 셋이고 정답이 하나 들어 있다
  is('보기', await p.evaluate(() => WORLD.LIST.every(c => ['flag', 'cap'].every(k => { const q = WORLD.question(c, k); return new Set(q.opts).size === 3 && q.opts.includes(c.id) && q.sug.length === 3; }))), true);
  // 3) 대화: [친구, 지금 질문(flag:jp, cap:jp, offer, more, 없음), 아이의 말(후보 여럿은 배열), 기대]. 보기는 jp kr cn으로 고정
  const cases = [
    ['tori', '', "Let's play the flag game", 'start:flag'], ['tori', '', 'capital city quiz', 'start:cap'], ['tori', '', 'country quiz please', 'start:null'], ['tori', '', 'I like flags', ''], ['tori', '', 'math quiz', 'math:null'], ['tori', '', 'division quiz', 'math:/'],
    ['tori', '', 'What is the capital of France?', 'told'], ['mimi', '', '프랑스 수도가 어디야?', 'told'],
    ['mimi', '', '국기 맞추기 하자', 'start:flag'], ['mimi', '', '수도 퀴즈 내 줘', 'start:cap'], ['mimi', '', '나라 퀴즈', 'start:null'], ['mimi', '', '나누기 문제 내 줘', 'math:/'], ['mimi', '', '국기 봤어', ''],
    ['tori', 'flag:jp', 'Japan', 'right'], ['tori', 'flag:jp', 'It is Japan!', 'right'], ['tori', 'flag:jp', 'China', 'wrong'], ['tori', 'flag:jp', 'France', 'wrong'], ['tori', 'flag:jp', '일본', 'right'], ['tori', 'flag:jp', ['Chapan.'], 'right'], ['tori', 'flag:jp', ['Chyna.'], 'wrong'], ['tori', 'flag:jp', ['Banana.'], 'unclear'],
    ['tori', 'cap:jp', 'Tokyo', 'right'], ['tori', 'cap:jp', 'Seoul', 'wrong'], ['tori', 'cap:jp', ['Soul.'], 'wrong'], ['tori', 'cap:jp', ['Tokio.'], 'right'], ['tori', 'cap:jp', 'Is it Tokyo?', 'right'], ['tori', 'cap:jp', "I don't know", 'help'], ['tori', 'cap:jp', 'stop', 'stop'], ['tori', 'cap:jp', 'bye', 'end'], ['tori', 'cap:jp', 'math quiz', 'math:null'], ['tori', 'cap:jp', 'flag quiz', 'start:flag'], ['tori', 'cap:jp', 'How old are you?', 'other'], ['tori', 'cap:jp', 'My tummy hurts', 'other'],
    ['mimi', 'flag:jp', '일본!', 'right'], ['mimi', 'flag:jp', '일본이야', 'right'], ['mimi', 'flag:jp', '중국', 'wrong'], ['mimi', 'flag:jp', '몰라', 'help'], ['mimi', 'flag:jp', '그만할래', 'stop'], ['mimi', 'flag:jp', ['일번'], 'right'], ['mimi', 'flag:jp', ['준국'], 'wrong'], ['mimi', 'cap:jp', '도쿄', 'right'], ['mimi', 'cap:jp', '서울이요', 'wrong'], ['mimi', 'cap:jp', '수도가 뭐야?', 'help'], ['mimi', 'cap:jp', '배가 아파', 'other'],
    ['mimi', 'flag:jp', { texts: ['어'], fixes: [['일본', .6], ['중국', 1.5]] }, 'right'], ['mimi', 'flag:jp', { texts: ['어'], fixes: [['일본', .6], ['중국', .7]] }, 'unclear'],
    ['tori', 'offer', 'Yes!', 'start:flag'], ['tori', 'offer', 'No, thank you.', 'stop'], ['mimi', 'more', '응, 더 할래!', 'start:cap'], ['mimi', 'more', '아니', 'stop'], ['tori', 'more', 'another quiz', 'start:cap'],
  ];
  await p.evaluate(() => { clips = null; });   // 녹음이 아직 없어도 대화의 짜임은 시험한다
  const got = await p.evaluate(cases => cases.map(([who, id, said]) => {
    friend = FRIENDS[who]; friendKey = who; level = 0; used = new Set(); lastFact = null; tries = 0; numberUnsure = false;
    const M = WORLD.LINES, s = { kind: id.startsWith('flag') ? 'flag' : 'cap', lv: 1, n: 0, streak: 0, asked: new Set() }, [kind, c] = id.split(':');
    cur = !id ? Q.food : id === 'offer' ? WORLD.OFFER : id === 'more' ? { ...WORLD.MORE, s } : { ...WORLD.withOpts(WORLD.question(WORLD.byId[c], kind), ['jp', 'kr', 'cn']), s };
    const text = typeof said === 'string' ? said : pickHeard(Array.isArray(said) ? said : Object.assign(said.texts, { fixes: said.fixes.map(([text, off]) => ({ text, word: text, off, all: true })) }));
    const r = respond(text), has = list => r.say && list.some(l => r.say[1].startsWith(l[1]));
    if (r.then === 'end') return 'end';
    if (r.follow && r.follow.type === 'world' && !r.solved) return 'start:' + r.follow.s.kind;
    if (r.follow && r.follow.type === 'math') return 'math:' + r.follow.s.op;
    if (r.say && r.say[0].startsWith('The capital of France')) return 'told';
    if (id && has(M.stop)) return 'stop';
    if (r.wrong) return 'wrong';
    if (has(M.right)) return 'right';
    if (has(M.help)) return 'help';
    if (r.unheard) return 'unclear';
    return id ? 'other' : '';
  }), cases);
  cases.forEach((c, i) => is(c.slice(0, 3).map(x => JSON.stringify(x)).join(' '), got[i], c[3]));
  // 4) 첫 화면에서 퀴즈를 골라 시작하고, 이어서 풀면 그 퀴즈만 나온다
  await p.evaluate(() => { startWaiting = () => {}; speak = async () => true; level = 0; });
  for (const [pill, name, want] of [['셈 퀴즈', '덧셈', '+'], ['셈 퀴즈', '뺄셈', '-'], ['셈 퀴즈', '곱셈', 'x'], ['셈 퀴즈', '나눗셈', '/'], ['나라 퀴즈', '국기', 'flag'], ['나라 퀴즈', '수도', 'cap']]) for (const who of ['tori', 'mimi']) {
    if (await p.getAttribute(`#themes button:has-text("${pill}")`, 'aria-pressed') === 'false') await p.click(`#themes button:has-text("${pill}")`);
    await p.click(`#quizzes button:has-text("${name}")`);
    const r = await p.evaluate(async who => {
      await startChat(who);
      const kinds = [], mids = [];
      for (let i = 0; i < 14; i++) {
        await new Promise(r => setTimeout(r));
        if (cur.menu) { await handleInput(isKo() ? '응, 더 할래!' : 'Yes, more!'); continue; }
        if (!cur.mid) { kinds.push(cur.id); break; }
        kinds.push(cur.op || cur.kind); mids.push(cur.mid);
        await handleInput(cur.op ? String(cur.ans) : isKo() ? WORLD.byId[cur.country][cur.kind === 'cap' ? 'capKo' : 'ko'] : WORLD.byId[cur.country][cur.kind === 'cap' ? 'cap' : 'en']);
      }
      const n = mids.length;
      document.getElementById('other').click();
      return { kinds: [...new Set(kinds)], n };
    }, who);
    is(`${who} ${name}`, r, { kinds: [want], n: 12 });
  }
  // 고른 퀴즈를 다시 누르거나 아무것도 안 고르면 자유 대화다
  await p.click('#themes button[aria-pressed="true"]');
  is('고르지 않음', await p.evaluate(async () => {
    const shown = [theme, document.querySelectorAll('#themes button[aria-pressed="true"]').length, document.getElementById('quizzes').hidden];
    await startChat('tori'); await new Promise(r => setTimeout(r));
    const topics = new Set(queue.map(q => q.topic || q.type)), out = [...shown, isQuiz(cur), chatTheme, topics.size > 3];
    document.getElementById('other').click();
    return out;
  }), ['mix', 0, true, false, 'mix', true]);
  // 5) 두 번 틀리면 답을 알려 주고 넘어간다. 틀릴 때마다 보기가 준다
  is('틀렸을 때', await p.evaluate(async () => {
    theme = 'world'; save('talk-quiz-world', 'flag'); await startChat('tori'); await new Promise(r => setTimeout(r));
    const q = cur, out = [q.opts.length], miss = () => handleInput(WORLD.byId[q.opts.find(x => x !== q.country)].en);
    await miss(); await new Promise(r => setTimeout(r)); out.push(cur === q, q.opts.length);
    await miss(); await new Promise(r => setTimeout(r)); out.push(cur === q, cur.type);
    return out;
  }), [3, true, 2, false, 'world']);
  console.log(`나라 퀴즈와 퀴즈 고르기: ${n - bad}/${n}`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
