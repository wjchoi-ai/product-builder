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
    earth: { pill: ['🌏', '지구 퀴즈'], start: ["Yay! Let's play the Earth quiz!", '야호! 지구 퀴즈 하자!'], en: 'earth|environment|nature|climate|weather', ko: /지구|환경|날씨|자연/ },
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
2 ~ cheomseongdae ~ cheomseongdae ~ What did people look at from Cheomseongdae?|옛날 사람들은 첨성대에서 뭘 봤을까? ~ The stars=star,stars,sky,moon|별=별,하늘,달 ~ Fish=fish,fishes|물고기 ~ Television=tv,television|텔레비전=텔레비전,티비 ~ People looked at the stars!|하늘의 별을 봤어! ~ It is a very old stone tower in Gyeongju.|경주에 있는 아주 오래된 돌탑이야.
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
