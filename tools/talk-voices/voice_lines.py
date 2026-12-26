"""games/talk에서 녹음할 문장 목록을 만든다 → tools/talk-voices/lines.json

1) 게임 페이지의 <script>를 acorn으로 읽어서 코드에 쓴 모든 영어 문자열을 문장으로 나눠 모은다
   ('{X}!'처럼 틀 글자가 들어간 문장은 뺀다)
2) 페이지의 window.voiceLines()로 틀에서 만들어지는 말(단어 사전, 숫자 등)과 아이가 읽을 예시 답을 받는다

준비: cd tools/talk-voices && npm install   (acorn)
실행: python3 -m http.server 8000 을 켜 두고  python3 tools/talk-voices/voice_lines.py
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8000/games/talk/'

COLLECT = r"""
() => {
  // 게임과 똑같이 문장을 나눈다 (speak의 cleanText, sentences)
  const cleanText = s => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...')
    .replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
  const split = s => cleanText(s).split(/(?<=[.!?])\s+/).filter(Boolean);
  const code = window.gameCode;
  const ast = acorn.parse(code, { ecmaVersion: 'latest' });
  // FRIENDS 안에 적은 말은 그 친구만 하므로 친구별로 모은다
  const strings = [];   // [말, 친구 이름(모두 쓰는 말은 null)]
  (function walk(n, who) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(x => walk(x, who));
    if (n.type === 'VariableDeclarator' && n.id.name === 'FRIENDS') return n.init.properties.forEach(p => walk(p.value, p.key.name || p.key.value));
    if (n.type === 'Literal' && typeof n.value === 'string') strings.push([n.value, who]);
    if (n.type === 'TemplateLiteral') n.quasis.forEach(q => strings.push([q.value.cooked + (q.tail ? '' : '\u0000'), who]));
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') walk(n[k], who);
  })(ast, null);
  const out = new Set(), own = {};
  for (const [s, who] of strings) {
    if (/[가-힣<>=\\|^$]/.test(s) || !/[a-z]/i.test(s)) continue;          // 한글, HTML, 정규식 조각은 뺀다
    if (!/^[A-Z"'0-9{]/.test(s.trim())) continue;                            // 대문자로 시작하는 말만
    if (!/[.!?]$/.test(s.trim()) && !/[.!?]\s/.test(s)) continue;           // 문장 부호가 있는 말만
    for (const t of split(s)) {
      if (/[{}\u0000]/.test(t) || !/[.!?]$/.test(t) || !/[a-z]/i.test(t)) continue;  // 틀 글자가 남은 문장은 뺀다
      (who ? own[who] ||= new Set() : out).add(t);
    }
  }
  const v = window.voiceLines();
  const friend = new Set([...out, ...v.friend.flatMap(split)]);
  const kid = new Set(v.kid.flatMap(split));
  const only = Object.fromEntries(Object.entries(own).map(([k, v]) => [k, [...v].filter(t => !friend.has(t)).sort()]));
  return { friend: [...friend].sort(), own: only, kid: [...kid].sort() };
}
"""

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page()
    page.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:undefined});")
    page.goto(URL)
    page.evaluate("window.gameCode = [...document.scripts].map(s => s.textContent).join('\\n')")   # acorn을 넣기 전에 읽는다
    page.add_script_tag(path=str(HERE / 'node_modules/acorn/dist/acorn.js'))
    lines = page.evaluate(COLLECT)
    b.close()

(HERE / 'lines.json').write_text(json.dumps(lines, ensure_ascii=False, indent=1))
print(f"모든 친구 {len(lines['friend'])}개, 친구별 { {k: len(v) for k, v in lines['own'].items()} }, 아이 문장 {len(lines['kid'])}개 → {HERE / 'lines.json'}")
