// 동물 친구가 아는 것들 (아이가 묻는 말에 하는 대답)
//
// CONCEPTS: 낱말 묶음. '이름: 영어 표기|다른 말|틀리기 쉬운 표기|한국어'. 복수형(-s, -es)은 저절로 알아듣는다
//   ent: 사물(무엇에 대한 말인지), att: 성질·동작(무엇을 묻는지)
// FACTS: 한 줄에 하나. '필요한 낱말 ~ 질문 ~ 질문 뜻 ~ 대답 ~ 대답 뜻 ~ 따라 할 낱말=뜻'
//   - 필요한 낱말이 모두 들어 있으면 그 대답을 한다. '|'로 나누면 그중 하나만 맞아도 된다
//   - 대문자(WHY, HOW, WHO, WHEN, WHERE, MANY)는 묻는 말
//   - 대답의 '//' 뒤는 3학년부터 덧붙이는 말
//   - 문장마다 목소리를 녹음하므로, 고치면 다시 녹음해야 한다
// 숫자·기록은 2026-12-26에 확인했다 (출처는 맨 아래)
(() => {
  const ent = {
    building: 'building|bilding|buildin|buliding|tower|건물|빌딩|타워', skyscraper: 'skyscraper|sky scraper|tall building|high building|high rise|마천루|고층 건물|초고층|높은 건물',
    burj: 'burj khalifa|burj|khalifa|berj khalifa|birch khalifa|버즈 칼리파|부르즈 할리파|부르즈 칼리파|버즈칼리파|부르즈할리파|부르즈칼리파', lotte: 'lotte world tower|lotte tower|lotte|lottie tower|롯데월드타워|롯데타워|롯데 타워',
    lct: 'lct|l c t|엘시티', merdeka: 'merdeka 118|merdeka|메르데카', jeddah: 'jeddah tower|jeddah|제다', shanghai: 'shanghai tower|shanghai|상하이',
    taipei: 'taipei 101|taipei|타이베이', empire: 'empire state building|empire state|엠파이어', eiffel: 'eiffel tower|eiffel|eye full tower|i full tower|에펠탑|에펠',
    pisa: 'leaning tower of pisa|tower of pisa|leaning tower|pisa|피사의 사탑|피사', pyramid: 'pyramid|피라미드', house: 'house|home|주택|우리 집|집은|집이', hanok: 'hanok|한옥', igloo: 'igloo|이글루',
    castle: 'castle|palace|궁전|궁궐|성은', lighthouse: 'lighthouse|light house|등대', bridge: 'bridge|다리는|다리를 어떻게|다리가 뭐', tunnel: 'tunnel|터널', school: 'school|학교', hospital: 'hospital|병원', library: 'library|libraries|도서관', museum: 'museum|박물관',
    elevator: 'elevator|elevater|elevator|lift|엘리베이터|엘레베이터|승강기', escalator: 'escalator|에스컬레이터', stairs: 'stair|stairs|계단', window: 'window|창문', roof: 'roof|rooftop|지붕|옥상', door: 'door|doorbell|현관',
    concrete: 'concrete|콘크리트|시멘트|cement', steel: 'steel|iron|철근|강철', glass: 'glass|유리', brick: 'brick|벽돌', foundation: 'foundation|기초 공사', architect: 'architect|architecture|건축가', blueprint: 'blueprint|blue print|설계도', city: 'city|cities|도시',
    apartment: 'apartment|apart ment|apartments|appartment|aparment|apartment building|apart|a part|아파트', floor: 'floor|story|stories|floors|층|바닥', neighbor: 'neighbor|neighbour|이웃', parking: 'parking lot|parking|garage|주차장', playground: 'playground|놀이터', guard: 'security guard|guard|경비 아저씨|경비원', balcony: 'balcony|balconies|발코니|베란다', penthouse: 'penthouse|pent house|펜트하우스', laddertruck: 'ladder truck|moving truck|moving|사다리차|이사', heating: 'heating|heater|ondol|floor heating|warm floor|온돌|난방|보일러',
    warming: 'global warming|globe warming|global warning|global morning|glowball warming|global worming|climate change|climate|earth hot|earth is hot|earth getting hot|earth so hot|earth warm|earth is getting hot|earth is getting hotter|earth is getting warmer|earth getting warmer|earth warmer|earth hotter|earth is so hot|earth getting hotter|지구 온난화|지구온난화|온난화|기후 변화|기후변화|기후|지구가 뜨거|지구가 더워|지구가 따뜻',
    greenhouse: 'greenhouse gas|greenhouse gases|greenhouse|green house|greenhouse effect|온실가스|온실 가스|온실', co2: 'carbon dioxide|co2|c o 2|carbon|이산화탄소|탄소', methane: 'methane|메탄', ice: 'ice|glacier|iceberg|빙하|얼음', polarbear: 'polar bear|white bear|북극곰', sealevel: 'sea level|water level|해수면', island: 'island|섬은|섬이', pole: 'north pole|south pole|arctic|antarctica|antarctic|북극|남극',
    fossilfuel: 'fossil fuel|coal|oil|gasoline|석탄|석유|휘발유|화석 연료', factory: 'factory|factories|공장', electriccar: 'electric car|electric vehicle|전기차|전기 자동차', solar: 'solar panel|solar power|solar|sun power|태양광|태양 전지', windmill: 'wind turbine|windmill|wind power|풍차|풍력', plastic: 'plastic|플라스틱|비닐', trash: 'trash|garbage|waste|rubbish|쓰레기', recycle: 'recycle|recycling|recycled|재활용|분리수거', electricity: 'electricity|electric|electric power|전기', ozone: 'ozone|ozone layer|오존', dust: 'fine dust|dust|yellow dust|air pollution|pollution|dirty air|미세먼지|미세 먼지|황사', heatwave: 'heat wave|heatwave|폭염',
    crane: 'tower crane|crane|크레인|기중기', excavator: 'excavator|digger|backhoe|poclain|굴착기|굴삭기|포클레인|포크레인', bulldozer: 'bulldozer|dozer|불도저', dumptruck: 'dump truck|dumptruck|dump car|덤프트럭', mixer: 'concrete mixer|cement mixer|mixer truck|cement truck|concrete truck|mixer|레미콘|믹서', roller: 'road roller|steam roller|roller|롤러', forklift: 'forklift|fork lift|지게차', site: 'construction site|construction|building site|공사장|공사|건설', hardhat: 'hard hat|safety helmet|helmet|안전모|헬멧', truck: 'truck|트럭',
    earth: 'earth|the world|world|globe|지구|세상|세계', sky: 'sky|하늘', rain: 'rain|raining|rainy|비가|비는|빗방울', cloud: 'cloud|cloudy|구름', snow: 'snow|snowing|snowflake|눈이 와|눈은 왜 와|눈이 내', rainbow: 'rainbow|무지개', thunder: 'thunder|lightning|thunderstorm|천둥|번개|벼락', lightningrod: 'lightning rod|피뢰침', wind: 'wind|windy|바람', volcano: 'volcano|volcanoes|lava|화산|용암', earthquake: 'earthquake|earth quake|지진', mountain: 'mountain|everest|에베레스트|높은 산', sea: 'sea|ocean|seawater|바다|바닷물', wave: 'wave|파도', sand: 'sand|모래', desert: 'desert|사막', leaf: 'leaf|leaves|단풍|나뭇잎|낙엽', tree: 'tree|나무', flower: 'flower|꽃', gravity: 'gravity|중력', night: 'night|dark|day and night|밤이|밤은|낮과 밤', season: 'season|winter and summer|계절', summer: 'summer|여름', winter: 'winter|겨울', river: 'river|강물', country: 'country|countries|나라', korea: 'korea|korean|한국|우리나라|대한민국', typhoon: 'typhoon|hurricane|태풍', tornado: 'tornado|twister|토네이도|회오리', shadow: 'shadow|그림자', fire: 'fire|flame|불이 나|불은|화재', water: 'water|물은|물을|물이', air: 'air|oxygen|공기|산소', dubai: 'dubai|두바이',
    sun: 'sun|sunlight|sunshine|태양|햇빛|해는|해가', moon: 'moon|달은|달이|달에|달까지|보름달', star: 'star|stars|별은|별이|별들', planet: 'planet|행성', jupiter: 'jupiter|목성', venus: 'venus|금성', mars: 'mars|화성', saturn: 'saturn|토성', pluto: 'pluto|명왕성', mercury: 'mercury|수성은', neptune: 'neptune|해왕성', space: 'space|universe|outer space|우주', rocket: 'rocket|spaceship|space ship|spacecraft|로켓|우주선', astronaut: 'astronaut|우주비행사|우주인', blackhole: 'black hole|blackhole|블랙홀', alien: 'alien|ufo|외계인', comet: 'comet|shooting star|falling star|meteor|별똥별|혜성|유성', milkyway: 'milky way|galaxy|은하수|은하', station: 'space station|우주 정거장|우주정거장',
    animal: 'animal|동물', cheetah: 'cheetah|치타', whale: 'whale|blue whale|고래', giraffe: 'giraffe|기린', elephant: 'elephant|코끼리', lion: 'lion|사자', tiger: 'tiger|호랑이', zebra: 'zebra|얼룩말', penguin: 'penguin|펭귄', bird: 'bird|새는|새가|새들', cat: 'cat|kitty|kitten|고양이', dog: 'dog|puppy|puppies|doggy|강아지', bee: 'bee|honeybee|꿀벌|벌은', ant: 'ant|ants|개미', spider: 'spider|거미', snake: 'snake|뱀', frog: 'frog|tadpole|개구리|올챙이', butterfly: 'butterfly|butterflies|caterpillar|나비|애벌레', bear: 'bear|곰은|곰이', monkey: 'monkey|원숭이', kangaroo: 'kangaroo|캥거루', panda: 'panda|판다', rabbit: 'rabbit|bunny|bunnies|토끼', squirrel: 'squirrel|다람쥐', owl: 'owl|부엉이|올빼미', bat: 'bat|박쥐', turtle: 'turtle|tortoise|거북이', crocodile: 'crocodile|alligator|악어', cow: 'cow|젖소|소는|소가|소 방귀', horse: 'horse|말은|말이 서서', chicken: 'chicken|hen|rooster|닭은|닭이|병아리', mosquito: 'mosquito|mosquitoes|모기', bug: 'bug|insect|벌레|곤충', dolphin: 'dolphin|돌고래', shark: 'shark|상어', octopus: 'octopus|octopuses|문어', fish: 'fish|fishes|물고기', jellyfish: 'jellyfish|jelly fish|해파리', crab: 'crab|꽃게|게는', starfish: 'starfish|star fish|불가사리', chameleon: 'chameleon|카멜레온', ladybug: 'ladybug|lady bug|무당벌레', hamster: 'hamster|햄스터', camel: 'camel|낙타', snail: 'snail|달팽이', beetle: 'beetle|stag beetle|장수풍뎅이|사슴벌레',
    dinosaur: 'dinosaur|dino|dinosour|공룡', trex: 't rex|tyrannosaurus|tyrannosaurus rex|trex|티라노사우루스|티라노', triceratops: 'triceratops|트리케라톱스', longneck: 'brachiosaurus|long neck dinosaur|long necked dinosaur|브라키오사우루스', pteranodon: 'pteranodon|pterodactyl|pterosaur|flying dinosaur|프테라노돈|익룡', fossil: 'fossil|화석',
    body: 'body|우리 몸|몸은', heart: 'heart|heartbeat|심장', blood: 'blood|피는|피가', bone: 'bone|skeleton|뼈', brain: 'brain|뇌는|뇌가|두뇌', yawn: 'yawn|yawning|하품', sneeze: 'sneeze|sneezing|재채기', hiccup: 'hiccup|hiccups|딸꾹질', sleep: 'sleep|sleeping|nap|잠을|잠은|자야', dream: 'dream|꿈은|꿈을|꿈이', hair: 'hair|머리카락', teeth: 'tooth|teeth|baby teeth|이빨|이는 왜 빠|이가 왜|이가 빠|양치', fart: 'fart|farting|방귀', burp: 'burp|burping|트림', poop: 'poop|poo|poopy|똥은|똥이|응가', pee: 'pee|오줌|쉬는 왜', tear: 'tear|crying|cry|눈물', sweat: 'sweat|sweating|땀은|땀이|땀을', tummy: 'tummy|stomach|belly|배가|배에서', eye: 'eye|blink|눈을 깜빡|눈은 왜 깜', nose: 'runny nose|nose|booger|콧물|코딱지|코는', germ: 'germ|virus|bacteria|세균|바이러스', shot: 'vaccine|injection|get a shot|shots|주사|예방접종', nail: 'fingernail|nail|손톱', fingerprint: 'fingerprint|지문', bellybutton: 'belly button|bellybutton|배꼽', skin: 'skin|피부', sickcold: 'a cold|catch a cold|fever|감기', hands: 'wash my hands|wash hands|wash our hands|wash your hands|손을 씻|손 씻', scab: 'scab|딱지는|상처', ear: 'ear|귀는|귀가',
    icecream: 'ice cream|icecream|아이스크림', chocolate: 'chocolate|초콜릿|초콜렛', bread: 'bread|빵은|빵이', cheese: 'cheese|치즈', rice: 'rice|쌀은|밥은', kimchi: 'kimchi|김치', sugar: 'sugar|candy|candies|sweets|설탕|사탕', vegetable: 'vegetable|veggie|채소|야채', popcorn: 'popcorn|pop corn|팝콘', egg: 'egg|달걀|계란', honey: 'honey|꿀은|벌꿀', milk: 'milk|우유', fruit: 'fruit|과일', pizza: 'pizza|피자', onion: 'onion|양파', salt: 'salt|소금', food: 'food|음식', lemon: 'lemon|레몬', banana: 'banana|바나나', carrot: 'carrot|당근', noodle: 'noodle|ramen|ramyun|라면|국수', watermelon: 'watermelon|수박',
    airplane: 'airplane|plane|air plane|비행기', car: 'car|자동차', train: 'train|기차', subway: 'subway|metro|지하철', ktx: 'ktx|k t x|bullet train|fast train|케이티엑스', ship: 'ship|boat|big ship|배는 어떻게|배는 왜|선박', submarine: 'submarine|잠수함', helicopter: 'helicopter|헬리콥터|헬기', bicycle: 'bicycle|bike|자전거', firetruck: 'fire truck|fire engine|firetruck|소방차', ambulance: 'ambulance|구급차|앰뷸런스', bus: 'bus|buses|버스', trafficlight: 'traffic light|red light|green light|신호등', balloon: 'hot air balloon|balloon|열기구|풍선', wheel: 'wheel|tire|바퀴', policecar: 'police car|police|경찰차|경찰', seatbelt: 'seat belt|seatbelt|안전벨트',
    robot: 'robot|로봇', computer: 'computer|laptop|컴퓨터', internet: 'internet|wifi|wi fi|인터넷|와이파이', phone: 'phone|cell phone|smartphone|전화기|휴대폰|핸드폰|스마트폰', battery: 'battery|batteries|건전지|배터리', magnet: 'magnet|자석', paper: 'paper|종이', money: 'money|돈은|돈이', santa: 'santa|santa claus|산타', ghost: 'ghost|monster|zombie|vampire|유령|귀신|괴물|좀비', english: 'english|영어', time: 'what time|time is it|몇 시', today: 'what day|date today|the date|무슨 요일|며칠', soccer: 'soccer|football|축구', baseball: 'baseball|야구', firefighter: 'firefighter|fireman|소방관', doctor: 'doctor|의사', music: 'music|음악', bubble: 'bubble|soap|비눗방울|비누', tv: 'tv|television|텔레비전|티비', olympics: 'olympics|olympic|올림픽', king: 'king|queen|king sejong|sejong|왕은|세종대왕', hangul: 'hangul|korean letters|한글', lego: 'lego|block|레고|블록', mirror: 'mirror|거울', toilet: 'toilet|변기|화장실', birthday: 'birthday|생일', christmas: 'christmas|크리스마스', clock: 'clock|시계', lightbulb: 'light bulb|lightbulb|led|전구', bath: 'bath|shower|목욕|샤워'
  };
  const att = {
    tallest: 'tallest|highest|the most tall|most tall|the most high|number one tall|tall number one|제일 높|가장 높|제일높|가장높|가장 큰 건물|제일 큰 건물', tall: 'tall|taller|high|higher|height|높아|높은|높이|높게|높지', biggest: 'biggest|largest|the most big|most big|huge|제일 큰|가장 큰|제일 커|가장 커', big: 'big|bigger|large|size|크기|얼마나 커|커요|크지', smallest: 'smallest|tiniest|제일 작|가장 작', fastest: 'fastest|most fast|the most fast|제일 빠|가장 빠', fast: 'fast|faster|speed|빠르|빨라|빠른|빨리', oldest: 'oldest|제일 오래|가장 오래', first: 'first|처음|최초|첫 번째', second: 'second|next tallest|두 번째', strongest: 'strongest|strong|제일 센|힘이 세|힘세|튼튼', old: 'old|age|몇 살|나이|오래', far: 'far|distance|얼마나 멀|멀어|거리', hot: 'hot|hotter|warm|warmer|temperature|heat|뜨거|더워|더운|따뜻|온도', hottest: 'hottest|제일 뜨거|가장 뜨거', cold: 'cold|colder|freezing|추워|차가|추운', long: 'long|how long|longer|얼마나 걸|오래 걸|길어',
    blue: 'blue|파래|파란|파랗', red: 'red|빨개|빨간|빨갛', green: 'green|초록', color: 'color|색깔|색이|색은|무슨 색',
    build: 'build|built|make|made|makes|making|construct|create|만들|지어|짓|지을', madeof: 'made of|made out of|made from|come from|comes from|재료|뭐로 만|무엇으로 만|에서 나와|에서 와', fall: 'fall|falls|fall down|falling|collapse|stand|stand up|break|safe|무너|넘어|쓰러|떨어|안전|안 부서', shake: 'shake|move|sway|흔들|움직', clean: 'clean|wash|닦|청소|씻', light: 'red light on top|blinking light|lights on top|light on top|light|lights|불빛|빛|불을', live: 'live|lives|living|살아|살고|사는|살았', many: 'many|so many|많아|많은|많지', diff: 'difference|different|differ|차이|달라|다른', noise: 'noise|noisy|loud|run|jump|뛰|시끄|층간소음|소음|소리', number: 'number|door number|unit number|번호|호수', secret: 'password|door code|secret|passcode|비밀번호', top: 'top floor|on the top|at the top|top|꼭대기|맨 위', worst: 'worst|bad|나빠|나쁜|안 좋', up: 'go up|get up|come up|goes up|going up|up|올라', down: 'underground|under the ground|under|지하|땅속|땅 속', break_: 'demolish|destroy|knock down|tear down|take down|부수|철거', slanted: 'slanted|pointy|triangle|기울|뾰족|삼각', lean: 'lean|leaning|tilt|tilted|crooked|기울어|비스듬', inside: 'inside|안에|속에', win: 'win|better|best|stronger|이겨|좋은 점|더 좋',
    help: 'help|stop|fix|save|solve|what can i do|what can we do|what should we do|protect|도와|도울|막|멈추|지키|줄이|할 수 있', melt: 'melt|melting|melts|melted|녹아|녹는|녹으|녹지|녹을', die: 'die|dead|disappear|extinct|gone|end|explode|danger|dangerous|scary|in trouble|죽|멸종|사라|망해|위험|무서', rise: 'rise|rising|get higher|go up|오르|높아지|상승', cause: 'cause|because of who|때문|원인|하게 해|일으', eat: 'eat|eats|food do|eating|먹', drink: 'drink|마셔|마시|마실', turnoff: 'turn off|turn off the light|lights off|switch off|끄|꺼야', save: 'saving|save|use less|아껴|절약', bring: 'tumbler|reusable|bag|장바구니|텀블러', walkbus: 'take the bus|ride the bus|걸어서', still: 'still cold|so cold|왜 추워',
    dig: 'dig|digs|파는|땅을 파', lift: 'lift|carry|heavy|무거|들어', spin: 'spin|turn|round and round|rotate|turning|spinning|돌아|돌고|도는|회전', driver: 'drive|driver|operator|운전', grow: 'grow|grows|growing|get taller|gets taller|get big|get bigger|커져|자라|커지|크게 돼', wear: 'wear|put on|써야|쓰는|입', push: 'push|pushes|밀',
    round: 'round|circle|ball|동그|둥글', salty: 'salty|salt|짜요|짠|왜 짜', happen: 'happen|happens|happening|happened|start|come|comes|생겨|생기|오는|나와|나오|내려', change: 'change|changes|바뀌|변해|변하', deep: 'deep|깊', capital: 'capital|수도', disappear: 'disappear|없어|사라', float: 'float|floats|floating|떠|둥둥', rings: 'ring|rings|고리', shape: 'shape|모양', twinkle: 'twinkle|shine|sparkle|bright|반짝|빛나|밝', breathe: 'breathe|breath|breathing|숨', sound: 'hear|sound|소리', go: 'go to|get to|visit|travel|arrive|가려면|갈 수|가 본|가본|간 사람', real: 'real|exist|true|진짜|정말 있|있을까',
    neck: 'neck|목이|목은', trunk: 'trunk|long nose|코가 길|코는 왜 길', stripes: 'stripe|stripes|줄무늬', fly: 'fly|flies|flying|날아|날 수|못 날|날지', purr: 'purr|purring|골골|그르', tail: 'tail|wag|꼬리', sting: 'sting|bite|bites|쏘|물려|물어', legs: 'leg|legs|다리', arms: 'arm|arms|팔이|팔은', web: 'web|거미줄', hibernate: 'hibernate|sleep in winter|all winter|겨울잠', pocket: 'pocket|pouch|주머니', earlong: 'long ear|long ears|big ears|귀가 길|귀가 커', slow: 'slow|slowly|느려|느린', stand: 'standing|stand|서서', sideways: 'sideways|side|옆으로', teethm: 'teeth|이빨', hump: 'hump|혹이|혹은', swim: 'swim|swimming|헤엄|수영', shell: 'shell|등껍질|껍데기', upside: 'upside down|거꾸로',
    fallout: 'fall out|fell out|lose|빠져|빠지|흔들려', brush: 'brush|양치', smell: 'smell|smelly|stinky|냄새', itchy: 'itchy|itch|tickle|가려|간지', growl: 'growl|rumble|grumble|꼬르륵', pop: 'pop|pops|터져|터지', spicy: 'spicy|매워|매운', good: 'good for|good|healthy|should i eat|have to eat|important|몸에 좋|먹어야', sour: 'sour|셔|신맛', yellow: 'yellow|노란|노래', hard: 'hard|딱딱|굳', work: 'work|works|작동|움직여', learn: 'learn|study|배워|공부', players: 'player|players|선수|명이', see: 'see|look at|보여|볼 수', mix: 'mix|mixed|섞', why_need: 'need|have to|must|필요|해야'
  };
  const wh = {
    WHY: 'why|how come|what makes|what make|reason|왜|이유', HOW: 'how(?! (?:tall|old|big|many|much|far|long|fast|hot|cold|deep|high|heavy|come|large|strong))|어떻게|어떡|어케', WHO: 'who|whose|누가|누구', WHEN: 'when|what year|언제', WHERE: 'where|어디', MANY: 'how many|how much|몇|얼마나 많|개수'
  };

  // 주제마다 한 덩어리
  const facts = {};
  facts.building = `
building ~ What is a building? ~ 건물이 뭐야? ~ A building has walls and a roof. People live, work, or play inside. ~ 건물은 벽과 지붕이 있는 곳이야. 사람들이 안에서 살고, 일하고, 놀아. ~ roof=지붕
skyscraper ~ What is a skyscraper? ~ 마천루가 뭐야? ~ A skyscraper is a very, very tall building! // The name means it can scrape the sky. ~ 마천루는 아주아주 높은 건물이야! // 하늘을 긁을 만큼 높다는 뜻이야. ~ skyscraper=고층 건물
building tallest|skyscraper tallest|earth tallest|building biggest|skyscraper biggest ~ What is the tallest building in the world? ~ 세상에서 제일 높은 건물이 뭐야? ~ It's the Burj Khalifa in Dubai! It is 828 meters tall. // It has 163 floors. ~ 두바이에 있는 부르즈 할리파야! 높이가 828미터야. // 163층이야. ~ tall=높은
burj ~ What is the Burj Khalifa? ~ 부르즈 할리파가 뭐야? ~ It's the tallest building in the world! It is in Dubai. ~ 세상에서 제일 높은 건물이야! 두바이에 있어. ~ building=건물
burj tall|burj big|building tall dubai ~ How tall is the Burj Khalifa? ~ 부르즈 할리파는 얼마나 높아? ~ It is 828 meters tall! That's taller than many mountains. ~ 828미터야! 웬만한 산보다 높아.
burj floor|burj floor MANY ~ How many floors does the Burj Khalifa have? ~ 부르즈 할리파는 몇 층이야? ~ It has 163 floors! Wow, so many! ~ 163층이야! 우와, 엄청 많지! ~ floor=층
burj WHERE|dubai|burj dubai ~ Where is the Burj Khalifa? ~ 부르즈 할리파는 어디에 있어? ~ It is in Dubai. Dubai is a hot city near the desert. ~ 두바이에 있어. 두바이는 사막 옆에 있는 더운 도시야. ~ city=도시
burj build|burj long ~ How long did it take to build the Burj Khalifa? ~ 부르즈 할리파는 짓는 데 얼마나 걸렸어? ~ It took about six years to build. ~ 짓는 데 6년쯤 걸렸어.
burj clean|burj window|window clean burj ~ How do people clean the Burj Khalifa? ~ 부르즈 할리파는 어떻게 닦아? ~ It has more than 24 thousand windows! Cleaning it takes about three months. ~ 창문이 2만 4천 개가 넘어! 다 닦는 데 석 달쯤 걸려. ~ window=창문
burj elevator ~ How many elevators does the Burj Khalifa have? ~ 부르즈 할리파에는 엘리베이터가 몇 대야? ~ It has 57 elevators! They are super fast. ~ 57대야! 엄청 빨라. ~ elevator=엘리베이터
korea tallest|korea building tallest|korea building biggest ~ What is the tallest building in Korea? ~ 한국에서 제일 높은 건물이 뭐야? ~ It's Lotte World Tower in Seoul! It has 123 floors. // It is about 555 meters tall. ~ 서울에 있는 롯데월드타워야! 123층이야. // 높이는 약 555미터야. ~ tower=탑, 타워
lotte ~ What is Lotte World Tower? ~ 롯데월드타워가 뭐야? ~ It's the tallest building in Korea! It is in Seoul. ~ 한국에서 제일 높은 건물이야! 서울에 있어.
lotte tall|lotte floor|lotte big ~ How tall is Lotte World Tower? ~ 롯데월드타워는 얼마나 높아? ~ It has 123 floors. It is about 555 meters tall! ~ 123층이야. 높이는 약 555미터야!
lct|lct tall|lct floor|lct WHERE ~ What is LCT? ~ 엘시티가 뭐야? ~ LCT is in Busan, next to the beach. It has 101 floors! ~ 엘시티는 부산 바닷가 옆에 있어. 101층이야! ~ beach=바닷가
building second|merdeka|merdeka tall|merdeka WHERE ~ What is the second tallest building? ~ 두 번째로 높은 건물이 뭐야? ~ It's Merdeka 118 in Malaysia. It has 118 floors. ~ 말레이시아에 있는 메르데카 118이야. 118층이야. ~ second=두 번째
jeddah|jeddah tall ~ What is Jeddah Tower? ~ 제다 타워가 뭐야? ~ It's a very tall tower in Saudi Arabia. The plan is to make it about 1,000 meters tall! ~ 사우디아라비아의 아주 높은 탑이야. 약 1,000미터로 짓는 게 계획이야!
shanghai|shanghai tall ~ What is Shanghai Tower? ~ 상하이 타워가 뭐야? ~ It's a very tall tower in China. It looks twisted, like a twisty candy! ~ 중국에 있는 아주 높은 탑이야. 꽈배기 사탕처럼 비틀어져 있어! ~ twist=비틀다
taipei|taipei shake|taipei wind ~ What is Taipei 101? ~ 타이베이 101이 뭐야? ~ It's a tall tower in Taiwan. A giant ball inside helps it stay still in the wind! ~ 대만에 있는 높은 탑이야. 안에 있는 커다란 공이 바람에 덜 흔들리게 해 줘! ~ ball=공
empire|empire tall|empire floor|empire WHERE ~ What is the Empire State Building? ~ 엠파이어 스테이트 빌딩이 뭐야? ~ It's a famous building in New York. It has 102 floors. ~ 뉴욕에 있는 유명한 건물이야. 102층이야. ~ famous=유명한
eiffel|eiffel WHERE ~ What is the Eiffel Tower? ~ 에펠탑이 뭐야? ~ It's a big iron tower in Paris. Many people visit it! ~ 파리에 있는 커다란 철탑이야. 많은 사람이 구경하러 가! ~ iron=철
eiffel tall|eiffel big ~ How tall is the Eiffel Tower? ~ 에펠탑은 얼마나 높아? ~ It is 330 meters tall. In summer, it gets a tiny bit taller! // Metal gets a little bigger when it is hot. ~ 330미터야. 여름에는 아주 조금 더 커져! // 쇠는 뜨거우면 조금 늘어나거든.
pisa|pisa lean|pisa fall|pisa WHY ~ Why does the Tower of Pisa lean? ~ 피사의 탑은 왜 기울어졌어? ~ The ground under it is soft. So the tower leans to one side! ~ 탑 밑의 땅이 물렁물렁해. 그래서 한쪽으로 기울었어! ~ soft=부드러운
pyramid|pyramid old|pyramid WHERE ~ What is a pyramid? ~ 피라미드가 뭐야? ~ It's a giant stone building in Egypt. The big ones are about 4,500 years old! ~ 이집트에 있는 거대한 돌 건물이야. 큰 것들은 약 4,500살이야! ~ stone=돌
pyramid build|pyramid WHO|pyramid WHY ~ Why did people build pyramids? ~ 사람들은 왜 피라미드를 지었어? ~ They were tombs for kings. Many, many workers moved the big stones. ~ 왕의 무덤이었어. 아주 많은 일꾼이 큰 돌을 옮겼어. ~ king=왕
building first|skyscraper first ~ What was the first skyscraper? ~ 최초의 마천루는 뭐였어? ~ Many people say it was in Chicago, long ago. It had only ten floors! // It was built in 1885. ~ 많은 사람이 옛날 시카고에 있던 건물이라고 해. 겨우 10층이었어! // 1885년에 지었어. ~ first=첫 번째
building tall WHY|skyscraper WHY|building build WHY|city building WHY|skyscraper build WHY ~ Why are buildings so tall? ~ 건물은 왜 그렇게 높아? ~ Many people live in cities, but there is not much land. So we build up, up, up! ~ 도시에는 사람이 많은데 땅은 좁아. 그래서 위로, 위로, 위로 지어! ~ land=땅
building fall|skyscraper fall|building strongest|foundation|building down ~ Why don't tall buildings fall down? ~ 높은 건물은 왜 안 무너져? ~ They have strong feet deep under the ground. That part is called a foundation. ~ 땅속 깊이 튼튼한 발이 있어. 그걸 기초(foundation)라고 해. ~ strong=튼튼한
building earthquake|skyscraper earthquake|earthquake fall ~ What happens to buildings in an earthquake? ~ 지진이 나면 건물은 어떻게 돼? ~ Strong buildings can bend a little. So they don't break easily. ~ 튼튼한 건물은 조금 휘어질 수 있어. 그래서 쉽게 부서지지 않아. ~ bend=휘다
building shake|skyscraper shake|building wind|skyscraper wind ~ Do tall buildings move in the wind? ~ 높은 건물은 바람에 움직여? ~ Yes, a tiny bit! It's okay. They are made to move a little. ~ 응, 아주 조금! 괜찮아. 조금 움직이도록 만들었어. ~ wind=바람
building madeof|skyscraper madeof|building build ~ What are buildings made of? ~ 건물은 뭐로 만들어? ~ Big buildings are made of concrete, steel, and glass. ~ 큰 건물은 콘크리트, 강철, 유리로 만들어. ~ glass=유리
concrete|concrete madeof|concrete build|concrete hard ~ What is concrete? ~ 콘크리트가 뭐야? ~ It's a mix of sand, stones, cement, and water. It gets as hard as a rock! ~ 모래, 돌, 시멘트, 물을 섞은 거야. 바위처럼 딱딱해져! ~ hard=딱딱한
steel|steel strongest ~ What is steel? ~ 강철이 뭐야? ~ Steel is a very strong metal. It is like the bones of a building! ~ 강철은 아주 튼튼한 쇠야. 건물의 뼈 같은 거야! ~ metal=금속
glass|glass madeof|glass build ~ What is glass made of? ~ 유리는 뭐로 만들어? ~ Glass is made from sand! Very hot sand melts and turns into glass. ~ 유리는 모래로 만들어! 모래가 아주 뜨거워지면 녹아서 유리가 돼. ~ sand=모래
brick|brick madeof|brick build ~ What are bricks made of? ~ 벽돌은 뭐로 만들어? ~ Many bricks are made of clay. We bake them in a very hot oven, like bread! ~ 벽돌은 보통 찰흙으로 만들어. 빵처럼 아주 뜨거운 가마에 구워! ~ brick=벽돌
building build WHO|building WHO|architect|architect build|house build WHO ~ Who makes buildings? ~ 건물은 누가 만들어? ~ An architect draws the plan. Then many builders build it! ~ 건축가가 설계도를 그려. 그다음 많은 일꾼이 지어! ~ architect=건축가
blueprint ~ What is a blueprint? ~ 설계도가 뭐야? ~ It's a drawing of a building. Builders look at it and build. ~ 건물을 그린 그림이야. 일꾼들이 그걸 보고 지어. ~ plan=계획
building long|skyscraper long|house build long|building build long ~ How long does it take to build a building? ~ 건물을 짓는 데 얼마나 걸려? ~ A small house takes months. A skyscraper takes years! ~ 작은 집은 몇 달 걸려. 마천루는 몇 년이 걸려! ~ year=해, 년
building break_ ~ How do people take down old buildings? ~ 오래된 건물은 어떻게 부숴? ~ Big machines take them down, piece by piece. ~ 큰 기계가 조금씩 조금씩 부숴. ~ machine=기계
elevator|elevator HOW|elevator work|elevator up ~ How does an elevator work? ~ 엘리베이터는 어떻게 움직여? ~ Strong ropes pull it up and down. A motor turns the ropes! ~ 튼튼한 줄이 위아래로 끌어 줘. 모터가 줄을 돌려! ~ rope=줄
elevator fall|elevator die ~ Can an elevator fall? ~ 엘리베이터가 떨어질 수 있어? ~ Don't worry! It has special brakes. They hold it tight. ~ 걱정 마! 특별한 브레이크가 있어. 꽉 잡아 줘. ~ brake=브레이크
elevator fastest|elevator fast ~ How fast is an elevator? ~ 엘리베이터는 얼마나 빨라? ~ In very tall towers, elevators can go up as fast as a car! ~ 아주 높은 탑에서는 자동차만큼 빨리 올라가기도 해! ~ fast=빠른
escalator|escalator work ~ What is an escalator? ~ 에스컬레이터가 뭐야? ~ It's moving stairs! Hold the rail and stand still. ~ 움직이는 계단이야! 손잡이를 잡고 가만히 서 있어. ~ stairs=계단
fire building|fire apartment|fire elevator|fire stairs|elevator fire ~ What do we do if there is a fire? ~ 불이 나면 어떻게 해? ~ Use the stairs, not the elevator. Get out and call 119! ~ 엘리베이터 말고 계단으로 가. 밖으로 나가서 119에 전화해! ~ stairs=계단
window|window WHY|building window ~ Why do buildings have windows? ~ 건물에는 왜 창문이 있어? ~ Windows let the light and air come in. ~ 창문으로 빛과 공기가 들어와. ~ light=빛
window clean|building clean|building window clean|building clean WHO ~ Who cleans the windows of tall buildings? ~ 높은 건물 창문은 누가 닦아? ~ Brave workers hang on ropes and wash them. Some buildings use machines! ~ 용감한 사람들이 줄에 매달려 닦아. 기계를 쓰는 건물도 있어! ~ brave=용감한
building light|skyscraper light|building red|building trafficlight ~ Why are there red lights on tall buildings? ~ 높은 건물 위에는 왜 빨간 불이 있어? ~ The lights tell airplanes, "I'm here!" So planes can stay away. ~ 불빛이 비행기에게 "나 여기 있어!" 하고 알려 줘. 그래서 비행기가 피해 가. ~ airplane=비행기
lightningrod|building thunder|skyscraper thunder ~ What happens when lightning hits a building? ~ 건물에 번개가 치면 어떻게 돼? ~ A metal rod on top catches it. Then it goes safely into the ground. ~ 꼭대기의 쇠막대기가 번개를 잡아. 그러면 안전하게 땅으로 가. ~ lightning=번개
roof|roof slanted|roof WHY|house roof ~ Why are some roofs pointy? ~ 어떤 지붕은 왜 뾰족해? ~ Rain and snow slide down easily! ~ 비랑 눈이 잘 미끄러져 내려가거든! ~ slide=미끄러지다
house|house diff ~ What is a house? ~ 집은 뭐야? ~ A house keeps us warm, dry, and safe. ~ 집은 우리를 따뜻하고, 젖지 않고, 안전하게 해 줘. ~ warm=따뜻한
hanok ~ What is a hanok? ~ 한옥이 뭐야? ~ It's a traditional Korean house. The floor gets warm in winter! ~ 한국의 전통 집이야. 겨울에는 바닥이 따뜻해져! ~ floor=바닥
igloo|igloo hot|ice house ~ What is an igloo? ~ 이글루가 뭐야? ~ It's a house made of snow. The snow keeps the warm air inside! ~ 눈으로 만든 집이야. 눈이 따뜻한 공기를 안에 가둬 줘! ~ snow=눈
castle ~ What is a castle? ~ 성은 뭐야? ~ Kings and queens lived there long ago. The thick walls kept them safe. ~ 옛날에 왕과 여왕이 살았어. 두꺼운 벽이 지켜 줬어. ~ castle=성
lighthouse ~ What is a lighthouse? ~ 등대가 뭐야? ~ It's a tower with a bright light. It helps ships find their way. ~ 밝은 불이 있는 탑이야. 배가 길을 찾게 도와줘. ~ ship=배
bridge|bridge work|bridge fall ~ What is a bridge? ~ 다리는 뭐야? ~ A bridge goes over water or roads. Strong legs and cables hold it up! ~ 다리는 물이나 길 위를 지나가. 튼튼한 기둥과 줄이 받쳐 줘! ~ bridge=다리
tunnel|tunnel build ~ What is a tunnel? ~ 터널이 뭐야? ~ It's a road inside a mountain or under the ground. ~ 산속이나 땅속에 있는 길이야. ~ tunnel=터널
city|city many ~ What is a city? ~ 도시가 뭐야? ~ A city has many people, many cars, and many buildings! ~ 도시에는 사람도, 차도, 건물도 많아! ~ city=도시
hospital ~ What is a hospital? ~ 병원이 뭐야? ~ Doctors and nurses work there. They help sick people get better. ~ 의사와 간호사가 일하는 곳이야. 아픈 사람이 낫게 도와줘.
library ~ What is a library? ~ 도서관이 뭐야? ~ It's a building full of books! You can borrow them. ~ 책이 가득한 건물이야! 빌려 갈 수 있어. ~ borrow=빌리다
museum ~ What is a museum? ~ 박물관이 뭐야? ~ You can see very old and special things there. ~ 아주 오래되고 특별한 것들을 볼 수 있는 곳이야.`;

  facts.apartment = `
apartment ~ What is an apartment? ~ 아파트가 뭐야? ~ It's one big building with many homes inside! ~ 커다란 건물 하나에 집이 많이 있는 거야! ~ home=집
apartment tall|apartment tall WHY|apartment big ~ Why are apartments so tall? ~ 아파트는 왜 그렇게 높아? ~ Many families can live there without using much land. ~ 땅을 많이 쓰지 않고도 여러 가족이 살 수 있거든. ~ family=가족
apartment many|korea apartment|apartment build WHY|apartment live WHY|apartment MANY ~ Why are there so many apartments in Korea? ~ 한국에는 왜 아파트가 많아? ~ Many people want to live in the city. So we build homes on top of homes! // More than half of Korean families live in buildings with many homes. ~ 많은 사람이 도시에 살고 싶어 해. 그래서 집 위에 집을 지어! // 한국 가족의 절반 넘게 여러 집이 모인 건물에 살아. ~ city=도시
apartment tallest|apartment biggest ~ What is the tallest apartment in the world? ~ 세상에서 제일 높은 아파트는 뭐야? ~ It's Central Park Tower in New York. It is 472 meters tall! ~ 뉴욕에 있는 센트럴 파크 타워야. 높이가 472미터야!
apartment floor|apartment floor MANY|floor ~ How many floors does an apartment have? ~ 아파트는 몇 층이야? ~ Some have five floors. Some have more than fifty! ~ 5층짜리도 있고, 50층이 넘는 것도 있어! ~ floor=층
apartment house|apartment diff|apartment house diff ~ What is the difference between a house and an apartment? ~ 주택이랑 아파트는 뭐가 달라? ~ A house is usually for one family. An apartment building is for many families. ~ 주택에는 보통 한 가족이 살아. 아파트에는 여러 가족이 살아.
apartment build|apartment madeof|apartment build WHO|apartment HOW ~ How do people build an apartment? ~ 아파트는 어떻게 지어? ~ First, they dig the ground. Then they build one floor, and another, and another! ~ 먼저 땅을 파. 그다음 한 층, 또 한 층, 또 한 층 올려! ~ dig=파다
apartment long|apartment build long ~ How long does it take to build an apartment? ~ 아파트를 짓는 데 얼마나 걸려? ~ It often takes about three years. That's a long time! ~ 보통 3년쯤 걸려. 정말 오래 걸리지!
apartment fall|apartment earthquake|apartment strongest ~ Is an apartment safe? ~ 아파트는 안전해? ~ Yes! Strong steel bones are inside the walls. ~ 응! 벽 안에 튼튼한 강철 뼈가 있어. ~ safe=안전한
apartment water|apartment water up ~ How does water go up to a tall apartment? ~ 높은 아파트에 물이 어떻게 올라와? ~ A strong pump pushes the water up, up, up! ~ 힘센 펌프가 물을 위로, 위로, 위로 밀어 올려! ~ pump=펌프
heating|apartment heating|apartment hot|korea heating|floor hot ~ How does the floor get warm? ~ 바닥은 어떻게 따뜻해져? ~ Warm water runs in pipes under the floor. So cozy! ~ 바닥 밑 파이프로 따뜻한 물이 지나가. 정말 포근하지! ~ warm=따뜻한
neighbor|apartment neighbor ~ What is a neighbor? ~ 이웃이 뭐야? ~ A neighbor lives near you. You can say hi in the elevator! ~ 이웃은 너와 가까이 사는 사람이야. 엘리베이터에서 인사해 봐! ~ neighbor=이웃
apartment noise|floor noise|neighbor noise|noise WHY ~ Why can't I run in my apartment? ~ 아파트에서는 왜 뛰면 안 돼? ~ Your floor is your neighbor's ceiling! Let's walk like a quiet cat. ~ 우리 집 바닥이 아랫집 천장이거든! 조용한 고양이처럼 걷자. ~ quiet=조용한
apartment number|floor number|apartment door ~ What does the number on my door mean? ~ 우리 집 호수는 무슨 뜻이야? ~ It tells your floor and your home. 1203 means floor 12, home 3! ~ 몇 층 몇 번째 집인지 알려 줘. 1203은 12층 3호야! ~ number=숫자
secret|door secret|apartment secret ~ Can I tell you my door code? ~ 우리 집 비밀번호 알려 줄까? ~ No, no! Keep your door code a secret. Only your family should know. ~ 안 돼, 안 돼! 비밀번호는 비밀로 해. 가족만 알아야 해. ~ secret=비밀
parking|apartment parking|parking down ~ Why is the parking lot underground? ~ 주차장은 왜 지하에 있어? ~ Then there is more room for trees and playgrounds on top! ~ 그러면 위에 나무랑 놀이터를 만들 자리가 많아져! ~ under=아래에
playground|apartment playground ~ What is a playground? ~ 놀이터가 뭐야? ~ It has slides and swings. Let's play outside! ~ 미끄럼틀이랑 그네가 있어. 밖에서 놀자! ~ swing=그네
balcony ~ What is a balcony? ~ 발코니가 뭐야? ~ It's a small space next to the window. Never climb on the rail! ~ 창가에 있는 작은 공간이야. 난간에는 절대 올라가지 마!
penthouse|apartment top|floor top ~ What is a penthouse? ~ 펜트하우스가 뭐야? ~ It's a home at the very top of a building. You can see far away! ~ 건물 맨 꼭대기에 있는 집이야. 멀리까지 볼 수 있어! ~ top=꼭대기
guard|apartment guard ~ What does a security guard do? ~ 경비원은 무슨 일을 해? ~ A guard helps keep the building safe. Let's say thank you! ~ 건물을 안전하게 지켜 줘. 고맙다고 인사하자!
laddertruck|apartment laddertruck ~ How do people move big things to a high floor? ~ 높은 층에 큰 짐을 어떻게 옮겨? ~ In Korea, a ladder truck lifts them to the window! ~ 한국에서는 사다리차가 창문까지 올려 줘! ~ ladder=사다리
apartment elevator|apartment stairs ~ Why do apartments have elevators? ~ 아파트에는 왜 엘리베이터가 있어? ~ Can you walk up 20 floors? Phew! The elevator helps us. ~ 20층을 걸어 올라갈 수 있어? 휴! 엘리베이터가 도와줘. ~ elevator=엘리베이터
apartment tree|building tree|roof tree|roof green ~ Why are there trees near apartments? ~ 아파트 옆에는 왜 나무가 있어? ~ Trees make cool shade and clean air. ~ 나무는 시원한 그늘과 맑은 공기를 줘. ~ shade=그늘
apartment trash|apartment recycle ~ Where does the trash go in an apartment? ~ 아파트 쓰레기는 어디로 가? ~ We sort paper, plastic, and cans. Then trucks take them away. ~ 종이, 플라스틱, 캔을 나눠서 버려. 그러면 트럭이 가져가. ~ can=캔
apartment dog|apartment cat|apartment animal ~ Can a dog live in an apartment? ~ 아파트에 강아지가 살 수 있어? ~ Yes! But the dog needs a walk every day. ~ 응! 그래도 매일 산책이 필요해. ~ walk=산책
apartment win|apartment house win|house win ~ Which is better, a house or an apartment? ~ 주택이랑 아파트 중에 뭐가 더 좋아? ~ Both are great! A home is good when your family is there. ~ 둘 다 좋아! 가족이 있으면 좋은 집이야. ~ home=집
apartment electricity|building electricity ~ How does electricity get to my home? ~ 전기는 우리 집에 어떻게 와? ~ It comes through long wires from a power plant. ~ 발전소에서 긴 전선을 타고 와. ~ wire=전선`;

  facts.climate = `
warming ~ What is global warming? ~ 지구온난화가 뭐야? ~ It means the Earth is slowly getting warmer. ~ 지구가 천천히 따뜻해지고 있다는 뜻이야. ~ Earth=지구
warming WHY|warming cause|earth hot|earth hot WHY|warming HOW|warming happen|greenhouse warming ~ Why is the Earth getting warmer? ~ 지구는 왜 따뜻해져? ~ Some gases act like a warm blanket around the Earth. // Cars, factories, and power plants make too many of them. ~ 어떤 기체들이 지구를 따뜻한 담요처럼 감싸고 있어. // 자동차, 공장, 발전소에서 너무 많이 나와. ~ blanket=담요
greenhouse|greenhouse happen|greenhouse HOW ~ What is a greenhouse gas? ~ 온실가스가 뭐야? ~ It's a gas that keeps heat near the Earth, like a blanket. We need some, but not too much! ~ 담요처럼 지구의 열을 잡아 두는 기체야. 조금은 필요하지만 너무 많으면 안 돼! ~ gas=기체
co2|co2 WHERE|co2 madeof|co2 happen ~ What is carbon dioxide? ~ 이산화탄소가 뭐야? ~ It's a gas you can't see. We breathe it out, and burning gas and coal makes a lot of it. ~ 눈에 안 보이는 기체야. 우리가 내쉬는 숨에도 있고, 석유나 석탄을 태우면 많이 나와. ~ air=공기
warming WHO|warming cause WHO ~ Who made global warming? ~ 지구온난화는 누가 만들었어? ~ People did, by burning lots of coal, oil, and gas. But people can help fix it, too! ~ 사람들이 석탄, 석유, 가스를 많이 태워서 그래. 그래도 사람들이 고칠 수도 있어! ~ people=사람들
fossilfuel|fossilfuel madeof|fossilfuel warming ~ What are coal and oil? ~ 석탄이랑 석유가 뭐야? ~ They were made from plants and tiny sea life, long, long ago. We burn them to get energy. ~ 아주아주 옛날의 식물과 작은 바다 생물이 변해서 됐어. 태워서 에너지를 얻어. ~ burn=태우다
warming MANY ~ How much warmer is the Earth now? ~ 지구가 얼마나 더워졌어? ~ It is more than one degree warmer than long ago. It sounds small, but it's big for the Earth! ~ 옛날보다 1도 넘게 따뜻해졌어. 작아 보여도 지구에게는 큰일이야!
warming hottest|earth hottest ~ When was the Earth the hottest? ~ 지구는 언제 제일 더웠어? ~ The hottest years people have measured were all recent years. ~ 사람들이 재 본 것 중 가장 더운 해는 모두 최근이야.
warming die|earth die|warming worst ~ Is the Earth in danger? ~ 지구가 위험해? ~ The Earth needs our help. Don't worry! Many people are working on it. ~ 지구는 우리 도움이 필요해. 걱정 마! 많은 사람이 노력하고 있어. ~ help=돕다
warming help|earth help|warming save|earth save ~ How can I help the Earth? ~ 지구를 어떻게 도울 수 있어? ~ Turn off the lights, walk more, and use things again! ~ 불을 끄고, 더 많이 걷고, 물건을 다시 쓰자! ~ again=다시
ice melt|ice melt WHY|warming ice|pole ice|pole melt|pole warming ~ Why is the ice melting? ~ 얼음은 왜 녹아? ~ The air and the sea are getting warmer. So the ice melts, drip, drip! ~ 공기와 바다가 따뜻해지고 있어. 그래서 얼음이 똑똑 녹아! ~ melt=녹다
polarbear|polarbear live|polarbear WHERE ~ Where do polar bears live? ~ 북극곰은 어디에 살아? ~ They live in the icy north. Their fur keeps them warm. ~ 얼음이 있는 북쪽에 살아. 털이 따뜻하게 해 줘. ~ fur=털
polarbear warming|polarbear ice|polarbear die|polarbear help|polarbear WHY|polarbear melt ~ Why do polar bears need ice? ~ 북극곰은 왜 얼음이 필요해? ~ They walk on the sea ice to find food. Less ice makes it hard. ~ 바다 얼음 위를 걸어 다니며 먹이를 찾아. 얼음이 줄면 힘들어져. ~ ice=얼음
polarbear eat ~ What do polar bears eat? ~ 북극곰은 뭘 먹어? ~ They mostly eat seals. ~ 주로 물범을 먹어. ~ seal=물범
sealevel|sea tall WHY|sealevel rise|sea rise|warming sea|sealevel warming ~ Why is the sea getting higher? ~ 바다는 왜 높아져? ~ Ice on land melts and runs into the sea. Warm water also gets a little bigger! ~ 땅 위의 얼음이 녹아서 바다로 흘러가. 따뜻한 물은 조금 더 커지기도 해! ~ sea=바다
island warming|island sealevel|island|island die ~ What happens to small islands? ~ 작은 섬들은 어떻게 돼? ~ When the sea goes up, low islands can lose some land. ~ 바다가 높아지면 낮은 섬은 땅이 조금씩 줄어들 수 있어. ~ island=섬
pole|pole cold|pole live ~ What is it like at the North Pole? ~ 북극은 어떤 곳이야? ~ It's very, very cold! There is ice on the sea. ~ 아주아주 추워! 바다 위에 얼음이 있어. ~ cold=추운
penguin polarbear ~ Do penguins and polar bears meet? ~ 펭귄이랑 북극곰은 만나? ~ No! Polar bears live in the north. Wild penguins live mostly in the south. ~ 아니! 북극곰은 북쪽에 살아. 야생 펭귄은 거의 남쪽에 살아. ~ south=남쪽
tree|tree good|tree WHY|tree warming|tree co2|tree help|tree air|tree why_need ~ Why are trees important? ~ 나무는 왜 중요해? ~ Trees take in carbon dioxide and give us oxygen. Thank you, trees! ~ 나무는 이산화탄소를 마시고 산소를 줘. 고마워, 나무야! ~ tree=나무
electricity save|light turnoff|turnoff|electricity turnoff|electricity warming|turnoff WHY ~ Why should we turn off the lights? ~ 왜 불을 꺼야 해? ~ Making electricity can make bad gases, too. So, click! Lights off! ~ 전기를 만들 때도 나쁜 기체가 나올 수 있어. 그러니까 딸깍! 불 끄자! ~ light=불, 빛
electricity|electricity build|electricity madeof|electricity HOW ~ What is electricity? ~ 전기가 뭐야? ~ It's energy that runs through wires. It turns on lights, TVs, and games! ~ 전선을 타고 흐르는 에너지야. 불도, TV도, 게임도 켜 줘! ~ energy=에너지
lightbulb|lightbulb save|lightbulb light ~ What is an LED light? ~ LED 전구가 뭐야? ~ It's a light that uses much less electricity. Good for the Earth! ~ 전기를 훨씬 적게 쓰는 전구야. 지구에 좋아! ~ less=더 적은
recycle|recycle WHY|recycle help|trash recycle ~ Why do we recycle? ~ 왜 재활용을 해? ~ Old things can become new things! Then we make less trash. ~ 헌 물건이 새 물건이 될 수 있어! 그러면 쓰레기가 줄어. ~ recycle=재활용하다
plastic|plastic worst|plastic sea|trash sea|plastic WHY|plastic fish ~ Why is plastic bad for the sea? ~ 플라스틱은 왜 바다에 안 좋아? ~ Fish and turtles may eat it by mistake. Let's use less plastic! ~ 물고기나 거북이가 잘못 먹을 수 있어. 플라스틱을 덜 쓰자! ~ plastic=플라스틱
trash|trash WHERE|trash go ~ Where does trash go? ~ 쓰레기는 어디로 가? ~ Some is recycled. Some is burned, and some is buried. ~ 어떤 건 재활용돼. 어떤 건 태우고, 어떤 건 묻어. ~ trash=쓰레기
electriccar|electriccar warming|electriccar good|electriccar WHY ~ What is an electric car? ~ 전기차가 뭐야? ~ It runs on a big battery. No smoke comes out! ~ 큰 배터리로 달려. 연기가 안 나와! ~ battery=배터리
car warming|car worst|car co2|car air|fossilfuel car ~ Why are cars bad for the air? ~ 자동차는 왜 공기에 안 좋아? ~ Many cars burn gas and make smoke. Walking and buses help! ~ 많은 차가 기름을 태워서 매연을 내. 걷거나 버스를 타면 도움이 돼! ~ walk=걷다
bus help|walkbus|walkbus help|bus warming|bicycle warming|bicycle help ~ Why should we take the bus? ~ 왜 버스를 타야 해? ~ One bus can carry many people. That means fewer cars! ~ 버스 한 대에 많은 사람이 탈 수 있어. 그러면 차가 줄어! ~ bus=버스
solar|solar work|solar sun|solar electricity|solar HOW ~ What is a solar panel? ~ 태양광 패널이 뭐야? ~ It turns sunlight into electricity. No smoke! ~ 햇빛을 전기로 바꿔 줘. 연기가 없어! ~ sunlight=햇빛
windmill|windmill work|windmill spin|windmill electricity|wind electricity ~ What is a wind turbine? ~ 풍력 발전기가 뭐야? ~ The wind turns its big arms. That makes electricity! ~ 바람이 커다란 팔을 돌려. 그러면 전기가 생겨! ~ turn=돌리다
cow warming|methane|cow methane|cow burp|cow fart|cow burp warming|cow fart warming ~ Do cow burps warm the Earth? ~ 소 트림이 지구를 덥게 해? ~ Yes, a little! Cows burp out a gas called methane. Excuse me, cow! ~ 응, 조금! 소는 트림할 때 메탄이라는 기체를 내보내. 실례합니다, 소야! ~ cow=소
warming winter|winter still|warming cold|winter cold warming|warming still|warming snow ~ Why is winter still cold? ~ 온난화인데 왜 겨울은 추워? ~ Weather changes every day. Global warming is about many, many years. ~ 날씨는 매일 바뀌어. 지구온난화는 아주 여러 해에 걸친 이야기야. ~ weather=날씨
warming rain|warming typhoon|warming heatwave|warming summer|heatwave|heatwave WHY|summer hot warming ~ Does global warming change the weather? ~ 지구온난화가 날씨도 바꿔? ~ Yes. There are more very hot days, and some rains get heavier. ~ 응. 아주 더운 날이 많아지고, 비가 더 세게 오기도 해. ~ heavy=무거운, 심한
warming animal|animal hot earth|warming fish|warming penguin|penguin ice ~ What happens to animals when the Earth gets warmer? ~ 지구가 더워지면 동물들은 어떻게 돼? ~ Some animals have to find new homes. We can help them! ~ 어떤 동물은 새 집을 찾아야 해. 우리가 도와줄 수 있어! ~ animal=동물
ozone|ozone warming ~ What is the ozone layer? ~ 오존층이 뭐야? ~ It's like sunglasses for the Earth! It is slowly getting better. ~ 지구의 선글라스 같은 거야! 천천히 좋아지고 있어. ~ sunglasses=선글라스
dust|dust WHY|dust air|dust worst ~ What is fine dust? ~ 미세먼지가 뭐야? ~ It's very tiny dust in the air. On bad days, wear a mask! ~ 공기 속의 아주 작은 먼지야. 심한 날에는 마스크를 써! ~ mask=마스크
water save|save water|water turnoff ~ Why should we save water? ~ 왜 물을 아껴야 해? ~ Clean water is precious. Turn it off when you brush your teeth! ~ 깨끗한 물은 소중해. 양치할 때는 잠그자! ~ clean=깨끗한
food trash|food warming|food save ~ Why should I finish my food? ~ 왜 음식을 남기면 안 돼? ~ Growing food uses water and energy. Take only what you can eat! ~ 음식을 기르는 데 물과 에너지가 들어. 먹을 만큼만 담자!
bring|bring help|bring WHY|plastic bring ~ Why should we use a cup or a bag again? ~ 왜 컵이나 가방을 여러 번 써? ~ Then we throw away less. That's a smart habit! ~ 그러면 덜 버리게 돼. 똑똑한 습관이야! ~ bag=가방
building warming|building help|building earth help|apartment warming|house warming|building save|house save|window hot ~ Can buildings help the Earth? ~ 건물도 지구를 도울 수 있어? ~ Yes! Good walls and windows keep us warm, so we use less energy. ~ 응! 좋은 벽과 창문은 따뜻하게 지켜 줘서 에너지를 덜 써. ~ window=창문
factory|factory warming ~ What does a factory do? ~ 공장은 뭘 하는 곳이야? ~ It makes things like cars and toys. Clean factories make less smoke. ~ 자동차나 장난감 같은 걸 만들어. 깨끗한 공장은 연기를 덜 내. ~ smoke=연기`;

  facts.site = `
site|site build|site happen ~ What happens at a construction site? ~ 공사장에서는 뭘 해? ~ Big machines and workers build new things! Look from far away, okay? ~ 큰 기계와 일꾼들이 새것을 지어! 멀리서만 보자, 알았지? ~ build=짓다
crane|crane lift|crane work ~ What does a crane do? ~ 크레인은 뭘 해? ~ A crane lifts heavy things high up into the sky! ~ 크레인은 무거운 걸 하늘 높이 들어 올려! ~ lift=들어 올리다
crane grow|crane tall|crane up|crane build ~ How does a tower crane get taller? ~ 타워크레인은 어떻게 높아져? ~ It adds new pieces to its own tower. Up, up, up! ~ 자기 기둥에 새 조각을 끼워 넣어. 위로, 위로, 위로! ~ piece=조각
crane fall ~ Why doesn't a crane fall over? ~ 크레인은 왜 안 넘어져? ~ It has a heavy weight on its back arm, and a strong base. ~ 뒤쪽 팔에 무거운 추가 있고, 바닥이 튼튼해. ~ heavy=무거운
crane driver|crane WHO|crane inside ~ Who drives a crane? ~ 크레인은 누가 운전해? ~ A driver sits in a tiny room at the top. Many drivers climb a long ladder! ~ 운전사가 꼭대기의 작은 방에 앉아 있어. 긴 사다리를 타고 올라가는 경우가 많아! ~ climb=오르다
excavator|excavator dig|excavator work ~ What does an excavator do? ~ 굴착기는 뭘 해? ~ It digs big holes with its strong arm. Scoop, scoop! ~ 힘센 팔로 큰 구멍을 파. 푹, 푹! ~ dig=파다
bulldozer|bulldozer push|bulldozer work ~ What does a bulldozer do? ~ 불도저는 뭘 해? ~ It pushes dirt and makes the ground flat. ~ 흙을 밀어서 땅을 평평하게 해. ~ push=밀다
dumptruck|dumptruck work|truck ~ What does a dump truck do? ~ 덤프트럭은 뭘 해? ~ It carries dirt and stones. Then the back goes up, and whoosh! ~ 흙과 돌을 날라. 그다음 뒤가 올라가면서 와르르! ~ truck=트럭
mixer|mixer spin|mixer WHY|mixer concrete ~ Why does a concrete mixer turn? ~ 레미콘은 왜 빙글빙글 돌아? ~ It turns to keep the concrete soft. If it stops, the concrete gets hard! ~ 콘크리트가 굳지 않게 돌아. 멈추면 딱딱해져! ~ turn=돌다
roller ~ What does a road roller do? ~ 롤러차는 뭘 해? ~ It has big heavy wheels. It makes the road flat and smooth! ~ 크고 무거운 바퀴가 있어. 길을 평평하고 매끈하게 만들어! ~ flat=평평한
forklift ~ What does a forklift do? ~ 지게차는 뭘 해? ~ It lifts heavy boxes with two long arms. ~ 긴 팔 두 개로 무거운 상자를 들어. ~ box=상자
hardhat|hardhat wear|hardhat WHY|site wear ~ Why do workers wear hard hats? ~ 일꾼들은 왜 안전모를 써? ~ To keep their heads safe! ~ 머리를 안전하게 지키려고! ~ hat=모자
site die|site go|site fall ~ Can I go into a construction site? ~ 공사장에 들어가도 돼? ~ No, it's dangerous. Watch from outside, with a grown-up. ~ 아니, 위험해. 어른이랑 밖에서 보자. ~ outside=밖
site noise ~ Why are construction sites so loud? ~ 공사장은 왜 시끄러워? ~ The big machines are working hard. Boom, boom! ~ 큰 기계들이 열심히 일하고 있거든. 쿵, 쿵! ~ loud=시끄러운`;

  facts.earth = `
earth ~ What is the Earth? ~ 지구가 뭐야? ~ The Earth is our home planet! It has land, water, and air. ~ 지구는 우리가 사는 행성이야! 땅과 물과 공기가 있어. ~ planet=행성
earth round|earth shape ~ Is the Earth round? ~ 지구는 둥글어? ~ Yes! It is round, like a big blue ball. ~ 응! 커다란 파란 공처럼 둥글어. ~ round=둥근
earth big ~ How big is the Earth? ~ 지구는 얼마나 커? ~ It's very big! Going all the way around is about 40,000 kilometers. ~ 아주 커! 한 바퀴 돌면 약 4만 킬로미터야.
earth old|earth happen ~ How old is the Earth? ~ 지구는 몇 살이야? ~ About four and a half billion years old! ~ 약 45억 살이야!
earth spin|night|night sky|night happen|night WHY ~ Why is it dark at night? ~ 밤에는 왜 어두워? ~ The Earth turns around. At night, our side faces away from the sun. ~ 지구가 빙글 돌아. 밤에는 우리 쪽이 해를 등지고 있어. ~ night=밤
season|season change|season happen|season WHY|summer hot|winter cold ~ Why do we have seasons? ~ 계절은 왜 있어? ~ The Earth is tilted as it goes around the sun. So we get summer and winter! ~ 지구는 기울어진 채 해 둘레를 돌아. 그래서 여름과 겨울이 생겨! ~ season=계절
sky blue|sky color|sky ~ Why is the sky blue? ~ 하늘은 왜 파래? ~ Sunlight has many colors. The air spreads the blue light the most! ~ 햇빛에는 여러 색이 있어. 공기가 파란빛을 가장 많이 퍼뜨려! ~ sky=하늘
sky red|sun red ~ Why is the sky red in the evening? ~ 저녁 하늘은 왜 빨개? ~ The sunlight travels through more air. Blue light spreads away, and red light is left. ~ 햇빛이 더 긴 공기 길을 지나와. 파란빛은 흩어지고 빨간빛이 남아. ~ red=빨간색
rain|rain happen|rain WHY|rain HOW|rain madeof ~ Why does it rain? ~ 비는 왜 와? ~ Tiny water drops in the clouds join together. They get heavy and fall down! ~ 구름 속 작은 물방울이 모여. 무거워지면 떨어져! ~ rain=비
cloud|cloud madeof|cloud HOW ~ What are clouds made of? ~ 구름은 뭐로 만들어졌어? ~ Clouds are made of tiny drops of water and ice. ~ 구름은 아주 작은 물방울과 얼음으로 되어 있어. ~ cloud=구름
snow|snow happen|snow WHY|snow madeof ~ Why does it snow? ~ 눈은 왜 와? ~ When it's very cold, water in the clouds turns into ice crystals. ~ 아주 추우면 구름 속 물이 얼음 조각이 돼. ~ snow=눈
rainbow|rainbow happen|rainbow WHY|rainbow color ~ How do we get a rainbow? ~ 무지개는 어떻게 생겨? ~ Sunlight shines through raindrops. Then we see many colors! ~ 햇빛이 빗방울을 지나가. 그러면 여러 색이 보여! ~ rainbow=무지개
thunder|thunder WHY|thunder sound|thunder happen|thunder die ~ What are thunder and lightning? ~ 천둥이랑 번개가 뭐야? ~ Lightning is a big spark in the sky. Thunder is its loud sound! ~ 번개는 하늘의 커다란 불꽃이야. 천둥은 그 큰 소리야! ~ loud=소리가 큰
wind|wind madeof|wind WHY|wind happen|wind WHERE ~ What is wind? ~ 바람이 뭐야? ~ Wind is moving air. You can't see it, but you can feel it! ~ 바람은 움직이는 공기야. 안 보여도 느낄 수 있어! ~ wind=바람
volcano|volcano happen|volcano hot|volcano WHY ~ What is a volcano? ~ 화산이 뭐야? ~ It's a mountain with hot melted rock under it. Sometimes it goes boom! ~ 밑에 뜨겁게 녹은 돌이 있는 산이야. 가끔 펑 터져! ~ volcano=화산
earthquake|earthquake WHY|earthquake happen|earthquake die ~ Why do earthquakes happen? ~ 지진은 왜 일어나? ~ Big pieces of the ground move and shake. If it shakes, get under a table! ~ 땅의 큰 조각이 움직이면서 흔들려. 흔들리면 책상 밑으로 들어가! ~ shake=흔들리다
mountain|mountain tallest|mountain tall|mountain biggest ~ What is the highest mountain? ~ 제일 높은 산은 뭐야? ~ It's Mount Everest! It is about 8,849 meters high. ~ 에베레스트산이야! 높이가 약 8,849미터야. ~ mountain=산
sea|sea big|sea biggest ~ What is the biggest ocean? ~ 제일 큰 바다는 뭐야? ~ It's the Pacific Ocean. Korea is on its edge! ~ 태평양이야. 한국도 그 가장자리에 있어! ~ ocean=큰 바다
sea salty|sea salt ~ Why is the sea salty? ~ 바다는 왜 짜? ~ Rain and rivers carry salt from the rocks into the sea. ~ 비와 강이 바위의 소금을 바다로 가져가. ~ salty=짠
sea blue|water blue ~ Why is the sea blue? ~ 바다는 왜 파래? ~ Water takes in red light. The blue light comes back to our eyes! ~ 물은 빨간빛을 삼켜. 파란빛이 우리 눈으로 돌아와! ~ blue=파란색
sea deep ~ How deep is the sea? ~ 바다는 얼마나 깊어? ~ The deepest part is about 11 kilometers deep! ~ 가장 깊은 곳은 약 11킬로미터야! ~ deep=깊은
wave|wave WHY|sea wave ~ Why are there waves? ~ 파도는 왜 쳐? ~ The wind pushes the water. Splash! ~ 바람이 물을 밀어. 철썩! ~ wave=파도
sand|sand madeof ~ What is sand? ~ 모래가 뭐야? ~ Sand is tiny, tiny pieces of rock and shell. ~ 모래는 아주아주 작은 돌과 조개 조각이야. ~ sand=모래
desert|desert hot ~ What is a desert? ~ 사막이 뭐야? ~ It's a very dry place. It almost never rains there. ~ 아주 메마른 곳이야. 비가 거의 안 와. ~ dry=마른
leaf|leaf color|leaf red|leaf change|leaf fall|tree leaf fall ~ Why do leaves change color? ~ 나뭇잎은 왜 색이 바뀌어? ~ In fall, the green goes away. Then we see yellow and red! ~ 가을에는 초록색이 사라져. 그러면 노란색과 빨간색이 보여! ~ leaf=나뭇잎
flower|flower smell|flower WHY|flower grow ~ Why do flowers smell nice? ~ 꽃은 왜 향기가 나? ~ The smell calls bees and butterflies. Come here! ~ 향기가 벌과 나비를 불러. 이리 와! ~ flower=꽃
tree grow|tree big|tree old|tree eat ~ How do trees grow? ~ 나무는 어떻게 자라? ~ They need sun, water, and air. They grow a little every year. ~ 해와 물과 공기가 필요해. 해마다 조금씩 자라. ~ grow=자라다
gravity ~ What is gravity? ~ 중력이 뭐야? ~ It pulls everything down to the Earth. That's why you don't float away! ~ 모든 걸 지구로 끌어당겨. 그래서 네가 둥둥 떠다니지 않아! ~ pull=당기다
country MANY|country ~ How many countries are there? ~ 나라는 몇 개야? ~ There are about 195 countries! ~ 약 195개 나라가 있어! ~ country=나라
country biggest ~ What is the biggest country? ~ 제일 큰 나라는 어디야? ~ Russia is the biggest country. ~ 러시아가 제일 커.
country smallest ~ What is the smallest country? ~ 제일 작은 나라는 어디야? ~ It's Vatican City. It's smaller than many parks! ~ 바티칸이야. 웬만한 공원보다 작아! ~ small=작은
korea|korea capital|korea WHERE ~ Where is Korea? ~ 한국은 어디에 있어? ~ Korea is in Asia. Seoul is the capital city! ~ 한국은 아시아에 있어. 서울이 수도야! ~ capital=수도
typhoon|typhoon happen|typhoon WHY ~ What is a typhoon? ~ 태풍이 뭐야? ~ It's a very big storm from the warm sea. Stay inside and stay safe! ~ 따뜻한 바다에서 온 아주 큰 폭풍이야. 집 안에 안전하게 있어! ~ storm=폭풍
tornado ~ What is a tornado? ~ 토네이도가 뭐야? ~ It's wind that spins very, very fast. ~ 아주아주 빨리 도는 바람이야. ~ spin=빙빙 돌다
shadow|shadow WHY ~ What is a shadow? ~ 그림자가 뭐야? ~ Your body blocks the light. The dark shape is your shadow! ~ 네 몸이 빛을 막아. 그 어두운 모양이 그림자야! ~ shadow=그림자
fire|fire hot ~ What is fire? ~ 불이 뭐야? ~ Fire is hot and bright. Never play with it! ~ 불은 뜨겁고 밝아. 절대 불장난하지 마! ~ fire=불
river|river WHERE ~ Where do rivers go? ~ 강은 어디로 가? ~ Most rivers run down to the sea. ~ 강은 대부분 바다로 흘러가. ~ river=강
air|air madeof ~ What is air? ~ 공기가 뭐야? ~ Air is all around us. We need the oxygen in it! ~ 공기는 우리 주변 어디에나 있어. 그 안의 산소가 꼭 필요해! ~ air=공기
water|water madeof|water WHERE|water drink|water why_need ~ Why do we need water? ~ 물은 왜 필요해? ~ Our bodies are more than half water! So drink some every day. ~ 우리 몸은 절반 넘게 물이야! 그러니까 매일 마셔. ~ water=물
ice|water ice|ice cold|ice madeof ~ What is ice? ~ 얼음이 뭐야? ~ Ice is frozen water. Brr, so cold! ~ 얼음은 꽁꽁 언 물이야. 으, 차가워! ~ freeze=얼다`;

  facts.space = `
space|space big ~ What is space? ~ 우주가 뭐야? ~ Space is the huge, dark place outside the Earth. ~ 우주는 지구 밖의 아주 크고 어두운 곳이야. ~ space=우주
sun|sun star ~ What is the sun? ~ 태양이 뭐야? ~ The sun is a star! It gives us light and heat. ~ 태양은 별이야! 빛과 열을 줘. ~ sun=태양
sun hot|sun fire ~ How hot is the sun? ~ 태양은 얼마나 뜨거워? ~ The outside is about 5,500 degrees. Never look right at the sun! ~ 겉은 약 5,500도야. 해를 똑바로 보면 안 돼! ~ hot=뜨거운
sun big|sun earth big ~ How big is the sun? ~ 태양은 얼마나 커? ~ About one million Earths could fit inside it! ~ 안에 지구가 약 100만 개 들어갈 수 있어! ~ big=큰
sun far ~ How far away is the sun? ~ 태양은 얼마나 멀어? ~ It's very far! Its light takes about eight minutes to get here. ~ 아주 멀어! 빛이 여기까지 오는 데 8분쯤 걸려. ~ far=먼
sun die ~ Will the sun go away? ~ 태양이 없어져? ~ Not for billions of years. Don't worry! ~ 수십억 년 동안은 괜찮아. 걱정 마!
moon|moon light ~ What is the moon? ~ 달이 뭐야? ~ It's a big ball of rock. It goes around the Earth! ~ 커다란 돌덩어리 공이야. 지구 둘레를 돌아! ~ moon=달
moon shape|moon change|moon disappear ~ Why does the moon change shape? ~ 달은 왜 모양이 바뀌어? ~ The sun lights one side of the moon. We see more or less of that side each night! ~ 해가 달의 한쪽을 비춰. 밤마다 그 밝은 쪽이 많이 보이거나 적게 보여! ~ shape=모양
moon far|moon go|moon rocket ~ How far is the moon? ~ 달은 얼마나 멀어? ~ A rocket took about three days to get there! // It is about 384,000 kilometers away. ~ 로켓으로 사흘쯤 걸렸어! // 약 38만 4천 킬로미터 떨어져 있어. ~ rocket=로켓
moon first|moon WHO ~ Who went to the moon first? ~ 달에 누가 제일 먼저 갔어? ~ Neil Armstrong was the first to walk on the moon, in 1969. ~ 닐 암스트롱이 1969년에 처음으로 달 위를 걸었어. ~ first=처음
moon rabbit|moon live ~ Is there a rabbit on the moon? ~ 달에 토끼가 있어? ~ It's a fun old story! The dark spots look like a rabbit. ~ 재밌는 옛날이야기야! 어두운 무늬가 토끼처럼 보여. ~ story=이야기
star|star MANY sky|star twinkle|star WHY|star MANY ~ Why do stars twinkle? ~ 별은 왜 반짝여? ~ Their light moves through our wiggly air. Twinkle, twinkle! ~ 별빛이 흔들리는 공기를 지나오거든. 반짝반짝! ~ star=별
planet|planet MANY ~ How many planets are there? ~ 행성은 몇 개야? ~ Eight planets go around our sun! ~ 여덟 개의 행성이 태양을 돌아! ~ eight=여덟
planet biggest|jupiter|jupiter big ~ What is the biggest planet? ~ 제일 큰 행성은 뭐야? ~ It's Jupiter! It's so big that all the other planets could fit inside. ~ 목성이야! 다른 행성이 모두 들어갈 만큼 커. ~ biggest=가장 큰
planet hottest|venus|venus hot ~ What is the hottest planet? ~ 제일 뜨거운 행성은 뭐야? ~ It's Venus! Its thick air keeps the heat in, like a blanket. ~ 금성이야! 두꺼운 공기가 담요처럼 열을 가둬. ~ thick=두꺼운
planet smallest|mercury ~ What is the smallest planet? ~ 제일 작은 행성은 뭐야? ~ It's Mercury. It is closest to the sun! ~ 수성이야. 태양과 가장 가까워!
mars|mars red|planet red ~ Why is Mars red? ~ 화성은 왜 빨개? ~ It has rusty red dust, like an old nail! ~ 오래된 못처럼 녹슨 빨간 먼지가 있거든! ~ dust=먼지
mars live|mars go ~ Can people live on Mars? ~ 화성에서 살 수 있어? ~ Not yet! It's very cold, and we can't breathe the air. ~ 아직은 안 돼! 아주 춥고 숨을 쉴 수 없어. ~ breathe=숨 쉬다
saturn|saturn rings|planet rings ~ What are the rings of Saturn? ~ 토성의 고리는 뭐야? ~ They are pieces of ice and rock. So pretty! ~ 얼음과 돌 조각들이야. 정말 예쁘지! ~ ring=고리
neptune ~ What is Neptune like? ~ 해왕성은 어때? ~ It's blue, cold, and very windy! It's the farthest planet from the sun. ~ 파랗고, 춥고, 바람이 아주 세! 태양에서 가장 먼 행성이야.
pluto ~ Is Pluto a planet? ~ 명왕성은 행성이야? ~ It's called a dwarf planet now. It's very small! ~ 지금은 왜소행성이라고 불러. 아주 작아! ~ small=작은
astronaut|astronaut float|space float ~ Why do astronauts float? ~ 우주비행사는 왜 둥둥 떠? ~ They and their ship are falling around the Earth together. It feels like flying! ~ 우주비행사와 우주선이 함께 지구 둘레를 떨어지며 돌고 있어. 나는 것 같은 느낌이야! ~ float=떠다니다
astronaut poop|space poop|space toilet|astronaut toilet ~ How do astronauts use the toilet? ~ 우주비행사는 화장실을 어떻게 가? ~ The space toilet uses air to pull everything in. Whoosh! ~ 우주 변기는 공기로 빨아들여. 슈웅!
astronaut eat|space eat|space food ~ What do astronauts eat? ~ 우주비행사는 뭘 먹어? ~ They eat food from small bags. No crumbs, please! ~ 작은 봉지에 든 음식을 먹어. 부스러기는 안 돼! ~ bag=봉지
rocket|rocket work|rocket fly|rocket HOW ~ How does a rocket fly? ~ 로켓은 어떻게 날아? ~ Hot gas shoots down, and the rocket goes up! Three, two, one! ~ 뜨거운 가스가 아래로 나가면 로켓이 위로 올라가! 셋, 둘, 하나! ~ up=위로
blackhole ~ What is a black hole? ~ 블랙홀이 뭐야? ~ It pulls so hard that even light can't get out. It's very far from us! ~ 빛도 못 나올 만큼 세게 당겨. 우리한테서 아주 멀리 있어! ~ black=검은색
alien|alien real|alien live ~ Are aliens real? ~ 외계인은 진짜 있어? ~ Nobody has found one yet. What do you think? ~ 아직 아무도 못 찾았어. 네 생각은 어때? ~ yet=아직
comet ~ What is a shooting star? ~ 별똥별이 뭐야? ~ It's a tiny space rock. It burns bright in our sky! ~ 아주 작은 우주 돌이야. 하늘에서 밝게 타! ~ wish=소원
milkyway ~ What is the Milky Way? ~ 은하수가 뭐야? ~ It's our home galaxy. It has billions of stars! ~ 우리가 사는 은하야. 별이 셀 수 없이 많아!
station ~ What is a space station? ~ 우주 정거장이 뭐야? ~ It's a home for astronauts. It flies around the Earth! ~ 우주비행사들의 집이야. 지구 둘레를 날아!
space cold|space sound|space air|space breathe ~ Can you hear sounds in space? ~ 우주에서 소리가 들려? ~ No! There is almost no air there, so it's very quiet. ~ 아니! 공기가 거의 없어서 아주 조용해. ~ quiet=조용한`;

  facts.animal = `
animal|animal many ~ Tell me about animals! ~ 동물 이야기 해 줘! ~ Some animals swim, some fly, and some run. They are all amazing! ~ 헤엄치는 동물, 나는 동물, 달리는 동물이 있어. 다 멋져! ~ animal=동물
animal fastest|cheetah|cheetah fast|animal fast ~ What is the fastest animal? ~ 제일 빠른 동물은 뭐야? ~ On land, it's the cheetah! It's as fast as a car. ~ 땅에서는 치타야! 자동차만큼 빨라. ~ fast=빠른
animal biggest|whale|whale big|animal big ~ What is the biggest animal? ~ 제일 큰 동물은 뭐야? ~ It's the blue whale! It's even bigger than the dinosaurs we know. ~ 대왕고래야! 우리가 아는 공룡보다도 커. ~ whale=고래
whale breathe|dolphin breathe|dolphin fish|whale fish ~ Are whales fish? ~ 고래는 물고기야? ~ No! They breathe air, just like us. ~ 아니! 우리처럼 공기로 숨을 쉬어. ~ breathe=숨 쉬다
animal tallest|giraffe|giraffe tall|animal tall ~ What is the tallest animal? ~ 제일 키가 큰 동물은 뭐야? ~ It's the giraffe! It can look into a second-floor window. ~ 기린이야! 2층 창문을 들여다볼 수 있어. ~ giraffe=기린
giraffe neck|giraffe long ~ Why do giraffes have long necks? ~ 기린은 왜 목이 길어? ~ They can eat leaves from tall trees. Yum! ~ 높은 나무의 잎을 먹을 수 있어. 냠! ~ neck=목
elephant|elephant trunk|elephant nose|elephant big ~ Why do elephants have long noses? ~ 코끼리는 왜 코가 길어? ~ The nose is called a trunk. They use it to drink, smell, and grab things! ~ 그 코를 trunk라고 해. 물도 마시고, 냄새도 맡고, 물건도 잡아! ~ trunk=코끼리 코
lion|lion strongest|lion eat ~ Tell me about lions! ~ 사자 이야기 해 줘! ~ Lions live in families called prides. Roar! ~ 사자는 프라이드라는 가족으로 살아. 어흥! ~ lion=사자
tiger|tiger stripes|lion tiger|tiger win ~ Tell me about tigers! ~ 호랑이 이야기 해 줘! ~ Tigers are the biggest cats. Every tiger has different stripes! ~ 호랑이는 고양이 가족 중에 제일 커. 줄무늬가 모두 달라! ~ stripe=줄무늬
zebra|zebra stripes ~ Why do zebras have stripes? ~ 얼룩말은 왜 줄무늬가 있어? ~ Scientists think stripes help keep biting flies away. Cool, right? ~ 과학자들은 줄무늬가 무는 파리를 쫓는다고 생각해. 멋지지? ~ zebra=얼룩말
penguin|penguin fly|penguin swim|penguin live ~ Can penguins fly? ~ 펭귄은 날 수 있어? ~ No, but they swim so well! It's like flying in the water. ~ 아니, 하지만 수영을 정말 잘해! 물속을 나는 것 같아. ~ swim=수영하다
bird|bird fly|bird HOW|animal fly ~ How do birds fly? ~ 새는 어떻게 날아? ~ They have light bones and strong wings. Flap, flap! ~ 뼈가 가볍고 날개가 튼튼해. 파닥파닥! ~ wing=날개
cat|cat purr|cat sleep ~ Why do cats purr? ~ 고양이는 왜 골골거려? ~ Cats often purr when they feel happy and safe. ~ 고양이는 행복하고 편할 때 자주 골골거려. ~ happy=행복한
dog|dog tail|dog tail WHY ~ Why do dogs wag their tails? ~ 강아지는 왜 꼬리를 흔들어? ~ Often it means, "I'm so happy to see you!" ~ "만나서 정말 기뻐!"라는 뜻일 때가 많아. ~ tail=꼬리
dog chocolate|cat chocolate ~ Can dogs eat chocolate? ~ 강아지가 초콜릿을 먹어도 돼? ~ No! Chocolate makes dogs very sick. ~ 안 돼! 초콜릿을 먹으면 강아지가 많이 아파. ~ sick=아픈
bee|bee honey|honey|honey madeof|honey build ~ How do bees make honey? ~ 벌은 꿀을 어떻게 만들어? ~ They drink sweet juice from flowers. Then they turn it into honey! ~ 꽃에서 달콤한 즙을 모아. 그걸 꿀로 바꿔! ~ honey=꿀
bee sting|bug sting ~ Why do bees sting? ~ 벌은 왜 쏴? ~ They sting when they are scared. Stay calm and move away slowly. ~ 무서울 때 쏴. 침착하게 천천히 피하자. ~ scared=무서운
ant|ant strongest|ant lift ~ Are ants strong? ~ 개미는 힘이 세? ~ Yes! An ant can carry things much heavier than itself. ~ 응! 자기보다 훨씬 무거운 것도 날라. ~ ant=개미
spider|spider web|spider legs ~ Why do spiders make webs? ~ 거미는 왜 거미줄을 만들어? ~ To catch bugs for dinner! Spiders have eight legs. ~ 저녁으로 먹을 벌레를 잡으려고! 거미는 다리가 여덟 개야. ~ web=거미줄
snake|snake shake|snake legs|snake go ~ How do snakes move? ~ 뱀은 어떻게 움직여? ~ They have no legs! They push with their strong bodies. ~ 다리가 없어! 튼튼한 몸으로 밀어서 가. ~ snake=뱀
frog|frog grow|frog change ~ How does a frog grow? ~ 개구리는 어떻게 자라? ~ First it's a tadpole with a tail. Then it grows legs. Ribbit! ~ 처음엔 꼬리 달린 올챙이야. 그다음 다리가 나와. 개굴! ~ frog=개구리
butterfly|butterfly madeof|butterfly change|butterfly grow ~ Where do butterflies come from? ~ 나비는 어디에서 와? ~ A caterpillar sleeps in a little shell. Then it comes out as a butterfly! ~ 애벌레가 작은 껍질 안에서 지내. 그다음 나비가 되어 나와! ~ butterfly=나비
bear|bear hibernate|bear winter|bear sleep ~ Why do bears sleep in winter? ~ 곰은 왜 겨울잠을 자? ~ There is not much food in winter. So they rest and save energy. ~ 겨울에는 먹을 게 별로 없어. 그래서 쉬면서 힘을 아껴. ~ winter=겨울
monkey|monkey banana ~ Do monkeys like bananas? ~ 원숭이는 바나나를 좋아해? ~ Wild monkeys eat fruit, leaves, and bugs. They are very smart! ~ 야생 원숭이는 과일, 잎, 벌레를 먹어. 아주 똑똑해! ~ monkey=원숭이
kangaroo|kangaroo pocket ~ Why do kangaroos have a pocket? ~ 캥거루는 왜 주머니가 있어? ~ Mom kangaroos carry their babies in it. So cozy! ~ 엄마 캥거루가 아기를 넣고 다녀. 정말 포근하지! ~ pocket=주머니
panda|panda eat|panda color ~ What do pandas eat? ~ 판다는 뭘 먹어? ~ They eat bamboo almost all day long. Munch, munch! ~ 거의 하루 종일 대나무를 먹어. 냠냠! ~ bamboo=대나무
rabbit|rabbit earlong|rabbit ear ~ Why do rabbits have long ears? ~ 토끼는 왜 귀가 길어? ~ Long ears hear very well. They help rabbits stay cool, too! ~ 긴 귀로 소리를 잘 들어. 몸을 시원하게도 해 줘! ~ ear=귀
rabbit eat|rabbit carrot ~ What do rabbits eat? ~ 토끼는 뭘 먹어? ~ Mostly grass and hay. Carrots are just a little snack! ~ 주로 풀과 건초를 먹어. 당근은 조금만 먹는 간식이야! ~ grass=풀
squirrel|squirrel eat|squirrel winter ~ Why do squirrels hide nuts? ~ 다람쥐는 왜 도토리를 숨겨? ~ They save them for winter. Sometimes they forget, and a tree grows! ~ 겨울에 먹으려고 모아 둬. 가끔 잊어버리면 나무가 자라! ~ hide=숨기다
owl|owl night|owl up ~ Why do owls stay up at night? ~ 부엉이는 왜 밤에 안 자? ~ They see and hear very well in the dark. Hoo, hoo! ~ 어두운 곳에서도 잘 보고 잘 들어. 부엉, 부엉! ~ owl=부엉이
bat|bat upside|bat night ~ Why do bats hang upside down? ~ 박쥐는 왜 거꾸로 매달려? ~ Then they can just let go and fly away! ~ 그러면 발만 놓고 바로 날 수 있어! ~ bat=박쥐
turtle|turtle slow|turtle shell|turtle old ~ Why do turtles have shells? ~ 거북이는 왜 등껍질이 있어? ~ The shell keeps them safe. It's part of their body! ~ 껍질이 지켜 줘. 몸의 일부야! ~ shell=껍질
crocodile|crocodile teeth ~ Tell me about crocodiles! ~ 악어 이야기 해 줘! ~ Crocodiles lived in the time of the dinosaurs, too. Snap! ~ 악어의 조상은 공룡 시대에도 살았어. 덥석!
cow|cow milk|milk|milk madeof|cow eat ~ Where does milk come from? ~ 우유는 어디에서 와? ~ It comes from cows. Cows eat grass and make milk! ~ 소에게서 와. 소는 풀을 먹고 우유를 만들어! ~ milk=우유
horse|horse sleep|horse stand|horse fast ~ How do horses sleep? ~ 말은 어떻게 자? ~ They can nap standing up! ~ 서서 낮잠을 잘 수 있어! ~ horse=말
chicken egg first|chicken egg|chicken|chicken fly ~ Which came first, the chicken or the egg? ~ 닭이 먼저야, 달걀이 먼저야? ~ Animals laid eggs long before chickens. So I say, the egg! ~ 닭이 있기 훨씬 전부터 동물들은 알을 낳았어. 그러니까 나는 달걀! ~ egg=달걀
mosquito|mosquito sting|mosquito itchy ~ Why do mosquitoes bite? ~ 모기는 왜 물어? ~ Mom mosquitoes need blood to make eggs. Itchy, itchy! ~ 엄마 모기는 알을 만들려면 피가 필요해. 가려워, 가려워! ~ itchy=가려운
bug|bug legs|ladybug|beetle ~ How many legs do bugs have? ~ 곤충은 다리가 몇 개야? ~ Insects have six legs. Let's count! ~ 곤충은 다리가 여섯 개야. 세어 보자! ~ six=여섯
chameleon|chameleon color|chameleon change ~ Why do chameleons change color? ~ 카멜레온은 왜 색을 바꿔? ~ Color shows how they feel. It helps them get warm or cool, too! ~ 색으로 기분을 보여 줘. 몸을 따뜻하거나 시원하게도 해 줘! ~ color=색
camel|camel hump ~ What is in a camel's hump? ~ 낙타 혹에는 뭐가 있어? ~ It's fat, not water! The camel uses it for energy. ~ 물이 아니라 지방이야! 낙타가 에너지로 써.
snail|snail slow|snail shell ~ Why are snails so slow? ~ 달팽이는 왜 느려? ~ They move on just one slimy foot. Take your time, snail! ~ 끈적한 발 하나로 움직여. 천천히 가, 달팽이야! ~ slow=느린
hamster ~ Tell me about hamsters! ~ 햄스터 이야기 해 줘! ~ Hamsters keep food in their cheeks. Puff! ~ 햄스터는 볼에 먹이를 담아. 빵빵! ~ cheek=볼
dolphin|dolphin sleep ~ Are dolphins smart? ~ 돌고래는 똑똑해? ~ Yes! They talk with clicks and whistles. ~ 응! 딸깍 소리와 휘파람 소리로 이야기해. ~ smart=똑똑한
shark|shark teeth|shark teethm|shark die|shark eat ~ How many teeth do sharks have? ~ 상어는 이빨이 몇 개야? ~ They have many rows of teeth. When one falls out, a new one comes! ~ 이빨이 여러 줄이야. 하나가 빠지면 새 이빨이 나와! ~ teeth=이빨
octopus|octopus arms|octopus legs|octopus heart|octopus MANY ~ How many arms does an octopus have? ~ 문어는 팔이 몇 개야? ~ It has eight arms and three hearts! ~ 팔이 여덟 개, 심장이 세 개야! ~ eight=여덟
fish|fish breathe|fish swim|fish sleep ~ How do fish breathe? ~ 물고기는 어떻게 숨을 쉬어? ~ They use gills to get oxygen from the water. ~ 아가미로 물에서 산소를 얻어. ~ fish=물고기
jellyfish|jellyfish sting|jellyfish brain ~ What is a jellyfish? ~ 해파리가 뭐야? ~ It has no brain and no bones. Don't touch! It can sting. ~ 뇌도 뼈도 없어. 만지지 마! 쏠 수 있어. ~ touch=만지다
crab|crab sideways ~ Why do crabs walk sideways? ~ 게는 왜 옆으로 걸어? ~ Their legs bend that way. Left, left, left! ~ 다리가 그쪽으로 구부러지거든. 왼쪽, 왼쪽, 왼쪽! ~ left=왼쪽
starfish|starfish arms ~ What is a starfish? ~ 불가사리가 뭐야? ~ It looks like a star, and it can grow a new arm! ~ 별처럼 생겼고, 팔이 새로 자랄 수 있어! ~ arm=팔`;

  facts.dino = `
dinosaur ~ What is a dinosaur? ~ 공룡이 뭐야? ~ Dinosaurs lived on the Earth long, long ago. Some were huge, and some were tiny! ~ 공룡은 아주아주 옛날에 지구에 살았어. 엄청 큰 것도, 아주 작은 것도 있었어! ~ dinosaur=공룡
dinosaur die|dinosaur die WHY|dinosaur disappear|dinosaur WHERE ~ Why did the dinosaurs disappear? ~ 공룡은 왜 사라졌어? ~ A giant rock from space hit the Earth. It got dark and cold. // That was about 66 million years ago. ~ 우주에서 온 거대한 돌이 지구에 부딪혔어. 어둡고 추워졌어. // 약 6,600만 년 전 일이야. ~ rock=바위
dinosaur WHEN|dinosaur live|dinosaur long|dinosaur old ~ When did dinosaurs live? ~ 공룡은 언제 살았어? ~ Millions and millions of years ago! People were not here yet. ~ 수천만 년도 더 전이야! 아직 사람이 없었어. ~ million=백만
dinosaur biggest|dinosaur big|longneck|longneck neck|dinosaur tallest ~ What was the biggest dinosaur? ~ 제일 큰 공룡은 뭐야? ~ The giant long-necked ones! Some were longer than three buses. ~ 목이 긴 거대한 공룡들이야! 버스 세 대보다 긴 것도 있었어. ~ long=긴
dinosaur smallest ~ What was the smallest dinosaur? ~ 제일 작은 공룡은 뭐야? ~ Some were as small as a chicken! ~ 닭만큼 작은 공룡도 있었어! ~ small=작은
trex|trex strongest|trex eat|trex teeth|dinosaur strongest|trex big|trex teethm ~ Tell me about T. rex! ~ 티라노사우루스 이야기 해 줘! ~ It had a very strong bite and big teeth. But its arms were tiny! ~ 무는 힘이 아주 세고 이빨이 컸어. 그런데 팔은 아주 작았어! ~ tiny=아주 작은
triceratops ~ Tell me about Triceratops! ~ 트리케라톱스 이야기 해 줘! ~ It had three horns on its face. It ate plants. ~ 얼굴에 뿔이 세 개 있었어. 풀을 먹었어. ~ horn=뿔
pteranodon|dinosaur fly ~ Could dinosaurs fly? ~ 공룡도 날 수 있었어? ~ Pteranodon could fly, but it was not a dinosaur. It was a cousin! ~ 프테라노돈은 날았지만 공룡은 아니야. 친척이야! ~ fly=날다
fossil|dinosaur bone|fossil happen|dinosaur HOW ~ How do we know about dinosaurs? ~ 공룡을 어떻게 알아? ~ We find their bones in the rock. They are called fossils! ~ 바위 속에서 뼈를 찾아. 그걸 화석이라고 해! ~ bone=뼈
dinosaur eat ~ What did dinosaurs eat? ~ 공룡은 뭘 먹었어? ~ Many ate plants. Some ate meat. Chomp! ~ 풀을 먹는 공룡이 많았어. 고기를 먹는 공룡도 있었어. 와작! ~ plant=식물
dinosaur egg|dinosaur chicken|dinosaur bird|bird dinosaur ~ Are birds dinosaurs? ~ 새가 공룡이야? ~ Yes! Birds come from small dinosaurs. A chicken is a dinosaur's cousin! ~ 응! 새는 작은 공룡에서 왔어. 닭도 공룡의 친척이야! ~ bird=새
dinosaur real|dinosaur go|dinosaur see ~ Can I see a real dinosaur? ~ 진짜 공룡을 볼 수 있어? ~ You can see real bones in a museum! ~ 박물관에서 진짜 뼈를 볼 수 있어! ~ museum=박물관`;

  facts.body = `
body ~ Tell me about my body! ~ 우리 몸 이야기 해 줘! ~ Your body has bones, muscles, and a busy heart. It's amazing! ~ 네 몸에는 뼈와 근육, 바쁜 심장이 있어. 정말 놀라워! ~ body=몸
heart|heart work|heart big ~ What does my heart do? ~ 심장은 무슨 일을 해? ~ It pumps blood all day and all night. Boom, boom! ~ 밤낮으로 피를 보내 줘. 쿵, 쿵! ~ heart=심장
blood|blood red ~ Why is blood red? ~ 피는 왜 빨개? ~ It has iron in it. That makes it red! ~ 피 속에 철이 있어. 그래서 빨개! ~ red=빨간색
bone|bone MANY|body bone ~ How many bones do we have? ~ 뼈는 몇 개야? ~ Grown-ups have 206 bones. Babies have even more! ~ 어른은 206개야. 아기는 더 많아! ~ bone=뼈
brain|brain work ~ What does my brain do? ~ 뇌는 무슨 일을 해? ~ It helps you think, move, and remember. ~ 생각하고, 움직이고, 기억하게 해 줘. ~ think=생각하다
yawn|yawn WHY ~ Why do we yawn? ~ 하품은 왜 해? ~ Scientists are not sure yet! We often yawn when we are sleepy or bored. ~ 과학자들도 아직 확실히 몰라! 졸리거나 심심할 때 자주 해. ~ sleepy=졸린
sneeze|sneeze WHY ~ Why do we sneeze? ~ 재채기는 왜 해? ~ Your nose pushes out dust and germs. Achoo! Cover your mouth. ~ 코가 먼지와 세균을 밀어내. 에취! 입을 가리자. ~ nose=코
hiccup|hiccup WHY|hiccup help ~ Why do we get hiccups? ~ 딸꾹질은 왜 해? ~ A muscle under your lungs jumps. Hic! It stops soon. ~ 폐 아래 근육이 깜짝 뛰어. 딸꾹! 금방 멈춰. ~ jump=뛰다
sleep|sleep WHY|sleep why_need ~ Why do we have to sleep? ~ 왜 자야 해? ~ Your body rests and grows while you sleep. ~ 자는 동안 몸이 쉬고 자라. ~ sleep=자다
dream|dream WHY ~ Why do we dream? ~ 꿈은 왜 꿔? ~ Your brain is busy at night, too. It makes little stories! ~ 뇌는 밤에도 바빠. 작은 이야기를 만들어! ~ dream=꿈
hair|hair grow|hair color ~ Why does hair grow? ~ 머리카락은 왜 자라? ~ Hair keeps your head warm and safe. It grows a little every day. ~ 머리를 따뜻하고 안전하게 해 줘. 매일 조금씩 자라. ~ hair=머리카락
teeth fallout|teeth|teeth fall|teeth WHY|teeth grow ~ Why do my teeth fall out? ~ 이는 왜 빠져? ~ Baby teeth fall out so big teeth can come. You are growing up! ~ 아기 이가 빠져야 큰 이가 나와. 네가 크고 있는 거야! ~ tooth=이
teeth brush|teeth clean|brush WHY ~ Why do I have to brush my teeth? ~ 왜 이를 닦아야 해? ~ To wash away germs and sugar. Brush, brush, brush! ~ 세균과 설탕을 씻어 내려고. 치카치카! ~ brush=닦다
fart|fart WHY|fart smell ~ Why do we fart? ~ 방귀는 왜 뀌어? ~ There is gas in your tummy, and it has to come out. Everybody does it! Hee hee. ~ 배 속에 가스가 있는데 나와야 하거든. 누구나 뀌어! 히히. ~ everybody=모두
burp|burp WHY ~ Why do we burp? ~ 트림은 왜 해? ~ You swallow air when you eat or drink. Then it comes back up. Excuse me! ~ 먹거나 마실 때 공기도 삼켜. 그게 다시 올라와. 실례합니다! ~ excuse me=실례합니다
poop|poop WHY|poop smell|poop color ~ Why do we poop? ~ 똥은 왜 눠? ~ Your body keeps the good parts of food. The rest comes out! ~ 몸이 음식의 좋은 부분만 가져가. 나머지가 나와! ~ wash=씻다
pee|pee WHY|pee yellow ~ Why do we pee? ~ 오줌은 왜 눠? ~ Your body sends out water it doesn't need. Then wash your hands! ~ 몸이 필요 없는 물을 내보내. 그다음 손을 씻자!
tear|tear WHY|eye tear ~ Why do we cry? ~ 눈물은 왜 나? ~ Tears come when we are sad, hurt, or very happy. It's okay to cry. ~ 슬프거나, 아프거나, 아주 기쁠 때 나와. 울어도 괜찮아. ~ cry=울다
sweat|sweat WHY ~ Why do we sweat? ~ 땀은 왜 나? ~ Sweat cools your body down. Phew! ~ 땀이 몸을 식혀 줘. 휴! ~ cool=시원한
tummy|tummy growl|tummy sound|growl ~ Why does my tummy make sounds? ~ 배에서 왜 소리가 나? ~ Food and air are moving inside. Maybe you are hungry! ~ 안에서 음식과 공기가 움직여. 배고픈가 봐! ~ hungry=배고픈
eye|eye WHY|eye work ~ Why do we blink? ~ 눈은 왜 깜빡여? ~ Blinking keeps your eyes wet and clean. ~ 깜빡이면 눈이 촉촉하고 깨끗해져. ~ eye=눈
nose|nose WHY ~ Why does my nose run? ~ 콧물은 왜 나? ~ Your nose washes out germs. Use a tissue! ~ 코가 세균을 씻어 내. 휴지를 쓰자! ~ tissue=휴지
germ|germ worst ~ What are germs? ~ 세균이 뭐야? ~ They are too small to see. Some can make you sick. ~ 너무 작아서 안 보여. 어떤 건 아프게 해. ~ germ=세균
hands|hands WHY|hands clean ~ Why do I have to wash my hands? ~ 왜 손을 씻어야 해? ~ Soap and water send germs away. Bye-bye, germs! ~ 비누와 물이 세균을 쫓아내. 잘 가, 세균아! ~ hand=손
shot|shot WHY|shot die ~ Why do we get shots? ~ 주사는 왜 맞아? ~ Some shots teach your body to fight germs. It hurts a little, but you are brave! ~ 어떤 주사는 몸이 세균과 싸우는 법을 알려 줘. 조금 아프지만 넌 용감해! ~ brave=용감한
body grow|body big|grow HOW|grow|grow tall ~ How do I grow tall? ~ 어떻게 하면 키가 커? ~ Eat well, sleep well, and play a lot! ~ 잘 먹고, 잘 자고, 많이 놀아! ~ grow=자라다
nail|nail grow ~ Why do we have fingernails? ~ 손톱은 왜 있어? ~ They protect your fingers. They keep growing, so we cut them. ~ 손가락을 지켜 줘. 계속 자라서 잘라. ~ finger=손가락
fingerprint ~ What is a fingerprint? ~ 지문이 뭐야? ~ It's the tiny lines on your finger. Nobody has the same ones as you! ~ 손가락의 작은 줄무늬야. 너와 똑같은 사람은 없어! ~ same=같은
bellybutton ~ Why do I have a belly button? ~ 배꼽은 왜 있어? ~ When you were a baby in Mom's tummy, food came through there! ~ 엄마 배 속의 아기였을 때, 거기로 영양분이 들어왔어! ~ baby=아기
skin|skin color ~ Why do people have different skin colors? ~ 사람마다 왜 피부색이 달라? ~ Skin has different amounts of color in it. All colors are beautiful! ~ 피부마다 색소의 양이 달라. 모든 색이 아름다워! ~ beautiful=아름다운
sickcold|sickcold WHY ~ Why do we catch a cold? ~ 감기는 왜 걸려? ~ Tiny viruses get in your body. Rest and drink warm water! ~ 아주 작은 바이러스가 몸에 들어와. 쉬면서 따뜻한 물을 마셔! ~ rest=쉬다
scab|scab WHY ~ What is a scab? ~ 상처 딱지가 뭐야? ~ It's like a bandage from your body. Don't pick it! ~ 몸이 만든 반창고 같은 거야. 떼지 마!
ear|ear work|ear WHY ~ How do my ears work? ~ 귀는 어떻게 들어? ~ Sound shakes a tiny drum inside your ear! ~ 소리가 귓속의 작은 북을 흔들어! ~ ear=귀
itchy|itchy WHY ~ Why am I ticklish? ~ 왜 간지러워? ~ Your brain is surprised by the touch. Hee hee! ~ 닿는 느낌에 뇌가 깜짝 놀라. 히히!`;

  facts.food = `
food|food why_need|eat WHY ~ Why do we eat food? ~ 음식은 왜 먹어? ~ Food gives us energy to play and grow! ~ 음식은 놀고 자랄 힘을 줘! ~ food=음식
icecream|icecream madeof|icecream build|icecream melt ~ What is ice cream made of? ~ 아이스크림은 뭐로 만들어? ~ Milk, cream, and sugar. Then we freeze it. Yum! ~ 우유, 크림, 설탕으로 만들어. 그다음 얼려. 냠! ~ ice cream=아이스크림
chocolate|chocolate madeof|chocolate build ~ Where does chocolate come from? ~ 초콜릿은 어디에서 와? ~ It comes from beans on a cacao tree! ~ 카카오나무의 열매 씨앗에서 와! ~ bean=콩
bread|bread madeof|bread build|bread grow ~ How do we make bread? ~ 빵은 어떻게 만들어? ~ We mix flour, water, and yeast. Yeast makes it puffy! ~ 밀가루, 물, 효모를 섞어. 효모가 빵을 부풀려! ~ bread=빵
cheese|cheese madeof|cheese build ~ What is cheese made of? ~ 치즈는 뭐로 만들어? ~ Cheese is made from milk. ~ 치즈는 우유로 만들어. ~ cheese=치즈
rice|rice madeof|rice grow|rice WHERE ~ Where does rice come from? ~ 쌀은 어디에서 와? ~ Farmers grow it in wet fields. Thank you, farmers! ~ 농부들이 물 있는 논에서 길러. 고맙습니다! ~ rice=쌀, 밥
kimchi|kimchi spicy|kimchi madeof|kimchi red ~ Why is kimchi spicy? ~ 김치는 왜 매워? ~ It has red pepper powder in it. Hot, hot! ~ 고춧가루가 들어 있어. 매워, 매워! ~ spicy=매운
sugar|sugar eat|sugar teeth|sugar worst|sugar good|sugar WHY ~ Why can't I eat a lot of candy? ~ 왜 사탕을 많이 먹으면 안 돼? ~ Too much sugar hurts your teeth. A little is okay! ~ 설탕이 너무 많으면 이가 아파. 조금은 괜찮아! ~ candy=사탕
vegetable|vegetable good|vegetable eat|vegetable WHY ~ Why should I eat vegetables? ~ 왜 채소를 먹어야 해? ~ They help you stay strong and healthy. Try one bite! ~ 튼튼하고 건강하게 해 줘. 한 입만 먹어 봐! ~ vegetable=채소
popcorn|popcorn pop|popcorn WHY ~ Why does popcorn pop? ~ 팝콘은 왜 터져? ~ There is a little water inside the corn. It gets hot, and pop! ~ 옥수수 안에 물이 조금 있어. 뜨거워지면 펑! ~ pop=펑 터지다
egg|egg inside ~ What is inside an egg? ~ 달걀 안에는 뭐가 있어? ~ A yellow part and a clear part. They turn white when we cook them! ~ 노른자와 투명한 부분이 있어. 익히면 투명한 데가 하얘져! ~ egg=달걀
fruit|fruit good ~ Is fruit good for me? ~ 과일은 몸에 좋아? ~ Yes! Fruit has vitamins. And it's sweet! ~ 응! 비타민이 있어. 게다가 달콤해! ~ fruit=과일
pizza|pizza WHERE|pizza madeof|pizza first ~ Where does pizza come from? ~ 피자는 어디에서 왔어? ~ The pizza we know comes from Italy! ~ 우리가 아는 피자는 이탈리아에서 왔어! ~ pizza=피자
onion|onion tear|onion eye ~ Why do onions make us cry? ~ 양파는 왜 눈물이 나게 해? ~ When we cut an onion, a gas comes out. It stings our eyes! ~ 양파를 자르면 가스가 나와. 그게 눈을 따갑게 해! ~ onion=양파
salt|salt madeof|salt WHERE ~ Where does salt come from? ~ 소금은 어디에서 와? ~ It comes from the sea and from under the ground. ~ 바다와 땅속에서 와. ~ salt=소금
lemon|lemon sour ~ Why are lemons sour? ~ 레몬은 왜 셔? ~ They have a lot of acid in them. Pucker up! ~ 산이 많이 들어 있어. 입이 오므라들어! ~ sour=신
banana|banana yellow ~ Why are bananas yellow? ~ 바나나는 왜 노래? ~ They start green. They turn yellow when they are ready to eat! ~ 처음엔 초록색이야. 먹을 때가 되면 노래져! ~ yellow=노란색
noodle|noodle madeof ~ What are noodles made of? ~ 국수는 뭐로 만들어? ~ Many noodles are made of flour and water. Slurp! ~ 밀가루와 물로 많이 만들어. 후루룩! ~ noodle=국수
carrot|carrot eye|carrot good ~ Are carrots good for my eyes? ~ 당근은 눈에 좋아? ~ Yes, they have vitamin A. Your eyes need it! ~ 응, 비타민 A가 있어. 눈에 필요한 거야! ~ carrot=당근
watermelon|watermelon eat|watermelon inside ~ Can I eat watermelon seeds? ~ 수박씨를 먹어도 돼? ~ If you swallow one, it's okay. A watermelon won't grow in your tummy! ~ 하나쯤 삼켜도 괜찮아. 배 속에서 수박이 자라진 않아! ~ seed=씨앗`;

  facts.ride = `
airplane|airplane fly|airplane HOW|airplane float ~ How does an airplane fly? ~ 비행기는 어떻게 날아? ~ Engines push it forward. Air moves around the wings and lifts it up! ~ 엔진이 앞으로 밀어. 공기가 날개를 지나가며 들어 올려! ~ wing=날개
car|car shake|car work|car HOW|car fast ~ How does a car move? ~ 자동차는 어떻게 움직여? ~ An engine or a motor turns the wheels. Vroom! ~ 엔진이나 모터가 바퀴를 돌려. 부릉! ~ wheel=바퀴
train|train shake|train work|train long|train fast ~ How do trains move? ~ 기차는 어떻게 움직여? ~ Trains roll on metal tracks. Many of them use electricity. ~ 기차는 쇠로 된 철길 위를 달려. 전기로 달리는 게 많아. ~ train=기차
ktx|ktx fast|train fastest|korea train ~ How fast is the KTX? ~ KTX는 얼마나 빨라? ~ It can go about 300 kilometers an hour. Whoosh! ~ 한 시간에 약 300킬로미터를 가. 슈웅! ~ fast=빠른
subway|subway down|subway WHY ~ Why does the subway go underground? ~ 지하철은 왜 땅속으로 다녀? ~ The city is full of roads and buildings. Under the ground, there is room! ~ 도시 위에는 길과 건물이 가득해. 땅속에는 자리가 있어! ~ under=아래에
ship|ship float|ship HOW ~ How does a big ship float? ~ 큰 배는 어떻게 떠? ~ It's wide and full of air, so the water can hold it up! ~ 넓고 안에 공기가 가득해서 물이 받쳐 줄 수 있어! ~ float=뜨다
submarine|submarine down|submarine float ~ How does a submarine go down? ~ 잠수함은 어떻게 내려가? ~ It takes in water to get heavy. Then down, down, down! ~ 물을 넣어서 무거워져. 그러면 아래로, 아래로, 아래로! ~ down=아래로
helicopter|helicopter fly ~ How does a helicopter fly? ~ 헬리콥터는 어떻게 날아? ~ The big blades on top spin fast. It can stay still in the air! ~ 위에 있는 큰 날개가 빨리 돌아. 공중에 가만히 떠 있을 수도 있어! ~ spin=돌다
bicycle|bicycle fall|bicycle HOW ~ How do I ride a bike? ~ 자전거는 어떻게 타? ~ Wear a helmet, push the pedals, and look ahead! ~ 헬멧을 쓰고, 페달을 밟고, 앞을 봐! ~ bike=자전거
firetruck|firetruck red ~ Why are fire trucks red? ~ 소방차는 왜 빨간색이야? ~ Red is easy to see. "Move, please! We are coming!" ~ 빨간색은 눈에 잘 띄어. "비켜 주세요! 우리가 가요!" ~ red=빨간색
ambulance|ambulance sound ~ What does an ambulance do? ~ 구급차는 뭘 해? ~ It takes sick people to the hospital fast. Cars must make way! ~ 아픈 사람을 병원에 빨리 데려가. 차들은 길을 비켜 줘야 해! ~ hospital=병원
bus|bus big ~ Tell me about buses! ~ 버스 이야기 해 줘! ~ A bus carries many people at once. Beep, beep! ~ 버스는 한 번에 많은 사람을 태워. 빵빵! ~ bus=버스
trafficlight|trafficlight color|trafficlight red|trafficlight green ~ What do traffic lights mean? ~ 신호등은 무슨 뜻이야? ~ Red means stop, and green means go. Look both ways first! ~ 빨간불은 멈춤, 초록불은 출발이야. 먼저 양쪽을 봐! ~ stop=멈추다
balloon|balloon fly|balloon float ~ How does a hot air balloon fly? ~ 열기구는 어떻게 날아? ~ Hot air is lighter than cold air. So it goes up! ~ 뜨거운 공기는 찬 공기보다 가벼워. 그래서 올라가! ~ light=가벼운
wheel|wheel round|wheel first ~ Why are wheels round? ~ 바퀴는 왜 둥글어? ~ Round things roll! A square wheel would go bump, bump, bump. ~ 둥근 건 잘 굴러가! 네모 바퀴는 덜컹덜컹할 거야. ~ round=둥근
policecar ~ What do police officers do? ~ 경찰은 무슨 일을 해? ~ They keep people safe. If you get lost, ask them for help! ~ 사람들을 안전하게 지켜 줘. 길을 잃으면 도와 달라고 해! ~ safe=안전한
seatbelt|seatbelt wear|seatbelt WHY|car seatbelt ~ Why do I wear a seat belt? ~ 안전벨트는 왜 매? ~ It holds you safe when the car stops fast. Click! ~ 차가 갑자기 멈출 때 꼭 잡아 줘. 딸깍! ~ click=딸깍`;

  facts.daily = `
robot|robot work|robot build ~ What is a robot? ~ 로봇이 뭐야? ~ It's a machine that can do jobs for people. Beep, boop! ~ 사람 대신 일할 수 있는 기계야. 삐빅! ~ robot=로봇
computer|computer work ~ How does a computer work? ~ 컴퓨터는 어떻게 움직여? ~ It follows instructions very, very fast. People write them! ~ 명령을 아주아주 빨리 따라 해. 사람이 그 명령을 써! ~ computer=컴퓨터
internet|internet work ~ What is the internet? ~ 인터넷이 뭐야? ~ It connects computers all over the world. ~ 전 세계의 컴퓨터를 이어 줘. ~ connect=잇다
phone|phone work ~ How does a phone work? ~ 전화기는 어떻게 돼? ~ It sends your voice through the air with radio waves. ~ 전파로 네 목소리를 보내. ~ voice=목소리
battery|battery work ~ What is a battery? ~ 건전지가 뭐야? ~ It keeps energy inside. It makes toys move! ~ 안에 에너지를 담아 둬. 장난감을 움직이게 해! ~ toy=장난감
magnet|magnet work|magnet steel ~ What is a magnet? ~ 자석이 뭐야? ~ It pulls iron things. Click! Never put one in your mouth. ~ 쇠붙이를 끌어당겨. 찰칵! 절대 입에 넣지 마. ~ magnet=자석
paper|paper madeof|paper tree|paper build ~ What is paper made of? ~ 종이는 뭐로 만들어? ~ Paper is made from trees. So let's use both sides! ~ 종이는 나무로 만들어. 그러니까 양쪽 다 쓰자! ~ paper=종이
money|money WHY|money build ~ Why do we need money? ~ 돈은 왜 필요해? ~ We trade it for things like food and toys. ~ 음식이나 장난감 같은 것과 바꿔. ~ money=돈
santa|santa real|santa live|santa WHERE|christmas santa ~ Is Santa real? ~ 산타는 진짜 있어? ~ Ho, ho, ho! Santa is part of the magic of Christmas. What present do you want? ~ 호, 호, 호! 산타는 크리스마스 마법의 한 부분이야. 무슨 선물 받고 싶어? ~ present=선물
ghost|ghost real|ghost die ~ Are ghosts real? ~ 유령은 진짜 있어? ~ Ghosts and monsters are in stories. You are safe! ~ 유령이랑 괴물은 이야기 속에 있어. 넌 안전해! ~ story=이야기
english|english learn|english WHY ~ Why do I learn English? ~ 영어는 왜 배워? ~ You can make friends all over the world! ~ 전 세계 친구를 사귈 수 있어! ~ friend=친구
school WHY|school|school go WHY ~ Why do we go to school? ~ 학교는 왜 가? ~ To learn new things and make friends! ~ 새로운 걸 배우고 친구를 사귀려고! ~ school=학교
time|clock ~ What time is it? ~ 지금 몇 시야? ~ I don't have a watch! Can you look at a clock for me? ~ 나는 시계가 없어! 네가 시계를 봐 줄래? ~ clock=시계
today ~ What day is it today? ~ 오늘 무슨 요일이야? ~ Let's look at a calendar together! ~ 같이 달력을 보자! ~ today=오늘
soccer|soccer players|soccer MANY ~ How many players are on a soccer team? ~ 축구는 몇 명이 해? ~ Eleven players on each team. Goal! ~ 한 팀에 열한 명이야. 골! ~ team=팀
baseball|baseball players|baseball MANY ~ How many players are on a baseball team? ~ 야구는 몇 명이 해? ~ Nine players play on each side. Home run! ~ 한 팀에 아홉 명이 뛰어. 홈런! ~ nine=아홉
firefighter|firefighter work ~ What do firefighters do? ~ 소방관은 무슨 일을 해? ~ They put out fires and save people. So brave! ~ 불을 끄고 사람을 구해. 정말 용감해! ~ fire=불
doctor ~ What do doctors do? ~ 의사는 무슨 일을 해? ~ They find out why you are sick and help you feel better. ~ 왜 아픈지 알아내고 낫게 도와줘. ~ doctor=의사
music ~ What is music? ~ 음악이 뭐야? ~ Music is sounds that make us feel something. La, la, la! ~ 음악은 마음을 움직이는 소리야. 랄랄라! ~ music=음악
bubble|bubble round|bubble pop ~ Why are bubbles round? ~ 비눗방울은 왜 둥글어? ~ The soapy skin pulls in from every side. So it makes a ball! ~ 비누 막이 사방에서 안으로 당겨. 그래서 공 모양이 돼! ~ bubble=비눗방울
olympics ~ What are the Olympics? ~ 올림픽이 뭐야? ~ It's a big sports party for the whole world! ~ 전 세계가 모이는 큰 운동 잔치야! ~ world=세계
hangul|king|hangul build WHO|hangul WHO ~ Who made Hangul? ~ 한글은 누가 만들었어? ~ King Sejong made it, so everyone could read and write! ~ 세종대왕이 모두가 읽고 쓸 수 있게 만들었어! ~ read=읽다
lego|lego build|lego building ~ Can I build a tower with blocks? ~ 블록으로 탑을 쌓을 수 있어? ~ Yes! Make the bottom wide, and it won't fall. ~ 응! 아래를 넓게 하면 안 무너져. ~ bottom=아래쪽
mirror ~ How does a mirror work? ~ 거울은 어떻게 비쳐? ~ Light bounces off it and comes back to you. Hello, me! ~ 빛이 튕겨서 너에게 돌아와. 안녕, 나! ~ mirror=거울
toilet|toilet WHERE|toilet water ~ Where does toilet water go? ~ 변기 물은 어디로 가? ~ It goes down pipes to a place that cleans the water. ~ 파이프를 타고 물을 깨끗이 하는 곳으로 가. ~ pipe=파이프
birthday|birthday WHY ~ Why do we have birthdays? ~ 생일은 왜 있어? ~ It's the day you were born. Everyone is happy you are here! ~ 네가 태어난 날이야. 네가 있어서 모두 기뻐! ~ birthday=생일
christmas ~ What is Christmas? ~ 크리스마스가 뭐야? ~ It's on December 25. People share gifts and love. ~ 12월 25일이야. 선물과 사랑을 나눠. ~ gift=선물
red blue|red blue mix ~ What do red and blue make? ~ 빨강이랑 파랑을 섞으면? ~ Red and blue make purple! ~ 빨강과 파랑을 섞으면 보라색이야! ~ purple=보라색
blue yellow|blue yellow mix ~ What do yellow and blue make? ~ 노랑이랑 파랑을 섞으면? ~ Yellow and blue make green! ~ 노랑과 파랑을 섞으면 초록색이야! ~ green=초록색
red yellow|red yellow mix ~ What do red and yellow make? ~ 빨강이랑 노랑을 섞으면? ~ Red and yellow make orange! ~ 빨강과 노랑을 섞으면 주황색이야! ~ orange=주황색
bath|bath WHY|bath why_need ~ Why do I have to take a bath? ~ 목욕은 왜 해야 해? ~ It washes off dirt and germs. And bubbles are fun! ~ 때와 세균을 씻어 내. 거품도 재밌고! ~ bath=목욕
tv|tv work|tv worst ~ Can I watch a lot of TV? ~ TV를 많이 봐도 돼? ~ A little is okay. Then rest your eyes and play! ~ 조금은 괜찮아. 그다음 눈을 쉬고 놀자! ~ play=놀다`;

  window.TALK_FACTS = { ent, att, wh, facts };
  // 출처(2026-12-26 확인): 부르즈 할리파·초고층 건물 en.wikipedia.org, 롯데월드타워 skyscrapercenter.com, 엘시티 en.wikipedia.org,
  // 에펠탑 toureiffel.paris, 타이베이 101 structuremag.org, 최초의 마천루 history.com, 가장 높은 주거 건물 guinnessworldrecords.com,
  // 기온 wmo.int, 온난화 원인·해수면 science.nasa.gov/kids, 북극곰 worldwildlife.org, 타워크레인 scienceabc.com
  // 그 밖의 내용은 널리 알려진 상식이며 하나하나 웹 자료와 대조하지는 않았다
})();
