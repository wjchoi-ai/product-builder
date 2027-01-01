// 미미(한국어)와의 대화를 실제 게임 화면에서 검사한다
// 실행: python3 -m http.server 8000 을 켜 두고  node tools/talk-check/korean.js [주소]   (playwright 필요)
// 1) korean.txt의 말에 맞는 대답을 하는지  2) 예시 답을 영어로 누를 때와 한국어로 말할 때 대꾸가 얼마나 같은지
// 3) 여러 번 이어서 대화하며, 녹음 목록(lines_ko.json)에 없는 말이나 영어 글자가 나오지 않는지
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  let bad = 0;
  const fail = (...a) => { bad++; console.log('✗', ...a); };
  p.on('pageerror', e => fail('화면 오류', e.message));
  await p.goto(process.argv[2] || 'http://localhost:8000/games/talk/');
  const cases = read('korean.txt').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => { const [a, want] = l.split('=>').map(s => s.trim()), [id, say] = a.includes('::') ? a.split('::').map(s => s.trim()) : ['d_best', a]; return { id, say, want }; });
  const got = await p.evaluate(cases => { friend = FRIENDS.mimi; friendKey = 'mimi'; level = 0; return cases.map(({ id, say }) => {
    used = new Set(); lastFact = null; tries = 0;
    cur = Q[id] || DAILY.nodes[id] || MIMI.friend.own[id] || Object.values(KNOW.scenes).flat().find(q => q.ko.includes(id));
    if (!cur) return '없는 질문';
    const r = respond(say);
    return r.then === 'end' ? 'END' : r.miss ? 'MISS' : [r.say && swapped(r.say)[0], r.follow && r.follow.ko].filter(Boolean).join(' » ');
  }); }, cases);
  cases.forEach((c, i) => { if (!got[i].includes(c.want)) fail(`[${c.id}] ${c.say} → ${got[i]} | 기대: ${c.want}`); });
  const same = await p.evaluate(() => {
    const rnd = Math.random; Math.random = () => 0; level = 5;
    let n = 0, ok = 0;
    const sig = r => [r.then, r.say && r.say[1]].join();
    for (const q of [...Object.values(Q), ...Object.values(DAILY.nodes).filter(q => !DAILY.isFun(q.id)), ...Object.values(KNOW.scenes).flat()]) for (const [en, ko] of q.sug || []) {
      if (['name', 'petname'].includes(q.type) || q.named) continue;
      cur = { ...q, sug: [], A: null, C: null }; koRaw = ko; used = new Set(); lastFact = null;
      n++; if (sig(answerTo(en)) === sig(respondMimi(ko))) ok++;
    }
    Math.random = rnd; return [ok, n];
  });
  console.log(`예시 답을 외우지 않고 알아듣기: ${same[1]}개 중 ${same[0]}개가 영어와 같은 대꾸`);
  if (same[0] / same[1] < .93) fail('알아듣는 비율이 떨어짐');
  const have = JSON.parse(read('../talk-voices/lines_ko.json')).mimi;
  const talk = await p.evaluate(async ([have, say]) => {
    have = new Set(have); const miss = new Set(), latin = new Set(); let turns = 0, stuck = 0;
    const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, 0, ...a);
    speak = async t => { if (t.includes('💨')) latin.add(t); for (const s of t.split('💨').flatMap(sentences)) { if (!have.has(s)) miss.add(s); if (/[A-Za-z]/.test(s) && !have.has(s)) latin.add(s); } return true; };
    const topics = Object.keys(KNOW.topics);
    for (let g = 0; g < 24; g++) {
      level = g % 7; theme = topics[g % topics.length]; startChat('mimi'); await new Promise(r => later(r, 0));
      for (let i = 0; i < 40 && cur; i++) {
        const sug = cur.sug && cur.sug.length ? cur.sug : askQ(cur).sug;
        for (let k = 0; k < 50 && busy; k++) await new Promise(r => later(r, 0));
        if (busy) { stuck++; break; }
        turns++; await handleInput(Math.random() < .7 ? pick(sug)[1] : pick(say));
      }
      if (cur) await farewell();
    }
    return { turns, stuck, miss: [...miss], latin: [...latin] };
  }, [have, cases.map(c => c.say).filter(s => !/잘 가|그만할래/.test(s))]);
  if (talk.stuck) fail('대화가 멈춤', talk.stuck);
  if (talk.latin.length) fail('영어 글자나 방귀 소리', talk.latin);
  console.log(`이어서 ${talk.turns}번 대화, 녹음 목록에 없는 문장 ${talk.miss.length}개 (아이 이름과 처음 듣는 낱말은 괜찮음):`, talk.miss.slice(0, 12).join(' / '));
  console.log(bad ? `${bad}개 실패` : `${cases.length}개 모두 통과`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
