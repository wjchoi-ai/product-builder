// 아이폰 듣기 기록에서 나온 문제를 다시 시험한다: 인식기의 후보들을 주고, 무엇을 고르고 무어라 대답하는지 본다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/listen.js [주소]   (playwright 필요)
// [친구, 질문(영어 문장 일부나 수수께끼 id), 후보들, 고를 말, 대답에 들어갈 말]. 기록을 옮길 때 이름은 빼고 적는다
const { chromium } = require('playwright');
const CASES = [
  ['gangi', 'Did you smile a lot today', ['Hello, babe.', 'Hello babe!', 'Hello bed'], 'Hello, babe.', ''],
  ['gangi', 'What floor do you live on', ['I live on tinfoil.', 'I live on tad floor', 'I live on Tantvor.'], 'tenth floor', "that's high"],
  ['gangi', 'What present do you like', ['Yooo!', 'Yuck!', "You're welcome."], 'Yooo!', ''],
  ['gangi', 'What do you give your friend', ['Nothing.', 'Nice thing', 'Not safe'], 'Nothing.', 'Hee hee! Okay!'],
  ['mimi', 'Do you play with your friends a lot', ['어 근데 너 목소리가 왜 그래'], '목소리', '내 목소리가'],
  ['mimi', 'How are you feeling today', ['끝데는 목도리가 왜 그래', '근데는 목도리가 왜 그래'], '목도리', '내 목소리가'],
  ['mimi', 'again', ['그래'], '그래', '|riddle'], ['mimi', 'again', ['아 하나 더', '아 하나 잘'], '하나 더', '|riddle'], ['mimi', 'again', ['하나 더 해줘'], '하나 더', '|riddle'],
  ['mimi', 'again', ['아니'], '아니', ''], ['mimi', 'told', ['바나나'], '바나나', '바나나!'],
  // 아이가 내는 수수께끼
  ['mimi', 'yours', ['코가 긴 동물은'], '코가', '혹시 코끼리야?'], ['mimi', 'yours', ['비 올 때도 펼쳐지고햇이 뜨 오래 배어지는 거 먹게'], '뭐게', '혹시 우산이야?'],
  ['mimi', 'yours', ['고물 빵을 어떻게 먹을게'], '빵', '혹시 베어 먹지?'], ['mimi', 'yours', ['엄마한테너랑 똑같이챙고', '엄마한테너랑 똑같이 생기고'], '똑같이', '음, 혹시'],
  ['mimi', 'yours', ['티비에 나오는 애는 먹게'], '뭐게', '정답이 뭐야?'], ['mimi', 'yours', ['무슨 문제'], '무슨', '뭐든지 좋아'], ['mimi', 'yours', ['늘랑'], '늘랑', '나한테 다시'], ['mimi', 'yours', ['생각 안 나'], '생각', '괜찮아'],
  ['mimi', 'again', ['티비에 나오는 애는 먹게', '티비에 나오는 애는 뭐게'], '뭐게', '정답이 뭐야?'], ['mimi', 'again', ['내가 문제 낼래'], '내가', '문제 내 봐'],
  ['mimi', 'told', ['또리야 너랑 친구인 또이'], '또리', '토리구나'], ['mimi', 'told', ['안 날려줄까야 매롱 내일도 안 날려줄까지롱'], '매롱', '궁금해'], ['mimi', 'told', ['꽃이야'], '꽃', ''],
  ['mimi', 'more', ['응 또 낼게'], '또', '문제 내 봐'], ['mimi', 'more', ['목이 긴 동물은 뭐게'], '목', '혹시 기린이야?'], ['mimi', 'more', ['아니'], '아니', '알았어'],
  ['mimi', 'guess', ['응 맞아'], '응', '내가 맞혔다'], ['mimi', 'guess', ['아니 틀렸어'], '아니', '정답이 뭐야?'], ['mimi', 'guess', ['땡 정답은 기린'], '땡', '기린'],
  ['mimi', 'How are you feeling today', ['귀가 긴 동물은 뭐게'], '뭐게', '혹시 토끼야?']
];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  let bad = 0;
  p.on('pageerror', e => { bad++; console.log('✗ 화면 오류', e.message); });
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  const got = await p.evaluate(list => list.flatMap(([who, ask, heard]) => [[], undefined].map(fixes => {
    friend = FRIENDS[who]; friendKey = who; level = 0; used = new Set(); tries = 0; lastFact = null; numberUnsure = false; clips = null;   // 녹음 여부와 상관없이 시험한다
    cur = ask === 'guess' ? MIMI.guess('코가 긴 동물') : MIMI[ask] || [...Object.values(Q), ...Object.values(friend.own), ...Object.values(DAILY.nodes), ...Object.values(KNOW.scenes).flat()].flatMap(q => [q, { ...q, ...q.A }, { ...q, ...q.C }]).find(q => q.say && q.say.includes(ask));
    try {
      const best = pickHeard(Object.assign([...heard], { fixes })), r = respond(best);
      return [best, `${r.say ? swapped(r.say)[0] : ''}|${r.follow ? r.follow.type + ' ' + swapped([r.follow.say, r.follow.ko])[0] : ''}`];
    } catch (e) { return ['오류', e.message]; }
  })), CASES);
  got.forEach(([best, reply], i) => { const c = CASES[i >> 1]; if (!best.includes(c[3]) || !reply.includes(c[4])) { bad++; console.log('✗', c[2][0], '→', best, '/', reply, '| 기대:', c[3], '/', c[4]); } });
  console.log(bad ? `${bad}개 틀림` : `듣기 기록 ${CASES.length}개 모두 통과`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
