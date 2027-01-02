// 나라 퀴즈: 국기 맞추기, 수도 맞추기 (네 친구 모두)
//
// 나라마다 문장 셋(수도 문제, 수도 답, 국기 답)을 녹음해 둔다. 그림은 img/flags/<나라>.svg (flag-icons, MIT)
// 잘 알려진 나라(1단계)부터 내고, 이어서 두 번 맞히면 한 단계 올린다. 단계는 기기에 남긴다(talk-world)
// 대화와 이어지는 부분은 index.html의 worldTurn, pickWorld에 있다. 시험: node tools/talk-check/world.js
// 수도가 여럿이거나 옮기는 중인 나라(남아공, 인도네시아), 나라와 수도 이름이 같은 나라(싱가포르)는 넣지 않는다
window.TALK_WORLD = (() => {
  // 나라|한국어|수도|한국어|나라의 다른 이름|수도의 다른 이름(잘못 들린 것 포함)
  const LEVELS = [`
kr|Korea|한국|Seoul|서울|south korea,대한민국,우리나라|soul
jp|Japan|일본|Tokyo|도쿄||동경
cn|China|중국|Beijing|베이징||북경
us|the USA|미국|Washington DC|워싱턴|america,united states,usa,us,u s a,u s,유에스에이|washington,워싱턴디시
gb|the UK|영국|London|런던|england,britain,united kingdom,uk,u k,great britain,잉글랜드|
fr|France|프랑스|Paris|파리||
de|Germany|독일|Berlin|베를린||
it|Italy|이탈리아|Rome|로마|이태리|
ca|Canada|캐나다|Ottawa|오타와||
au|Australia|호주|Canberra|캔버라|오스트레일리아|`, `
es|Spain|스페인|Madrid|마드리드||
br|Brazil|브라질|Brasilia|브라질리아||
in|India|인도|New Delhi|뉴델리||delhi,델리
eg|Egypt|이집트|Cairo|카이로||
mx|Mexico|멕시코|Mexico City|멕시코시티||
th|Thailand|태국|Bangkok|방콕|타이|
vn|Vietnam|베트남|Hanoi|하노이||
ru|Russia|러시아|Moscow|모스크바||
tr|Turkey|튀르키예|Ankara|앙카라|turkiye,터키|
gr|Greece|그리스|Athens|아테네||
nz|New Zealand|뉴질랜드|Wellington|웰링턴||
ch|Switzerland|스위스|Bern|베른||burn`, `
nl|the Netherlands|네덜란드|Amsterdam|암스테르담|netherlands,holland|
pt|Portugal|포르투갈|Lisbon|리스본||
ke|Kenya|케냐|Nairobi|나이로비||
ar|Argentina|아르헨티나|Buenos Aires|부에노스아이레스||
se|Sweden|스웨덴|Stockholm|스톡홀름||
no|Norway|노르웨이|Oslo|오슬로||
fi|Finland|핀란드|Helsinki|헬싱키||
dk|Denmark|덴마크|Copenhagen|코펜하겐||
ph|the Philippines|필리핀|Manila|마닐라|philippines|
pe|Peru|페루|Lima|리마||
ie|Ireland|아일랜드|Dublin|더블린||
pl|Poland|폴란드|Warsaw|바르샤바||`];
  // 국기가 아주 비슷해서 나란히 보기로 내지 않는 짝
  const ALIKE = ['au nz', 'it mx', 'it ie', 'no dk'];
  const split = s => (s || '').split(',').filter(Boolean);
  const LIST = LEVELS.flatMap((text, i) => text.trim().split('\n').map(line => {
    const [id, en, ko, cap, capKo, more, capMore] = line.split('|');
    return {
      id, lv: i + 1, en, ko, cap, capKo,
      names: { flag: [en.replace('the ', ''), ko, ...split(more)], cap: [cap, capKo, ...split(capMore)] },
      capQ: [`What is the capital of ${en}?`, `${ko}의 수도는 어디일까?`],
      capA: [`The capital of ${en} is ${cap}!`, `${ko}의 수도는 ${capKo}!`],
      flagA: [`This is the flag of ${en}!`, `이건 ${ko} 국기야!`],
    };
  }));
  const byId = Object.fromEntries(LIST.map(c => [c.id, c]));
  const FLAG_Q = ['Which country has this flag?', '이건 어느 나라 국기일까?'];

  const LINES = {
    flag: [["Yay! Let's play the flag game!", '야호! 국기 맞추기 하자!']],
    cap: [["Yay! Let's play the capital city game! A capital is the main city of a country!", '야호! 수도 맞추기 하자! 수도는 나라의 중심이 되는 도시야!']],
    both: [["Yay! Let's travel around the world!", '야호! 세계 여행을 떠나자!']],
    right: [['You got it!', '딩동댕!'], ['Yes! Great job!', '맞아! 정말 잘했어!'], ['Wow! You know the world so well!', '우와! 너 나라를 정말 잘 안다!']],
    hint: [["Good try! It's not that one. Pick again!", '아깝다! 그건 아니야. 다시 골라 봐!']],
    help: [["Let's take away one! Now pick one!", '하나를 지워 줄게! 이제 골라 봐!']],
    learn: [["That's okay! Let's learn it together.", '괜찮아! 같이 알아보자.']],
    unclear: [['I want to hear your answer again!', '네 대답을 다시 듣고 싶어!']],
    tap: [['You can tap your answer, too!', '답을 눌러도 돼!']],
    up: [["Let's try a harder one!", '이번에는 조금 더 어려운 거야!']],
    stop: [['Okay! That was a fun trip!', '좋아! 세계 여행 재밌었어!']],
  };
  const OFFER = { id: 'wo_offer', type: 'world', menu: true, say: 'Do you want to play a flag game with me?', ko: '나랑 국기 맞추기 해 볼래?', sug: [["Yes! Let's do it!", '응, 해 볼래!'], ['No, not now.', '아니, 지금은 싫어.']] };
  const MORE = { id: 'wo_more', type: 'world', menu: true, say: 'Do you want to play more?', ko: '나라 퀴즈 더 할래?', sug: [['Yes, more!', '응, 더 할래!'], ['No, all done.', '아니, 그만할래.']] };

  // ── 문제 고르기 ── kind: flag, cap, null(섞어서). asked에는 'flag:kr'처럼 적는다
  const cap1 = s => s[0].toUpperCase() + s.slice(1);
  const label = (c, kind) => kind === 'cap' ? [c.cap + '!', c.capKo] : [cap1(c.en) + '!', c.ko];
  const step = (lv, dir) => Math.max(1, Math.min(LEVELS.length, lv + dir));
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  function next(lv, kind, asked, ok = () => true) {
    const k = kind || (Math.random() < .5 ? 'flag' : 'cap'), some = LIST.filter(c => ok(c, k)), all = some.length ? some : LIST;
    const left = all.filter(c => !asked.has(`${k}:${c.id}`)), pool = left.length ? left : all;
    const gap = Math.min(...pool.map(c => Math.abs(c.lv - lv)));
    return question(shuffle(pool.filter(c => Math.abs(c.lv - lv) === gap))[0], k);
  }
  function question(c, kind) {
    const others = shuffle(LIST.filter(x => x !== c && x.lv <= Math.max(c.lv, 1) && (kind === 'cap' || !ALIKE.some(p => p.includes(c.id) && p.includes(x.id)))));
    const opts = shuffle([c, ...others.sort((a, b) => (b.lv === c.lv) - (a.lv === c.lv)).slice(0, 2)]).map(x => x.id);
    const [say, ko] = kind === 'cap' ? c.capQ : FLAG_Q;
    return withOpts({ id: `wo_${kind}_${c.id}`, type: 'world', kind, country: c.id, mid: `${kind}:${c.id}`, lv: c.lv, say, ko, done: kind === 'cap' ? c.capA : c.flagA, wrong: 0, miss: 0 }, opts);
  }
  const withOpts = (q, opts) => Object.assign(q, { opts, sug: opts.map(id => label(byId[id], q.kind)) });

  // ── 아이의 대답 ── 들린 나라(수도)의 id. 정답이 무엇인지는 보지 않는다. 둘 이상이면 알 수 없다
  const flat = s => ` ${s.toLowerCase().replace(/ü/g, 'u').replace(/í/g, 'i').replace(/[^a-z가-힣]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  function read(raw, kind) {
    const t = flat(raw), b = t.replace(/[^가-힣]/g, ''), hits = [];
    for (const c of LIST) for (const n of c.names[kind]) {
      if (n === 'us' && t.trim() !== 'us' && !/ the us /.test(t)) continue;
      if (/[가-힣]/.test(n) ? b.includes(n.replace(/ /g, '')) : t.includes(` ${n.toLowerCase()} `)) hits.push([c.id, n.length]);
    }
    // '브라질리아' 안의 '브라질', '인도'와 '인도네시아'처럼 긴 이름 안에 든 짧은 이름은 세지 않는다
    if (/인도네시아|아일랜드섬/.test(b) || / north korea /.test(t) || /북한/.test(b)) return null;
    const ids = [...new Set(hits.sort((x, y) => y[1] - x[1]).map(h => h[0]))];
    return ids.length === 1 ? ids[0] : null;
  }
  // 수도를 묻는 아이에게 ("What is the capital of France?", "프랑스 수도가 어디야?")
  function askedCapital(raw) {
    const t = flat(raw);
    if (!/ capital (?:city )?(?:of|in) | capital $|수도/.test(t) || !/ (what|where|which|tell|know) |뭐|어디|알려|어떻/.test(t) && !/\?/.test(raw)) return null;
    const id = read(raw, 'flag');
    return id ? byId[id].capA : null;
  }

  // ── 퀴즈를 하자는 말 ── { kind } 또는 null
  function want(raw, t) {
    if (/[가-힣]/.test(raw)) {
      const b = raw.replace(/[^가-힣]/g, '');
      if (/싫|안할|하지마|그만|봤어|했어|였어|어려웠/.test(b)) return null;
      const kind = /국기|깃발/.test(b) ? 'flag' : /수도/.test(b) ? 'cap' : null;
      return (kind || /나라|세계/.test(b)) && /퀴즈|문제|놀이|게임|맞추기|맞히기|하자|할래|내줘|해줘|해볼래/.test(b) ? { kind } : null;
    }
    if (/ (had|did|hate|stop|no|not|finish|finished) /.test(t) || / what (is|are) /.test(t)) return null;
    const kind = / flags? /.test(t) ? 'flag' : / capitals? /.test(t) ? 'cap' : null;
    return (kind || / (country|countries|world) /.test(t)) && / (quiz|quizzes|game|games|question|questions|play|let us|please) /.test(t) ? { kind } : null;
  }

  // ── 그림 ── 수도 문제에는 나라 이름을 함께 보여 준다. 국기 문제는 맞힌 뒤에 이름을 보여 준다
  function picture(q, solved, korean) {
    const c = byId[q.country], name = (en, ko) => korean ? ko : `${en.replace('the ', '')} <small>${ko}</small>`;
    const text = q.kind === 'cap' ? name(c.en, c.ko) + (solved ? `<br>★ ${name(c.cap, c.capKo)}` : '') : solved ? name(c.en, c.ko) : '';
    return `<figure class="flag"><img src="img/flags/${c.id}.svg" alt="${q.kind === 'cap' || solved ? c.ko + ' 국기' : '어느 나라 국기일까요?'}">${text ? `<figcaption>${text}</figcaption>` : ''}</figure>`;
  }

  const all = [...Object.values(LINES).flat(), ...[OFFER, MORE].map(q => [q.say, q.ko]), FLAG_Q, ...LIST.flatMap(c => [c.capQ, c.capA, c.flagA])];
  return { LEVELS: LEVELS.length, LIST, byId, FLAG_Q, LINES, OFFER, MORE, next, question, withOpts, step, read, askedCapital, want, picture, voiceLines: () => all };
})();
