// 상식 퀴즈: 주제마다 문제를 내고, 답한 뒤에 까닭을 한 문장 들려준다 (네 친구 모두)
//
// 한 줄에 문제 하나: 단계 ~ id ~ 그림 ~ 질문 ~ 맞는 보기 ~ 틀린 보기 ~ 틀린 보기 ~ 답 ~ 까닭   (모두 '영어|한국어')
//   보기에서 '=' 뒤는 알아들을 말(쉼표로 나눔). 없으면 보기 글자 그대로 찾는다
//   그림은 trivia-pics.js의 이름이거나 그림 글자(이모지)다. 답이 드러나지 않는 것으로 고른다
//   id는 바꾸지 않는다. 답과 까닭은 문장마다 녹음한다 (문제 하나 = 친구마다 세 문장쯤)
// 까닭은 확인한 사실만 적는다. "세상에서 제일 높은 건물"처럼 곧 바뀔 수 있는 기록은 문제로 내지 않는다
// 주제를 더하려면 TOPICS와 TEXT에 더한다. 대화와 이어지는 부분은 index.html의 bookTurn. 시험: node tools/talk-check/trivia.js
window.TALK_TRIVIA = (() => {
  const TOPICS = {
    building: { pill: ['🏛️', '건물 퀴즈'], start: ["Yay! Let's play the building quiz!", '야호! 건물 퀴즈 하자!'], en: 'building|buildings|landmark|landmarks|tower|towers', ko: /건물|랜드마크|건축|탑퀴즈/ },
    earth: { pill: ['🌏', '지구 퀴즈'], start: ["Yay! Let's play the Earth quiz!", '야호! 지구 퀴즈 하자!'], en: 'earth|environment|climate|weather', ko: /지구|환경|날씨/ },
    animal: { pill: ['🐾', '동물 퀴즈'], start: ["Yay! Let's play the animal quiz!", '야호! 동물 퀴즈 하자!'], en: 'animal|animals|nature|plant|plants', ko: /동물|식물|자연|곤충/ },
    safety: { pill: ['🦺', '안전 퀴즈'], start: ["Yay! Let's play the safety quiz!", '야호! 안전 퀴즈 하자!'], en: 'safety|safe|school', ko: /안전|학교|생활/ },
    people: { pill: ['🧑‍🔬', '인물 퀴즈'], start: ["Yay! Let's play the famous people quiz!", '야호! 인물 퀴즈 하자!'], en: 'people|person|famous|hero|heroes', ko: /인물|위인|사람/ },
  };
  const TEXT = {
    building: `
1 ~ eiffel ~ eiffel ~ Where is the Eiffel Tower?|에펠탑은 어느 나라에 있을까? ~ France=france,paris|프랑스=프랑스,파리 ~ Korea|한국 ~ Egypt|이집트 ~ The Eiffel Tower is in France!|에펠탑은 프랑스에 있어! ~ It is made of iron, so it gets a little taller on hot days.|쇠로 만들어서 더운 날에는 키가 조금 커져.
1 ~ pyramid ~ pyramid ~ Where are the Great Pyramids?|커다란 피라미드는 어느 나라에 있을까? ~ Egypt|이집트 ~ Italy|이탈리아 ~ Canada|캐나다 ~ The Great Pyramids are in Egypt!|커다란 피라미드는 이집트에 있어! ~ They were built as tombs for kings a long, long time ago.|아주 먼 옛날에 왕의 무덤으로 지었어.
1 ~ liberty ~ liberty ~ Where is the Statue of Liberty?|자유의 여신상은 어느 나라에 있을까? ~ The USA=usa,us,u s a,america,united states,new york|미국=미국,뉴욕 ~ Japan|일본 ~ Brazil|브라질 ~ The Statue of Liberty is in the USA!|자유의 여신상은 미국에 있어! ~ It was a gift from France.|프랑스가 선물한 거야.
1 ~ wall ~ wall ~ Where is the Great Wall?|만리장성은 어느 나라에 있을까? ~ China|중국 ~ Mexico|멕시코 ~ Germany|독일 ~ The Great Wall is in China!|만리장성은 중국에 있어! ~ People built it to keep enemies out.|적이 들어오지 못하게 쌓은 아주 긴 벽이야.
1 ~ lotte ~ 🏙️ ~ What is the tallest building in Korea?|우리나라에서 제일 높은 건물은 뭘까? ~ Lotte World Tower=lotte,world tower,lotto|롯데월드타워=롯데,로떼 ~ The 63 Building=63,sixty three|63빌딩=63,육삼,육십삼 ~ Seoul City Hall=city hall|서울시청=시청 ~ It is Lotte World Tower in Seoul!|서울에 있는 롯데월드타워야! ~ It is 555 meters tall, and it has 123 floors.|높이가 555미터이고 123층까지 있어.
1 ~ palace ~ palace ~ Who lived in Gyeongbokgung Palace long ago?|옛날에 경복궁에는 누가 살았을까? ~ The king=king,queen,kings|왕=왕,임금,왕비,세종 ~ A dinosaur=dinosaur,dino|공룡 ~ An astronaut=astronaut|우주인=우주인,우주 비행사 ~ The king and his family lived there!|왕과 왕의 가족이 살았어! ~ It was the main palace of old Korea, called Joseon.|조선이라는 옛날 나라에서 으뜸가는 궁궐이었어.
1 ~ steel ~ 🏗️ ~ What makes a tall building strong?|높은 건물을 튼튼하게 해 주는 건 뭘까? ~ Steel=steel,steal,still,metal,iron|쇠=쇠,철,철근,강철 ~ Paper|종이 ~ Candy|사탕 ~ Steel makes a tall building strong!|쇠가 높은 건물을 튼튼하게 해 줘! ~ Steel bars inside the walls work like bones in your body.|벽 속에 있는 쇠막대가 우리 몸의 뼈 같은 일을 해.
1 ~ lighthouse ~ lighthouse ~ Who does a lighthouse help?|등대는 누구를 도와줄까? ~ Ships=ship,ships,boat,boats,sheep,sailor|배=배,배를,배요,선장 ~ Cars=car,cars|자동차=자동차,차 ~ Trains=train,trains|기차 ~ A lighthouse helps ships!|등대는 배를 도와줘! ~ Its bright light shows ships the way at night.|밝은 불빛으로 밤에 배가 갈 길을 알려 줘.
1 ~ architect ~ 📐 ~ Who draws the plan for a new building?|새 건물의 설계도는 누가 그릴까? ~ An architect=architect,architects,arctic|건축가=건축가,건축,설계사 ~ A baker=baker,bakers|빵 굽는 사람=빵 ~ A pilot=pilot,pilots|비행기 조종사=조종사,비행기 ~ An architect draws the plan!|건축가가 설계도를 그려! ~ Builders look at the plan and build it step by step.|일하는 사람들은 설계도를 보고 차근차근 지어.
2 ~ burj ~ burj ~ Where is the Burj Khalifa?|부르즈 할리파는 어디에 있을까? ~ Dubai=dubai,do buy,emirates|두바이=두바이,아랍에미리트 ~ Seoul=seoul,soul|서울 ~ New York|뉴욕 ~ The Burj Khalifa is in Dubai!|부르즈 할리파는 두바이에 있어! ~ It is 828 meters tall, and it has more than 160 floors.|높이가 828미터이고 160층이 넘어.
2 ~ pisa ~ pisa ~ Why does the Tower of Pisa lean?|피사의 탑은 왜 기울어졌을까? ~ The ground is soft=ground,soft,soil,mud|땅이 물러서=땅,물러,물렁,흙 ~ The wind is strong=wind,windy|바람이 세서=바람 ~ A giant pushed it=giant,pushed,push|거인이 밀어서=거인,밀어 ~ The ground under it is too soft!|탑 아래의 땅이 너무 물러서 그래! ~ It started to lean while people were still building it.|아직 짓고 있을 때부터 기울기 시작했어.
2 ~ bigben ~ bigben ~ Big Ben is in London. What is it?|런던에 있는 빅벤은 뭘까? ~ A clock tower=clock,clock tower,bell,clark|시계탑=시계,시계탑,종 ~ A bridge=bridge|다리 ~ A swimming pool=pool,swimming|수영장 ~ Big Ben is a famous clock tower!|빅벤은 유명한 시계탑이야! ~ Big Ben was first the name of the big bell inside.|빅벤은 원래 그 안에 있는 큰 종의 이름이야.
2 ~ colosseum ~ colosseum ~ What did people watch in the Colosseum long ago?|옛날 사람들은 콜로세움에서 뭘 봤을까? ~ Fights=fight,fights,fighting,gladiator,gladiators|싸움 경기=싸움,싸우,검투사,결투 ~ Movies=movie,movies|영화 ~ Baseball|야구 ~ People watched gladiators fight!|검투사들이 싸우는 경기를 봤어! ~ About fifty thousand people could sit inside.|그 안에 5만 명쯤 앉을 수 있었대.
2 ~ sydney ~ sydney ~ Where is the Sydney Opera House?|시드니 오페라 하우스는 어느 나라에 있을까? ~ Australia|호주=호주,오스트레일리아,시드니 ~ Russia|러시아 ~ India|인도 ~ The Sydney Opera House is in Australia!|시드니 오페라 하우스는 호주에 있어! ~ Its roof looks like the white sails of a boat.|지붕이 배에 달린 하얀 돛처럼 생겼어.
2 ~ taj ~ taj ~ Why did a king build the Taj Mahal?|왕은 타지마할을 왜 지었을까? ~ For his queen=queen,wife,love,loved|왕비를 위해서=왕비,부인,아내,사랑 ~ For his dog=dog|강아지를 위해서=강아지,개 ~ To sell toys=toys,toy,sell|장난감을 팔려고=장난감,팔려 ~ He built it for the queen he loved!|사랑하는 왕비를 위해 지었어! ~ It is a beautiful tomb in India.|인도에 있는 아름다운 무덤이야.
2 ~ cheomseongdae ~ cheomseongdae ~ What did people look at from Cheomseongdae?|옛날 사람들은 첨성대에서 뭘 봤을까? ~ The stars=star,stars,sky,moon|별=별,하늘,달 ~ Fish=fish,fishes|물고기 ~ Television=tv,television|텔레비전=텔레비전,티비 ~ Many people think it was for watching the stars!|별을 보던 곳이라고 많이들 생각해! ~ It is a very old stone tower in Gyeongju.|경주에 있는 아주 오래된 돌탑이야.
2 ~ sungnyemun ~ gate ~ What was Sungnyemun in old Seoul?|옛날 서울에서 숭례문은 뭐였을까? ~ A big gate=gate,gates,door,get|큰 문=문,큰 문,남대문,대문 ~ A school=school|학교 ~ A hospital=hospital|병원 ~ It was the big south gate!|남쪽에 있는 큰 문이었어! ~ A long wall went around old Seoul, and people came in through its gates.|옛날 서울은 긴 성벽이 둘러싸고 있어서 문으로 드나들었어.
2 ~ ondol ~ hanok ~ What made the floor warm in an old Korean house?|옛날 한옥의 바닥은 뭘로 따뜻해졌을까? ~ Fire=fire,ondol,wood,smoke|아궁이 불=불,아궁이,온돌,장작 ~ A blanket=blanket|담요=담요,이불 ~ A hair dryer=dryer,hair|드라이기=드라이 ~ A fire made the floor warm!|아궁이에 땐 불이 바닥을 따뜻하게 했어! ~ Hot air went under the stone floor, and we call it ondol.|뜨거운 공기가 돌바닥 밑으로 지나가는데, 그걸 온돌이라고 해.
2 ~ foundation ~ 🚧 ~ Which part of a building do people make first?|건물을 지을 때 어디를 제일 먼저 만들까? ~ The bottom=bottom,foundation,ground,base,basement|바닥 기초=기초,바닥,밑,아래,땅 ~ The roof=roof|지붕 ~ The windows=window,windows|창문 ~ They make the bottom first!|맨 아래의 기초를 제일 먼저 만들어! ~ The bottom goes deep in the ground and holds the building up.|기초는 땅속 깊이 들어가서 건물을 받쳐 줘.
3 ~ hwaseong ~ fortress ~ Which king built Hwaseong Fortress in Suwon?|수원 화성을 지은 왕은 누구일까? ~ King Jeongjo=jeongjo,jungjo,chongjo,john jo|정조=정조 ~ King Sejong=sejong,say john|세종대왕=세종 ~ King Gwanggaeto=gwanggaeto|광개토대왕=광개토 ~ King Jeongjo built it!|정조 임금이 지었어! ~ Workers used a machine like a crane to lift heavy stones.|무거운 돌은 크레인을 닮은 거중기로 들어 올렸어.
3 ~ bulguksa ~ temple ~ Where is Bulguksa Temple?|불국사는 어디에 있을까? ~ Gyeongju=gyeongju,kyungju,kyeongju,john ju|경주 ~ Busan=busan,pusan|부산 ~ Jeju=jeju,cheju|제주도=제주 ~ Bulguksa Temple is in Gyeongju!|불국사는 경주에 있어! ~ Gyeongju was the capital of an old country called Silla.|경주는 신라라는 옛날 나라의 수도였어.
3 ~ goldengate ~ 🌉 ~ What color is the Golden Gate Bridge?|금문교는 무슨 색일까? ~ Orange=orange,red,orange red|주황색=주황,빨간,빨강,오렌지 ~ Gold=gold,yellow|금색=금색,황금,노란,노랑 ~ Blue|파란색=파란,파랑 ~ The Golden Gate Bridge is orange!|금문교는 주황색이야! ~ The color looks good with the hills and stands out from the blue sea.|언덕과 잘 어울리고 파란 바다에서는 눈에 잘 띄는 색이야.
3 ~ machu ~ machu ~ Where is Machu Picchu?|마추픽추는 어느 나라에 있을까? ~ Peru=peru|페루 ~ France|프랑스 ~ China|중국 ~ Machu Picchu is in Peru!|마추픽추는 페루에 있어! ~ The Inca people built it high in the mountains.|잉카 사람들이 높은 산 위에 지은 도시야.
3 ~ sway ~ 🌬️ ~ What does a very tall building do in strong wind?|아주 높은 건물은 바람이 세게 불면 어떻게 될까? ~ It moves a little=move,moves,moving,shake,shakes,sway,little|조금 흔들려=흔들,움직 ~ It flies away=fly,flies,flying,away|날아가=날아 ~ It falls asleep=sleep,asleep,sleeps|잠을 자=잠 ~ It moves a little!|조금 흔들려! ~ Bending a little keeps the building safe.|살짝 휘어야 부러지지 않고 안전하거든.
3 ~ moai ~ 🗿 ~ What are the Moai on Easter Island?|이스터섬에 있는 모아이는 뭘까? ~ Big stone statues=stone,stones,statue,statues,rock,rocks|큰 돌 조각상=돌,조각,석상,동상 ~ Real giants=giant,giants|진짜 거인=거인 ~ Snowmen=snowman,snowmen,snow|눈사람 ~ They are big stone statues!|커다란 돌 조각상이야! ~ People on the island carved them from rock long ago.|옛날에 섬에 살던 사람들이 바위를 깎아서 만들었어.`,
    earth: `
1 ~ bear ~ 🐻‍❄️ ~ Why do polar bears need ice?|북극곰은 왜 얼음이 필요할까? ~ To hunt=hunt,hunting,food,seal,seals,fish,catch|사냥하려고=사냥,먹이,물개,물범,잡으,잡아 ~ To skate=skate,skating|스케이트 타려고=스케이트 ~ To make juice=juice|주스 만들려고=주스 ~ Polar bears hunt on the ice!|북극곰은 얼음 위에서 사냥해! ~ If the ice melts, it is hard for them to find food.|얼음이 녹으면 먹이를 찾기가 힘들어져.
1 ~ warming ~ 🌡️ ~ What is happening to the Earth these days?|요즘 지구는 어떻게 되고 있을까? ~ It is getting warmer=warm,warmer,hot,hotter,warming,heat|더워지고 있어=더워,뜨거,따뜻,온난화 ~ It is getting smaller=small,smaller|작아지고 있어=작아 ~ It is getting square=square|네모가 되고 있어=네모 ~ The Earth is getting warmer!|지구가 점점 더워지고 있어! ~ Some gases in the air keep the heat in, like a blanket.|공기 속의 어떤 기체가 담요처럼 열을 가두거든.
1 ~ tree ~ 🌳 ~ What do trees make for us to breathe?|나무는 우리가 숨 쉴 때 필요한 뭘 만들어 줄까? ~ Oxygen=oxygen,air|산소=산소,공기 ~ Smoke=smoke|연기 ~ Soda=soda|사이다 ~ Trees make oxygen!|나무는 산소를 만들어 줘! ~ The leaves use sunlight, water, and air to make it.|잎이 햇빛과 물과 공기로 산소를 만들어.
1 ~ lights ~ 💡 ~ Why do we turn off the lights when we go out?|방에서 나갈 때 왜 불을 끌까? ~ To save electricity=save,electricity,energy,power|전기를 아끼려고=전기,아끼,아껴,절약 ~ To hide from a ghost=ghost,hide|귀신한테서 숨으려고=귀신,숨으 ~ To make it rain=rain|비가 오게 하려고=비 ~ We save electricity!|전기를 아끼려고 꺼! ~ Making electricity often makes gas that warms the Earth.|전기를 만들 때 지구를 덥게 하는 기체가 많이 나오거든.
1 ~ bottle ~ ♻️ ~ What can an old plastic bottle become?|다 쓴 플라스틱병은 뭐가 될 수 있을까? ~ Clothes=clothes,cloth,clothing,shirt,close|옷=옷,티셔츠 ~ A cat=cat|고양이 ~ A banana=banana|바나나 ~ It can become clothes!|옷이 될 수 있어! ~ The plastic is melted and made into thread.|플라스틱을 녹여서 실로 만들거든.
1 ~ water ~ 🪥 ~ How can you save water when you brush your teeth?|이를 닦을 때 물을 어떻게 아낄 수 있을까? ~ Use a cup=cup,turn off,turn it off|컵 쓰기=컵,잠그,잠가,끄기,끄면,꺼 ~ Keep the water on=on,keep|물 계속 틀기=계속,틀어 ~ Call a whale=whale|고래 부르기=고래 ~ Use a cup!|컵을 쓰면 돼! ~ If the water keeps running, a lot of clean water is gone.|물을 계속 틀어 두면 깨끗한 물이 많이 버려져.
1 ~ turtle ~ 🐢 ~ Why is plastic in the sea bad for turtles?|바다에 버린 플라스틱은 거북이에게 왜 나쁠까? ~ They eat it=eat,eats,food,sick|먹어 버려서=먹어,먹을,먹고,먹는,먹으,먹지 ~ It tickles=tickle,tickles|간지러워서=간지 ~ It sings=sing,sings|노래를 해서=노래 ~ Turtles can eat it by mistake!|거북이가 잘못 알고 먹을 수 있어! ~ A plastic bag in the water looks like a jellyfish.|물속의 비닐봉지는 해파리처럼 보이거든.
1 ~ blue ~ 🌏 ~ Why does the Earth look blue from space?|우주에서 보면 지구는 왜 파랄까? ~ The sea=sea,ocean,water,see,c|바다=바다,물 ~ Blue paint=paint|파란 페인트=페인트 ~ Blueberries=blueberry,blueberries|블루베리 ~ The big sea makes it look blue!|넓은 바다 때문에 파랗게 보여! ~ Water covers most of the Earth.|지구는 땅보다 바다가 훨씬 넓어.
1 ~ rain ~ 🌧️ ~ Where does rain come from?|비는 어디에서 올까? ~ Clouds=cloud,clouds|구름 ~ The moon=moon|달=달,달에서 ~ A mountain=mountain,mountains|산=산,산에서 ~ Rain comes from clouds!|비는 구름에서 와! ~ Tiny drops of water in a cloud get big and fall down.|구름 속의 작은 물방울이 커지면 아래로 떨어져.
1 ~ rainbow ~ 🌈 ~ When can we see a rainbow?|무지개는 언제 볼 수 있을까? ~ After rain=rain,after rain,raining|비 온 뒤=비 ~ At midnight=night,midnight|한밤중=밤,한밤 ~ When it snows=snow,snows,snowing|눈 올 때=눈 ~ We can see it when the sun shines after rain!|비가 온 뒤 해가 나면 볼 수 있어! ~ Sunlight goes through water drops and turns into many colors.|햇빛이 물방울을 지나면서 여러 색으로 나뉘거든.
1 ~ lunch ~ 🍱 ~ How can we make less trash at lunch?|점심을 먹을 때 쓰레기를 줄이려면 어떻게 할까? ~ Take only what I can eat=eat,take,finish,little|먹을 만큼만 담기=먹을,담,남기지,다 먹 ~ Drop it on the floor=drop,floor|바닥에 버리기=바닥,버리 ~ Hide it in a bag=hide,bag|가방에 숨기기=가방,숨기 ~ Take only what you can eat!|먹을 만큼만 담으면 돼! ~ It also takes energy to clean up food trash.|음식물 쓰레기를 치우는 데에도 에너지가 들거든.
2 ~ night ~ 🌗 ~ Why do we have day and night?|낮과 밤은 왜 생길까? ~ The Earth spins=earth,spin,spins,spinning,turn,turns,turning|지구가 돌아서=지구,돌아,자전 ~ The sun sleeps=sleep,sleeps,sleeping|해가 잠을 자서=잠 ~ A cloud hides the sun=cloud,clouds,hide,hides|구름이 해를 가려서=구름,가려 ~ The Earth spins around once a day!|지구가 하루에 한 바퀴씩 돌아서 그래! ~ When our side faces the sun, it is day.|우리가 있는 쪽이 해를 보면 낮이야.
2 ~ sealevel ~ 🏝️ ~ Ice on land melts. What happens to the sea?|땅 위의 얼음이 녹으면 바다는 어떻게 될까? ~ It gets higher=high,higher,up,rise,rises,bigger,more|높아져=높아,올라,많아,넘쳐 ~ It turns pink=pink|분홍색이 돼=분홍 ~ It disappears=disappear,disappears,gone|없어져=없어,사라 ~ The sea gets higher!|바다가 높아져! ~ Then low islands can go under the water.|그러면 낮은 섬은 물에 잠길 수 있어.
2 ~ solar ~ ☀️ ~ What makes electricity from sunlight?|햇빛으로 전기를 만드는 건 뭘까? ~ A solar panel=solar,panel,panels,solo|태양광 패널=태양광,태양,패널 ~ An umbrella=umbrella|우산 ~ A mirror=mirror|거울 ~ A solar panel makes electricity!|태양광 패널이 전기를 만들어! ~ It makes no smoke, so the air stays clean.|연기가 나지 않아서 공기가 깨끗해.
2 ~ wind ~ ⚡ ~ What turns the big wings of a wind turbine?|풍력 발전기의 커다란 날개는 뭐가 돌릴까? ~ The wind=wind,windy,win,air|바람 ~ A horse=horse,horses|말=말,말이 ~ A robot=robot,robots|로봇 ~ The wind turns the big wings!|바람이 커다란 날개를 돌려! ~ The turning wings make electricity without smoke.|날개가 돌면 연기 없이 전기가 만들어져.
2 ~ bus ~ 🚌 ~ Which is better for the air, one bus or forty cars?|버스 한 대와 자동차 마흔 대 중에 뭐가 공기에 더 좋을까? ~ One bus=bus,one bus,boss|버스 한 대=버스 ~ Forty cars=car,cars,forty|자동차 마흔 대=자동차,마흔 ~ They are the same=same|똑같아=똑같,같아 ~ One bus is better for the air!|버스 한 대가 공기에 더 좋아! ~ Many people ride together, so there is less smoke.|많은 사람이 함께 타니까 매연이 줄어들어.
2 ~ dust ~ 😷 ~ There is a lot of fine dust today. What should we wear outside?|오늘은 미세먼지가 많아. 밖에 나갈 때 뭘 쓸까? ~ A mask=mask,masks|마스크 ~ A crown=crown|왕관 ~ Goggles=goggles,goggle|물안경 ~ We should wear a mask!|마스크를 써야 해! ~ Fine dust is so small that it can go deep into our body.|미세먼지는 아주 작아서 몸속 깊이 들어올 수 있거든.
2 ~ volcano ~ 🌋 ~ What is the hot, red rock that comes out of a volcano?|화산에서 나오는 뜨겁고 빨간 건 뭘까? ~ Lava=lava,larva,magma,lover|용암=용암,마그마 ~ Ketchup=ketchup,catch up|케첩 ~ Strawberry jam=jam,strawberry|딸기잼=딸기,잼 ~ It is called lava!|용암이라고 해! ~ It is rock that melted deep inside the Earth.|땅속 깊은 곳에서 녹은 바위야.
3 ~ season ~ 🍂 ~ Why do we have four seasons?|사계절은 왜 생길까? ~ The Earth is tilted=tilt,tilted,lean,leans,leaning|지구가 기울어져서=기울 ~ The sun gets tired=tired|해가 피곤해서=피곤 ~ Birds change it=bird,birds|새들이 바꿔서=새들,새가 ~ The Earth is tilted as it goes around the sun!|지구가 기울어진 채로 해 주위를 돌아서 그래! ~ In summer, our side leans to the sun and gets more sunlight.|여름에는 우리 쪽이 해를 향해 기울어서 햇빛을 더 많이 받아.
3 ~ quake ~ 🫨 ~ What moves when there is an earthquake?|지진이 나면 뭐가 움직인 걸까? ~ Big rocks under the ground=rock,rocks,ground,plate,plates,land|땅속의 큰 바위=바위,땅,판 ~ A sleeping giant=giant|잠자던 거인=거인 ~ The clouds=cloud,clouds|구름 ~ Big rocks under the ground move!|땅속에 있는 큰 바위가 움직인 거야! ~ When they suddenly slip, the ground shakes.|바위가 갑자기 미끄러지면 땅이 흔들려.
3 ~ bee ~ 🐝 ~ Why do we need bees?|꿀벌은 왜 꼭 필요할까? ~ They help fruit grow=fruit,fruits,flower,flowers,grow,honey|열매가 열리게 도와줘서=열매,과일,꽃,꿀 ~ They clean the road=clean,road|길을 청소해서=청소 ~ They carry letters=letter,letters|편지를 날라서=편지 ~ Bees help fruit grow!|꿀벌은 열매가 열리게 도와줘! ~ They carry yellow powder from flower to flower.|꽃가루를 이 꽃에서 저 꽃으로 옮겨 주거든.
3 ~ tide ~ 🌊 ~ What pulls the sea and makes high and low tides?|바닷물을 끌어당겨서 밀물과 썰물을 만드는 건 뭘까? ~ The moon=moon|달=달,달이 ~ A big ship=ship,boat|큰 배=배,큰 배 ~ A whale=whale,whales|고래 ~ The moon pulls the sea!|달이 바닷물을 끌어당겨! ~ The sun helps a little, too.|해도 조금 도와줘.
3 ~ co2 ~ 🏭 ~ Which gas makes the Earth warmer?|지구를 덥게 하는 기체는 뭘까? ~ Carbon dioxide=carbon,dioxide,co2,c o 2|이산화탄소=이산화,탄소 ~ Oxygen=oxygen|산소 ~ Helium=helium|헬륨 ~ Carbon dioxide makes the Earth warmer!|이산화탄소가 지구를 덥게 해! ~ It comes out when we burn coal, oil, and gas.|석탄과 석유와 가스를 태울 때 나와.
3 ~ forest ~ 🪵 ~ What happens to animals when a forest is cut down?|숲의 나무를 다 베면 동물들은 어떻게 될까? ~ They lose their homes=home,homes,house,lose,lost|집을 잃어=집,살 곳 ~ They learn to drive=drive,driving|운전을 배워=운전 ~ They turn green=green|초록색이 돼=초록 ~ They lose their homes!|살 집을 잃어! ~ Many kinds of animals and plants live in forests.|숲에는 아주 많은 동물과 식물이 살고 있거든.`,
    animal: `
1 ~ tadpole ~ 🐸 ~ What was a frog when it was a baby?|개구리는 아기일 때 뭐였을까? ~ A tadpole=tadpole,tadpoles,tad|올챙이 ~ A chick=chick,chicken|병아리 ~ A puppy=puppy,dog|강아지 ~ A baby frog is a tadpole!|아기 개구리는 올챙이야! ~ It swims with a tail, and then its legs grow.|꼬리로 헤엄치다가 다리가 자라나.
1 ~ butterfly ~ 🦋 ~ What does a caterpillar become?|애벌레는 자라서 뭐가 될까? ~ A butterfly=butterfly,butterflies,moth|나비=나비,나방 ~ A snake=snake|뱀 ~ A bird=bird|새=새,새가 ~ It becomes a butterfly!|나비가 돼! ~ First it sleeps in a little case, and then it comes out with wings.|먼저 번데기가 됐다가 날개를 달고 나와.
1 ~ panda ~ 🐼 ~ What do pandas love to eat?|판다는 뭘 제일 좋아할까? ~ Bamboo=bamboo|대나무 ~ Pizza=pizza|피자 ~ Ice cream=ice cream,ice|아이스크림 ~ Pandas love bamboo!|판다는 대나무를 정말 좋아해! ~ They eat it for many hours every day.|날마다 몇 시간씩 대나무를 먹어.
1 ~ camel ~ 🐪 ~ Where do camels live?|낙타는 어디에서 살까? ~ In the desert=desert,sand,dessert|사막=사막,모래 ~ In the sea=sea,ocean|바다 ~ On the ice=ice|얼음 위=얼음 ~ Camels live in the desert!|낙타는 사막에서 살아! ~ The hump on its back is full of fat, not water.|등에 있는 혹에는 물이 아니라 지방이 들어 있어.
1 ~ spider ~ 🕸️ ~ How many legs does a spider have?|거미는 다리가 몇 개일까? ~ Eight=eight,8,ate|여덟 개=여덟,8개,팔개 ~ Six=six,6|여섯 개=여섯,6개 ~ Four=four,4|네 개=네 개,네개,4개 ~ A spider has eight legs!|거미는 다리가 여덟 개야! ~ Insects have six legs, so a spider is not an insect.|곤충은 다리가 여섯 개라서 거미는 곤충이 아니야.
1 ~ whale ~ 🐋 ~ What is the biggest animal in the world?|세상에서 제일 큰 동물은 뭘까? ~ The blue whale=whale,whales,blue whale,well|흰수염고래=고래,흰수염 ~ The elephant=elephant,elephants|코끼리 ~ The bear=bear,bears|곰 ~ It is the blue whale!|흰수염고래야! ~ It can be about thirty meters long.|몸길이가 30미터쯤 되는 것도 있어.
1 ~ plant ~ 🌱 ~ What does a plant need to grow?|식물이 자라려면 뭐가 필요할까? ~ Water and sunlight=water,sun,sunlight,light|물과 햇빛=물,햇빛,햇볕,해 ~ Candy=candy|사탕 ~ Television=television,tv|텔레비전=텔레비전,티비 ~ A plant needs water and sunlight!|식물은 물과 햇빛이 필요해! ~ It uses them to make its own food.|그걸로 스스로 양분을 만들어.
1 ~ squirrel ~ 🐿️ ~ What does a squirrel hide for winter?|다람쥐는 겨울에 먹으려고 뭘 숨겨 둘까? ~ Acorns=acorn,acorns,nut,nuts,a corn|도토리=도토리,밤,열매 ~ Socks=socks,sock|양말 ~ Money=money|돈 ~ A squirrel hides acorns!|다람쥐는 도토리를 숨겨! ~ Some acorns are left in the ground and grow into trees.|땅에 남은 도토리는 나무로 자라기도 해.
2 ~ penguin ~ 🐧 ~ Penguins are birds. What can't they do?|펭귄은 새야. 그런데 뭘 못 할까? ~ Fly=fly,flying,flies|날기=날기,날아,날지,나는 ~ Swim=swim,swimming|헤엄치기=헤엄,수영 ~ Walk=walk,walking,work|걷기=걷기,걷지,걸어 ~ Penguins can't fly!|펭귄은 날지 못해! ~ But their wings are great for swimming.|그 대신 날개로 헤엄을 아주 잘 쳐.
2 ~ dolphin ~ 🐬 ~ How does a dolphin breathe?|돌고래는 어떻게 숨을 쉴까? ~ It comes up for air=air,up,nose,hole|물 위로 올라와서=위로,올라,공기 ~ It uses a straw=straw|빨대로=빨대 ~ It never breathes=never|숨을 안 쉬어=안 쉬,안쉬 ~ It comes up for air!|물 위로 올라와서 숨을 쉬어! ~ A dolphin is not a fish, and it drinks milk as a baby.|돌고래는 물고기가 아니고, 아기 때 엄마 젖을 먹어.
2 ~ bat ~ 🦇 ~ How does a bat find its way in the dark?|박쥐는 깜깜한 데서 어떻게 길을 찾을까? ~ With sound=sound,sounds,ears,ear,listen,hear|소리로=소리,귀로 ~ With a map=map|지도로=지도 ~ With a flashlight=flashlight,light|손전등으로=손전등 ~ Many bats use sound!|많은 박쥐가 소리를 써! ~ They call out and listen to the echo.|소리를 내고, 부딪쳐 돌아오는 메아리를 들어.
2 ~ chameleon ~ 🦎 ~ What can a chameleon change?|카멜레온은 뭘 바꿀 수 있을까? ~ Its color=color,colors,colour,skin|몸 색깔=색깔,색을,색 ~ Its name=name|이름 ~ Its shoes=shoes,shoe|신발 ~ It can change its color!|몸 색깔을 바꿀 수 있어! ~ It shows its feelings and keeps its body warm or cool that way.|그렇게 기분을 나타내기도 하고, 몸을 따뜻하거나 시원하게 하기도 해.
2 ~ hibernate ~ ❄️ ~ What do many bears do in winter?|곰은 추운 겨울에 뭘 많이 할까? ~ They sleep=sleep,sleeps,sleeping|잠을 자=잠,자,자요,겨울잠 ~ They ski=ski,skiing|스키를 타=스키 ~ They go to school=school|학교에 가=학교 ~ They sleep for a long time!|아주 오래 잠을 자! ~ There is little food in winter, so they save their energy.|겨울에는 먹이가 적어서 힘을 아끼는 거야.
2 ~ kangaroo ~ 🦘 ~ Where does a baby kangaroo grow?|아기 캥거루는 어디에서 자랄까? ~ In mom's pouch=pouch,pocket,mom,porch|엄마 주머니 속=주머니,엄마 ~ In a nest=nest|둥지 속=둥지 ~ Under the ground=ground,under|땅속=땅속,땅 ~ It grows in its mom's pouch!|엄마 배에 있는 주머니에서 자라! ~ It is as small as a bean when it is born.|막 태어났을 때는 콩알만큼 작아.
2 ~ leaves ~ 🍁 ~ When do many leaves turn red and yellow?|나뭇잎은 언제 빨갛고 노랗게 물들까? ~ In fall=fall,autumn|가을 ~ In spring=spring|봄 ~ In summer=summer|여름 ~ They turn red and yellow in fall!|가을에 빨갛고 노랗게 물들어! ~ The green color goes away, so we can see the other colors.|초록색이 사라지면서 다른 색이 보이는 거야.
2 ~ dino ~ 🦕 ~ How do we know about dinosaurs?|옛날에 공룡이 살았다는 걸 어떻게 알까? ~ From fossils=fossil,fossils,bone,bones|화석을 보고=화석,뼈 ~ From photos=photo,photos,picture,pictures|사진을 보고=사진 ~ From their letters=letter,letters|편지를 보고=편지 ~ We know from fossils!|화석을 보고 알아! ~ Old bones and footprints turned into stone.|오래된 뼈와 발자국이 돌처럼 굳은 거야.
3 ~ octopus ~ 🐙 ~ How many hearts does an octopus have?|문어는 심장이 몇 개일까? ~ Three=three,3,tree,free|세 개=세 개,세개,3개,셋 ~ One=one,1|한 개=한 개,한개,1개,하나 ~ Ten=ten,10|열 개=열 개,열개,10개,열 ~ An octopus has three hearts!|문어는 심장이 세 개야! ~ And its blood is blue.|그리고 피가 파란색이야.
3 ~ seahorse ~ 🌊 ~ Who carries the baby seahorses?|아기 해마는 누가 품고 다닐까? ~ The dad=dad,daddy,father|아빠 ~ The grandma=grandma,grandmother|할머니 ~ A crab=crab|꽃게=게,꽃게 ~ The dad carries them!|아빠가 품고 다녀! ~ The mom puts her eggs in the dad's pouch.|엄마가 아빠 주머니에 알을 넣어 줘.
3 ~ seed ~ 🌼 ~ How do dandelion seeds travel?|민들레 씨는 어떻게 멀리 갈까? ~ On the wind=wind,blow,fly,air,win|바람을 타고=바람,날아 ~ On a bus=bus,boss|버스를 타고=버스 ~ On a boat=boat,ship|배를 타고=배 ~ They fly on the wind!|바람을 타고 날아가! ~ Each seed has soft white hair like a tiny parachute.|씨마다 작은 낙하산 같은 하얀 털이 달려 있어.
3 ~ cheetah ~ 🐆 ~ Which animal runs the fastest?|땅에서 제일 빨리 달리는 동물은 뭘까? ~ The cheetah=cheetah,cheetahs,cheater,cheetos,cheat|치타 ~ The turtle=turtle,tortoise|거북이=거북 ~ The pig=pig,big|돼지 ~ It is the cheetah!|치타야! ~ But it gets tired soon, so it runs fast only for a short time.|하지만 금방 지쳐서 잠깐만 빨리 달릴 수 있어.`,
    safety: `
1 ~ fire ~ 🚒 ~ There is a fire! Which number do we call in Korea?|불이 났어! 몇 번에 전화할까? ~ 119=119,one one nine,1 1 9,eleven nine,one nineteen|119=119,일일구 ~ 123=123,one two three,1 2 3|123=123,일이삼 ~ 999=999,nine nine nine,9 9 9|999=999,구구구 ~ We call one one nine!|일일구에 전화해! ~ Get out first, and then call for help.|먼저 밖으로 나간 다음에 전화해서 도와 달라고 해.
1 ~ light ~ 🚦 ~ When can we cross the street?|횡단보도는 언제 건널까? ~ At the green light=green|초록불일 때=초록,파란불 ~ At the red light=red,read|빨간불일 때=빨간,빨강 ~ With my eyes closed=eyes,closed|눈을 감고=눈 ~ We cross at the green light!|초록불일 때 건너! ~ Stop, look both ways, and check that the cars stopped.|먼저 멈춰서 양쪽을 보고, 차가 섰는지 확인해.
1 ~ belt ~ 🚗 ~ What do we put on in the car?|차를 타면 뭘 꼭 매야 할까? ~ A seat belt=seat belt,belt,seatbelt,bell|안전벨트=안전벨트,벨트,안전띠 ~ A cape=cape|망토 ~ A swimsuit=swimsuit|수영복 ~ We put on a seat belt!|안전벨트를 매! ~ It holds us in the seat when the car stops suddenly.|차가 갑자기 멈춰도 몸을 꽉 잡아 줘.
1 ~ helmet ~ 🚲 ~ What do we wear on our head when we ride a bike?|자전거를 탈 때 머리에 뭘 쓸까? ~ A helmet=helmet,helmets,hat|헬멧=헬멧,안전모 ~ A pot=pot,part|냄비 ~ A flower=flower|꽃 ~ We wear a helmet!|헬멧을 써! ~ It protects our head when we fall.|넘어졌을 때 머리를 지켜 줘.
1 ~ hands ~ 🦠 ~ What do we do before we eat?|밥을 먹기 전에 뭘 할까? ~ Wash our hands=wash,hands,hand,soap|손 씻기=손,씻기,씻어,씻 ~ Roll on the floor=roll,floor|바닥에서 구르기=구르,바닥 ~ Put on a hat=hat|모자 쓰기=모자 ~ We wash our hands!|손을 씻어! ~ Wash them with soap for thirty seconds to send germs away.|비누로 30초 동안 씻으면 세균이 떨어져 나가.
1 ~ stranger ~ 🙅 ~ A stranger says, come with me. What do we do?|모르는 사람이 같이 가자고 하면 어떻게 할까? ~ Say no and run to a safe grown-up=no,run,mom,dad,grown up,police,help|싫다고 하고 도망가기=싫어,싫다,달려가,도망,안 가,안가,안 돼,안돼,엄마,아빠 ~ Go along=go along,follow|따라가기=따라 ~ Take the candy=candy,take|사탕 받기=사탕,받아 ~ We say no and run to a safe grown-up!|싫다고 말하고, 믿을 수 있는 어른한테 달려가! ~ It is okay to shout for help, too.|도와 달라고 크게 소리쳐도 돼.
1 ~ lost ~ 🧭 ~ What do we do if we get lost?|길을 잃어버리면 어떻게 할까? ~ Stop and ask for help=stop,ask,help,wait,stay,police|멈춰서 도와 달라고 하기=멈추,멈춰,도와,기다,경찰,물어 ~ Keep walking alone=alone,walking,walk|혼자 계속 걷기=혼자,계속,걷기,걸어 ~ Hide in a box=hide,box|상자에 숨기=상자,숨기,숨어 ~ We stop and ask for help!|그 자리에 멈춰서 도와 달라고 해! ~ A police officer or a person working in a shop can help.|경찰관이나 가게에서 일하는 사람이 도와줄 수 있어.
1 ~ library ~ 📚 ~ How do we talk in the library?|도서관에서는 어떻게 말할까? ~ Quietly=quietly,quiet,soft,softly|조용히=조용,작게 ~ Like a lion=lion|사자처럼=사자 ~ With a drum=drum,drums|북을 치면서=북 ~ We talk quietly!|조용히 말해! ~ Other people are reading there.|다른 사람들이 책을 읽고 있으니까.
1 ~ sorry ~ 🤝 ~ I bumped into my friend. What do I say?|친구랑 쿵 부딪쳤어. 뭐라고 말할까? ~ I'm sorry=sorry|미안해=미안 ~ Good night=night,good night|잘 자=잘 자,잘자 ~ Happy birthday=birthday,happy birthday|생일 축하해=생일,축하 ~ We say, I'm sorry!|미안하다고 말해! ~ Then ask, are you okay?|그리고 괜찮냐고 물어봐 줘.
2 ~ police ~ 🚓 ~ Which number calls the police in Korea?|경찰을 부르는 번호는 몇 번일까? ~ 112=112,one one two,1 1 2,one twelve,eleven two|112=112,일일이 ~ 777=777,seven seven seven,7 7 7|777=777,칠칠칠 ~ 100=100,one hundred,one zero zero|100=100,백 ~ It is one one two!|일일이에 전화해! ~ Call it when you are in danger.|위험한 일이 생겼을 때 전화하는 거야.
2 ~ smoke ~ 💨 ~ How do we move when there is smoke from a fire?|불이 나서 연기가 많으면 어떻게 나갈까? ~ Stay low=low,down,cover,mouth,crawl|몸을 낮추고=낮추,낮춰,낮게,숙이,숙여,입,코 ~ Jump high=jump,high|높이 뛰면서=뛰면,뛰어,높이 ~ Dance=dance,dancing|춤추면서=춤추,춤 ~ We stay low and cover our nose and mouth!|몸을 낮추고 코와 입을 가려! ~ Smoke goes up, so the air is better near the floor.|연기는 위로 올라가서 바닥 쪽 공기가 더 나아.
2 ~ elevator ~ 🔥 ~ There is a fire in the building. How do we go down?|건물에 불이 났을 때 뭘로 내려갈까? ~ The stairs=stairs,stair,stars,steps|계단 ~ The elevator=elevator|엘리베이터=엘리베이터,승강기 ~ A rope swing=rope,swing|그네=그네,밧줄 ~ We take the stairs!|계단으로 내려가! ~ The elevator can stop, and smoke can get inside.|엘리베이터는 멈출 수 있고 연기가 들어올 수도 있어.
2 ~ quakedesk ~ 🫨 ~ The ground shakes at school. Where do we go first?|학교에서 땅이 흔들리면 먼저 어디로 갈까? ~ Under the desk=desk,table,under|책상 밑=책상,탁자 ~ On the roof=roof|지붕 위=지붕 ~ By the window=window|창문 옆=창문 ~ We go under the desk!|책상 밑으로 들어가! ~ Hold the legs of the desk, and go outside when the shaking stops.|책상 다리를 꼭 잡고 있다가 흔들림이 멈추면 밖으로 나가.
2 ~ outlet ~ 🔌 ~ Why don't we touch a plug with wet hands?|젖은 손으로 왜 콘센트를 만지면 안 될까? ~ We can get a shock=shock,shocked,electric,electricity,hurt,danger,dangerous|감전될 수 있어서=감전,전기,위험,찌릿 ~ It gets sad=sad|콘센트가 슬퍼해서=슬퍼 ~ It smells bad=smell,smells|냄새가 나서=냄새 ~ We can get an electric shock!|전기에 감전될 수 있어서 그래! ~ Electricity moves easily through water on our hands.|손에 묻은 물을 타고 전기가 쉽게 흐르거든.
2 ~ pool ~ 🏊 ~ What do we do before we jump in the pool?|물놀이를 하기 전에 뭘 해야 할까? ~ Warm up=warm,exercise,stretch,stretching|준비 운동=준비,운동,체조 ~ Eat ten pizzas=eat,pizza,pizzas|피자 열 판 먹기=피자 ~ Take a nap=nap|낮잠 자기=낮잠 ~ We warm up our body!|준비 운동을 해! ~ And swim only when a grown-up is watching.|그리고 꼭 어른이 보고 있을 때만 들어가.
2 ~ teeth ~ 🦷 ~ Why do we brush our teeth?|이는 왜 닦을까? ~ To stop cavities=cavity,cavities,clean,healthy,bugs|충치가 안 생기게=충치,깨끗,썩지 ~ To make them blue=blue|파랗게 만들려고=파랗,파란 ~ To grow a tail=tail|꼬리가 나게 하려고=꼬리 ~ We brush to stop cavities!|충치가 안 생기게 하려고 닦아! ~ Germs in the mouth turn sugar into acid, and it hurts our teeth.|입속 세균이 단 음식으로 이를 상하게 하는 산을 만들거든.
2 ~ ball ~ ⚽ ~ My ball rolls onto the road. What do I do?|공이 찻길로 굴러갔어. 어떻게 할까? ~ Stop and ask a grown-up=stop,ask,grown up,mom,dad,wait|멈추고 어른한테 말하기=멈추,멈춰,어른,엄마,아빠 ~ Run after it=run,after|뛰어가서 잡기=뛰어,잡으,잡아 ~ Close my eyes=close,eyes|눈 감기=눈 ~ We stop and ask a grown-up!|멈추고 어른한테 말해! ~ Drivers can't see a child who runs out suddenly.|운전하는 사람은 갑자기 뛰어나오는 아이를 보지 못해.
3 ~ burn ~ 🩹 ~ I burned my finger a little. What do I do first?|손가락을 살짝 데었어. 먼저 뭘 할까? ~ Cool it with water=water,cool,cold|시원한 물에 식히기=물,식히,식혀 ~ Put sugar on it=sugar|설탕 뿌리기=설탕 ~ Blow up a balloon=balloon|풍선 불기=풍선 ~ We cool it under running water!|흐르는 시원한 물에 식혀! ~ Keep it in cool water for twenty minutes, and tell a grown-up right away.|20분 동안 물에 식히고, 어른한테 바로 말해.
3 ~ password ~ 🔑 ~ Who can I tell my password to?|내 비밀번호는 누구한테 말해도 될까? ~ Only my parents=parents,parent,mom,dad,mother,father|엄마 아빠한테만=엄마,아빠,부모 ~ Everyone=everyone,everybody|모든 사람=모든,모두,다 ~ A game friend=game,friend|게임 친구=게임,친구 ~ Only my parents!|엄마 아빠한테만! ~ A password is like the key to your house.|비밀번호는 우리 집 열쇠 같은 거야.
3 ~ vote ~ 🗳️ ~ How can a class choose one thing fairly?|우리 반이 하나를 공평하게 정하려면 어떻게 할까? ~ Vote=vote,voting,boat,hands|투표하기=투표,손들 ~ Shout the loudest=shout,loudest|제일 크게 소리치기=소리 ~ Cry=cry,crying|울기=울기,울어,울래 ~ We can vote!|투표하면 돼! ~ Everyone gets one vote, and we listen to each other first.|한 사람이 한 표씩 내고, 그 전에 서로의 생각을 들어.`,
    people: `
1 ~ sejong ~ 📜 ~ Who made Hangeul, the Korean letters?|한글을 만든 왕은 누구일까? ~ King Sejong=sejong,say john,say jong,king|세종대왕=세종 ~ Santa Claus=santa|산타 할아버지=산타 ~ Mozart=mozart|모차르트 ~ King Sejong made Hangeul!|세종대왕이 한글을 만들었어! ~ He wanted everyone to read and write easily.|누구나 쉽게 읽고 쓰기를 바랐거든.
1 ~ yi ~ 🐢 ~ Who won sea battles with the turtle ship?|거북선으로 바다를 지킨 장군은 누구일까? ~ Admiral Yi Sun-sin=yi sun sin,admiral,yi,e soon shin,lee soon shin,lee sun shin,soon shin|이순신 장군=이순신,순신 ~ Columbus=columbus|콜럼버스 ~ Peter Pan=peter,peter pan|피터 팬=피터 ~ It was Admiral Yi Sun-sin!|이순신 장군이야! ~ He protected Korea from ships that came to attack.|쳐들어온 배들을 물리치고 나라를 지켰어.
1 ~ wright ~ ✈️ ~ What did the Wright brothers make?|라이트 형제는 뭘 만들었을까? ~ An airplane=airplane,plane,airplanes,planes|비행기 ~ A robot=robot|로봇 ~ A cake=cake|케이크 ~ They made an airplane!|비행기를 만들었어! ~ Their first flight was only twelve seconds long.|첫 비행은 겨우 12초였어.
2 ~ edison ~ 💡 ~ Who made a light bulb that many people could use?|많은 사람이 쓸 수 있는 전구를 만든 사람은 누구일까? ~ Edison=edison,medicine|에디슨 ~ Beethoven=beethoven|베토벤 ~ Cinderella=cinderella|신데렐라 ~ It was Edison!|에디슨이야! ~ He and his team tried thousands of materials for the bulb.|전구에 쓸 재료를 찾으려고 동료들과 수천 가지를 시험해 봤어.
2 ~ armstrong ~ 🌕 ~ Who was the first person to walk on the moon?|달에 처음으로 발을 디딘 사람은 누구일까? ~ Neil Armstrong=armstrong,neil,arm strong|닐 암스트롱=암스트롱 ~ Picasso=picasso|피카소 ~ King Sejong=sejong|세종대왕=세종 ~ It was Neil Armstrong!|닐 암스트롱이야! ~ He went there in 1969 on Apollo Eleven.|1969년에 아폴로 11호를 타고 갔어.
2 ~ newton ~ 🍎 ~ Who thought about why an apple falls down?|사과가 왜 아래로 떨어지는지 생각한 과학자는 누구일까? ~ Newton=newton,new ton|뉴턴=뉴턴,뉴톤,뉴튼 ~ Snow White=snow,snow white|백설 공주=백설 ~ Mozart=mozart|모차르트 ~ It was Newton!|뉴턴이야! ~ He found that the Earth pulls everything, and we call it gravity.|지구가 모든 것을 끌어당긴다는 걸 알아냈는데, 그 힘을 중력이라고 해.
2 ~ yuna ~ ⛸️ ~ Which Korean skater won Olympic gold in 2010?|2010년 올림픽에서 금메달을 딴 우리나라 피겨 선수는 누구일까? ~ Yuna Kim=yuna,kim,una,yuna kim|김연아=연아,김연아 ~ Elsa=elsa|엘사 ~ Neil Armstrong=armstrong,neil|닐 암스트롱=암스트롱 ~ It was Yuna Kim!|김연아 선수야! ~ She fell many times but always got up and tried again.|수없이 넘어져도 다시 일어나서 연습했어.
3 ~ curie ~ 🧪 ~ Marie Curie won a big science prize two times. What is it?|마리 퀴리가 두 번이나 받은 큰 상은 뭘까? ~ The Nobel Prize=nobel,noble,nobel prize|노벨상=노벨 ~ A sticker=sticker,stickers|칭찬 스티커=스티커 ~ A soccer cup=soccer,cup|축구 우승컵=축구,우승 ~ She won the Nobel Prize!|노벨상을 받았어! ~ She was the first woman to win it.|노벨상을 받은 첫 번째 여자야.
3 ~ jang ~ 💧 ~ What did Jang Yeong-sil's water clock do?|장영실이 만든 물시계는 뭘 알려 줬을까? ~ The time=time,times,clock|시간=시간,시각 ~ The price=price|가격=가격,값 ~ The way home=home,way|집에 가는 길=집,길 ~ It told the time by itself!|저절로 시간을 알려 줬어! ~ Wooden dolls hit a bell, a drum, and a gong.|나무 인형이 종과 북과 징을 쳤어.
3 ~ bell ~ ☎️ ~ What is Alexander Graham Bell famous for?|알렉산더 그레이엄 벨은 뭘로 유명할까? ~ The telephone=telephone,phone,phones,telephones|전화기=전화 ~ The umbrella=umbrella|우산 ~ Chocolate=chocolate|초콜릿 ~ He is famous for the telephone!|전화기로 유명해! ~ He also taught children who could not hear.|귀가 들리지 않는 아이들도 가르쳤어.`,
  };

  const two = s => s.split('|').map(x => x.trim());
  const bareEn = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/^(the|a|an) /, '').trim();
  function option(s) {
    const [l, r] = two(s), [en, enMore] = l.split('='), [ko, koMore] = r.split('=');
    return { en, ko, hearEn: (enMore || bareEn(en)).split(','), hearKo: (koMore || ko).split(',') };
  }
  const LIST = Object.entries(TEXT).flatMap(([topic, text]) => text.trim().split('\n').map(line => {
    const [lv, id, pic, q, a, b, c, done, why] = line.split(' ~ ').map(x => x.trim());
    return { id: `${topic}:${id}`, topic, lv: +lv, pic, q: two(q), opts: [a, b, c].map(option), done: two(done), why: two(why) };
  }));
  const byId = Object.fromEntries(LIST.map(x => [x.id, x]));
  const LEVELS = 3;

  const LINES = {
    right: [['You got it!', '딩동댕!'], ['Yes! Great job!', '맞아! 정말 잘했어!'], ['Wow! You know so much!', '우와! 너 아는 게 정말 많다!']],
    hint: [["Good try! It's not that one. Pick again!", '아깝다! 그건 아니야. 다시 골라 봐!']],
    help: [["Let's take away one! Now pick one!", '하나를 지워 줄게! 이제 골라 봐!']],
    learn: [["That's okay! Let's learn it together.", '괜찮아! 같이 알아보자.']],
    unclear: [['I want to hear your answer again!', '네 대답을 다시 듣고 싶어!']],
    tap: [['You can tap your answer, too!', '답을 눌러도 돼!']],
    up: [["Let's try a harder one!", '이번에는 조금 더 어려운 거야!']],
    stop: [['Okay! That was a fun quiz!', '좋아! 퀴즈 재밌었어!']],
  };
  const MORE = { id: 'tr_more', type: 'trivia', menu: true, say: 'Do you want more quiz questions?', ko: '퀴즈 더 할래?', sug: [['Yes, more!', '응, 더 할래!'], ['No, all done.', '아니, 그만할래.']] };

  const cap1 = s => s[0].toUpperCase() + s.slice(1);
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const step = (lv, dir) => Math.max(1, Math.min(LEVELS, lv + dir));
  function next(lv, kind, asked, ok = () => true) {
    const some = LIST.filter(x => !kind || x.topic === kind), spoken = some.filter(ok), all = spoken.length ? spoken : some;
    const left = all.filter(x => !asked.has(x.id)), pool = left.length ? left : all, gap = Math.min(...pool.map(x => Math.abs(x.lv - lv)));
    return question(shuffle(pool.filter(x => Math.abs(x.lv - lv) === gap))[0]);
  }
  // 보기의 번호는 적은 순서(0이 정답)이고 화면에서만 섞는다
  const question = x => withOpts({ id: 'tr_' + x.id, type: 'trivia', kind: x.topic, answer: 0, mid: x.id, lv: x.lv, say: x.q[0], ko: x.q[1], done: [`${x.done[0]} ${x.why[0]}`, `${x.done[1]} ${x.why[1]}`], wrong: 0, miss: 0 }, shuffle([0, 1, 2]));
  const withOpts = (q, opts) => Object.assign(q, { opts, sug: opts.map(i => { const o = byId[q.mid].opts[i]; return [cap1(o.en) + '!', o.ko]; }) });
  const name = (q, i, korean) => byId[q.mid].opts[i][korean ? 'ko' : 'en'];

  // 아이의 대답에서 보기의 번호. 어느 것이 정답인지는 보지 않는다. 둘 이상이면 알 수 없다
  function read(raw, q) {
    const t = ` ${raw.toLowerCase().replace(/[^a-z0-9가-힣]/g, ' ').replace(/\s+/g, ' ').trim()} `, b = t.replace(/[^가-힣0-9]/g, ''), ko = /[가-힣]/.test(raw);
    const hits = byId[q.mid].opts.map((o, i) => [i, ko ? Math.max(0, ...o.hearKo.filter(w => w.length > 1 ? t.includes(w) || (w.includes(' ') && b.includes(w.replace(/ /g, ''))) : new RegExp(`(?:^|[^가-힣])${w}(?:이|가|은|는|을|를|과|와|도|요|야|에|에서|로|으로|지|일까|인가)*(?:$|[^가-힣])`).test(t)).map(w => w.length)) : Math.max(0, ...o.hearEn.filter(w => t.includes(` ${w} `)).map(w => w.length))]).filter(h => h[1]);
    return hits.length === 1 ? hits[0][0] : null;
  }

  // 퀴즈를 하자는 말 ("건물 퀴즈 하자", "Earth quiz, please"). "상식 퀴즈"는 아무 주제나
  function want(raw, t) {
    const ko = /[가-힣]/.test(raw), b = raw.replace(/[^가-힣]/g, '');
    if (ko ? !/퀴즈|문제내|문제풀/.test(b) || /싫|안할|하지마|그만|봤어|했어|였어|어려웠/.test(b) : !/ (quiz|quizzes) /.test(t) || / (had|did|hate|stop|no|not|finish|finished) /.test(t)) return null;
    const hit = Object.entries(TOPICS).find(([, x]) => ko ? x.ko.test(b) : new RegExp(` (?:${x.en}) `).test(t));
    return hit ? { kind: hit[0] } : /상식/.test(b) ? { kind: null } : null;
  }

  // 그림. 맞힌 뒤에는 답을 함께 보여 준다
  function picture(q, solved, korean) {
    const x = byId[q.mid], svg = (window.TALK_PICS || {})[x.pic], o = x.opts[0];
    const text = solved ? (korean ? o.ko : `${o.en} <small>${o.ko}</small>`) : '';
    return `<figure class="flag trivia">${svg ? `<div class="pic" aria-hidden="true">${svg}</div>` : `<div class="pic emoji" aria-hidden="true">${x.pic}</div>`}${text ? `<figcaption>★ ${text}</figcaption>` : ''}</figure>`;
  }

  const lines = x => [x.q, x.done, x.why];
  const all = [...Object.values(LINES).flat(), ...Object.values(TOPICS).map(x => x.start), [MORE.say, MORE.ko], ...LIST.flatMap(lines)];
  return { TOPICS, LEVELS, LIST, byId, LINES, MORE, next, question, withOpts, step, name, read, want, picture, lines, voiceLines: () => all };
})();
