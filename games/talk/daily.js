// 일상 대화: 아이의 말에 대꾸하고, 그 말에 이어지는 질문을 고른다 (자료는 daily-data.js)
// 대답이 늘 준비되어 있어서 기다릴 일이 없다. 못 알아들은 말에도 줄마다 있는 기본 대꾸(*)로 이어 간다
window.TALK_DAILY = (() => {
  const D = window.TALK_DAILY_DATA;
  const lines = s => s.split('\n').filter(l => l.trim());
  const cut = (s, sep) => s.split(sep).map(x => x.trim());
  const NO = / (no|nope|nah|not|never|nothing|none) /;
  const YES = / (yes|yeah|yea|yep|yup|sure|of course|okay|ok|uh huh|right|always|very|really|a lot|lots|many|i do|i can|i did|it does|every day|everyday) /;
  const MAYBE = / (i have|i am|i like|i love|i want|it is|it was) /;   // 맞는 말일 수도 있지만 다른 이야기일 수도 있다
  // 정규식 자료: 빈칸으로 둘러싼 낱말 단위로 맞춘다
  const rx = s => new RegExp(`(?:^| )(?:${s})(?= |$)`);

  const nodes = {}, threads = {};
  // 알아들을 말 → 조건
  function test(src) {
    const parts = src.split('|').map(s => s.trim());
    const plain = parts.filter(p => !/^(NO|YES|@.+)$/.test(p));
    return { no: parts.includes('NO'), yes: parts.includes('YES'), cats: parts.filter(p => p[0] === '@').map(p => p.slice(1)),
      re: plain.length ? new RegExp(` (?:${plain.join('|')})(?:s|es|ing|ed)? `) : null };
  }
  function parse(src, extra) {
    let thread = null, node = null;
    for (const line of lines(src)) {
      if (line[0] === '=') { const [key, profile, words] = cut(line.slice(1), ' ~ '); thread = threads[key] = { key, profile, words: new RegExp(` (?:${words}) `), open: [] }; continue; }
      if (/^[!?] /.test(line)) {
        const [id, say, ko, ...sug] = cut(line.slice(2), ' ~ ');
        node = nodes[id] = { type: 'daily', id, thread: thread && thread.key, key: thread && thread.profile, say, ko, sug: sug.map(s => cut(s, '|')), ans: [], ...extra };
        if (line[0] === '!') thread.open.push(id);
        continue;
      }
      const [left, next] = cut(line, ' > ');
      const [w, en, ko] = cut(left, ' ~ ');
      node.ans.push({ on: w === '*' ? null : test(w), say: [en, ko], next: next || null });
    }
  }
  parse(D.threads);
  parse(D.recall, { recall: true });
  // 농담(j_)과 방귀 장난(g_)은 "I don't know"라고 해도 정답을 들려준다
  const isFun = id => /^[jg]_/.test(id || '');
  for (const q of Object.values(nodes)) if (isFun(q.id) && q.id !== 'j_yours') q.reveal = q.ans.at(-1).say;
  const rules = src => lines(src).map(l => {
    const [left, next] = cut(l, ' > '), [re, en, ko] = cut(left, ' ~ ');
    return { re: rx(re), not: / not |\bno\b/.test(re.replace(/\(\?!.*?\)/g, '')), say: Object.assign([en, ko], { next: next || null }), next: next || null };
  });
  const starts = rules(D.starts), asks = rules(D.asks), chats = rules(D.chat), misc = rules(D.misc);
  const hit = (list, t) => { const s = t.trim(), neg = / (not|never) /.test(t); return list.find(r => (r.not || !neg) && r.re.test(s)) || null; };

  // 단어 사전에서 찾는 함수는 게임이 넣어 준다: find(문장, 종류들) → 낱말 또는 null
  let find = () => null;
  const setup = f => { find = f; };

  // 질문 q에 대한 대답 t → { say, next, e: 찾은 낱말, known: 알아들었는지 }
  function reply(q, t) {
    const neg = / (not|never) /.test(t);
    for (const a of q.ans) {
      if (!a.on) return { say: a.say, next: a.next, known: false };
      if (a.on.re && a.on.re.test(t)) {
        const e = a.say[0].includes('{X}') ? find(t, a.on.cats) : null;
        if (!a.say[0].includes('{X}') || e) return { say: a.say, next: a.next, e, known: true };
      }
      if (a.on.no && NO.test(t)) return { say: a.say, next: a.next, known: true };
      if (a.on.yes && !NO.test(t) && YES.test(t)) return { say: a.say, next: a.next, known: true };
      if (a.on.yes && !NO.test(t) && MAYBE.test(t)) return { say: a.say, next: a.next, known: true, weak: true };
      const e = a.on.cats.length && !neg && find(t, a.on.cats);
      if (e) return { say: a.say, next: a.next, e, known: true };
    }
  }
  // 다음 질문. 아이가 이미 말한 것은 다시 묻지 않고 건너뛴다 ("I went to the zoo with my dad" → "누구랑 가?"를 건너뜀)
  const WITH = / with (?:my |a |the |our )?(?:\w+ )?(?:mom|dad|mommy|daddy|mother|father|family|friend|friends|brother|sister|grandma|grandpa|teacher) /;
  const BY = / (?:by|rode|ride|took) (?:a |the |my )?(?:car|bus|train|subway|bike|taxi|plane|airplane) /;
  const TOLD = new Set(['t_draw', 't_make', 'm_what', 'm_want', 'f_hungry', 'fr_play', 'p_in', 'f_sad', 'f_angry', 'f_scared', 'f_sick', 'f_excited', 'f_tired', 'o_zoo', 'k_show']);
  function follow(id, t, used) {
    for (let i = 0; id && i < 6; i++) {
      const q = nodes[id];
      const told = (['o_who', 'p_who', 'm_who'].includes(id) && WITH.test(t)) || (id === 'o_how' && BY.test(t));
      const said = told || (TOLD.has(id) && t.trim().split(' ').length >= 3 && reply(q, t).known);
      if (!said && !used.has(id)) return q;
      if (used.has(id)) return null;
      id = reply(q, t).next;
    }
    return null;
  }
  // 아이가 먼저 꺼낸 말
  const start = t => hit(starts, t);
  // 아이가 친구에게 물은 말
  const answer = t => { const a = hit(asks, t); return a && a.say; };
  const chat = t => { const c = hit(chats, t); return c && c.say; };
  const small = t => { const m = hit(misc, t); return m && m.say; };
  // 식구나 친구가 놀아 주지 못한다는 말. '놀다'만 듣고 "좋겠다!"라고 하지 않도록 먼저 챙긴다
  const WHO = '(?:mom|mommy|mother|dad|daddy|father|brother|sister|grandma|grandpa|friends?|parents|they|he|she)';
  const LONELY = new RegExp(` (?:${WHO} (?:\\w+ ){0,3}not (?:\\w+ )?(?:play|playing)(?: with me| together|(?= $| (?:and|but|because|so|now|today) )) |(?:nobody|no one) (?:\\w+ ){0,2}(?:play|plays|playing) |i can not play with (?:\\w+ )?${WHO} |i (?:have|got) (?:nobody|no one|no friends?)(?: to play with)? )`);
  const lonely = t => LONELY.test(t) ? { say: ["Oh no. I'm here with you.", '저런. 내가 옆에 있을게.'], next: 'f_better' } : null;
  const secret = t => chats[0].re.test(t.trim()) ? chats[0].say : null;
  // "Let's talk about my family"
  function want(t, used) {
    const m = t.match(/ (?:talk|speak|chat) about (.+)/);
    if (!m) return null;
    const th = Object.values(threads).find(x => x.words.test(' ' + m[1]));
    return th ? nodes[th.open.find(id => !used.has(id)) || th.open[0]] : null;
  }
  // 먼저 꺼낼 질문: 주제마다 하나씩
  const openers = used => Object.values(threads).map(th => th.open.filter(id => !used.has(id))).filter(l => l.length).map(l => nodes[l[Math.floor(Math.random() * l.length)]]);
  // 앞에서 한 말을 다시 꺼낸다. mem: { food: 낱말, color: 낱말, feel: 'tired' ... }
  const RECALL = { food: 'r_food', animal: 'r_animal', color: 'r_color', sport: 'r_play', game: 'r_play' };
  const FEEL = { tired: 'r_tired', hungry: 'r_hungry', sad: 'r_sad' };
  const recall = (kind, value) => nodes[kind === 'feel' ? FEEL[value] : RECALL[kind]] || null;
  const canRecall = (kind, value) => !!recall(kind, value);

  // 녹음할 문장
  function voiceLines() {
    const friend = [], kid = [];
    for (const q of Object.values(nodes)) { friend.push(q.say, ...q.ans.map(a => a.say[0])); kid.push(...q.sug.map(s => s[0])); }
    for (const r of [...starts, ...asks, ...chats, ...misc]) friend.push(r.say[0]);
    for (const b of D.bridge) friend.push(b[0]);
    // '{X}!'는 단어 사전에서 따로 녹음한다
    return { friend: friend.map(s => s.replace(/^\{X\}! /, '')), kid };
  }
  return { nodes, threads, isFun, after: D.after, feelings: D.feelings, activities: D.activities, bridge: D.bridge, starts, asks, chats, misc, setup, reply, follow, start, answer, chat, small, secret, lonely, want, openers, recall, canRecall, voiceLines };
})();
