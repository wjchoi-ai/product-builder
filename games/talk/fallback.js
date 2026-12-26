// 준비된 대답이 없는 말을 처리한다
//
// 1) unanswered(): 아는 척하지 않고 자연스럽게 이어 가는 대꾸를 돌려준다
//    나중에 다른 대답 방법(예: 서버 AI)을 붙이려면 이 함수만 바꾸면 된다. 게임은 Promise를 돌려줘도 기다린다
// 2) 못 알아들은 말을 이 기기의 localStorage에만 적어 둔다. 밖으로 보내지 않는다
window.TALK_FALLBACK = (() => {
  const KEY = 'talk-missed', MAX = 200;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = {
    // 비슷한 것은 알지만 딱 맞는 대답은 모를 때. 뒤에 아는 이야기를 붙인다
    related: [["Good question! I'm not sure. But I know this!", '좋은 질문이야! 그건 잘 모르겠어. 그래도 이건 알아!'], ["Hmm, I don't know that one. But listen to this!", '음, 그건 모르겠어. 그래도 이거 들어 봐!']],
    // 전혀 모를 때
    question: [["Ooh, good question! I don't know the answer. Let's ask a grown-up later!", '오, 좋은 질문이야! 답은 잘 모르겠어. 나중에 어른께 여쭤보자!'], ["Wow, you ask great questions! I have to learn about that.", '우와, 정말 멋진 질문이야! 그건 나도 배워야겠다.'], ["Hmm, that's a tricky one! We can look it up in a book later.", '음, 어려운 질문이다! 나중에 책에서 찾아보자.']],
    // 친구에 대한 질문인데 준비한 대답이 없을 때
    self: [['Hee hee! I have to think about that one!', '히히! 그건 생각해 봐야겠다!'], ['Ooh, you ask fun questions! Let me think.', '오, 재밌는 질문이다! 생각해 볼게.']],
    statement: [['Oh, really? Interesting!', '아, 정말? 재밌다!'], ['I see! Thanks for telling me.', '그렇구나! 말해 줘서 고마워.'], ['Wow, I like talking with you!', '우와, 너랑 이야기하는 거 좋다!']]
  };
  function list() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function record(text, asked) {
    try {
      const l = list(), same = l.find(x => x.t.toLowerCase() === text.toLowerCase());
      if (same) { same.n++; same.d = Date.now(); } else l.push({ t: text, q: asked || '', n: 1, d: Date.now() });
      localStorage.setItem(KEY, JSON.stringify(l.slice(-MAX)));
    } catch (e) { /* 저장이 막힌 브라우저는 무시 */ }
  }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) { /* 무시 */ } }
  // ctx: { text: 아이가 한 말, asked: 친구가 물었던 말, isQuestion, related: 비슷한 이야기 [영어, 한국어] 또는 null }
  function unanswered(ctx) {
    if (ctx.related) { const a = pick(LINES.related); return [`${a[0]} ${ctx.related[0]}`, `${a[1]} ${ctx.related[1]}`]; }
    return pick(ctx.toFriend ? LINES.self : ctx.isQuestion ? LINES.question : LINES.statement);
  }
  return { LINES, list, record, clear, unanswered };
})();
