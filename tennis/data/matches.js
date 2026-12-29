/* 상황별 실제 여자복식 경기 장면(유튜브 삽입 재생). 키는 top10.js의 상황 id.
   영상 전체가 아니라 s초부터 e초까지만 재생함. 파일을 내려받아 자르지 않고 유튜브 삽입 플레이어의 start·end를 씀(저작권·약관).
   id: 유튜브 id, s·e: 시작·끝(초), t: 장면 제목, w: 무엇을 볼지, o: 원본 제목, ch: 채널, lang: 해설·자막 언어, p: 세로, near: 비슷한 경기.
   구간은 1~5초 간격 장면 사진과 자막으로 정함(2026-12-29). 소리와 실제 움직임은 재생해 보지 못함 */
const MATCH = {
  lob: [
    { id: "KefbpFXeD2o", s: 10, e: 24, t: "페굴라의 로브 득점", w: "앞쪽 팀 두 사람이 모두 네트로 들어온 뒤, 머리 위로 로브가 넘어가 뒤로 뛰지만 닿지 못합니다. 로브가 뜨기 직전 두 사람이 어디까지 들어와 있었는지 보세요.",
      o: "Pegula Hits Superb Lob Winner | Australian Open 2023", ch: "Australian Open" },
    { id: "oK-o38JM6_k", s: 14, e: 25, t: "긴 랠리 끝에 나온 셰쑤웨이의 로브", w: "한 명은 앞, 한 명은 뒤에서 주고받다가 끝에 로브가 나옵니다. 로브가 뜰 때 앞 사람과 뒤 사람이 어디 있는지 보세요.",
      o: "Hsieh Su-Wei god lob 【Tennis/Doubles】", ch: "Doubles memo" },
  ],
  ret: [
    { id: "r5A7Vs_7AjI", s: 2, e: 18, t: "가운데로 뛰어나와 끊는 전위", w: "먼 쪽 전위(아오야마)가 가운데로 나와 끊습니다. 실제 속도로 한 번, 느린 화면으로 한 번 나옵니다. 언제 출발하는지 보고, 그 전에 옆이나 위로 보낸다고 생각해 보세요.",
      o: "Shuko Aoyama's volley starts very early 【Tennis/Doubles】", ch: "Doubles memo" },
  ],
  mid: [
    { id: "ZhdeA7kVUv0", s: 44, e: 57, t: "둘이 어디에 서야 할까?", w: "둘이 미루다 놓치는 장면은 아닙니다. 공이 올 수 있는 범위를 칠해 두고 두 사람 자리를 A·B·C로 묻습니다. 답은 나오지 않으니 가운데를 누가 맡을지 파트너와 이야기해 보세요.",
      o: "Straight rally position question 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막", near: 1 },
  ],
  plan: [
    { id: "vAmGGSn4lpk", s: 1, e: 10, t: "전위가 가운데에 서서 시작하는 I 포메이션", w: "작전을 짜는 모습은 나오지 않습니다. 먼 쪽 서브 팀이 전위를 가운데에 세우고 시작합니다. 서브 방향과 전위가 갈 쪽을 미리 약속해야 쓸 수 있는 대형입니다.",
      o: "I Formation vs Double Back 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막", near: 1 },
  ],
  hard: [
    { id: "6Z3SkcUnjdA", s: 20, e: 31, t: "네 명이 가까이 붙은 빠른 주고받기", w: "앞쪽 두 사람이 라켓을 몸 앞에 두고 짧게 막아 내는 것을 보세요.",
      o: "Amazing Point - French Open 2014 Doubles Final", ch: "Tennis History", p: 1 },
    { id: "eIPe3c3X6Og", s: 0, e: 11, t: "고프의 벽 같은 발리", w: "연달아 오는 공을 네트 쪽에서 받아 냅니다. 크게 휘두르지 않고 막는지 보세요.",
      o: "Coco Gauff volley wall | WTA doubles tennis | Indian wells", ch: "Bryan.Tennis", p: 1 },
  ],
  serve: [
    { id: "9tiQzNixx8k", s: 162, e: 190, t: "두 번째 서브 때는 전위가 한두 걸음 물러난다", w: "첫 서브가 안 들어가자 서버의 파트너가 뒤로 물러납니다. 리시버가 앞에서 치니, 반응할 시간을 버는 것입니다.",
      o: "Weak 2nd Serve in Doubles? Defend Like This! | #tennis #tennisplayer", ch: "The Tennis Tribe", lang: "영어 해설" },
    { id: "9tiQzNixx8k", s: 485, e: 514, t: "느려도 깊게 넣으면 공격하기 어렵다", w: "서비스 박스 깊은 곳(노란 칸)에 넣은 서브를 상대가 공격하려다 실수합니다. 빠르기보다 깊이가 먼저라는 설명입니다.",
      o: "Weak 2nd Serve in Doubles? Defend Like This! | #tennis #tennisplayer", ch: "The Tennis Tribe", lang: "영어 해설" },
  ],
  feet: [
    { id: "kEVvoJGKEyA", s: 66, e: 97, t: "물러나며 치는 발밑 공, 어디로 칠까?", w: "발밑 공을 받는 순간을 멈춰 놓고 어디로 칠지 묻습니다. 이어서 가운데와 짧은 대각선, 두 곳을 끝까지 숨긴다는 설명이 나옵니다.",
      o: "下がりながらのハーフボレーって詰んでるの？【テニス/ダブルス】", ch: "Doubles memo", lang: "일본어 자막" },
  ],
  net: [
    { id: "rDu99XjCHxM", s: 48, e: 59, t: "랠리 중에 건너가 끊는 전위", w: "먼 쪽 전위(페레스)가 대각선 랠리 중에 가운데로 건너가 끊습니다. 우리 팀 공이 깊고 상대가 뒤에서 백핸드로 칠 때 출발합니다.",
      o: "3 Easy Rules for Poaching or Crossing During a Rally", ch: "The Tennis Tribe", lang: "영어 해설" },
    { id: "zJzIwtaagBM", s: 24, e: 50, t: "속임 동작 두 번 뒤 발리 (느린 화면)", w: "전위 아오야마가 가는 척을 섞다가 진짜로 출발합니다. 언제 출발하는지 보세요.",
      o: "Shuko Aoyama's volley with two feints 【Tennis/Doubles】", ch: "Doubles memo" },
  ],
  volley: [
    { id: "Ko5Tp7fMcsg", s: 4, e: 17, t: "네트 앞 고프가 끝내는 포인트", w: "고프가 네트를 지키고, 페굴라는 앞으로 나왔다가 다시 뒤에서 받쳐 줍니다. 네트 앞 사람이 마지막 공을 어디로 보내는지 보세요.",
      o: "Net Domination from Jessica Pegula/Coco Gauff! | 2023 US Open", ch: "US Open Tennis Championships" },
    { id: "OKyuHbFYRmA", s: 17, e: 28, t: "앞으로 나와 빈 곳에 발리 (느린 화면)", w: "호즈미가 서브 뒤 앞으로 나와 발리합니다. 상대가 비운 곳을 어떻게 찾는지 보세요.",
      o: "Unimaginable Hozumi's volley course 【Tennis/Doubles】", ch: "Doubles memo" },
  ],
  rally: [
    { id: "zuH6I8iWpc0", s: 54, e: 67, t: "전위의 속임을 로브로 벗어나기", w: "상대 전위가 가는 척을 두 번 합니다. 뒤에 있는 선수는 전위 위로 로브를 띄워 벗어납니다.",
      o: "Tricky/Safety vs Technique/Power 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막" },
    { id: "_JK-WptkhDc", s: 58, e: 69, t: "발밑으로 치고, 기회 공은 가운데로", w: "발리하는 사람의 발밑을 노린 뒤, 쉬운 공이 오면 가운데로 칩니다.",
      o: "A good rally where initiative changes rapidly", ch: "Doubles memo", lang: "일본어 자막" },
  ],
  target: [
    { id: "0qMh8AV0GEk", s: 46, e: 64, t: "세게 친 공이 오히려 손해가 되는 순간", w: "한 사람에게 몰리는 장면은 아닙니다. 공이 너무 빨라 내가 빈 곳을 메울 시간이 없어지는 것을 보여 주고, 짧은 대각선이나 로브가 나았을지 묻습니다.",
      o: "A pattern in which speedy shots backfire 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막", near: 1 },
  ],
  alley: [
    { id: "AT_ruilWnqA", s: 28, e: 45, t: "상대가 가운데로 옮긴 것을 보고 반대로 치기", w: "옆줄로 뚫리는 장면은 아닙니다. 앞 사람이 가운데로 옮긴 것을 보고 짧게 치는 장면입니다. 먼저 움직이면 상대가 보고 칠 곳을 고른다는 점을 보세요.",
      o: "Strycova position question 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막", near: 1 },
  ],
  smash: [
    { id: "TGb4IDPd3xE", s: 37, e: 50, t: "파트너가 스매시할 때 나는 가운데를 막는다", w: "파트너가 뒤에서 스매시하는 동안 네트 앞 사람은 몸을 낮춰 비켜 주고, 곧바로 가운데로 돌아오는 공을 끝냅니다.",
      o: "When Your Doubles Partner has an Overhead... DO THIS", ch: "The Tennis Tribe", lang: "영어 해설" },
    { id: "PSGt176pRxE", s: 0, e: 11, t: "고프 팀이 끝낸 마지막 포인트", w: "네트 앞에 나온 고프 팀(먼 쪽)이 끝냅니다. 멀리서 찍어 스매시 동작은 작게 보입니다. 둘이 네트에 붙어 서는 자리를 보세요.",
      o: "Coco Gauff overhead volley  on deciding point | WTA doubles tennis | Indian wells", ch: "Bryan.Tennis", p: 1, near: 1 },
  ],
  noad: [
    { id: "n7LF_dS-nzk", s: 5, e: 14, t: "40-40, 결정 포인트 하나", w: "점수판에 40-40 \"DECIDING POINT\"가 보입니다. 상대가 처음부터 가로채기를 노려 한 포인트로 게임이 끝납니다.",
      o: "Shvedova's unexpected winner 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막" },
    { id: "Y-rzvETbcMU", s: 51, e: 65, t: "하이라이트 속 결정 포인트", w: "점수판의 \"DECIDING POINT\" 표시를 찾아보세요. 이 포인트가 끝나면 바로 다음 게임으로 넘어갑니다.",
      o: "Gauff and Pegula vs Kenin and Mattek-Sands Doubles Highlights | Indian Wells 2024", ch: "BNP Paribas Open" },
  ],
  twoup: [
    { id: "lRyUW3y-1u4", s: 28, e: 57, t: "상대 둘이 네트에 있을 때 노릴 곳", w: "먼저 가운데로 실수 없이, 그다음 네트에서 더 먼 사람, 그다음 상대 백핸드 발리 쪽입니다. 노릴 곳을 색깔 칸으로 보여 줍니다.",
      o: "2 Opponents Up in Doubles- What's the best target? | #tennis #doubles", ch: "The Tennis Tribe", lang: "영어 해설", p: 1 },
  ],
  twoback: [
    { id: "zuH6I8iWpc0", s: 26, e: 44, t: "둘 다 뒤에 있을 때 노릴 세 곳", w: "노릴 곳 셋을 점으로 찍어 줍니다. 양쪽 짧은 곳과 가운데 깊은 곳입니다. 이어서 치기 어려운 휘는 슬라이스로 안전하게 압박합니다.",
      o: "Tricky/Safety vs Technique/Power 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막" },
    { id: "vAmGGSn4lpk", s: 33, e: 54, t: "투백 팀이 버티는 방법", w: "앞쪽 두 사람이 투백입니다. 빈 곳에 로브를 띄우고, 스매시에 대비해 물러났다가, 짧은 공에 대비해 달려옵니다. 짧은 공을 가장 신경 쓴다는 것을 보세요.",
      o: "I Formation vs Double Back 【Tennis/Doubles】", ch: "Doubles memo", lang: "일본어 자막" },
  ],
  moon: [
    { id: "M9Z7Oyu-dXE", s: 95, e: 130, t: "동호인 경기에서 로브가 이어지는 랠리", w: "프로가 아닌 동호인 여자복식입니다. 로브로 버티는 상대와 어떻게 랠리를 이어 가는지 보세요.",
      o: "Women's Tennis Doubles Strategy - How to Beat the Lob [USTA 8.5 2018]", ch: "Will Boucek", lang: "영어 해설" },
    { id: "M9Z7Oyu-dXE", s: 470, e: 508, t: "이기는 순서 세 단계", w: "화면에 영어로 정리해 줍니다. ① 참고 기다리기 ② 공을 바꿔 약점 찾기 ③ 앞으로 들어가 약점 공격하기.",
      o: "Women's Tennis Doubles Strategy - How to Beat the Lob [USTA 8.5 2018]", ch: "Will Boucek", lang: "영어 해설" },
  ],
};
