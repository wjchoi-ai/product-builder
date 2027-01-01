// 아이의 말에서 무엇을 묻는지 알아내고 준비된 대답을 찾는다 (자료는 topics-facts.js, topics-scenes.js)
//
// 문장을 통째로 비교하지 않고 낱말 묶음(CONCEPTS)으로 비교한다
//   "Why are buildings so tall?", "why building tall", "building why high", "건물은 왜 높아?"가 모두 같은 질문이 된다
window.TALK_TOPICS = (() => {
  const { ent, att, wh, facts } = window.TALK_FACTS;
  const { scenes, topics, intro } = window.TALK_SCENES;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ── 낱말 묶음 ──
  const kind = {};          // 이름 → 'ent' | 'att' | 'wh'
  const forms = [];         // { c, re, len, ko }
  const single = [];        // 오타를 고쳐 볼 낱말 [낱말, 묶음]
  const vocab = new Set();  // 사전에 있는 낱말은 오타로 보지 않는다
  for (const [k, group] of [['ent', ent], ['att', att], ['wh', wh]]) for (const [c, src] of Object.entries(group)) {
    kind[c] = k;
    for (const f of k === 'wh' ? src.split(/\|(?![^(]*\))/) : src.split('|')) {
      const ko = /[가-힣]/.test(f);
      forms.push({ c, ko, re: ko ? new RegExp((k === 'ent' && f.replace(/ /g, '').length < 3 ? '(?<= )' : '') + esc(f), 'g') : new RegExp(`(?<= )(?:${k === 'wh' ? f : esc(f)})${k === 'wh' ? '' : '(?:s|es)?'}(?= )`, 'g') });
      if (!ko) for (const w of f.split(' ')) if (/^[a-z]+$/.test(w)) vocab.add(w).add(w + 's');
      if (!ko && k !== 'wh' && /^[a-z]{5,}$/.test(f)) single.push([f, c]);
    }
  }
  // 뜻을 바꾸지 않는 낱말
  const STOP = new Set(('a an the is are am was were be been do does did can could will would shall should may might must have has had i you he she it we they me my your our their his her its this that these those there here ' +
    'to of in on at for from by with about and or but so very really just too also please tell know think say want like let us ok okay hey hi um uh well then now not no yes what which one ones some any all get got give thing things kind ' +
    'lot how go goes going went gets getting got use used come today now right yet long ago much more most ever even if when as into than out over again still people person someone something somebody dear oh wow because named called call mean means name question ask ' +
    '와 가 됐어 뭐야 뭐 뭐지 뭐예요 무엇이야 무슨 뜻이야 일을 해 하는 거야 있어 있나 수 그렇게 정말 너무 아주 나는 내 우리 우리는 제일 가장 지금 오늘 거 것 이야기 줘 돼 안 가 데 사람 사람들 사람들은 사람은 그럼 근데 진짜로 알려 알려줘 궁금해 때 위에 위에는 옆에 옆에는').split(' '));
  // 앞 낱말이 있으면 뒤 낱말도 있는 셈 친다 (에펠탑은 탑이다). 남은 말로 치지는 않는다
  const IMPLY = { skyscraper: ['building', 'tall'], warming: ['earth', 'hot'], icecream: [], bee: ['bug'] };
  for (const c of ['burj', 'lotte', 'lct', 'merdeka', 'jeddah', 'shanghai', 'taipei', 'empire', 'eiffel', 'pisa', 'pyramid', 'lighthouse', 'castle', 'apartment']) IMPLY[c] = ['building'];
  for (const c of ['jupiter', 'venus', 'mars', 'saturn', 'pluto', 'mercury', 'neptune']) IMPLY[c] = ['planet', 'space'];
  for (const c of ['trex', 'triceratops', 'longneck', 'pteranodon']) IMPLY[c] = ['dinosaur'];
  for (const c of ['cheetah', 'whale', 'giraffe', 'elephant', 'lion', 'tiger', 'zebra', 'penguin', 'bird', 'cat', 'dog', 'ant', 'spider', 'snake', 'frog', 'bear', 'monkey', 'rabbit', 'horse', 'cow', 'shark', 'fish', 'polarbear']) IMPLY[c] = ['animal'];
  // 있어도 묻는 뜻이 크게 달라지지 않는 말
  const SOFT = new Set(['build', 'happen', 'work', 'real', 'see', 'why_need', 'change', 'HOW', 'WHY', 'earth', 'many', 'inside', 'long']);
  STOP.forEach(w => vocab.add(w));
  const near = (a, b, max) => {      // 편집 거리가 max 이하인지
    if (Math.abs(a.length - b.length) > max) return false;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const r = [i];
      for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = r;
    }
    return p[b.length] <= max;
  };
  // 문장(norm을 거친 것)에서 낱말 묶음을 찾는다. 겹치면 긴 표현이 이긴다 (polar bear > bear)
  function detect(t) {
    const hits = [];
    for (const f of forms) for (const m of t.matchAll(f.re)) hits.push({ c: f.c, i: m.index, e: m.index + m[0].length });
    hits.sort((a, b) => (b.e - b.i) - (a.e - a.i));
    const kept = [];
    for (const h of hits) if (!kept.some(k => h.i >= k.i && h.e <= k.e && !(h.i === k.i && h.e === k.e))) kept.push(h);
    const found = new Set(kept.map(h => h.c));
    const rest = [];
    for (const m of t.matchAll(/[a-z0-9가-힣]+/g)) {
      const w = m[0], i = m.index;
      if (kept.some(k => i < k.e && i + w.length > k.i) || STOP.has(w)) continue;
      const fix = /^[a-z]{5,}$/.test(w) && !vocab.has(w) && single.find(([s]) => s[0] === w[0] && near(w, s, w.length >= 8 ? 2 : 1));
      if (fix) found.add(fix[1]); else rest.push(w);
    }
    // 같은 글자가 여러 묶음에 있으면(예: cool) 모두 후보로 둔다. 겹친 자리를 알려 준다
    return { found, rest, spans: kept };
  }

  // ── 아는 것 ──
  const split = s => { const [a, more] = s.split(' // '); return { a: a.trim(), more: more && more.trim() }; };
  const FACTS = [];
  for (const [topic, src] of Object.entries(facts)) for (const line of src.trim().split('\n')) {
    const [need, q, qko, en, ko, word] = line.split(' ~ ').map(s => s.trim());
    const e = split(en), k = split(ko);
    FACTS.push({ topic, q, qko, en: e.a, ko: k.a, enMore: e.more, koMore: k.more, word: word ? word.split('=') : null,
      needs: need.split('|').map(s => s.trim().split(' ')) });
  }
  // 대답에 쓴 낱말은 제대로 쓴 말이므로 오타로 보지 않는다 (small을 smell로 고치지 않게)
  for (const f of FACTS) for (const w of (`${f.q} ${f.en} ${f.enMore || ''}`).toLowerCase().match(/[a-z]+/g)) vocab.add(w);
  const lineOf = (f, older) => older && f.enMore ? [`${f.en} ${f.enMore}`, `${f.ko} ${f.koMore}`] : [f.en, f.ko];
  const W = { ent: 2, att: 1.5, wh: 1 };

  // 문장에 가장 잘 맞는 대답을 찾는다. ctx.last: 방금 말한 이야기 ("How tall is it?"의 it)
  const byQ = new Map();
  const keyOf = t => t.replace(/[^a-z0-9가-힣]/g, '');
  // 게임이 자기 norm()으로 다듬은 예시 질문을 넣어 준다
  function setup(norm) { for (const f of FACTS) for (const q of [f.q, f.qko]) if (!byQ.has(keyOf(norm(q)))) byQ.set(keyOf(norm(q)), f); }
  function find(t, ctx = {}) {
    // 예시 질문을 그대로 물으면 바로 찾는다
    const same = !ctx.strict && byQ.get(keyOf(t));
    if (same) return { hit: same, near: same, ents: same.needs[0].filter(c => kind[c] === 'ent'), found: new Set(), rest: [] };
    t = t.replace(/ (in|of|on|around) (the |this )?(whole |entire |all the )?world(?= )/g, ' ').replace(/(세상|세계|지구)에서 (?=.*(제일|가장|첫|두))/g, '');
    const d = detect(t), found = d.found;
    const implied = new Set([...found].flatMap(c => IMPLY[c] || []));
    const entsIn = [...found].filter(c => kind[c] === 'ent');
    const n = t.trim().split(' ').length;
    const pronoun = / (it|that|this|they|them|he|she|there|one) |그거|그건|그게|그곳/.test(t);
    let borrowed = null;
    if (ctx.last && !entsIn.length && (pronoun || n <= 4) && found.size) borrowed = ctx.last.needs[0].filter(c => kind[c] === 'ent');
    const has = c => found.has(c) || implied.has(c) || !!(borrowed && borrowed.includes(c));
    // 같은 자리를 두 묶음이 나눠 가지면 하나만 맞아도 다른 하나를 남은 말로 치지 않는다
    const spanOf = c => d.spans.filter(s => s.c === c);
    let best = null;
    for (const f of FACTS) for (const need of f.needs) {
      const solid = need.filter(c => kind[c] !== 'wh');
      if (!solid.every(has)) continue;
      const missing = need.filter(c => kind[c] === 'wh' && !has(c));
      if (missing.length && solid.length < 2) continue;
      let s = 0;
      for (const c of need) if (found.has(c)) s += W[kind[c]]; else if (has(c)) s += W[kind[c]] * .6;
      s -= missing.length * .5;
      const left = [...found].filter(c => !need.includes(c) && !implied.has(c) && !need.some(k => (IMPLY[c] || []).includes(k) && !found.has(k) && kind[c] !== 'ent') && !spanOf(c).some(x => need.some(k => spanOf(k).some(y => x.i < y.e && x.e > y.i))));
      for (const c of left) s -= W[kind[c]] * (SOFT.has(c) ? .3 : .7);
      const strongLeft = left.filter(c => kind[c] !== 'wh' && !SOFT.has(c));
      const exact = solid.length >= 2
        ? !strongLeft.length && d.rest.length <= 2 || (strongLeft.length === 1 && kind[strongLeft[0]] === 'att' && !d.rest.length)
        : !left.filter(c => !SOFT.has(c)).length && !d.rest.length;
      if (exact) s += 1;
      if (!best || s > best.s) best = { f, s, exact };
    }
    return { hit: best && best.exact ? best.f : null, near: best ? best.f : null, ents: entsIn, found, rest: d.rest };
  }
  const about = (c, skip) => FACTS.find(f => !skip.has(f) && f.needs.some(n => n.includes(c)));
  // 방금 한 이야기에 이어지는 다른 이야기
  function more(last, said) {
    const c = last.needs[0].find(x => kind[x] === 'ent');
    return (c && about(c, said)) || FACTS.find(f => f.topic === last.topic && !said.has(f)) || null;
  }
  // "Let's talk about space" → 'space'
  function wantTopic(t) {
    if (!/ (talk about|speak about|chat about|change (the )?topic|topic) |이야기 ?하자|얘기 ?하자|이야기 ?해|얘기 ?해/.test(t)) return null;
    const { found } = detect(t);
    if (!found.size) return null;
    for (const k of Object.keys(topics)) if (found.has(k) && scenes[k] && scenes[k].length) return k;
    const alias = { warming: 'climate', earth: 'climate', crane: 'site', excavator: 'site', site: 'site', dinosaur: 'dino', car: 'ride', train: 'ride', airplane: 'ride', skyscraper: 'building' };
    for (const c of found) if (alias[c]) return alias[c];
    const f = FACTS.find(x => x.needs.some(n => n.length === 1 && found.has(n[0])));
    return f && scenes[f.topic].length ? f.topic : null;
  }

  // 무엇을 묻는 말인지 (물음표가 없어도)
  const isAsk = (raw, t) => /\?\s*$/.test(raw) || / (why|how|what|where|when|who|which|how come|tell me|do you know|teach me) /.test(t) || /^ (is|are|do|does|did|can|could|will|would) /.test(t) || /왜|뭐|무엇|어떻|어떡|누가|누구|언제|어디|얼마|몇|알려|궁금|까\s*$|나요\s*$/.test(raw);
  // 방금 한 이야기를 더 듣고 싶다는 말
  const wantMore = t => /^ (but |and |so |ok |okay |oh |yes )?(why|how|how come|why is that|why not|tell me more|more|more please|one more|and then|then what|what else|really|왜|더|더 알려 줘|또) $/.test(t);
  // 이 이야기 다음에 물어볼 만한 질문
  function askable(topic, last, said, n) {
    const c = last && last.needs[0].find(x => kind[x] === 'ent');
    const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const fresh = FACTS.filter(f => !said.has(f) && f !== last);
    const close = c ? mix(fresh.filter(f => f.needs.some(x => x.includes(c)))) : [];
    return [...new Set([...close.slice(0, 1), ...mix(fresh.filter(f => f.topic === topic)), ...mix(fresh)])].slice(0, n);
  }

  // ── 꼭 먼저 챙길 말 ── 어른의 도움이 필요하거나 가족과 이야기할 문제
  const CARE = [
    { re: /(?: (?:i want to die|kill myself|hurt myself|i do not want to live|want to disappear) |죽고 싶|사라지고 싶)/, say: ["I'm so glad you told me. Please tell your mom, dad, or teacher right now. You are very special.", '말해 줘서 정말 고마워. 지금 바로 엄마, 아빠나 선생님께 말해 줘. 너는 아주 소중해.'] },
    { re: /(?: (?:hits?|hitting|hurts?|hurting|bully|bullies|bullied|bullying|touch(?:es|ed)?|kicks?|kicked|punch(?:es|ed)?) me | i am lost | someone is following me |때려|때렸|괴롭|길을 잃)/, say: ["I'm sorry. That's not okay. Please tell a grown-up you trust right away.", '속상했겠다. 그건 괜찮지 않아. 믿을 수 있는 어른께 바로 말해 줘.'] },
    { re: /(?: (?:grandma|grandpa|grandmother|grandfather|mom|dad|mother|father|dog|cat|puppy|pet|hamster|fish|friend)(?: \w+)? (?:died|is dead|passed away) |돌아가셨|하늘나라)/, say: ["I'm so sorry. It's okay to be sad. Big hug! You can talk about it with your family.", '정말 속상하겠다. 슬퍼해도 괜찮아. 꼭 안아 줄게! 가족이랑 이야기해 봐.'] },
    { re: /(?: (?:why do|do|does|will|when do|what happens when) (?:people|we|i|everyone|everybody|you|my mom|my dad)(?: \w+)? die | what is (?:death|dying) |죽으면|왜 죽어)/, say: ["That's a big question. Every living thing has a life, and it ends one day. Talk about it with your family, okay?", '그건 아주 큰 질문이야. 살아 있는 모든 것은 언젠가 삶이 끝나. 가족이랑 이야기해 보자, 알았지?'] },
    { re: /(?: (?:where do babies come from|how are babies (?:made|born)|where did i come from|how was i born) |아기는 어떻게|아기는 어디)/, say: ['A baby grows inside a mom, in a warm and safe place. Ask your family more!', '아기는 엄마 몸속 따뜻하고 안전한 곳에서 자라. 가족에게 더 물어봐!'] }
  ];
  const care = t => { const c = CARE.find(x => x.re.test(t)); return c ? c.say : null; };

  // ── 셈하기 ── "What is two plus three?" (답이 0~20일 때만)
  const NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function math(raw, t) {
    const s = ' ' + raw.toLowerCase().replace(/[×*]/g, ' times ').replace(/\+/g, ' plus ').replace(/(\d)\s*[-−]\s*(\d)/g, '$1 minus $2').replace(/더하기/g, ' plus ').replace(/빼기/g, ' minus ').replace(/곱하기/g, ' times ')
      .replace(/[^a-z0-9가-힣 ]/g, ' ').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/g, w => NUM.indexOf(w)).replace(/ +/g, ' ') + ' ';
    const m = s.match(/ (\d{1,2}) (plus|and|minus|take away|times) (\d{1,2})(?=\D)/);
    if (!m || (m[2] === 'and' && !/ (what|how much|make|makes) /.test(t))) return null;
    const a = +m[1], b = +m[3], r = /plus|and/.test(m[2]) ? a + b : m[2] === 'times' ? a * b : a - b;
    if (r < 0 || r > 20) return ["Ooh, big numbers! Let's count with our fingers.", '오, 큰 숫자다! 손가락으로 세어 보자.'];
    return [`${cap(NUM[r])}! Math is fun!`, `${r}! 셈은 재밌어!`];
  }

  // 녹음할 문장: 친구가 하는 말과, 아이 목소리로 읽을 예시 답·예시 질문
  function voiceLines() {
    const friend = [], kid = [];
    for (const f of FACTS) { friend.push(f.en, f.q); kid.push(f.q); if (f.enMore) friend.push(f.enMore); if (f.word) friend.push(sayWord(f).say); }
    for (const list of Object.values(scenes)) for (const q of list) {
      friend.push(q.say, ...(q.right ? [q.right[0], q.reveal[0], q.hint[0]] : [...q.ans.map(a => a[1][0]), q.etc[0]]));
      kid.push(...q.sug.map(s => s[0]));
    }
    for (const x of Object.values(intro)) friend.push(x[0]);
    for (const c of CARE) friend.push(c.say[0]);
    for (const l of Object.values(window.TALK_FALLBACK.LINES)) for (const x of l) friend.push(x[0]);
    for (const l of [LINES.praise, LINES.close]) for (const x of l) friend.push(x[0]);
    for (const x of [LINES.english, LINES.word, LINES.noMore]) friend.push(x[0]);
    for (const n of NUM) friend.push(`${cap(n)}!`);
    friend.push("That's okay!", "Here's the answer.", 'Math is fun!', "Ooh, big numbers! Let's count with our fingers.");
    return { friend, kid };
  }
  const LINES = {
    praise: [['Great job! You said it so well!', '잘했어! 정말 잘 말했어!'], ['Wow! Perfect!', '우와! 완벽해!'], ['Yay! You learned a new word!', '야호! 새 낱말을 배웠어!']],
    close: [["Good try! That's a hard word.", '잘해 봤어! 어려운 낱말이야.'], ['Nice try! You can do it next time.', '좋은 시도야! 다음엔 할 수 있어.']],
    english: ['In English, you can say it like this.', '영어로는 이렇게 말하면 돼.'],
    word: ['In English, we say this.', '영어로는 이렇게 말해.'],
    noMore: ["That's all I know about it! Ask me another one.", '내가 아는 건 여기까지야! 다른 것도 물어봐.']
  };
  // 새 낱말 따라 하기
  const sayWord = f => ({ type: 'sayword', word: f.word[0], say: `Can you say "${f.word[0]}"?`, ko: `"${f.word[0]}" 하고 말해 볼래? (${f.word[1]})`, sug: [[cap(f.word[0]) + '!', f.word[1] + '!']] });
  const saidWord = (t, word) => {
    const w = word.toLowerCase();
    return t.includes(` ${w} `) || t.includes(` ${w}s `) || t.replace(/ /g, '').includes(w.replace(/ /g, '')) || t.trim().split(' ').some(x => near(x, w, w.length >= 5 ? 2 : 1) && x[0] === w[0]);
  };

  return { FACTS, CARE, setup, scenes, topics, intro, LINES, find, more, isAsk, wantMore, askable, detect, lineOf, wantTopic, care, math, sayWord, saidWord, voiceLines, pick };
})();
