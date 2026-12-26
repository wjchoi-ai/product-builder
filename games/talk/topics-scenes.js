// 주제 이야기에서 친구가 먼저 묻는 말
//
// quiz(어려움, 질문, 뜻, [예시 답], '맞는 말', 맞았을 때, 틀렸을 때 도움말)
//   틀리면 도움말을 하고 한 번 더 묻는다. 또 틀리면 답을 알려 주고 넘어간다
// talk(어려움, 질문, 뜻, [예시 답], [['알아들을 말', 대꾸], ...], 그 밖의 말에 하는 대꾸)
//   정답이 없는 질문
// 어려움: 0 = 예비 1학년도, 1 = 1학년부터, 2 = 3학년부터.  글은 '영어|한국어'로 적는다
(() => {
  const two = s => s.split('|');
  const words = s => new RegExp(` (?:${s})(?:s|es)? `);
  // 답을 알려 줄 때는 "Yes!" 같은 첫마디를 뺀다
  const reveal = ([en, ko]) => ["That's okay! Here's the answer. " + en.replace(/^(Yes|Right|Great|Good)! /, ''), '괜찮아! 답을 알려 줄게. ' + ko.replace(/^(맞아|좋아)! /, '')];
  const quiz = (lv, say, ko, sug, ok, right, hint) => ({ type: 'topic', lv, say, ko, sug: sug.map(two), ok: words(ok), right: two(right), reveal: reveal(two(right)), hint: two(hint) });
  const talk = (lv, say, ko, sug, ans, etc) => ({ type: 'topic', lv, say, ko, sug: sug.map(two), ans: ans.map(([w, r]) => [words(w), two(r)]), etc: two(etc) });

  const scenes = {
    building: [
      talk(0, 'Do you like tall buildings?', '높은 건물 좋아해?', ['Yes!|응!', 'I love tall buildings.|높은 건물이 정말 좋아.', 'No, I don\'t.|아니, 안 좋아해.'],
        [['no|not|scary|scared', "That's okay! Small houses are cozy.|괜찮아! 작은 집은 아늑하지."], ['yes|yeah|like|love|tall|very|cool', "Me too! Let's look up, up, up!|나도! 위를 보자, 위로, 위로!"]], "Buildings are so cool!|건물은 정말 멋져!"),
      quiz(0, 'Which is taller, a house or a skyscraper?', '집이랑 고층 건물 중에 뭐가 더 높아?', ['A house.|집.', 'A skyscraper!|고층 건물!'], 'skyscraper|sky scraper|building|tower', 'Yes! A skyscraper is very, very tall!|맞아! 고층 건물은 아주아주 높아!', 'Hmm, which one touches the clouds?|음, 구름에 닿는 건 뭘까?'),
      quiz(0, 'I want to go up to the top. What can I ride?', '꼭대기에 올라가고 싶어. 뭘 타면 될까?', ['An elevator!|엘리베이터!', 'A boat.|배.'], 'elevator|lift|escalator|stair', 'Yes! The elevator goes up! Ding!|맞아! 엘리베이터가 올라가! 딩동!', 'It is a little room. It goes up and down!|작은 방이야. 위아래로 움직여!'),
      talk(0, 'Who lives in your building?', '너희 건물에는 누가 살아?', ['My family!|우리 가족!', 'My friend.|내 친구.', 'Many people.|많은 사람들.'],
        [['family|mom|dad|mother|father|brother|sister|grandma|grandpa', 'Your family! That makes it a happy home.|가족! 그래서 행복한 집이구나.'], ['friend|people|neighbor|many', 'Wow! You can say hi every day!|우와! 매일 인사할 수 있겠다!']], 'That sounds nice!|좋겠다!'),
      quiz(0, 'What lets light come into a room?', '방에 빛이 들어오게 하는 건 뭘까?', ['A window!|창문!', 'A shoe.|신발.'], 'window|glass|door', 'Yes! A window! Hello, sun!|맞아! 창문이야! 안녕, 해님!', "It's made of glass. You can look outside!|유리로 되어 있어. 밖을 볼 수 있어!"),
      talk(0, "Let's build a tower! How many floors do you want?", '탑을 짓자! 몇 층으로 할까?', ['Ten floors!|10층!', 'One hundred!|100층!', 'Three.|3층.'],
        [['hundred|thousand|million|100|1000|101|200|500|123|163', "So tall! It goes into the clouds!|정말 높다! 구름 속까지 올라가겠다!"], ['one|two|three|four|five|1|2|3|4|5', 'A cute little building! I like it.|귀엽고 작은 건물! 마음에 들어.'], ['\\d+|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty', "Good! Let's start building! Bang, bang!|좋아! 짓기 시작하자! 뚝딱뚝딱!"]], "Okay! Let's build it together!|좋아! 같이 짓자!"),
      quiz(1, 'What is the tallest building in the world?', '세상에서 제일 높은 건물은 뭘까?', ['The Burj Khalifa!|부르즈 할리파!', 'My house.|우리 집.'], 'burj khalifa|burj|khalifa|birch khalifa', "Right! It's the Burj Khalifa! It is 828 meters tall.|맞아! 부르즈 할리파야! 높이가 828미터야.", 'It is in Dubai. It starts with B!|두바이에 있어. B로 시작해!'),
      quiz(1, 'Glass is made from something at the beach. What is it?', '유리는 바닷가에 있는 걸로 만들어. 뭘까?', ['Sand!|모래!', 'Fish.|물고기.'], 'sand|the sand', "Yes! Hot, melted sand turns into glass!|맞아! 뜨겁게 녹은 모래가 유리가 돼!", 'You can make a castle with it!|그걸로 성을 만들 수 있어!'),
      talk(1, 'If you were an architect, what would you build?', '네가 건축가라면 뭘 짓고 싶어?', ['A very tall tower!|아주 높은 탑!', 'A big apartment.|큰 아파트.', 'A robot house.|로봇 집.'],
        [['tower|skyscraper|tall|building', "Wow! I want to go to the top!|우와! 꼭대기에 가 보고 싶다!"], ['apartment|house|home', 'Great! Can I live there, too?|멋지다! 나도 거기 살아도 돼?'], ['school|hospital|library|museum|park|playground', 'How kind! Many people will be happy.|정말 다정하다! 많은 사람이 행복할 거야.']], 'What a great idea! I want to see it!|정말 좋은 생각이야! 보고 싶다!'),
      quiz(1, 'There is a fire! Do we use the stairs or the elevator?', '불이 났어! 계단일까, 엘리베이터일까?', ['The stairs!|계단!', 'The elevator.|엘리베이터.'], 'stair|walk', "Right! Use the stairs in a fire. You are so smart!|맞아! 불이 나면 계단으로 가야 해. 정말 똑똑하다!", 'The elevator can stop in a fire. Think again!|불이 나면 엘리베이터가 멈출 수 있어. 다시 생각해 봐!'),
      quiz(2, 'What is the part of a building deep under the ground?', '건물에서 땅속 깊이 있는 부분을 뭐라고 할까?', ['The roof.|지붕.', 'The foundation!|기초!'], 'foundation|base|basement|feet', "Yes! The foundation! It holds the building up.|맞아! 기초야! 건물을 받쳐 줘.", "It's like the building's feet.|건물의 발 같은 거야."),
      talk(2, 'Why do people build such tall buildings?', '사람들은 왜 그렇게 높은 건물을 지을까?', ['Because there is not much land.|땅이 좁으니까.', 'Because they look cool.|멋있어 보이니까.'],
        [['land|space|people|city|cities|room|small', "Exactly! We can fit more people in one place.|바로 그거야! 한곳에 더 많은 사람이 살 수 있어."], ['cool|fun|tall|high|see|view|best', 'True! People love a great view, too.|맞아! 사람들은 멋진 경치도 좋아해.']], "Good thinking! Cities don't have much land, so we build up.|좋은 생각이야! 도시에는 땅이 좁아서 위로 지어.")
    ],
    apartment: [
      talk(0, 'Do you live in an apartment or a house?', '너는 아파트에 살아, 주택에 살아?', ['I live in an apartment.|나는 아파트에 살아.', 'I live in a house.|나는 주택에 살아.'],
        [['apartment|apart|building|tower|high|floor', 'An apartment! You have so many neighbors!|아파트! 이웃이 정말 많겠다!'], ['house|villa|yard|garden', 'A house! That sounds so cozy!|주택! 정말 아늑하겠다!']], 'That sounds like a nice place to live!|살기 좋은 곳 같다!'),
      talk(0, 'What floor do you live on?', '너는 몇 층에 살아?', ['The third floor.|3층.', 'Ten!|10층!', 'I live in a house.|나는 주택에 살아.'],
        [['house', 'A house! That sounds cozy.|주택! 아늑하겠다.'], ['first|second|third|one|two|three|four|five|1|2|3|4|5|1st|2nd|3rd|4th|5th', "That's close to the ground. You can take the stairs!|땅이랑 가깝구나. 계단으로 다닐 수 있겠다!"], ['\\d+(?:st|nd|rd|th)?|six|sixth|seven|seventh|eight|eighth|nine|ninth|ten|tenth|eleven|eleventh|twelve|twelfth|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|high|top', "Wow, that's high! What a great view!|우와, 높다! 경치가 좋겠다!"]], 'That sounds like a nice home!|좋은 집 같다!'),
      quiz(0, 'Is an apartment one home or many homes?', '아파트에는 집이 하나 있을까, 많이 있을까?', ['Many homes!|많이!', 'One home.|하나.'], 'many|many home|a lot|lots|lots of|100|hundred', "Yes! Many, many homes in one building!|맞아! 한 건물에 집이 아주 많아!", 'Think about your neighbors!|이웃들을 생각해 봐!'),
      talk(0, 'What can you see from your window?', '창문으로 뭐가 보여?', ['Trees!|나무!', 'Cars.|자동차.', 'Tall buildings!|높은 건물!'],
        [['tree|flower|mountain|sky|park|river|sea|cloud', 'How pretty! I want to see it, too.|정말 예쁘겠다! 나도 보고 싶어.'], ['car|bus|road|truck|train', 'Beep, beep! So many wheels!|빵빵! 바퀴가 정말 많겠다!'], ['building|apartment|tower|school|house', 'Buildings! Can you count them?|건물! 몇 개인지 셀 수 있어?']], 'Ooh, that sounds fun to look at!|오, 보고 있으면 재밌겠다!'),
      quiz(0, 'You meet a neighbor in the elevator. What do you say?', '엘리베이터에서 이웃을 만났어. 뭐라고 할까?', ['Hello!|안녕하세요!', 'Go away!|저리 가!'], 'hello|hi|good morning|good afternoon|how are you|nice to meet you|annyeong', "Hello! That makes everyone smile!|안녕하세요! 모두가 웃게 되는 말이야!", 'Say a nice word! It starts with H.|예쁜 말을 해 봐! H로 시작해.'),
      quiz(0, 'Should we run or walk at home? Someone lives under us!', '집에서 뛰어야 할까, 걸어야 할까? 아래층에 누가 살아!', ['Walk!|걷기!', 'Run!|뛰기!'], 'walk|walking|slowly|quiet|do not run|not run', "Good! Walk softly, like a cat.|좋아! 고양이처럼 살살 걷자.", 'Shh! Boom, boom is too loud!|쉿! 쿵쿵은 너무 시끄러워!'),
      talk(0, 'Do you play at the playground?', '놀이터에서 놀아?', ['Yes! I like the slide.|응! 미끄럼틀이 좋아.', 'I like the swing.|그네가 좋아.'],
        [['slide', 'The slide! Wheee!|미끄럼틀! 슈웅!'], ['swing', 'The swing! Back and forth!|그네! 앞으로 뒤로!'], ['yes|yeah|like|love|every day|friend', "So fun! Let's play together!|재밌겠다! 같이 놀자!"], ['no|not', "That's okay! We can play right here.|괜찮아! 여기서 놀면 되지."]], 'Playing outside is the best!|밖에서 노는 게 최고야!'),
      quiz(1, 'My door number is 502. What floor do I live on?', '우리 집은 502호야. 나는 몇 층에 살까?', ['The fifth floor!|5층!', 'The second floor.|2층.'], 'five|fifth|5|5th|5th floor|five floor', "Yes! 502 is on the fifth floor!|맞아! 502호는 5층이야!", 'Look at the first number! Five, zero, two.|첫 번째 숫자를 봐! 5, 0, 2.'),
      quiz(1, 'What do we need for a very tall apartment, a crane or a spoon?', '아주 높은 아파트를 지으려면 크레인이 필요할까, 숟가락이 필요할까?', ['A crane!|크레인!', 'A spoon.|숟가락.'], 'crane|the crane', "Yes! A crane lifts heavy things up high.|맞아! 크레인이 무거운 걸 높이 들어 올려.", 'It has a very long arm!|아주 긴 팔이 있어!'),
      quiz(1, 'Someone asks for your door code. Do you tell them?', '누가 우리 집 비밀번호를 물어봐. 알려 줘도 될까?', ["No! It's a secret.|아니! 비밀이야.", 'Yes, I tell them.|응, 알려 줘.'], 'no|not|never|secret|do not', "Right! It's a family secret.|맞아! 가족끼리만 아는 비밀이야.", 'Hmm, a door code keeps your home safe!|음, 비밀번호는 집을 지켜 주는 거야!'),
      talk(1, "Let's design an apartment! What do you want on the roof?", '아파트를 만들어 보자! 옥상에 뭐가 있으면 좋겠어?', ['A swimming pool!|수영장!', 'A garden.|정원.', 'A playground!|놀이터!'],
        [['pool|swimming|water|swim', 'Splash! A pool in the sky!|첨벙! 하늘 위의 수영장이네!'], ['garden|tree|flower|farm|plant', "Beautiful! That's good for the Earth, too.|아름답다! 지구에도 좋아."], ['playground|slide|swing|game|trampoline|play', "Yay! I will come every day!|야호! 나 매일 갈래!"]], "Wow! Everyone will want to live there!|우와! 모두가 거기 살고 싶을 거야!"),
      talk(2, 'Would you rather live on the first floor or the top floor? Why?', '1층이랑 꼭대기 층 중에 어디에 살고 싶어? 왜?', ['The top floor, because I can see far.|꼭대기 층. 멀리 보이니까.', 'The first floor, because I can run.|1층. 뛸 수 있으니까.'],
        [['first|1st|bottom|ground|low|run', "Smart! No waiting for the elevator!|똑똑하다! 엘리베이터를 안 기다려도 돼!"], ['top|high|highest|see|view|far', 'Great choice! You can see the whole city!|좋은 선택이야! 도시가 다 보일 거야!']], 'Every floor has something good!|층마다 좋은 점이 있어!')
    ],
    climate: [
      talk(0, 'The Earth is our big home. Do you love the Earth?', '지구는 우리의 큰 집이야. 지구를 사랑해?', ['Yes, I do!|응!', 'I love the Earth!|지구를 사랑해!'],
        [['no|not', "Hmm! The Earth gives us air and food. Thank you, Earth!|음! 지구는 공기와 음식을 줘. 고마워, 지구야!"], ['yes|yeah|love|like|do|sure', "Me too! Let's take care of it!|나도! 우리가 돌봐 주자!"]], "The Earth is so special!|지구는 정말 특별해!"),
      quiz(0, 'You leave the room. Lights on or lights off?', '방에서 나갈 거야. 불을 켤까, 끌까?', ['Lights off!|불 끄기!', 'Lights on.|불 켜기.'], 'off|light off|turn off|turn it off', "Yes! Lights off! That helps the Earth!|맞아! 불 끄기! 지구를 돕는 일이야!", 'Nobody is in the room now!|이제 방에 아무도 없어!'),
      quiz(0, 'It gets hot. What happens to ice?', '더워지면 얼음은 어떻게 될까?', ['It melts!|녹아!', 'It flies.|날아가.'], 'melt|melted|melting|water|it melt|disappear|gone', "Yes! Ice melts! Drip, drip.|맞아! 얼음이 녹아! 똑, 똑.", 'Think about ice cream on a hot day!|더운 날의 아이스크림을 생각해 봐!'),
      quiz(0, 'Which one helps the Earth, a tree or smoke?', '지구를 돕는 건 나무일까, 연기일까?', ['A tree!|나무!', 'Smoke.|연기.'], 'tree|the tree|plant', "Yes! Trees clean the air for us.|맞아! 나무가 공기를 맑게 해 줘.", 'It is green and tall!|초록색이고 키가 커!'),
      quiz(0, 'Where does a polar bear live, on the ice or in the desert?', '북극곰은 얼음 위에 살까, 사막에 살까?', ['On the ice!|얼음 위!', 'In the desert.|사막.'], 'ice|on the ice|the ice|snow|north pole|arctic', "Yes! Polar bears need the cold ice.|맞아! 북극곰에게는 차가운 얼음이 필요해.", 'Brr! It likes very cold places.|으, 추워! 아주 추운 곳을 좋아해.'),
      quiz(0, 'You drink some water. Where does the plastic bottle go?', '물을 다 마셨어. 플라스틱병은 어디에 버릴까?', ['Recycling!|재활용!', 'On the ground.|바닥에.'], 'recycle|recycling|recycling bin|bin|recycling box', "Great! It can become something new!|좋아! 새 물건이 될 수 있어!", "Not on the ground, please! Let's use it again.|바닥에는 안 돼! 다시 쓸 수 있게 하자."),
      talk(0, 'How can we help the Earth?', '지구를 어떻게 도울 수 있을까?', ['Plant a tree!|나무 심기!', 'Turn off the lights.|불 끄기.', 'Walk!|걷기!'],
        [['tree|plant|flower', "A tree! It will grow big and strong.|나무! 크고 튼튼하게 자랄 거야."], ['light|off|electricity|tv', "Good! Less electricity is good for the Earth.|좋아! 전기를 덜 쓰면 지구에 좋아."], ['walk|bike|bicycle|bus|subway', "Yes! Fewer cars make cleaner air.|맞아! 차가 줄면 공기가 맑아져."], ['trash|recycle|recycling|plastic|cup|bag|bottle|clean', "Great! Less trash makes the Earth happy.|멋져! 쓰레기가 줄면 지구가 기뻐해."], ['water', "Yes! Save every drop!|맞아! 한 방울도 아끼자!"]], "Thank you for helping the Earth!|지구를 도와줘서 고마워!"),
      quiz(1, 'The Earth is getting warmer. Is it wearing a blanket or a hat?', '지구가 따뜻해지고 있어. 담요를 덮은 걸까, 모자를 쓴 걸까?', ['A blanket!|담요!', 'A hat.|모자.'], 'blanket|a blanket|gas', "Yes! Some gases are like a warm blanket.|맞아! 어떤 기체는 따뜻한 담요 같아.", 'You use it when you sleep!|잘 때 덮는 거야!'),
      quiz(1, 'Which makes electricity without smoke, the sun or coal?', '연기 없이 전기를 만드는 건 해일까, 석탄일까?', ['The sun!|해!', 'Coal.|석탄.'], 'sun|the sun|solar|sunlight|wind', "Yes! Solar panels use sunlight. So clean!|맞아! 태양광 패널은 햇빛을 써. 정말 깨끗해!", 'It is bright and up in the sky!|밝고 하늘에 떠 있어!'),
      talk(1, 'How do you go to the park? By car, by bus, or on foot?', '공원에 어떻게 가? 차, 버스, 아니면 걸어서?', ['On foot!|걸어서!', 'By car.|차로.', 'I ride my bike.|자전거를 타.'],
        [['foot|walk|bike|bicycle|scooter|kickboard', "Great! No smoke at all!|멋져! 매연이 하나도 안 나와!"], ['bus|subway|train', 'Nice! Many people ride together.|좋아! 많은 사람이 함께 타지.'], ['car', "Okay! Maybe next time we can walk together.|그렇구나! 다음엔 같이 걸어 볼까?"]], 'That sounds like a fun trip!|재밌는 길이겠다!'),
      quiz(2, 'Trees take in a gas that warms the Earth. What is it?', '나무는 지구를 덥게 하는 기체를 마셔. 그게 뭘까?', ['Carbon dioxide!|이산화탄소!', 'Oxygen.|산소.'], 'carbon dioxide|carbon|co2|c o 2', "Yes! Carbon dioxide! And trees give us oxygen.|맞아! 이산화탄소야! 그리고 나무는 산소를 줘.", 'We breathe it out. It starts with C.|우리가 내쉬는 거야. C로 시작해.'),
      talk(2, 'If you were the president, what would you do for the Earth?', '네가 대통령이라면 지구를 위해 뭘 할 거야?', ['I would plant many trees.|나무를 많이 심을 거야.', 'I would make more electric cars.|전기차를 더 만들 거야.'],
        [['tree|plant|forest|park', 'A green country! I love that plan.|초록빛 나라! 그 계획 정말 좋다.'], ['car|bus|bike|train|factory|smoke', 'Cleaner air for everyone! Good plan.|모두에게 맑은 공기를! 좋은 계획이야.'], ['trash|plastic|recycle|sun|solar|wind|energy|electricity', 'Smart! The Earth will thank you.|똑똑하다! 지구가 고마워할 거야.']], "You would be a great president!|넌 훌륭한 대통령이 될 거야!")
    ],
    site: [
      talk(0, 'Which one do you like, a crane or an excavator?', '크레인이랑 굴착기 중에 뭐가 좋아?', ['A crane!|크레인!', 'An excavator!|굴착기!'],
        [['crane', 'A crane! Up, up, up!|크레인! 위로, 위로, 위로!'], ['excavator|digger', 'An excavator! Dig, dig, dig!|굴착기! 파고, 파고, 파고!']], 'Big machines are so cool!|큰 기계는 정말 멋져!'),
      quiz(0, 'What do workers wear on their heads?', '일꾼들은 머리에 뭘 쓸까?', ['A hard hat!|안전모!', 'A banana.|바나나.'], 'hard hat|hat|helmet|safety hat', "Yes! A hard hat keeps the head safe.|맞아! 안전모가 머리를 지켜 줘.", "It's a very strong hat!|아주 튼튼한 모자야!"),
      quiz(0, 'What digs a big hole, an excavator or a bus?', '큰 구멍을 파는 건 굴착기일까, 버스일까?', ['An excavator!|굴착기!', 'A bus.|버스.'], 'excavator|digger', "Yes! Scoop, scoop! What a big hole!|맞아! 푹, 푹! 정말 큰 구멍이다!", 'It has a long arm and a big bucket.|긴 팔과 큰 바가지가 있어.'),
      quiz(1, 'A concrete mixer turns and turns. If it stops, does the concrete get hard or soft?', '레미콘은 빙글빙글 돌아. 멈추면 콘크리트가 딱딱해질까, 물렁해질까?', ['Hard!|딱딱해져!', 'Soft.|물렁해져.'], 'hard|harder|like a rock', "Right! So it keeps turning, round and round.|맞아! 그래서 계속 빙글빙글 돌아.", 'Touch a wall. Is it hard?|벽을 만져 봐. 딱딱해?')
    ],
    earth: [
      quiz(0, 'What color is the sky on a sunny day?', '맑은 날 하늘은 무슨 색일까?', ['Blue!|파란색!', 'Green.|초록색.'], 'blue|sky blue|light blue', "Yes! The sky is blue!|맞아! 하늘은 파래!", 'Look up! It is the color of the sea.|위를 봐! 바다랑 같은 색이야.'),
      quiz(0, 'It is raining! What do you need?', '비가 와! 뭐가 필요할까?', ['An umbrella!|우산!', 'Sunglasses.|선글라스.'], 'umbrella|raincoat|rain coat|boot|rain boot', "Yes! Now we won't get wet. Splash!|맞아! 이제 안 젖겠다. 첨벙!", 'You hold it over your head!|머리 위에 쓰는 거야!'),
      talk(0, 'Do you like snow or rain?', '눈이 좋아, 비가 좋아?', ['Snow!|눈!', 'Rain!|비!'],
        [['snow', "Snow! Let's make a snowman!|눈! 눈사람을 만들자!"], ['rain', "Rain! Let's jump in the puddles!|비! 웅덩이에서 폴짝 뛰자!"]], 'Every day has fun weather!|매일매일 재밌는 날씨야!'),
      quiz(1, 'How many colors do people often count in a rainbow?', '무지개는 보통 몇 가지 색이라고 할까?', ['Seven!|일곱!', 'Two.|둘.'], 'seven|7', "Yes! Seven! Red, orange, yellow, green, blue, indigo, and violet!|맞아! 일곱! 빨강, 주황, 노랑, 초록, 파랑, 남색, 보라!", 'It is more than six!|여섯보다 많아!')
    ],
    space: [
      quiz(0, 'What do you see at night, the moon or a rainbow?', '밤에 보이는 건 달일까, 무지개일까?', ['The moon!|달!', 'A rainbow.|무지개.'], 'moon|the moon|star', "Yes! Hello, moon!|맞아! 안녕, 달님!", 'It is round and bright!|둥글고 밝아!'),
      talk(0, 'Do you want to go to space?', '우주에 가고 싶어?', ['Yes! I want to fly.|응! 날고 싶어.', "No, I'm scared.|아니, 무서워."],
        [['no|not|scared|scary', "That's okay! We can look at the stars from here.|괜찮아! 여기서 별을 보면 돼."], ['yes|yeah|want|go|fly|moon|mars|rocket', "Three, two, one, blast off!|셋, 둘, 하나, 발사!"]], 'Space is full of surprises!|우주에는 놀라운 게 가득해!'),
      quiz(1, 'How many planets go around our sun?', '태양을 도는 행성은 몇 개일까?', ['Eight!|여덟!', 'Three.|셋.'], 'eight|8', "Yes! Eight planets! The Earth is one of them.|맞아! 여덟 개야! 지구도 그중 하나야.", 'It comes after seven!|일곱 다음 숫자야!')
    ],
    animal: [
      quiz(0, 'Which animal is bigger, an elephant or a mouse?', '코끼리랑 생쥐 중에 누가 더 클까?', ['An elephant!|코끼리!', 'A mouse.|생쥐.'], 'elephant', "Yes! Elephants are huge!|맞아! 코끼리는 엄청 커!", 'It has a long, long nose!|코가 아주아주 길어!'),
      quiz(0, 'Which animal has a very long neck?', '목이 아주 긴 동물은 뭘까?', ['A giraffe!|기린!', 'A pig.|돼지.'], 'giraffe', "Yes! A giraffe! Hello up there!|맞아! 기린이야! 위에 있는 친구, 안녕!", 'It eats leaves from tall trees.|높은 나무의 잎을 먹어.'),
      quiz(0, 'What does a cow say?', '소는 뭐라고 울까?', ['Moo!|음매!', 'Meow!|야옹!'], 'moo|mu|moow|mooo', "Moo! You sound like a real cow!|음매! 진짜 소 같다!", 'It starts with M. Moo...|M으로 시작해. 무…'),
      quiz(1, 'Can a penguin fly?', '펭귄은 날 수 있을까?', ["No, it can't.|아니, 못 날아.", 'Yes, it can.|응, 날 수 있어.'], 'no|can not|not|swim', "Right! But it's a great swimmer!|맞아! 하지만 수영을 정말 잘해!", 'It has wings, but it uses them to swim.|날개가 있지만 수영할 때 써.')
    ],
    dino: [
      talk(0, 'Do you like big dinosaurs or small dinosaurs?', '큰 공룡이 좋아, 작은 공룡이 좋아?', ['Big dinosaurs!|큰 공룡!', 'Small ones.|작은 공룡.'],
        [['big|bigger|huge|t rex|long', 'Big ones! Stomp, stomp!|큰 공룡! 쿵, 쿵!'], ['small|little|tiny|baby|cute', 'Small ones! So cute and quick!|작은 공룡! 귀엽고 재빨라!']], 'All dinosaurs are cool!|공룡은 다 멋져!'),
      talk(0, 'Can you roar like a dinosaur?', '공룡처럼 어흥 할 수 있어?', ['Roar!|어흥!', "No, I can't.|아니, 못 해."],
        [['no|not', "It's easy! Just say, roar!|쉬워! 그냥 roar 하면 돼!"], ['roar|raw|rawr|low|lore|yes|yeah', 'Roar! Wow, what a big sound!|어흥! 우와, 정말 큰 소리다!']], 'Stomp, stomp! Here comes a dinosaur!|쿵, 쿵! 공룡이 온다!'),
      quiz(1, 'Do we find dinosaur bones in rocks or in clouds?', '공룡 뼈는 바위 속에 있을까, 구름 속에 있을까?', ['In rocks!|바위 속!', 'In clouds.|구름 속.'], 'rock|in rock|in the rock|ground|stone', "Yes! Those old bones are called fossils.|맞아! 그 오래된 뼈를 화석이라고 해.", 'We have to dig, dig, dig!|파고, 파고, 파야 해!')
    ],
    body: [
      quiz(0, 'What do we use to see?', '우리는 뭘로 볼까?', ['Eyes!|눈!', 'Feet.|발.'], 'eye|my eye|our eye', "Yes! Our eyes! Blink, blink.|맞아! 눈이야! 깜빡깜빡.", 'You have two on your face!|얼굴에 두 개 있어!'),
      quiz(0, 'You were outside. What do you wash first?', '밖에 나갔다 왔어. 뭘 먼저 씻을까?', ['My hands!|손!', 'My hat.|모자.'], 'hand|my hand|face', "Yes! Bye-bye, germs!|맞아! 잘 가, 세균아!", 'You have ten fingers there!|거기에 손가락이 열 개 있어!')
    ],
    food: [
      quiz(0, 'What is yellow and long? Monkeys can eat it!', '노랗고 길어. 원숭이도 먹을 수 있어! 뭘까?', ['A banana!|바나나!', 'An apple.|사과.'], 'banana', "Yes! A banana! Peel it and eat it!|맞아! 바나나야! 까서 먹자!", 'It starts with B!|B로 시작해!'),
      talk(0, 'Sweet, salty, or spicy? What do you like?', '달콤한 거, 짭짤한 거, 매운 거? 뭐가 좋아?', ['Sweet!|달콤한 거!', 'Salty!|짭짤한 거!', 'Spicy!|매운 거!'],
        [['sweet|candy|chocolate|cake', 'Sweet, like honey! Yum!|꿀처럼 달콤한 거! 냠!'], ['salty|salt|chip', 'Salty and crunchy! Yum!|짭짤하고 바삭한 거! 냠!'], ['spicy|hot|kimchi', 'Wow, you are brave! Hot, hot!|우와, 용감하다! 매워, 매워!']], 'Yummy! Good food makes me happy.|맛있겠다! 맛있는 음식은 행복해.')
    ],
    ride: [
      talk(0, 'What do you want to ride, a train or an airplane?', '기차랑 비행기 중에 뭘 타고 싶어?', ['A train!|기차!', 'An airplane!|비행기!'],
        [['train|subway|ktx', "A train! Choo, choo!|기차! 칙칙폭폭!"], ['airplane|plane|helicopter|rocket', 'An airplane! Up in the sky! Whoosh!|비행기! 하늘로! 슈웅!'], ['car|bus|truck|taxi', 'Vroom, vroom! Seat belt on!|부릉부릉! 안전벨트 매고!']], "Let's go on a trip together!|같이 여행 가자!"),
      quiz(0, 'The traffic light is red. Stop or go?', '신호등이 빨간불이야. 멈출까, 갈까?', ['Stop!|멈춰!', 'Go!|가자!'], 'stop|wait', "Yes! Red means stop!|맞아! 빨간불은 멈춤이야!", 'Red! Be careful!|빨간불! 조심해!')
    ],
    daily: []
  };

  // 고를 수 있는 주제. mix는 원래의 자유 대화에 모든 주제를 조금씩 섞는다
  const topics = {
    mix: ['🎲', '아무거나'], daily: ['☀️', '일상'], building: ['🏙️', '건물'], apartment: ['🏢', '아파트'], climate: ['🌍', '지구온난화'], site: ['🏗️', '공사장'],
    earth: ['🌈', '날씨와 지구'], space: ['🚀', '우주'], animal: ['🐘', '동물'], dino: ['🦖', '공룡'], body: ['🦷', '우리 몸'], food: ['🍕', '음식'], ride: ['🚆', '탈것']
  };
  // 주제를 시작하는 말
  const intro = {
    daily: "Let's talk about your day!|오늘 하루 이야기 하자!",
    building: "Let's talk about buildings!|건물 이야기 하자!", apartment: "Let's talk about apartments!|아파트 이야기 하자!", climate: "Let's talk about our Earth!|우리 지구 이야기 하자!",
    site: "Let's talk about big machines!|큰 기계 이야기 하자!", earth: "Let's talk about the sky and the Earth!|하늘과 땅 이야기 하자!", space: "Let's talk about space!|우주 이야기 하자!",
    animal: "Let's talk about animals!|동물 이야기 하자!", dino: "Let's talk about dinosaurs!|공룡 이야기 하자!", body: "Let's talk about your body!|우리 몸 이야기 하자!",
    food: "Let's talk about food!|음식 이야기 하자!", ride: "Let's talk about things we ride!|탈것 이야기 하자!"
  };
  for (const k in intro) intro[k] = two(intro[k]);
  for (const [t, list] of Object.entries(scenes)) for (const q of list) q.topic = t;
  // 친구가 "이거 물어봐!" 하고 권하는 질문 (주제마다 셋은 TALK_FACTS의 질문 그대로)
  window.TALK_SCENES = { scenes, topics, intro };
})();
