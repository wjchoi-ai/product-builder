// 한국어로 대화하는 친구(미미)를 위한 해석기
//
// 대화 규칙(index.html, topics.js, daily.js)은 영어 낱말로 판단하고, 모든 대사에는 한국어 뜻이 붙어 있다
// 그래서 아이의 한국어를 규칙이 아는 쉬운 영어로 바꿔 넣고(toEnglish, toQuestion), 대답은 한국어 쪽을 말한다
//   "엄마랑 동물원 갔어" → "i went to zoo with my mom",  "너는 뭐 좋아해?" → "what do you like"
// 뜻만 맞으면 되므로 매끄러운 영어가 아니어도 된다. 고친 뒤에는 node tools/talk-check/korean.js를 돌린다
window.TALK_KO = (() => {
  // ── 낱말 ── '영어|한국어|다른 말'. 긴 말부터 찾는다. 한 글자 낱말은 조사가 붙은 꼴일 때만 알아듣는다
  const rows = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => x.split('|').map(y => y.trim()));
  const PEOPLE = rows(`mom|엄마|어머니|엄만, dad|아빠|아버지|아빤, grandma|할머니|할미, grandpa|할아버지|할비, little brother|남동생, little sister|여동생, baby brother|동생,
    big brother|오빠|형아|형, big sister|언니|누나, friend|친구|단짝, teacher|선생님|쌤, family|가족|식구|부모님, cousin|사촌, aunt|이모|고모|숙모, uncle|삼촌|이모부|고모부, baby|아기|애기, twin|쌍둥이,
    everyone|모두|다 같이, brother|형제, people|사람들|사람`);
  const NOUNS = rows(`kindergarten|유치원|어린이집, school|학교, academy|학원, homework|숙제, class|수업|교실, home|집에서|집에|집, living room|거실, kitchen|부엌|주방, bathroom|화장실|욕실, bedroom|침실, room|방에서|내 방|방, fridge|냉장고,
    playground|놀이터|운동장, amusement park|놀이공원, water park|워터파크|물놀이장, park|공원, zoo|동물원, aquarium|수족관|아쿠아리움, mart|마트|편의점, store|가게|문구점, mall|백화점|쇼핑몰, market|시장, beach|바닷가|해수욕장|바다, mountain|산에|산, pool|수영장,
    hospital|병원, dentist|치과, doctor|의사 선생님, needle shot|주사, library|도서관, museum|박물관|미술관, movie theater|영화관|극장, camping|캠핑, trip|여행, picnic|소풍, restaurant|식당|레스토랑, farm|농장, outside|바깥|밖에서|밖에|밖, inside|안에서, garden|꽃밭|정원, river|강가, forest|숲, city|도시, countryside|시골, seoul|서울, busan|부산,
    toy|장난감, robot|로봇|로보트, teddy bear|곰 인형|곰인형, doll|인형, blocks|블록|블럭, lego|레고, slime|슬라임, clay|찰흙|점토|클레이, origami|종이접기|종이 접기, paper|종이|색종이, puzzle|퍼즐, crayon|크레파스|크레용|색연필, pencil|연필, eraser|지우개, notebook|공책, bag|가방, desk|책상, chair|의자, book|책, story|이야기책|동화책|동화|이야기, letter|편지, card|카드, present|선물, birthday cake|생일 케이크, balloon|풍선, party|파티, candle|촛불,
    soccer|축구공, ball|공놀이|공, slide|미끄럼틀|미끄럼, swing|그네, seesaw|시소, trampoline|방방|트램펄린|트램폴린|트램플린, sand|모래놀이|모래, scooter|킥보드|씽씽이, bike|자전거, sled|썰매, hide and seek|숨바꼭질|숨박꼭질, tag|술래잡기|잡기 놀이|얼음땡, play house|소꿉놀이|역할 놀이|역할놀이, video game|컴퓨터 게임|비디오 게임, games|게임,
    fire truck|소방차, police car|경찰차, ambulance|구급차, excavator|굴착기|굴삭기|포클레인|포크레인, crane|크레인|기중기, truck|트럭|덤프트럭, airplane|비행기, helicopter|헬리콥터|헬기, rocket|로켓, ship|큰 배, subway|지하철|전철, train|기차, ktx|케이티엑스, bus|버스, taxi|택시, car|자동차|차로|차,
    tv|tv|텔레비전|티브이|티비|테레비, youtube|유튜브|유투브, cartoon|만화 영화|만화영화|만화|애니메이션, movie|영화, song|노래, music|음악, dance|춤, piano|피아노, phone|핸드폰|휴대폰|스마트폰|전화기, computer|컴퓨터, picture|그림, drawing|그리기, pororo|뽀로로, tayo|타요, pinkfong|핑크퐁|아기 상어, elsa|엘사, anna|안나, superman|슈퍼맨, spiderman|스파이더맨, batman|배트맨, iron man|아이언맨, pokemon|포켓몬, princess|공주, prince|왕자, queen|여왕, fairy|요정, hero|영웅|히어로, magic|마법|마술,
    breakfast|아침밥|아침 식사, lunch|점심밥|점심, dinner|저녁밥|저녁, morning|아침, snack|간식|과자, rice|쌀밥|밥, soup|미역국|국물|국, noodle|국수|칼국수, seaweed|김이랑|김, egg|계란|달걀|계란말이, meat|고기, fish|생선, vegetables|야채|채소, fruit|과일, jelly|젤리, candy|사탕, cookie|쿠키, water|물, milk|우유, juice|주스|쥬스, salt|소금, sugar|설탕, omelette rice|오므라이스|오무라이스, curry|카레, pizza|피자, ice cream|아이스크림|아이스크립, chicken|치킨|통닭, sushi|초밥, yogurt|요구르트|요거트, food|음식|먹을 것, ramen|라면, pork cutlet|돈가스|돈까스|돈카츠, dumplings|만두, kimbap|김밥|꼬마김밥, rice cake|떡, tteokbokki|떡볶이|떡뽀끼,
    bed|침대|이층 침대, blanket|이불|담요, pillow|베개|배게, closet|옷장, window|창문, door|현관문|문, light|전등|전깃불, sofa|소파|쇼파, table|식탁|탁자, pajamas|잠옷|파자마, clothes|옷, shoes|신발|운동화|구두, hat|모자, socks|양말, gloves|장갑, scarf|목도리, coat|외투|코트|패딩|잠바|점퍼, dress|치마|원피스|드레스, pants|바지, shirt|티셔츠|셔츠, umbrella|우산, raincoat|우비|비옷, rain boots|장화, velcro|찍찍이, laces|신발 끈|신발끈, stripes|줄무늬, dots|물방울무늬|땡땡이, heart|하트, helmet|안전모|헬멧, bracelet|팔찌,
    hand|손, face|얼굴|세수, teeth brush|양치|이를 닦|이 닦|치카치카, teeth|이빨, hair|머리카락, head|머리, tummy|배탈|뱃속, leg|다리, arm|팔, foot|발, knee|무릎, finger|손가락, ear|귀, eye|눈이 아, nose|코, fever|열이 나|열나, cough|기침, cold|감기, bath|목욕, shower|샤워,
    building|건물|빌딩, skyscraper|고층 건물|초고층|마천루, burj khalifa|부르즈 할리파|부르즈 칼리파|버즈 칼리파, lotte world tower|롯데 타워|롯데월드타워|롯데타워, tower|타워|탑, apartment|아파트, house|주택|단독 주택, love|사랑, jokes|농담|웃긴 이야기, scary stories|무서운 이야기|귀신 이야기, rocks|바위|돌멩이, walk|걷기|걸어서, land|땅이, electric cars|전기차|전기 자동차, water bottle|물통, villa|빌라, castle|성을|성이|성, bridge|다리 놓, elevator|엘리베이터|엘레베이터|승강기|엘베, escalator|에스컬레이터, stairs|계단, floor|층, foundation|기초|기초 공사, roof|지붕|옥상, basement|지하실|지하, ground|땅, neighbor|이웃|옆집|윗집|아랫집, glass|유리, stone|돌, concrete|콘크리트|시멘트,
    earth|지구, global warming|온난화, north pole|북극, south pole|남극, ice|얼음|빙하, carbon dioxide|이산화탄소|탄소, factory|공장, smoke|연기|매연, trash|쓰레기, recycle|재활용|분리수거, recycling bin|재활용 통|분리수거함, plastic|플라스틱|비닐, bottle|페트병|병, electricity|전기, sun|햇빛|태양|해님|해가, solar|태양광, wind|바람, energy|에너지, tree|나무, plant|식물|씨앗, flower|꽃|튤립|장미, nature|자연,
    star|별, moon|달님|달에|달나라|달, space|우주, mars|화성, sky|하늘, cloud|구름, rainbow|무지개, thunder|천둥|번개, storm|태풍|폭풍, snowman|눈사람, snowball|눈싸움|눈송이, monster|괴물, ghost|귀신|유령|도깨비, nightmare|악몽, secret|비밀, bug|벌레, dinosaur|공룡, t rex|티라노사우루스|티라노, elephant|코끼리, polar bear|북극곰, bear|곰, rabbit|토끼, dog|강아지|개가|개, cat|고양이|야옹이, puppy|멍멍이, hamster|햄스터, bird|새가|새, duck|오리, shark|상어, giraffe|기린, spider|거미, pet|반려동물|애완동물, animal|동물,
    fan|선풍기, air conditioner|에어컨, shade|그늘, bubbles|비눗방울|거품, paint|물감, tape|테이프, spoon|숟가락, dishes|설거지|그릇, laundry|빨래, kiss|뽀뽀, tori|토리, tohee|토희, gangi|강이,
    red|빨강|빨간|빨개, blue|파랑|파란|파래, yellow|노랑|노란|노래서, green|초록|연두, pink|분홍|핑크, purple|보라, orange|주황, black|검정|까만|까망, white|하양|하얀|흰색, brown|갈색|밤색, sky blue|하늘색, gold|금색|황금색, silver|은색,
    invisible|투명 인간|투명인간|투명해, teleport|순간 이동|순간이동, time travel|시간 여행|타임머신, read minds|마음 읽, strong|힘센|힘이 세|힘 세, math|수학, science|과학, art|미술, music|음악 시간, english|영어, korean|국어|한국말|한국어, p e|체육, recess|쉬는 시간,
    spring|봄, summer|여름, fall|가을, winter|겨울, christmas|크리스마스|성탄절, halloween|핼러윈|할로윈, chuseok|추석, lunar new year|설날, children's day|어린이날, birthday|생일, vacation|방학|휴가,
    scientist|과학자, doctor|의사, firefighter|소방관, police officer|경찰관|경찰, singer|가수, chef|요리사, pilot|조종사, soccer player|축구 선수|축구선수, youtuber|유튜버, architect|건축가, astronaut|우주 비행사|우주비행사, artist|화가`);

  // ── 하는 일 ── [한국어 어간, 영어(한 일), 영어(안 한 일)]
  const VERBS = [
    [/놀이했|놀았|놀거|놀 거|놀래|놀고|놀아|놀자|노는|놀기|놀면|놀/, 'played', 'play'], [/갔|다녀왔|다녀와|가 봤|가봤/, 'went to', 'go to'], [/왔어|왔는데/, 'came', 'come'], [/갈 거|갈거|갈래|가고 싶|가자|가요|간다|(?<![가-힣])가(?=[ 야서]|$)|(?<![가-힣])가기/, 'go to', 'go to'],
    [/먹었|먹고 싶|먹을|먹어|먹는|먹고|먹기|먹자/, 'ate', 'eat'], [/마셨|마셔|마시|마실/, 'drank', 'drink'], [/요리|구웠|끓여|볶아/, 'cook', 'cook'], [/잤|자고 |잘 거|낮잠|자기(?! 전)|(?<![가-힣])자(?=[ 요]|$)|잠들/, 'slept', 'sleep'], [/일어났|일어나|깼/, 'woke up', 'wake up'], [/깨워|깨우/, 'wakes me up', 'wake me up'],
    [/읽/, 'read', 'read'], [/그렸|그려|그리기|그린|그릴|그리고 싶|그리는/, 'drew', 'draw'], [/썼|쓰기|쓸 거|글씨/, 'wrote', 'write'], [/만들|쌓|지었|지을|짓/, 'made', 'make'], [/접었|접어|접기/, 'made folded', 'fold'], [/봤|볼 거|볼래|보고 (?!싶)|보는 거|보기|(?<![가-힣])봐(?=[ 요]|$)|보여/, 'watched', 'see'], [/(?<!만)들었|들려|듣/, 'heard', 'hear listen'],
    [/불렀|부르|불러/, 'sang', 'sing'], [/춤췄|춤춰|추기|췄/, 'danced', 'dance'], [/달렸|달리|달릴|뛰었|뛰어|뛰기|뛰는|뛸/, 'ran', 'run'], [/수영/, 'swim', 'swim'], [/헤엄/, 'swim', 'swim'], [/점프/, 'jump', 'jump'], [/올라가|올라갔|타고 올라/, 'go up climb', 'go up'], [/날고|날아|날 수|날기|날래/, 'fly', 'fly'], [/탔|탈래|타고|타는|탈 거|타기|(?<![가-힣])타(?=[ 요]|$)/, 'rode', 'ride'], [/걸어|걸었|산책/, 'walked', 'walk'], [/숨었|숨어|숨기/, 'hide', 'hide'], [/팠|파기|(?<![가-힣])파고/, 'dig', 'dig'],
    [/씻|세수|닦/, 'wash clean', 'wash'], [/치웠|치우|정리|청소/, 'clean tidy', 'clean'], [/도와|도왔|도울/, 'help', 'help'], [/안아|안고|껴안|포옹/, 'hug', 'hug'], [/공부|배웠|배워/, 'studied learned', 'learn'], [/쉬었|쉬고|쉬어|쉴/, 'rest', 'rest'], [/샀|사고 싶|살 거야|사 줬|사줬/, 'bought', 'buy'], [/받았|받고 싶|생겼/, 'got', 'get'], [/줬|줄 거|주고|나눠/, 'gave', 'share'], [/던졌|던지|던져/, 'throw', 'throw'], [/이겼|이기|이겨/, 'won', 'win'], [/졌어|잃어버렸|없어졌/, 'lost', 'lose'],
    [/부쉈|부서|고장|망가|깨졌/, 'broke', 'break'], [/뺏|빼앗/, 'took', 'take'], [/싸웠|싸워/, 'fought', 'fight'], [/소리 질|소리쳤|혼났|혼냈|야단/, 'yelled scolded', 'yell'], [/울었|울어|우는/, 'cried', 'cry'], [/웃었|웃어|웃겨/, 'laughed', 'laugh'], [/말했|말해|이야기해|얘기해|말하/, 'talk', 'talk'], [/기다/, 'wait', 'wait'], [/심었|심어|심을/, 'plant', 'plant'], [/녹아|녹았|녹으|녹는/, 'melt', 'melt'], [/꺼요|끄기|끄면|끌|(?<![가-힣])꺼/, 'turn off light off', 'turn off'], [/흔들|흔들려/, 'shake loose', 'shake'], [/멈춰|멈추|서 있/, 'stop', 'stop'], [/숨 쉬|심호흡/, 'breathe', 'breathe'], [/가져와|가져올/, 'bring', 'bring'], [/키워|키우/, 'have', 'have'], [/사라져|사라지|없어져/, 'disappear', 'disappear'], [/입었|입어|입고|입을/, 'wear', 'wear'], [/찾았|찾을|찾아/, 'found', 'find'], [/태워|태우/, 'burn', 'burn'],
  ];
  // ── 어떤지 ──
  const WORDS = [
    [/재밌|재미있|잼있|신기/, 'fun'], [/맛있|맛나/, 'yummy'], [/맛없/, 'yucky'], [/재미없|지루/, 'boring'], [/귀여|귀엽/, 'cute'], [/예쁘|예뻐|이쁘|이뻐/, 'pretty'], [/멋있|멋지|멋져|최고/, 'cool'], [/웃기|웃겨/, 'funny'], [/착해|착한|친절/, 'nice kind'], [/똑같|같아(?= |$)/, 'same'], [/달라|다르/, 'different'],
    [/제일 높|가장 높/, 'highest'], [/높/, 'high tall'], [/낮은|낮아|아래/, 'low'], [/길어|긴 |길고/, 'long'], [/짧/, 'short'], [/커다란|커다랗|거대|엄청 커|엄청 큰/, 'big huge'], [/(?<![가-힣])(큰|커|크)(?=[ 고서요다]|$)|더 큰|더 커/, 'big bigger'], [/작은|작아|쪼그만|조그만/, 'small little'], [/빨라|빠르|빠른|빨리/, 'fast'], [/느려|느리|느린|천천히/, 'slow slowly'], [/어두|깜깜|캄캄/, 'dark'], [/시끄러|시끄럽|큰 소리|쿵쿵/, 'loud'], [/조용/, 'quiet'], [/매워|매웠|매운|맵/, 'spicy'], [/달콤|달아|달달|단 거|단 간식/, 'sweet'], [/짜(?= |$)|짭짤|짠 /, 'salty'], [/딱딱|단단|튼튼/, 'hard strong'], [/부드러|보들|폭신/, 'soft'], [/어려/, 'hard'], [/쉬워|쉬운/, 'easy'], [/더러|지저분|어질/, 'messy dirty'], [/깨끗/, 'clean'], [/젖었|젖어|젖/, 'wet'], [/차가|시원/, 'cold cool'], [/뜨거/, 'hot'], [/위험/, 'dangerous'], [/비어|텅/, 'empty'], [/맨 위|꼭대기/, 'top'], [/맨 아래|일층|바닥/, 'bottom first'], [/위로|위에/, 'up'], [/멀어|멀리|먼 /, 'far'],
    [/(?<![가-힣])불(?=을| 끄| 꺼| 켜)/, 'light'], [/매일|맨날|날마다/, 'every day'], [/항상|언제나|(?<!오)늘/, 'always'], [/가끔|어떨 때|때때로/, 'sometimes'], [/혼자|스스로/, 'alone by myself'], [/아직/, 'not yet'], [/나중에|이따가/, 'later'], [/지금/, 'now'], [/늦게|늦잠|늦/, 'late'], [/일찍/, 'early'], [/많이|많아|많은|엄청|잔뜩/, 'a lot many'], [/조금|쪼금|쪼끔|조끔|쪼꼼|좀/, 'a little'], [/둘 다|둘다|두 개 다/, 'both'], [/아무도/, 'nobody'], [/아무것도|그냥/, 'nothing'], [/전부|모두 다|(?<![가-힣])다(?= )/, 'all'], [/새로|새 (?=[가-힣])/, 'new'], [/또 |다시/, 'again'], [/밤에|(?<![가-힣])밤(?= |$)/, 'night'], [/오늘/, 'today'], [/내일/, 'tomorrow'], [/여기/, 'here'], [/저기/, 'there'], [/너랑|미미랑|너하고|(?<![가-힣])너(?=야| |$)|(?<![가-힣])미미(?! ?(?:너|는 ))/, 'you'], [/내가|나는|(?<![가-힣])나(?=[야요 ]|$)/, ''], [/알람/, 'alarm clock'],
  ];
  // ── 기분과 몸 ── [어간, 'i am ...'에 들어갈 영어]
  const STATE = [[/배고|배가 고/, 'hungry'], [/목말|목이 말/, 'thirsty'], [/배불|배가 불/, 'full'], [/졸려|졸리|졸린|잠 와|잠이 와/, 'sleepy'], [/피곤|힘들|지쳤/, 'tired'], [/슬퍼|슬프|슬펐|속상|우울|울고 싶/, 'sad'], [/화나|화났|화가|짜증|열받/, 'angry'], [/무서|무섭|겁나/, 'scared'], [/떨려|떨렸|긴장/, 'nervous'], [/걱정/, 'worried'], [/부끄|쑥스/, 'shy'],
    [/신나|신났|신난|두근|설레/, 'excited'], [/행복|기뻐|기뻤|기쁘/, 'happy'], [/기분 ?(?:이 )?(?:너무 |정말 |진짜 |아주 |되게 )?좋|아주 좋|너무 좋(?!아해)/, 'great'], [/기분 ?(?:이 )?(?:너무 |정말 |진짜 |좀 )?(?:안 좋|나빠|나쁘|별로)/, 'sad bad'], [/심심/, 'bored'], [/외로|외롭/, 'lonely'], [/추워|추웠|춥/, 'cold'], [/더워|더웠|덥/, 'hot']];
  const BODY = { 머리: 'head', 배: 'tummy', 목: 'throat', 이빨: 'tooth', 이: 'tooth', 다리: 'leg', 팔: 'arm', 발: 'foot', 손: 'hand', 무릎: 'knee', 귀: 'ear', 눈: 'eye', 손가락: 'finger', 코: 'nose' };

  // ── 통째로 정해진 말 ── 위에서부터 먼저 맞는 것을 쓴다
  const SAY = [
    [/^(?:난 |나는 |그냥 )?둘 ?다(?= |$)|두 개 다/, 'both'], [/계속 (?:이야기|얘기|말|하)/, 'keep talking'], [/^이야기해$|수다/, 'i talk'], [/^웃겨(?:서|요)?$|^(?:걔|친구)(?:는|가) ?웃겨$/, 'that is funny'], [/그저 ?그|그냥 ?그래/, 'so so'], [/외동|나 ?혼자(?:야|뿐)|형제(?:가|는)? 없|동생(?:이|은|도)? 없/, 'no only child'], [/^(?:그냥 )?딱 좋/, 'just right'],
    [/^나(?:야|지|요)?$|^내가(?: 더)?$/, 'me'], [/^(?:기분 )?좋아$/, 'yes good'], [/^전부(?: 다)?$|^다 좋/, 'everything all'], [/꼭 안아/, 'a big hug'], [/집에(?:서)? ?(?:만 |그냥 )?있/, 'i stayed home'], [/상(?:을)? ?차/, 'i set the table'], [/^(?:음+ ?)?눈$/, 'snow eyes'], [/^비$/, 'rain'], [/^배$/, 'boat'], [/음매/, 'moo'], [/어흥|으르렁/, 'roar'], [/멍멍/, 'woof'], [/야옹/, 'meow'],
    [/^(?:안녕|안녕하세요|하이|헬로|반가워|안녕 (?:미미|미미야))$/, 'hi'], [/^(?:또 안녕|좋은 아침|굿모닝)$/, 'good morning'], [/만나서 반가|반가워/, 'nice to meet you'],
    [/잘 ?가$|잘 있어|빠이|바이|다음에 (?:봐|보자|또|만나)|나중에 (?:봐|보자|또 (?:봐|보자|만나))|내일 (?:봐|보자|또)|이제 (?:갈게|가야|끝|그만)|그만 ?(?:할래|하자|할게|말할래)|끝낼래|안녕히|자러 갈/, 'bye'],
    [/^(?:뭐|뭐라고|응\?|어\?|다시|한 번 더|한번 더|또)$|뭐라고|다시 (?:말해|한 ?번|얘기)|한 ?번 (?:만 )?더 말|못 들었|안 들려|무슨 (?:말|뜻|소리)(?:이야|인지|야)/, 'what did you say'],
    [/^(?:음+ |글쎄 ?|그냥 |아직 |나도 |난 |나는 )?(?:잘 )?(?:몰라|모르겠|모름|모르지|글쎄|생각 안 나|까먹|기억 안)/, 'i do not know'],
    [/고마워|고맙|감사/, 'thank you'], [/^(?:미안|미안해|죄송|잘못했)/, 'i am sorry'], [/메리 크리스마스/, 'merry christmas'], [/새해 복/, 'happy new year'], [/생일 축하/, 'happy birthday'],
    [/바보|멍청|못생|꺼져|저리 가|너 싫|미미 싫|미워/, 'you are stupid'],
    [/(?:너(?!무|희)|미미).*(?:귀여|귀엽|예뻐|예쁘|이뻐|착해|똑똑|멋있|멋져|최고|재밌|재미있|웃기)|^(?:정말 |진짜 |너무 )?(?:귀여워|귀엽다|착하다|똑똑하다)$/, 'you are cute'], [/(?:너(?!무|희)|미미|네|니).*(?:귀|코|눈|목소리|털|꼬리|이름).*(?:예뻐|예쁘|귀여|길|크|좋)/, 'i like your voice'],
    [/(?:너(?!무|희)|미미).*(?:사랑해)|^사랑해/, 'i love you'], [/(?:너(?!무|희)|미미)(?:가|를|를 |랑|랑 말하는 거|랑 노는 거)? ?(?:정말 |진짜 |너무 |제일 |많이 )?(?:좋아|좋다)/, 'i like you'], [/^(?:너(?!무|희)|미미) ?때문|네가 있어서|너랑 있어서/, 'because of you'],
    [/(?:너(?!무|희)|미미).*보고 싶|^보고 싶었/, 'i miss you'], [/나 (?:왔어|왔다|돌아왔)/, 'i am back'], [/잠깐|잠시|기다려/, 'wait a minute'], [/내 차례|나 질문|물어볼 거|물어봐도|질문 있/, 'i have a question'], [/네가 물어|너가 물어|니가 물어|미미가 물어|물어봐 줘/, 'you ask me'],
    [/^(?:진짜|정말|진짜야|정말이야|레알)$/, 'really'], [/^(?:나도|나두|저도|나도 그래|나도 나도)$/, 'me too'], [/^(?:우와|와|대박|헐|짱|멋지다|좋겠다|잘했어|야호)$/, 'wow'], [/^(?:하하|히히|헤헤|호호|크크|ㅋ+|ㅎ+|하하하|너무 웃겨)$/, 'haha'], [/^(?:알아|나 알아|그거 알아|알고 있어|알겠어|아하)$/, 'i know'], [/^(?:아마|아마도|그럴걸|그런가)$/, 'maybe'], [/^(?:가끔|어떨 때는)$/, 'sometimes'],
    [/이거 봐|나 좀 봐|나 봐|봐 ?봐$/, 'look at me'], [/^(?:이리 와|일루 와|빨리 와)/, 'come here'], [/너무 어려워|^어려워|말 못 하겠/, 'it is hard'], [/(?:이야기|말|얘기)(?:하기)? ?(?:안 할래|안 해|싫|하기 싫)|^(?:안 할래|하기 싫어|그만)$/, 'i do not want to talk'],
    [/(?:놀|게임|놀이) ?(?:이 )?(?:하자|할래|해 줘|해줘)|같이 놀|(?<![안못] ?)놀아 ?줘|^놀자/, 'let us play a game'], [/(?:내|우리) (?:친구|단짝)(?:야|이야|하자)|친구 하자|친구하자/, 'you are my best friend'],
    [/(?:잘|푹) ?자$|잘 자|굿나잇/, 'good night'], [/^(?:없어|아무것도|아무것도 없어|아무것도 안 했어)$/, 'nothing'], [/^(?:그게 다야|끝이야|다 했어|다 말했어)$/, 'that is all'],
    // 마음이 쓰이는 말과 그날 있었던 일
    [/(엄마|아빠|형|오빠|누나|언니|동생|친구)(?:들)?(?:이|가|는|은|도)? ?(?:나랑 |나하고 )?(?:안 놀아|못 놀아|놀아 ?주지|바빠서)/, m => `my ${who(m[1])} can not play with me`], [/놀 사람(?:이)? 없|아무도 (?:나랑 )?안 놀|아무도 없/, 'nobody plays with me'], [/친구(?:가|는)? ?(?:한 명도 |하나도 )?없/, 'i do not have friends'], [/(?:친구(?:를|가)?.*(?:사귀|사겼|생겼))|새 친구|새로운 친구/, 'i made a new friend'],
    [/(?:무서운|나쁜|이상한) 꿈|악몽/, 'i had a scary dream nightmare'], [/꿈(?:을|에서)? ?꿨|꿈에/, 'i had a dream'], [/잠(?:이)? ?안 ?와|못 ?자겠|못 잤/, 'i can not sleep'], [/(?:이빨|이|앞니)(?:가|이|는|도)? ?(?:막 |자꾸 )?(?:흔들|빠졌|빠질|뺐)/, 'i have a loose tooth'],
    [/(머리|배|목|이빨|이|다리|팔|발|손가락|손|무릎|귀|눈|코)(?:이|가|도)? ?(?:너무 |좀 |조금 |많이 |자꾸 )?아[파프팠픈](?!트)/, m => `my ${BODY[m[1]]} hurts`], [/감기|기침|콧물|열이? ?(?:나|났)/, 'i have a cold cough fever'], [/^(?!.*(?:안|엄마|아빠|할머니|할아버지|동생).*).*아[파프팠픈](?!트)/, 'i am sick'], [/넘어졌|넘어져|다쳤|다쳐|부딪/, 'i fell and got hurt'],
    [/(?:오늘|내일|나|내).*생일(?:이야|이다|인데|이었|이에요|이라|$)/, 'today is my birthday'], [/집에 (?:갈래|가고 싶)/, 'i want to go home'], [/(엄마|아빠|할머니|할아버지)(?:가|이)? ?(?:너무 |정말 )?보고 싶/, m => `i miss my ${who(m[1])}`],
    [/(?:형|오빠|누나|언니|동생)(?:이랑|랑|하고)? ?싸/, 'i fought with my brother'], [/싸웠|싸워/, 'i fought with my friend'], [/가위 ?바위 ?보/, 'rock paper scissors'], [/무궁화 꽃/, 'red light green light'],
    [/^(?!.*(?:계절|봄|여름|가을|겨울|좋아)).*(?:비|빗물)(?:가|도)? ?(?:많이 |막 )?(?:와|왔|오|내려|내렸)/, 'it is raining rainy'], [/^(?!.*(?:계절|봄|여름|가을|겨울|좋아)).*눈(?:이|도)? ?(?:많이 |펑펑 |막 )?(?:와|왔|오(?!늘)|내려|내렸)/, 'it is snowing snowy'], [/맑|화창|햇빛|해가 떴|해 떴/, 'it is sunny'], [/흐려|흐리|흐림|구름이 많/, 'it is cloudy'], [/바람(?:이)? ?(?:많이 |쌩쌩 )?불/, 'it is windy'], [/안개/, 'it is foggy'], [/날씨(?:가|는)? ?(?:정말 |참 )?좋|따뜻해|따뜻하/, 'it is warm nice'],
  ];
  const KIN = { 엄마: 'mom', 아빠: 'dad', 할머니: 'grandma', 할아버지: 'grandpa', 친구: 'friend', 동생: 'brother', 형: 'brother', 오빠: 'brother', 누나: 'sister', 언니: 'sister' };
  const who = w => KIN[w] || 'friend';

  // ── 친구(미미)에게 묻는 말 ── [한국어, 규칙이 아는 영어 질문]
  const ASKS = [
    [/내 이름/, 'what is my name'], [/이름/, 'what is your name'], [/^(?:너는? |넌 |미미(?:는)? )?누구(?:야|니|세요|예요)/, 'who are you'], [/몇 ?살|나이/, 'how old are you'], [/진짜 (?:토끼|살아)|로봇이|살아 ?있|누가 만들|사람이/, 'are you real'], [/(토리|토희|강이).*어디|어디.*(토리|토희|강이)/, 'where is tori'], [/엄마.*어디|아빠.*어디/, 'where is your mom'],
    [/어디(?:에|에서)? ?살|집(?:이|은)? ?어디/, 'where do you live'], [/어디(?:서|에서)? ?자|잠은 어디/, 'where do you sleep'], [/어디 ?(?:가|갈)/, 'where are you going'], [/어디(?:야|에 있|있|니)/, 'where are you'], [/몇 시에 자|언제 자/, 'when do you sleep'], [/몇 시에 일어|언제 일어/, 'when do you wake up'], [/잘 잤/, 'did you sleep well'], [/꿈(?:을)? ?꿔|꿈 꾸/, 'do you dream'],
    [/잘 (?:지냈|있었|지내)|기분(?:이|은)? ?(?:어때|어떤|좋)|오늘 (?:하루 )?어땠/, 'how are you'], [/배고프|배고파|배 안 고/, 'are you hungry'], [/졸려|졸리|피곤/, 'are you tired'], [/심심/, 'are you bored'], [/아파/, 'are you sick'], [/외로/, 'are you lonely'], [/무서(?:워|운)|무섭/, 'what are you scared of'], [/화(?:가)? ?(?:나|날|내)/, 'do you get angry'], [/울어|울었|슬(?:퍼|플|프)/, 'do you cry'], [/행복/, 'what makes you happy'], [/웃(?:겨|음|기)/, 'what makes you laugh'],
    [/(?:지금 )?뭐 ?(?:하고 있|하는 중|하니$|해$|해요$|하고 있었)/, 'what are you doing'], [/오늘 뭐|어제 뭐|뭐 ?했/, 'what did you do today'], [/주말/, 'what did you do on the weekend'], [/뭐 ?(?:할 거|할거|할래)/, 'what will you do'], [/뭐 ?(?:하고 )?(?:놀|노)|취미|뭐 하는 (?:거|걸|게)/, 'what do you like to do'], [/뭐(?:를)? ?(?:할 수 있|잘해|잘하)/, 'what can you do'],
    [/아침.*먹/, 'what did you have for breakfast'], [/뭐 ?먹고 싶/, 'what do you want to eat'], [/뭐 ?(?:먹|드)/, 'what did you eat'], [/생일(?:이)? ?언제/, 'when is your birthday'], [/선물/, 'what do you want for your birthday'],
    [/(?:무슨|어떤|제일|가장|좋아하는).*(음식|색|동물|운동|놀이|게임|과목|계절|책|영화|만화|노래|과일|숫자|장난감|날|간식)|(음식|색|색깔|동물|운동|놀이|게임|과목|계절|책|영화|만화|노래|과일|숫자|장난감).*(?:뭐|무슨|어떤)/, m => `what is your favorite ${{ 음식: 'food', 간식: 'food', 색: 'color', 색깔: 'color', 동물: 'animal', 운동: 'sport', 놀이: 'game', 게임: 'game', 과목: 'subject', 계절: 'season', 책: 'book', 영화: 'movie', 만화: 'movie', 노래: 'song', 과일: 'fruit', 숫자: 'number', 장난감: 'toy', 날: 'holiday' }[m[1] || m[2]]}`],
    [/커서|되고 싶|꿈(?:이|은) ?뭐|장래/, 'what do you want to be'], [/초능력|마법/, 'what is your superpower'], [/남자|여자/, 'are you a boy or a girl'], [/어떻게 생겼|무슨 색이야/, 'what do you look like'], [/영어.*(?:할|말|알)/, 'do you speak english'], [/한국말|한국어|국어/, 'do you speak korean'], [/날씨/, 'how is the weather'],
    [/(?:형|동생|오빠|누나|언니|형제|자매).*(?:있|누구)/, 'do you have a brother'], [/가족|엄마|아빠/, 'tell me about your family'], [/몇 명|친구(?:가|는)? ?많/, 'how many friends do you have'], [/여자 ?친구|남자 ?친구/, 'do you have a girlfriend'], [/단짝|친한 친구|친구(?:가|는)? ?(?:누구|있)/, 'who is your best friend'], [/친구 (?:할래|해 ?줄|될래|되어)|내 친구/, 'will you be my friend'], [/친구(?:를)? ?(?:어떻게 )?(?:사귀|만들)/, 'how do i make friends'],
    [/학교|유치원/, 'do you go to school'], [/나(?:를)? ?(?:좋아|사랑)|내가 좋/, 'do you like me'], [/(?:나|내가) ?보고 싶었/, 'did you miss me'], [/누구(?:를)?(?: 제일)? 좋아/, 'who do you like'], [/놀러 (?:와|올)|우리 집/, 'can you come to my house'], [/숙제/, 'do you have homework'], [/반려|애완|키우/, 'do you have a pet'], [/꼬리/, 'do you have a tail'], [/이빨|앞니/, 'do you have teeth'], [/핸드폰|휴대폰|컴퓨터/, 'do you have a phone'], [/(?:양치|목욕|세수)/, 'do you brush your teeth'], [/옷|신발/, 'do you wear clothes'],
    [/내 (?:말|목소리).*들|내가 보여|나 보여/, 'can you hear me'], [/같이 (?:놀|할)|나랑 (?:놀|할)/, 'will you play with me'], [/뭐 (?:하지|할까)|무슨 (?:이야기|얘기)|뭐(?:에 대해)? (?:이야기|얘기)/, 'what should we do'], [/(춤|노래|수영|점프|달리기|요리|그림|날)(?:을|를)? ?.*(?:수 있|줄 알|잘해|할래)/, m => `can you ${{ 춤: 'dance', 노래: 'sing', 수영: 'swim', 점프: 'jump', 달리기: 'run', 요리: 'cook', 그림: 'draw', 날: 'fly' }[m[1]]}`],
    [/뭐(?:를)? ?(?:제일 |가장 )?좋아|좋아하는 (?:거|게|건|것)/, 'what do you like'], [/(?:차례|순서)/, 'whose turn is it'],
  ];
  // 부탁하는 말 (물음표가 없어도)
  const PLEASE = [[/노래.*(?:불러|해 ?줘|들려)/, 'sing me a song'], [/(?:옛날)? ?(?:이야기|얘기|동화).*(?:해 ?줘|들려|읽어|해 ?줄래)/, 'tell me a story'], [/안아 ?(?:줘|줄래|주라|주세요)/, 'can you hug me'], [/춤.*(?:춰|보여)/, 'can you dance']];
  const ABOUT = /(?:^| )(?:너|넌|네|니|너는|너도|너네|미미|미미는|미미야)(?= |$)|(?:^| )(?:너(?!무|희)|미미)[가-힣]/;

  // ── 숫자 ──
  const NATIVE = ['', '하나|한', '둘|두', '셋|세|석', '넷|네|넉', '다섯', '여섯', '일곱', '여덟|여덜', '아홉', '열'];
  const SINO = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
  const UNIT = '(?:살|개|명|층|마리|번|시|권|대|학년|등|달러|밤|그루|칸|호)';
  function numbers(s) {
    // 이십오 층, 백 층, 천 개
    s = s.replace(new RegExp(`(?<![가-힣])((?:[일이삼사오육칠팔구]?천)?(?:[일이삼사오육칠팔구]?백)?(?:[일이삼사오육칠팔구]?십)?[일이삼사오육칠팔구]?) ?(?=${UNIT})`, 'g'), (m, w) => {
      if (!w) return m;
      let n = 0, d = 0;
      for (const c of w) { if (SINO[c]) d = SINO[c]; else { n += (d || 1) * { 십: 10, 백: 100, 천: 1000 }[c]; d = 0; } }
      return ` ${n + d} `;
    });
    s = s.replace(/(?<![가-힣])(백|천)(?= |$)/g, (m, c) => c === '백' ? ' 100 ' : ' 1000 ').replace(/스무 ?(?=[가-힣])|스물/g, ' 20 ').replace(/서른/g, ' 30 ');
    for (let t = 10; t >= 0; t -= 10) for (let i = 10; i >= 1; i--) {
      if (t && i === 10) continue;
      for (const w of NATIVE[i].split('|')) {
        const full = (t ? '열 ?' : '') + w, lone = w.length > 1 || t || i === 10 || ['둘', '셋', '넷'].includes(w);
        s = s.replace(new RegExp(`(?<![가-힣])${full}(?= ?${UNIT}${lone ? '| |$|이|야|요|까' : ''})`, 'g'), ` ${t + i} `);
      }
    }
    return s.replace(/ 20 +(\d) /g, (_, d) => ` ${20 + +d} `).replace(/(\d) +개(?=[가-힣 ]|$)/g, '$1 ');
  }

  // ── 해석 ──
  const clean = s => ' ' + String(s).toLowerCase().replace(/[^a-z0-9가-힣ㅋㅎ]+/g, ' ').trim() + ' ';
  const bare = s => String(s).toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
  const JOSA = '(?:들)?(?:은|는|이|가|을|를|도|랑|이랑|하고|과|와|에|에서|에게|한테|으로|로|만|요|이요|이야|야|예요|이에요|에요|보다|부터|까지|의|에는|에도|처럼|이랑도|랑도|이다|다|이네|네)?';
  let words = null;   // [{ re, en, person }]
  // 게임의 단어 사전(DICT)을 넣어 준다
  function setup(dict) {
    const all = [];
    const put = (ko, en, person, mine) => all.push({ ko, en, person, mine });
    for (const [en, ...kos] of PEOPLE) for (const k of kos) put(k, en, true, 1);
    for (const [en, ...kos] of NOUNS) for (const k of kos) put(k, en, false, 1);
    for (const items of Object.values(dict)) for (const e of items) if (!(/^(?:activity|power)$/.test(e.cat) && /기$/.test(e.ko)) && !/는 |으로$|^(?:게|최고|좋음|나쁨|따뜻함|맑음|흐림|비|눈|바람|더움|추움|행복|신남|피곤|배고픔|슬픔|화남|무서움|아픔|심심함|걱정|외로움|그저 그럼|엄청난 .*|치료하기)$/.test(e.ko)) put(e.ko, e.en.toLowerCase(), false, 0);
    all.sort((a, b) => b.ko.length - a.ko.length || b.mine - a.mine);
    words = all.map(w => {
      const solid = w.ko.replace(/ /g, '').length;
      // 두 글자부터는 붙여 쓴 말 속에서도 찾는다 (음성 인식은 띄어쓰기를 자주 틀린다)
      return { ...w, re: solid < 2 ? new RegExp(`(?<= )${w.ko}(?=${JOSA} )`) : new RegExp(w.ko.replace(/ /g, ' ?') + (/이야기|얘기/.test(w.ko) ? '(?!했|해)' : '')) };
    });
  }
  function nouns(s) {
    const found = [];
    for (const w of words) {
      const m = w.re.exec(s);
      if (!m || found.some(f => f.en === w.en)) continue;
      const rest = s.slice(m.index + m[0].length);
      found.push({ ...w, i: m.index, with: /^(?:들)?(?:이?랑|하고|과|와)(?![가-힣])/.test(rest), subject: w.person && /^(?:들)?(?:이|가|은|는|도|께서)(?![가-힣])/.test(rest) });
      s = s.slice(0, m.index) + '·'.repeat(m[0].length) + rest;
    }
    return { found: found.sort((a, b) => a.i - b.i), left: s.replace(/·+/g, ' · ') };
  }
  const NEG = /(?<![가-힣])(?:안|못)(?= ?[가-힣])(?!녕|녕하|고 |아|경|개|전|에)|지 ?(?:않|못|마|말)|아니|싫|없|말고|별로/;
  const YES = /^ (?:응+|어+|네+(?! (?:개|살|명|마리|번|시|층|권|대))|예|웅|그래|그럼|맞아|맞아요|당연하지|당연|물론|물론이지|좋아|좋아요|할래|해 줘|해줘|있어|할 수 있어|그렇지|오케이|알았어|응응|넵|넹)(?= |$)/;
  const NO = /^ (?:아니|아니야|아니요|아뇨|아닌데|안 돼|안돼|싫어|싫은데|없어|못 해|못해|안 해|안해|별로|노)(?= |$)/;
  // 한국어 말 → 규칙이 아는 영어. 알아들은 것이 없으면 ''
  function toEnglish(raw) {
    const s = clean(raw), t = s.trim();
    if (!t) return '';
    if (/^[a-z0-9 ]+$/.test(t)) return t;   // 영어로 말했으면 그대로
    const lead = NO.test(s) ? 'no ' : YES.test(s) ? 'yes ' : '';
    for (const [re, en] of SAY) { const m = re.exec(t); if (m) return (typeof en === 'function' ? en(m) : en); }
    const { found, left } = nouns(numbers(s));
    const neg = NEG.test(s.replace(NO, ' ')), state = STATE.find(([re]) => re.test(s));
    const subj = found.find(f => f.subject);
    const obj = found.filter(f => !(f.with && f.person) && f !== subj).map(f => f.person ? 'my ' + f.en : f.en), pals = found.filter(f => f.with && f.person).map(f => f.en);
    const nums = (left.match(/\d+/g) || []).join(' ');
    const extra = WORDS.filter(([re]) => re.test(left)).map(x => x[1]).filter(Boolean).join(' ');
    const past = /[가-힣](?<=[았었였했갔왔봤났꿨췄샀탔렸녔겼졌켰혔됐뛰])[어는던고지네다]|했|갔|왔|봤|먹었|놀았/.test(t);
    const verbs = VERBS.filter(([re]) => re.test(left)).map(([re, a, b]) => [re, past ? a : `${a} ${b}`, b]), want = /싶|갖고|할래|줘$|될 거|되고|원해/.test(t);
    const tail = [nums, obj.join(' '), extra, pals.length ? 'with my ' + pals.join(' and ') : ''].filter(Boolean).join(' ');
    const I = subj ? `my ${subj.en}` : 'i', be = subj ? 'is' : 'am';
    let en;
    if (state && !(neg && /(?:무서|무섭).*없/.test(t))) en = neg && !/나빠|안 좋|별로/.test(t) ? `${I} ${be} not ${state[1]} ${tail}` : `${I} ${be} ${state[1]} ${tail}`;
    else if (/되고 싶|될 거|될래/.test(t)) en = `i want to be ${tail}`;
    else if (/싫|안 좋아|별로/.test(t) && (obj.length || !lead)) en = `${I} do not like ${tail}`;
    else if (/좋아|좋은|좋다|좋지|사랑|마음에 들/.test(t.replace(/^좋아(?= |$)/, '')) && tail) en = `${I} like ${verbs.map(v => v[1]).join(' ')} ${tail}`;
    else if (verbs.length) en = neg ? `${I} do not ${verbs.map(v => v[2]).join(' ')} ${tail}` : want ? `${I} want to ${verbs.map(v => v[1]).join(' ')} ${tail}` : /수 있|줄 알/.test(t) ? `${I} can ${verbs.map(v => v[1]).join(' ')} ${tail}` : `${I} ${verbs.map(v => v[1]).join(' ')} ${tail}`;
    else if (/없/.test(t.replace(/^없어/, ''))) en = `${I} do not have ${tail}`;
    else if (/있/.test(t.replace(/^있어/, '')) && tail) en = `${I} have ${tail}`;
    else if (want && tail) en = `${I} want ${tail}`;
    else if (/때문|니까|라서|어서|아서|거든/.test(t) && tail) en = `because ${tail}`;
    else en = [subj ? I : '', neg && !lead ? 'not' : '', tail].filter(Boolean).join(' ');
    return (lead + en).replace(/\s+/g, ' ').trim();
  }
  // 미미에게 묻거나 부탁하는 말이면 영어 질문을, 아니면 null
  function toQuestion(raw) {
    const t = clean(raw).trim();
    for (const [re, en] of PLEASE) if (re.test(t)) return en;
    const q = ASKS.find(([re]) => re.test(t));
    if (q) return typeof q[1] === 'function' ? q[1](q[0].exec(t)) : q[1];
    if (/좋아/.test(t)) { const { found } = nouns(clean(raw)); if (found.length) return `do you like ${found[0].en}`; }
    return null;
  }
  const isAsk = raw => /\?\s*$/.test(raw) || /왜|뭐|무엇|무슨|어떻|어떡|어때|어떤|누가|누구|언제(?!나)|어디|얼마|몇|알려|궁금|까요?\s*$|나요\s*$|(?<![아머언러으])니\s*$/.test(raw);
  const aboutFriend = raw => ABOUT.test(clean(raw).trim());
  const isCall = raw => PLEASE.some(([re]) => re.test(clean(raw).trim()));

  // ── 소리가 비슷한 말 ── 자음·모음으로 풀어 얼마나 다른지 잰다 (0 같음 ~ 1 다름). ㄱ·ㄲ·ㅋ처럼 비슷한 소리는 덜 다르게 본다
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  function jamo(s) {
    let out = '';
    for (const ch of bare(s)) {
      const c = ch.charCodeAt(0) - 0xac00;
      if (c < 0 || c > 11171) { out += ch; continue; }
      const a = CHO[Math.floor(c / 588)];
      out += (a === 'ㅇ' ? '' : a) + JUNG[Math.floor(c % 588 / 28)] + JONG[c % 28];
    }
    return out;
  }
  const LIKE = ['ㄱㄲㅋ', 'ㄷㄸㅌ', 'ㅂㅃㅍ', 'ㅈㅉㅊ', 'ㅅㅆ', 'ㄴㄹㅁㅇ', 'ㅐㅔㅖㅒ', 'ㅓㅗ', 'ㅏㅑ', 'ㅓㅕ', 'ㅗㅛ', 'ㅜㅠㅡ', 'ㅑㅛㅕ', 'ㅚㅙㅞㅟ', 'ㅣㅟㅢ', 'ㄷㅅㅈ'];
  const gap = (a, b) => a === b ? 0 : LIKE.some(g => g.includes(a) && g.includes(b)) ? .45 : 1;
  function far(a, b) {
    a = jamo(a); b = jamo(b);
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const r = [i];
      for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + gap(a[i - 1], b[j - 1]));
      p = r;
    }
    return p[b.length] / Math.max(a.length, b.length, 1);
  }
  // goals: [한국어 말, 돌려줄 것]. 가장 비슷한 것이 max 안에 있고 둘째와 차이가 나면 돌려준다
  function near(raw, goals, max) {
    const len = jamo(raw).length;
    if (len < 4) return null;
    const list = goals.filter(([g]) => Math.abs(jamo(g).length - len) <= len * .4).map(([g, v]) => ({ v, g, d: far(raw, g) })).sort((a, b) => a.d - b.d);
    const second = list.find(x => bare(x.v) !== bare(list[0].v));
    return list[0] && list[0].d <= max && (!second || second.d - list[0].d >= .06) ? list[0].v : null;
  }
  // 어른이 적어 둔 말과 소리가 비슷한 곳을 그 말로 바꾼다 (만화 제목, 아파트 이름, 친구 이름)
  function withWords(text, own) {
    for (const w of own) {
      const n = bare(w).length, chars = [...text];
      if (text.includes(w) || n < 2) continue;
      let hit = null;
      for (let i = 0; i < chars.length; i++) for (let len = Math.max(2, n - 1); len <= n + 2 && i + len <= chars.length; len++) {
        const part = chars.slice(i, i + len).join('');
        if (part !== part.trim() || (i && chars[i - 1] !== ' ')) continue;
        const d = far(part, w);
        if (d <= (n < 3 ? .2 : .3) && (!hit || d < hit.d)) hit = { i, len, d };
      }
      if (hit) text = chars.slice(0, hit.i).join('') + w + chars.slice(hit.i + hit.len).join('');
    }
    return text;
  }
  // 이름: "내 이름은 지우야", "지우", "나 지우라고 해"
  function findName(raw) {
    const t = clean(raw).trim();
    if (/싫|몰라|안 알려|비밀|뭐|왜|너는/.test(t)) return null;
    let w = t.replace(/^(?:안녕 |응 |음+ |어 |저기 )+/, '').replace(/^(?:나의|내|제|나|저|우리|얘|걔)? ?(?:이름|제일 친한 친구|친한 친구|단짝 친구|단짝|친구)(?:은|이|는)? ?/, '').replace(/^(?:나는|난|나|저는|전|저|얘는|걔는) /, '').split(' ');
    w = w.length > 1 && /^(?:라고|이라고|이야|야|예요|이에요|입니다|라고요|해|해요)/.test(w[1]) ? w[0] : w.length > 1 && /(?:이야|야|예요|이에요|입니다|이라고|라고)$/.test(w[w.length - 1]) ? w[w.length - 1] : w.length > 1 ? '' : w[0];
    w = w.replace(/(?:이라고|라고)$/, '').replace(/(?:이에요|예요|입니다|이예요|이요)$/, '').replace(/^(.{2,})이야$/, '$1').replace(/^(.{2,})야$/, '$1').replace(/^(.{2,})요$/, '$1');
    return /^[가-힣]{2,5}$/.test(w) && !/^(?:이름|안녕|그냥|없어|아니|좋아|싫어|반가|나는|토끼|친구)/.test(w) ? w : null;
  }
  // "일 더하기 이는?" → "1 plus 2"
  function sum(raw) {
    const num = w => { w = bare(w); const i = NATIVE.findIndex(x => x && x.split('|').includes(w)); if (i > 0) return i; if (/^\d+$/.test(w)) return +w; if (/^[일이삼사오육칠팔구]?십?[일이삼사오육칠팔구]?$/.test(w) && w) { const [a, b] = w.includes('십') ? w.split('십') : ['', w]; return (w.includes('십') ? (SINO[a] || 1) * 10 : 0) + (SINO[b] || 0); } return null; };
    const m = /([가-힣]+|\d+) ?(더하기|플러스|빼기|곱하기) ?(\d+|하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열|[일이삼사오육칠팔구십]+?)(?=은|는|이|가|야|$|\s|\?)/.exec(raw.trim());
    if (!m) return null;
    const a = num(m[1]), b = num(m[3]);
    return a == null || b == null ? null : `${a} ${{ 더하기: 'plus', 플러스: 'plus', 빼기: 'minus', 곱하기: 'times' }[m[2]]} ${b}`;
  }
  // 아이가 말한 낱말만 남긴다 ("나는 짜장밥이 좋아" → 짜장밥). 낱말 하나로 보기 어려우면 null
  function word(raw) {
    const w = clean(raw).trim().replace(/^(?:음+|어+|응|네|아니|글쎄|그냥|나는|난|저는|내가|나도|내|우리|제일 좋아하는 (?:건|것은|거는)) /g, '').replace(/ (?:정말|진짜|너무|제일|많이|엄청)(?= )/g, '')
      .replace(/ ?(?:정말 |진짜 |제일 |너무 )?(?:좋아해요?|좋아요?|좋지|먹었어요?|먹고 싶어요?|갖고 싶어요?|있어요?|했어요?|봤어요?|갔어요?|같아요?|타요?|해요?)$/, '').trim();
    if (!w || w.includes(' ')) return null;
    const x = w.replace(/^(.{2,}?)(?:이에요|예요|입니다|이야|이요|야|요|을|를|이|가|은|는|도|에서|에|이랑|랑|하고|으로|로)$/, '$1');
    return /^[가-힣]{2,7}$/.test(x) && !/^(?:안녕|그냥|몰라|싫어|좋아|아니|없어|있어|진짜|정말|그래|맞아|별로|재밌)|(?:했|었|았|겠|습니)|[어아해]$/.test(x) ? x : null;
  }
  // "응"과 "네"는 아주 짧아 모델이 자주 다른 글자로 적는다 (실제로 "쓴"이 나왔다). 모음이 같은 한 글자면 그 말로 본다
  function yesLike(raw) {
    const j = bare(raw).length === 1 ? jamo(raw) : '';
    return /^[^ㅏ-ㅣ]?[ㅡㅓㅜ][ㅇㄴㅁ]?$/.test(j) ? '응' : /^[^ㅏ-ㅣ]?[ㅔㅐㅖ]$/.test(j) ? '네' : null;
  }
  // 녹음과 읽기: 문장 나누기 (tools/talk-voices/voice_lines_ko.py도 이것을 쓴다)
  const sentences = s => String(s).replace(/…/g, '... ').replace(/[“”"‘’']/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?~])\s+/).filter(x => /[가-힣a-z0-9]/i.test(x) || /💨/.test(x));
  return { setup, toEnglish, toQuestion, isAsk, isCall, aboutFriend, near, far, bare, clean, nouns, sum, yesLike, word, withWords, findName, sentences };
})();
