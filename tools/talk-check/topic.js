// 대화하다 "이거 얘기하자"고 하면 그 이야기로 바꾸는지 검사한다. 보통 대화 중에도, 퀴즈를 풀다가도 같아야 한다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/topic.js [주소]   (playwright 필요)
// 기대: 주제 이름, daily(일상 질문), tell(아이에게 먼저 이야기해 달라고 함), next(다른 이야기), quiz, ''(주제를 바꾸는 말이 아님)
const { chromium } = require('playwright');
const EN = { "Let's talk about dinosaurs": 'dino', 'Talk about buildings': 'building', 'I want to talk about space': 'space', 'Can we talk about trains?': 'ride', 'dinosaur talk please': 'dino', "Let's talk dinosaurs": 'dino', "let's talk about global warming": 'climate', "let's talk about cranes": 'site', "let's talk about pizza": 'food', "let's talk about apartments": 'apartment', "Let's talk about volcanoes": 'earth', "let's talk about my body": 'body', "let's talk about rabbits": 'animal',
  'talk about my day': 'daily', "let's talk about the weather": 'daily', "let's talk about my mom": 'daily', "let's talk about school": 'daily', "let's talk about toys": 'daily', "let's talk about soccer": 'tell', "let's talk about dragons": 'tell', "let's talk about something else": 'next', 'change the topic': 'next', "I don't want to talk about dinosaurs": 'next', "let's talk about flags": 'quiz', 'I talk with my mom': '', 'Can I talk to mom': '', 'stop talking': '', 'tell me a story': '' };
const KO = { '공룡 이야기 하자': 'dino', '공룡 얘기하자': 'dino', '건물 이야기 할래': 'building', '우주 얘기 해 줘': 'space', '달 이야기 해줘': 'space', '기차 이야기 하고 싶어': 'ride', '우리 공룡 얘기할까?': 'dino', '이제 아파트 이야기 하자': 'apartment', '지구온난화 얘기하자': 'climate', '크레인 이야기 하자': 'site', '몸 이야기 하자': 'body', '음식 얘기하자': 'food', '동물 이야기 해보자': 'animal', '공룡에 대해서 이야기하자': 'dino', '공룡 이야기 들려줘': 'dino', '화산 얘기 좀 하자': 'earth', '공룡 말고 우주 얘기하자': 'space',
  '날씨 얘기하자': 'daily', '엄마 이야기 하자': 'daily', '학교 얘기하자': 'daily', '오늘 얘기하자': 'daily', '장난감 얘기하자': 'daily', '축구 얘기하자': 'tell', '마인크래프트 얘기하자': 'tell', '다른 이야기 하자': 'next', '공룡 이야기 싫어': 'next', '공룡 이야기 그만하자': 'next', '국기 얘기하자': 'quiz', '나는 엄마랑 이야기 했어': '', '선생님이 이야기 해줬어': '', '옛날 이야기 해줘': '', '재밌는 이야기 해줘': '', '공룡 이야기 재밌어': '' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  const bad = await p.evaluate(([EN, KO]) => {
    const out = [];
    for (const [who, list] of [['tori', EN], ['mimi', KO]]) for (const quiz of [false, true]) for (const [said, want] of Object.entries(list)) {
      friend = FRIENDS[who]; friendKey = who; level = 2; used = new Set(); lastFact = null; tries = 0; chatTheme = 'mix';
      cur = quiz ? worldStart('cap').follow : Q.food;
      const r = respond(said), got = !r.theme ? (r.follow && r.follow.type === 'world' && !r.solved ? 'quiz' : '') : r.theme !== 'mix' ? r.theme : !r.follow ? 'next' : r.follow.type === 'daily' ? 'daily' : 'tell';
      if (got !== want) out.push(`✗ ${who}${quiz ? ' 퀴즈 중' : ''} "${said}" → ${got || '그대로'} (기대 ${want || '그대로'})`);
    }
    return out;
  }, [EN, KO]);
  const n = 2 * (Object.keys(EN).length + Object.keys(KO).length);
  // 실제로 말하면 그 주제의 질문이 이어진다
  await p.evaluate(() => { startWaiting = () => {}; speak = async () => true; });
  for (const [who, said, re] of [['tori', "Let's talk about dinosaurs", 'dino'], ['mimi', '공룡 이야기 하자', 'dino']]) {
    const t = await p.evaluate(async ([who, said]) => { await startChat(who); await new Promise(r => setTimeout(r)); await handleInput(said); await new Promise(r => setTimeout(r)); return [cur.topic, chatTheme]; }, [who, said]);
    if (t[0] !== re || t[1] !== re) bad.push(`✗ ${who} 이어지는 질문 ${t}`);
  }
  bad.forEach(x => console.log(x));
  console.log(`"이거 얘기하자": ${n + 2 - bad.length}/${n + 2}`);
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
