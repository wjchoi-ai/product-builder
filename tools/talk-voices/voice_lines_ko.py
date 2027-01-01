"""한국어로 말하는 친구(미미)가 녹음할 문장 목록을 만든다 → tools/talk-voices/lines_ko.json

1) 게임 코드에 [영어, 한국어] 짝으로 적은 말과 질문의 ko를 acorn으로 모은다 (예시 답 sug와 다른 친구들의 대사는 뺀다)
2) 페이지의 window.voiceLinesKo()로 자료(topics, daily, mimi.js)와 틀에서 나오는 말을 받는다
문장은 게임의 TALK_KO.sentences()로 나누므로 해시가 게임과 같다

실행: python3 -m http.server 8000 을 켜 두고  python3 tools/talk-voices/voice_lines_ko.py   (준비는 voice_lines.py와 같다)
"""
import json
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8000/games/talk/'

COLLECT = r"""
() => {
  const ast = acorn.parse(window.gameCode, { ecmaVersion: 'latest' }), out = new Set(window.voiceLinesKo());
  // 틀(`${x}! 정말 귀여워!`)은 끼워 넣는 자리를 {}로 두어, 그 자리가 없는 문장만 남긴다
  const text = n => !n ? null : n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateLiteral' ? n.quasis.map(q => q.value.cooked).join('{}') : null;
  const SKIP = new Set(['FRIENDS', 'QUIZ', 'LEX', 'DICT', 'KO_FIX', 'NAME', 'EAR_LABEL', 'ASK_SKIP', 'JOSA']);
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    if (n.type === 'VariableDeclarator' && SKIP.has(n.id.name)) return;
    if (n.type === 'Property') {
      const key = n.key.name || n.key.value;
      if (['sug', 'jokes', 'toots', 'tootBack', 'korean'].includes(key)) return;      // 미미는 mimi.js의 것을 쓴다
      if (key === 'ko' && text(n.value)) out.add(text(n.value));
    }
    if (n.type === 'ConditionalExpression' && n.test.type === 'CallExpression' && n.test.callee.name === 'isKo' && /[가-힣].*[.!?]$/.test(text(n.consequent) || '')) out.add(text(n.consequent));
    if (n.type === 'ArrayExpression' && n.elements.length === 2 && text(n.elements[0]) !== null && /[가-힣]/.test(text(n.elements[1]) || '')) out.add(text(n.elements[1]));
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k]);
  })(ast);
  const fix = s => { for (const [a, b] of TALK_MIMI.fix) s = s.replace(a, b); return s; };
  const lines = new Set();
  for (const s of out) for (const part of fix(s).split('💨')) for (const t of TALK_KO.sentences(part)) if (!/[{}]/.test(t) && /[가-힣0-9]/.test(t)) lines.add(t);
  return [...lines].sort();
}
"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    page = b.new_page()
    page.goto(URL)
    page.evaluate("window.gameCode = [...document.scripts].map(s => s.textContent).join('\\n')")
    page.add_script_tag(path=str(HERE / 'node_modules/acorn/dist/acorn.js'))
    lines = page.evaluate(COLLECT)
    b.close()

(HERE / 'lines_ko.json').write_text(json.dumps({'mimi': lines}, ensure_ascii=False, indent=1))
print(f"미미 {len(lines)}개, 글자 {sum(map(len, lines))} → {HERE / 'lines_ko.json'}")
