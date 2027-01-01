// 아이가 할 만한 여러 말투로 물었을 때 맞는 대답을 고르는지 검사한다
// 실행: node tools/talk-check/check.js
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../../games/talk/');
global.window = global;
for (const f of ['topics-facts.js', 'topics-scenes.js', 'fallback.js', 'topics.js', 'daily-data.js', 'daily.js']) (0, eval)(fs.readFileSync(DIR + f, 'utf8'));
// 게임의 norm()을 그대로 쓴다
const html = fs.readFileSync(DIR + 'index.html', 'utf8');
const norm = (0, eval)(`(${html.match(/function norm\(s\) \{[\s\S]*?\n    \}/)[0]})`);
const T = window.TALK_TOPICS;

T.setup(norm);

let bad = 0, n = 0, loose = 0;
const fail = (...a) => { bad++; console.log('✗', ...a); };
// 1) 모든 질문은 영어로도 한국어로도 자기 대답을 찾아야 한다
for (const f of T.FACTS) for (const q of [f.q, f.qko]) {
  n++;
  const r = T.find(norm(q)), got = r.hit;
  if (got !== f) fail('다른 답:', q, '→', got && got.q);
  // 예시 질문을 외우지 않고 낱말만으로 찾았을 때 (-v로 자세히 보기). 모른다고 하는 것은 괜찮지만 엉뚱한 답은 줄여야 한다
  const l = T.find(norm(q), { strict: true });
  if (l.hit !== f) { loose++; if (process.argv.includes('-v') && (l.hit || !/[가-힣]/.test(q))) console.log(l.hit ? '  낱말만: 다른 답' : '  낱말만: 모름', q, '→', l.hit ? l.hit.q : `(${l.near && l.near.q})`, '|', [...l.found].join(','), '/', l.rest.join(',')); }
}
// 2) 틀린 문법, 짧은 말, 음성 인식 오류 (cases.txt: '아이의 말 => 찾아야 할 질문', 빈칸이면 모른다고 해야 하는 말)
for (const line of fs.readFileSync(path.join(__dirname, 'cases.txt'), 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [say, want] = line.split('=>').map(s => s.trim());
  n++;
  if (want && !T.FACTS.some(f => f.q === want)) { fail('시험 문제가 잘못됨:', line); continue; }
  const r = T.find(norm(say)), got = r.hit ? r.hit.q : '';
  if (got !== want) fail(say, '→', got || '(모름)', '| 기대:', want || '(모름)', '|', [...r.found].join(','), '/', r.rest.join(','));
}
// 3) 퀴즈: 첫 예시 답 가운데 맞는 답이 있어야 하고, 대꾸가 빠지지 않아야 한다
for (const list of Object.values(T.scenes)) for (const q of list) {
  n++;
  if (q.ok && !q.sug.some(([en]) => q.ok.test(norm(en)))) fail('맞는 예시 답이 없음:', q.say);
  if (q.ok && !q.sug.some(([en]) => !q.ok.test(norm(en)))) fail('틀린 예시 답이 없음:', q.say);
  if (q.ans) for (const [en] of q.sug) if (!q.ans.some(([re]) => re.test(norm(en)))) console.log('  (기본 대꾸로 감)', q.say, '←', en);
}
// 4) 일상 대화: 이어지는 질문이 모두 있고, 줄마다 기본 대꾸가 끝에 하나 있어야 한다
const D = window.TALK_DAILY, ids = new Set(Object.keys(D.nodes));
// 게임의 단어 사전(LEX, DICT, findEntity)을 그대로 쓴다
const dict = html.slice(html.indexOf('const LEX = {'), html.indexOf('window.TALK_DAILY.setup(findEntity)'));
D.setup((0, eval)(`(() => { ${dict}; return findEntity; })()`));
const links = [...Object.values(D.nodes).flatMap(q => q.ans.map(a => a.next)), ...[...D.starts, ...D.asks].map(s => s.next), ...Object.values(D.after), ...Object.values(D.feelings), ...Object.values(D.activities)];
for (const id of links) if (id && !ids.has(id)) fail('없는 질문으로 이어짐:', id);
for (const q of Object.values(D.nodes)) {
  n++;
  if (q.ans.filter(a => !a.on).length !== 1 || q.ans.at(-1).on) fail('기본 대꾸(*)가 끝에 하나 있어야 함:', q.id);
  if (q.sug.length < 2) fail('예시 답이 모자람:', q.id);
  for (const a of q.ans) if (!a.say[0] || !a.say[1] || !/[가-힣]/.test(a.say[1])) fail('대꾸나 뜻이 없음:', q.id, a.say[0]);
}
// daily.txt: '질문 이름 :: 아이의 말 => 이어질 질문', '아이의 말 => 이어질 질문'(먼저 꺼낸 말), '? 아이의 질문', '~ 짧은 말'(대꾸가 있어야 함), '! 놀아 줄 사람이 없다는 말'
for (const line of fs.readFileSync(path.join(__dirname, 'daily.txt'), 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  n++;
  if (line[0] === '?') { if (!D.answer(norm(line.slice(1)))) fail('친구가 대답 못 함:', line); continue; }
  if (line[0] === '!') { if (!D.lonely(norm(line.slice(1)))) fail('놀아 줄 사람이 없다는 말을 못 챙김:', line); continue; }
  if (line[0] === '~') { if (!D.chat(norm(line.slice(1))) && !D.small(norm(line.slice(1)))) fail('대꾸가 없음:', line); continue; }
  const [left, want] = line.split('=>').map(s => s.trim()), [id, say] = left.includes('::') ? left.split('::').map(s => s.trim()) : [null, left];
  const r = id ? D.reply(D.nodes[id], norm(say)) : D.start(norm(say)) || {};
  if (id && !r.known) fail('못 알아들음:', line);
  if ((r.next || '-') !== want) fail(line, '→', r.next || '-');
}
// 5) 강이가 바꿔 말하는 대사(swap): 원래 대사가 자료에 그대로 있어야 한다
const all = html + fs.readFileSync(DIR + 'daily-data.js', 'utf8');
const rows = (0, eval)(html.match(/swap: (\[[\s\S]*?\n        \])/)[1]);
for (const [en, ko] of rows) { n++; if (all.split(en).length < 3 || all.split(ko).length < 3) fail('바꿀 대사를 찾을 수 없음:', en); }
console.log(`낱말만으로 자기 답을 못 찾은 예시 질문: ${loose}개`);
console.log(`${n}개 중 ${n - bad}개 통과`);
process.exit(bad ? 1 : 0);
