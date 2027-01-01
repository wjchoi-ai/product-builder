// 일상 대화 자료: 하루 일과, 기분, 가족, 친구, 놀이, 음식, 학교, 날씨 같은 이야기를 여러 번 주고받는다 (읽는 코드는 daily.js)
//
// = 주제 ~ 되물을 때 쓰는 profile 항목 ~ "Let's talk about ..."에서 알아들을 말
// ! 이름 ~ 질문 ~ 뜻 ~ 예시 답|뜻 ~ 예시 답|뜻       (! 는 먼저 꺼낼 수 있는 질문, ? 는 이어서만 묻는 질문)
//   알아들을 말 ~ 대꾸 ~ 뜻 > 다음 질문              (위에서부터 맞는 줄을 쓴다. 다음 질문이 없으면 이 이야기는 끝)
//   * ~ 대꾸 ~ 뜻 > 다음 질문                       (그 밖의 말. 줄마다 꼭 하나)
// 알아들을 말: YES, NO, @food처럼 단어 사전(LEX)의 종류, 또는 |로 나눈 낱말. NO는 YES보다 먼저 적는다
// @종류의 대꾸는 '{X}! 나머지'로 적는다. 찾은 낱말은 기억했다가 나중에 다시 꺼낸다
// 이름은 바꾸지 말고 더하기만 한다. 주소, 전화번호, 학교 이름처럼 개인 정보는 묻지 않는다
window.TALK_DAILY_DATA = {
  threads: `
= day ~ doing ~ morning|my day|today|breakfast time
! d_wake ~ Did you wake up early today? ~ 오늘 일찍 일어났어? ~ Yes! Very early!|응! 아주 일찍! ~ No, I slept late.|아니, 늦잠 잤어.
NO|late|nine|ten|eleven|9|10|11|slept ~ Hee hee! Sleeping late feels so good. ~ 히히! 늦잠은 정말 좋아. > d_who
YES|early|five|six|seven|eight|5|6|7|8|morning ~ Wow! Good morning, sun! ~ 우와! 안녕, 해님! > d_who
* ~ I see! Mornings are nice. ~ 그렇구나! 아침은 좋아. > d_who
? d_who ~ Who wakes you up? ~ 누가 깨워 줘? ~ My mom!|엄마! ~ My dad!|아빠! ~ I wake up by myself.|나 혼자 일어나.
mom|mommy|mother|dad|daddy|father|grandma|grandpa|brother|sister ~ That's a warm way to start the day. ~ 하루를 따뜻하게 시작하는구나. > d_first
myself|alone|me|nobody|no one ~ All by yourself? You are so big! ~ 혼자서? 다 컸네! > d_first
clock|alarm|phone ~ Ring, ring! Time to get up! ~ 따르릉! 일어날 시간이야! > d_first
* ~ I hear birds in the morning. Tweet, tweet! ~ 나는 아침에 새소리를 들어. 짹짹! > d_first
? d_first ~ What do you do first in the morning? ~ 아침에 제일 먼저 뭐 해? ~ I wash my face.|세수해. ~ I eat breakfast.|아침 먹어. ~ I go to the bathroom.|화장실에 가.
wash|face|shower|brush|teeth ~ Splash, splash! So clean and fresh! ~ 첨벙첨벙! 깨끗하고 상쾌해! > d_dress
eat|breakfast|cereal|rice|milk|water|drink ~ Good! Breakfast makes you strong. ~ 좋아! 아침밥은 힘이 나게 해 줘. > d_dress
bathroom|toilet|pee|potty ~ Me too! That's always first. ~ 나도! 그게 항상 먼저지. > d_dress
hug|kiss|mom|dad ~ A morning hug! That's the best. ~ 아침 포옹! 그게 최고야. > d_dress
play|toy|tv|game ~ Play first! That sounds fun. ~ 놀기부터! 재밌겠다. > d_dress
* ~ That's a good way to start! ~ 좋은 시작이야! > d_dress
? d_dress ~ Do you get dressed by yourself? ~ 옷은 혼자 입어? ~ Yes, I do!|응, 혼자 입어! ~ My mom helps me.|엄마가 도와줘.
NO|help|mom|dad ~ That's okay! Buttons are hard. ~ 괜찮아! 단추는 어려워. > d_today
YES|myself|alone ~ Wow! You can do so many things! ~ 우와! 할 수 있는 게 정말 많구나! > d_today
* ~ Getting ready is a big job! ~ 준비하는 건 큰일이야! > d_today
! d_today ~ What did you do today? ~ 오늘 뭐 했어? ~ I played with my friends.|친구들이랑 놀았어. ~ I went to school.|학교에 갔어. ~ I stayed home.|집에 있었어.
friend|friends ~ Playing with friends is the best! ~ 친구들이랑 노는 게 최고야! > fr_play
school|kindergarten|class|study|studied|academy ~ You had a busy day! ~ 바쁜 하루였구나! > s_do
home|house|nothing|tv|rest|sleep|slept ~ A cozy day at home! I like that. ~ 집에서 보내는 포근한 하루! 좋다. > h_do
park|outside|playground|zoo|store|mart|beach|trip ~ You went out! How fun! ~ 나갔다 왔구나! 재밌었겠다! > o_who
draw|drew|paint|made|make|lego|blocks ~ You made something! Cool! ~ 뭔가 만들었구나! 멋지다! > t_make
play|played|game ~ Playing all day! Lucky you! ~ 하루 종일 놀기! 좋겠다! > p_who
eat|ate|lunch|cook ~ Yum! I like to eat, too. ~ 냠! 나도 먹는 거 좋아해. > m_what
* ~ Wow! Thanks for telling me about your day. ~ 우와! 하루 이야기를 해 줘서 고마워. > d_best
? d_best ~ What was the best part of your day? ~ 오늘 제일 좋았던 건 뭐야? ~ Playing outside!|밖에서 논 거! ~ Lunch!|점심! ~ Now!|지금!
now|you|this|talking|tori|tohee|gangi ~ Aww! You make me so happy! ~ 아잉! 정말 기뻐! > d_next
play|played|playing|outside|playground|game|friend ~ Play time is my favorite time, too! ~ 나도 노는 시간이 제일 좋아! > d_next
lunch|dinner|snack|eat|eating|food|ice cream ~ Yummy things make a good day! ~ 맛있는 게 있으면 좋은 하루지! > d_next
* ~ That sounds really nice! ~ 정말 좋았겠다! > d_next
? d_next ~ What will you do tomorrow? ~ 내일은 뭐 할 거야? ~ I will play!|놀 거야! ~ I will go to school.|학교에 갈 거야. ~ I don't know.|몰라.
school|kindergarten|academy|class ~ Have fun and learn a lot! ~ 재밌게 많이 배우고 와! 
play|game|friend|park|playground|outside ~ Yay! I hope it's a sunny day! ~ 야호! 맑은 날이면 좋겠다! 
sleep|rest|home|nothing ~ A slow day is good, too. ~ 느긋한 날도 좋아. 
* ~ Good plan! Tell me about it next time. ~ 좋은 계획이야! 다음에 이야기해 줘. 

= feel ~ feel ~ feeling|feelings|my feeling|happy|sad
! f_smile ~ What makes you happy? ~ 뭐가 너를 행복하게 해? ~ My mom!|엄마! ~ Ice cream!|아이스크림! ~ Playing!|놀기!
mom|dad|family|brother|sister|grandma|grandpa|baby ~ Family hugs are so warm. ~ 가족이 안아 주면 정말 따뜻해. > f_hug
friend|you ~ Friends make me happy, too! ~ 나도 친구가 있으면 행복해! > f_share
@food ~ {X}! One bite, and I smile! ~ {x}! 한 입만 먹어도 웃음이 나! > f_share
play|playing|game|toy|lego|playground|outside ~ Playing makes everyone smile! ~ 놀면 모두가 웃게 돼! > f_share
* ~ That makes me smile, too! ~ 나도 웃음이 나! > f_share
? f_happy ~ What good thing happened? ~ 무슨 좋은 일이 있었어? ~ I played with my friend.|친구랑 놀았어. ~ I got a present!|선물 받았어! ~ I ate ice cream.|아이스크림 먹었어.
nothing|no|just|do not know ~ Just happy! That's the best kind. ~ 그냥 행복한 거! 그게 최고지. > f_share
present|gift|toy|got|bought ~ A present! Lucky you! ~ 선물! 좋겠다! > bd_gift
friend|play|played|game ~ Playing with friends is the best! ~ 친구들이랑 노는 게 최고야! > fr_play
eat|ate|@food ~ Yummy things make a good day! ~ 맛있는 게 있으면 좋은 하루지! > f_share
mom|dad|family|hug ~ Family hugs are so warm. ~ 가족이 안아 주면 정말 따뜻해. > f_hug
* ~ Wow! I'm happy for you! ~ 우와! 나도 기뻐! > f_share
? f_share ~ Did you smile a lot today? ~ 오늘 많이 웃었어? ~ Yes! A lot!|응! 많이! ~ Not yet.|아직.
NO|yet|little ~ Then let's smile now! One, two, three, smile! ~ 그럼 지금 웃자! 하나, 둘, 셋, 스마일! 
YES|lot|many ~ I like your smile! ~ 네 웃음이 좋아! 
* ~ A smile is like sunshine! ~ 웃음은 햇살 같아! 
? f_sad ~ Do you want to tell me why? ~ 왜 그런지 말해 줄래? ~ I miss my friend.|친구가 보고 싶어. ~ My toy broke.|장난감이 망가졌어. ~ I don't want to.|말하기 싫어.
do not want|no|not now|secret ~ That's okay. I will just sit next to you. ~ 괜찮아. 그냥 옆에 앉아 있을게. > f_better
friend|fight|fought|play with me|alone|nobody ~ Oh no. Friends can feel far sometimes. ~ 저런. 친구가 멀게 느껴질 때도 있어. > fr_sorry
broke|broken|lost|lose|toy ~ Oh no! That was special to you. ~ 저런! 너한테 소중한 거였구나. > f_better
not here|go away|went away|gone|miss ~ Missing someone means you love them. ~ 보고 싶은 건 사랑한다는 뜻이야. > f_better
mom|dad|scold|yelled|angry|mad ~ That was hard. They still love you so much. ~ 힘들었겠다. 그래도 너를 정말 사랑하셔. > f_better
lonely ~ Missing someone means you love them. ~ 보고 싶은 건 사랑한다는 뜻이야. > f_better
* ~ Thank you for telling me. I'm on your side. ~ 말해 줘서 고마워. 나는 네 편이야. > f_better
? f_better ~ What makes you feel better? ~ 뭘 하면 기분이 나아져? ~ A big hug.|꼭 안아 주기. ~ My mom.|엄마. ~ Sleeping.|잠자기.
hug|mom|dad|family|grandma ~ Ask your family for a big hug today! ~ 오늘 가족에게 꼭 안아 달라고 해 봐! 
sleep|rest|bed ~ Yes! After a nap, things look better. ~ 맞아! 한숨 자고 나면 한결 나아져. 
play|friend|toy|game|music|song|book|draw ~ Great idea! Let's do that today. ~ 좋은 생각이야! 오늘 그거 하자. 
@food ~ {X}! Something yummy always helps. ~ {x}! 맛있는 건 언제나 힘이 돼. 
* ~ That's good to know. I'll remember! ~ 알려 줘서 고마워. 기억할게! 
? f_hug ~ Who gives you the best hugs? ~ 누가 제일 잘 안아 줘? ~ My mom!|엄마! ~ My dad!|아빠! ~ My teddy bear!|내 곰 인형!
mom|mommy|dad|daddy|grandma|grandpa|family ~ Aww! Hug them again tonight. ~ 아잉! 오늘 밤에도 안아 드려. 
bear|teddy|doll|toy|bunny|rabbit ~ Soft and fluffy! Just like me! ~ 보들보들 폭신폭신! 꼭 나처럼! 
you|tori|tohee|gangi ~ Me? Come here! Big hug! ~ 나? 이리 와! 꼭! 
* ~ That sounds so warm and nice. ~ 정말 따뜻하고 좋겠다. 
? f_tired ~ Did you play a lot, or did you sleep late? ~ 많이 놀았어, 아니면 늦게 잤어? ~ I played a lot.|많이 놀았어. ~ I slept late.|늦게 잤어.
sleep|slept|late|night|bed ~ Go to bed early tonight, okay? ~ 오늘은 일찍 자자, 알았지? > n_sleep
play|played|ran|run|soccer|swim ~ You used all your energy! ~ 힘을 다 썼구나! > f_rest
school|academy|study|homework|walk ~ You worked so hard today! ~ 오늘 정말 열심히 했구나! > f_rest
* ~ Everybody gets tired sometimes. ~ 누구나 피곤할 때가 있어. > f_rest
? f_rest ~ Do you want to rest or keep talking? ~ 쉴래, 아니면 계속 이야기할래? ~ Keep talking!|계속 이야기할래! ~ I want to rest.|쉬고 싶어.
rest|sleep|stop|nap|tired ~ Okay! Take a deep breath. Press Bye when you want to rest. ~ 알았어! 숨을 크게 쉬어 봐. 쉬고 싶으면 Bye를 눌러. 
* ~ Yay! Then I'll ask you easy ones. ~ 야호! 그럼 쉬운 것만 물어볼게. 
? f_hungry ~ What do you want to eat now? ~ 지금 뭐 먹고 싶어? ~ Pizza!|피자! ~ A snack.|간식. ~ Fruit!|과일!
@food ~ {X}! Now my tummy is talking, too! ~ {x}! 이제 내 배에서도 소리가 나! > m_who
* ~ Mmm! That sounds yummy. ~ 음! 맛있겠다. > m_who
? f_angry ~ What happened? ~ 무슨 일이 있었어? ~ My brother took my toy.|동생이 내 장난감을 가져갔어. ~ I lost the game.|게임에서 졌어.
brother|sister|baby|took|take ~ Oh! That's hard. You can say, please give it back. ~ 아! 힘들겠다. "돌려줘" 하고 말해 볼 수 있어. > f_better
lost|lose|game|win ~ Losing is hard. You can try again! ~ 지는 건 속상해. 다시 해 보면 돼! > f_better
friend|fight|fought|push ~ Oh no. Friends fight sometimes. ~ 저런. 친구끼리 싸울 때도 있어. > fr_sorry
mom|dad|teacher ~ Take a deep breath. Then talk to them slowly. ~ 숨을 크게 쉬어 봐. 그다음에 천천히 말해 봐. > f_better
* ~ I understand. It's okay to feel mad. ~ 이해해. 화나도 괜찮아. > f_better
? f_scared ~ What are you scared of? ~ 뭐가 무서워? ~ The dark.|어두운 거. ~ Monsters!|괴물! ~ Big dogs.|큰 개.
dark|night|monster|ghost ~ A little light can help. Monsters are only in stories! ~ 작은 불빛이 도움이 돼. 괴물은 이야기 속에만 있어! > f_better
bug|bugs|spider|bee ~ Bugs are small. They are scared of us, too! ~ 벌레는 작아. 벌레도 우리를 무서워해! > f_better
dog|dogs|animal|snake|shark ~ Big teeth can be scary. Let's look from far away. ~ 큰 이빨은 무서울 수 있어. 멀리서 보자. > f_better
thunder|storm|loud ~ Boom! It's loud, but you are safe inside. ~ 쾅! 소리는 커도 안에 있으면 안전해. > f_better
doctor|shot|needle|hospital|dentist ~ It hurts for one second. Then it's over! ~ 1초만 아파. 그리고 끝이야! > f_better
nothing|no ~ Nothing? You are so brave! ~ 무서운 게 없어? 정말 용감하다! 
* ~ I get scared, too. Let's be brave together! ~ 나도 무서울 때가 있어. 같이 용기 내자! > f_better
? f_sick ~ Where does it hurt? ~ 어디가 아파? ~ My head.|머리. ~ My tummy.|배. ~ I have a cold.|감기 걸렸어.
head|tummy|stomach|belly|tooth|teeth|throat|leg|arm|foot|hand|finger|knee|ear|eye|nose ~ Oh no! Please tell a grown-up now. ~ 저런! 지금 어른께 말씀드려. > b_rest
cold|cough|fever|runny ~ Achoo! Drink warm water and rest. ~ 에취! 따뜻한 물 마시고 쉬어. > b_rest
* ~ Oh no! Please tell a grown-up now. ~ 저런! 지금 어른께 말씀드려. > b_rest
? f_bored ~ Do you want to sing or tell a story? ~ 노래할래, 이야기할래? ~ Sing!|노래! ~ A story!|이야기!
sing|song|music ~ Twinkle, twinkle, little star! La la la! ~ 반짝반짝 작은 별! 랄랄라! > k_song
story|book ~ Once there was a tiny bunny. She found a big, big carrot! ~ 옛날에 아주 작은 토끼가 살았어. 아주아주 큰 당근을 찾았대! > f_story
* ~ Okay! Let's think of something fun. ~ 좋아! 재밌는 걸 생각해 보자. > p_inout
? f_story ~ What did the bunny do with the carrot? ~ 토끼는 당근으로 뭘 했을까? ~ She ate it!|먹었어! ~ She shared it.|나눠 줬어. ~ She made a house!|집을 지었어!
ate|eat|soup|cake|cook ~ Crunch, crunch! What a big lunch! ~ 아삭아삭! 정말 큰 점심이네! 
share|shared|friend|gave|give ~ How kind! Everyone was full and happy. ~ 다정해라! 모두 배부르고 행복했대. 
house|home|car|boat|made|make|build|built ~ Ha ha! A carrot like that! I want to see it! ~ 하하! 그런 당근이라니! 보고 싶다! 
* ~ What a fun story! You are a good storyteller. ~ 재밌는 이야기다! 너는 이야기꾼이야. 
? f_excited ~ Tell me! What is it? ~ 말해 줘! 뭔데? ~ I'm going on a trip!|여행 가! ~ It's my birthday!|내 생일이야! ~ I got a new toy.|새 장난감 생겼어.
trip|travel|vacation|beach|zoo|park|going ~ Wow! I want to go with you! ~ 우와! 나도 같이 가고 싶다! > o_who
birthday|party|cake ~ Happy birthday! Hooray! ~ 생일 축하해! 만세! > bd_gift
toy|present|gift|got|new ~ A new thing! How exciting! ~ 새 거라니! 신난다! > t_share
friend|play ~ Playing with friends is the best! ~ 친구들이랑 노는 게 최고야! > fr_play
* ~ Wow! I'm excited, too! ~ 우와! 나도 신나! > f_share

= family ~ family ~ family|mom|dad|brother|sister|grandma|grandpa|parents|baby
! fam_who ~ Who lives with you? ~ 누구랑 같이 살아? ~ My mom and dad.|엄마랑 아빠. ~ My family and my dog.|가족이랑 강아지.
grandma|grandpa|grandmother|grandfather ~ Grandparents have the best stories! ~ 할머니, 할아버지는 재밌는 이야기를 많이 아셔! > fam_do
brother|sister|baby|twin ~ You always have someone to play with! ~ 늘 같이 놀 사람이 있구나! > fam_play
dog|cat|pet|hamster|fish|bird ~ A furry family member! How cute! ~ 털북숭이 가족도 있구나! 귀여워! > a_care
mom|dad|mommy|daddy|mother|father|family|people|parents ~ That sounds like a loving family. ~ 사랑이 가득한 가족 같다. > fam_do
* ~ That sounds like a loving family. ~ 사랑이 가득한 가족 같다. > fam_do
? fam_play ~ What do you play together? ~ 둘이 뭐 하고 놀아? ~ Hide and seek!|숨바꼭질! ~ We play with blocks.|블록 놀이 해. ~ We fight!|싸워!
fight|fought|hate|not play|nothing|no ~ Ha ha! Brothers and sisters fight sometimes. ~ 하하! 형제자매는 가끔 싸우기도 해. > fam_nice
@game|@sport|@activity ~ {X}! You two are a great team! ~ {x}! 둘이 멋진 팀이네! > fam_nice
baby|sleep|cry|cries|young ~ Babies are small, but they love you! ~ 아기는 작지만 너를 사랑해! > fam_nice
* ~ That sounds so fun! ~ 정말 재밌겠다! > fam_nice
? fam_nice ~ Do you share your toys? ~ 장난감을 나눠 써? ~ Yes, I share.|응, 나눠 써. ~ Sometimes.|가끔. ~ No, they are mine!|아니, 내 거야!
NO|mine ~ Sharing is hard. You can take turns! ~ 나누는 건 어려워. 번갈아 하면 돼! > fam_do
YES|share|sometimes ~ You are so kind! ~ 정말 다정하다! > fam_do
* ~ Taking turns is a good way, too. ~ 번갈아 하는 것도 좋은 방법이야. > fam_do
! fam_do ~ What do you like to do with your mom or dad? ~ 엄마나 아빠랑 뭐 하는 거 좋아해? ~ We read books.|책을 읽어. ~ We cook together.|같이 요리해. ~ We go to the park.|공원에 가.
read|book|story ~ Story time! That's so cozy. ~ 이야기 시간! 정말 포근하다. > fam_help
cook|bake|food|eat ~ Mix, mix! Something smells good! ~ 섞어 섞어! 맛있는 냄새가 나! > fam_help
park|walk|outside|bike|soccer|ball|swim|camping ~ Fresh air and family! Perfect! ~ 맑은 공기와 가족! 완벽해! > fam_help
movie|tv|watch ~ Popcorn time! ~ 팝콘 먹을 시간이다! > fam_help
play|game|lego|blocks ~ Grown-ups like to play, too! ~ 어른들도 노는 걸 좋아해! > fam_help
hug|sleep|talk ~ Aww! That's so sweet. ~ 아잉! 정말 다정하다. > fam_help
* ~ Time with family is special. ~ 가족과 보내는 시간은 특별해. > fam_help
? fam_help ~ Do you help at home? ~ 집에서 도와드려? ~ Yes! I clean my room.|응! 내 방을 치워. ~ I set the table.|상을 차려. ~ Not really.|별로.
NO|not really ~ That's okay! You can start with one small thing. ~ 괜찮아! 작은 것 하나부터 해 봐. > fam_love
clean|room|toy|toys|tidy ~ A clean room! You did a great job! ~ 깨끗한 방! 정말 잘했어! > fam_love
table|dish|dishes|cook|spoon ~ What a good helper! ~ 정말 잘 도와주는구나! > fam_love
YES|sometimes|water|trash|baby|laundry ~ What a good helper! ~ 정말 잘 도와주는구나! > fam_love
* ~ Your family must be proud of you. ~ 가족이 자랑스러워하실 거야. > fam_love
? fam_love ~ How do you say "I love you" to your family? ~ 가족에게 사랑한다고 어떻게 표현해? ~ I give a hug.|안아 드려. ~ I say it!|말로 해! ~ I draw a card.|카드를 그려.
hug|kiss ~ A hug says so much! ~ 안아 주면 많은 말이 전해져! 
card|draw|letter|picture|flower ~ They will keep it forever! ~ 평생 간직하실 거야! 
* ~ That's lovely! Say it today, too. ~ 정말 예쁘다! 오늘도 말해 드려. 

= friend ~ friends ~ friend|friends|my friend
! fr_have ~ Do you play with your friends a lot? ~ 친구들이랑 많이 놀아? ~ Yes, every day!|응, 매일! ~ Sometimes.|가끔. ~ No, I play alone.|아니, 혼자 놀아.
NO|alone|myself ~ Playing alone can be fun, too. And I'm here! ~ 혼자 노는 것도 재밌어. 그리고 내가 있잖아! > fr_new
YES|sometimes|every ~ Yay! Friends are great! ~ 야호! 친구는 정말 좋아! > fr_play
* ~ Friends come in all kinds! ~ 친구는 여러 가지야! > fr_play
? fr_play ~ What do you play with your friends? ~ 친구들이랑 뭐 하고 놀아? ~ Tag!|술래잡기! ~ We play soccer.|축구해. ~ We play with toys.|장난감 갖고 놀아.
tag|run|chase|running ~ Run, run! You can't catch me! ~ 뛰어 뛰어! 나 잡아 봐라! > fr_fast
@sport|@game|@activity ~ {X}! That's fun with friends! ~ {x}! 친구랑 하면 재밌지! > fr_like
toy|doll|car|robot|house|block ~ Sharing toys makes more fun! ~ 장난감을 같이 쓰면 더 재밌어! > fr_like
talk|laugh|walk ~ Laughing together is so good! ~ 같이 웃는 건 정말 좋아! > fr_like
* ~ That sounds like a fun game! ~ 재밌는 놀이겠다! > fr_like
? fr_fast ~ Who is faster, you or your friend? ~ 너랑 친구 중에 누가 더 빨라? ~ Me!|나! ~ My friend!|친구! ~ We are the same.|똑같아.
same|both|we ~ Then you can run together! ~ 그럼 같이 달리면 되겠다! > fr_like
friend|he|she|they|him|her ~ Wow! Next time you can win! ~ 우와! 다음엔 이길 수 있어! > fr_like
me|i|i am ~ Zoom! You are super fast! ~ 슝! 정말 빠르구나! > fr_like
* ~ Running is good for you! ~ 달리기는 몸에 좋아! > fr_like
? fr_like ~ What do you like about your friend? ~ 친구의 어떤 점이 좋아? ~ My friend is funny.|웃겨. ~ My friend is kind.|착해. ~ We like the same things.|좋아하는 게 똑같아.
funny|laugh|joke|fun ~ Ha ha! Funny friends are the best! ~ 하하! 웃긴 친구가 최고야! > fr_sorry
kind|nice|good|help|share|sweet ~ A kind friend is a treasure! ~ 다정한 친구는 보물이야! > fr_sorry
same ~ Two peas in a pod! ~ 완전 단짝이네! > fr_sorry
everything|all ~ Everything? What a good friend you are! ~ 전부 다? 너도 정말 좋은 친구다! > fr_sorry
* ~ You are a good friend, too! ~ 너도 좋은 친구야! > fr_sorry
? fr_sorry ~ What do you say after a fight? ~ 싸우고 나면 뭐라고 말해? ~ I'm sorry.|미안해. ~ Let's play again.|다시 놀자. ~ I don't know.|몰라.
sorry ~ Good! Sorry is a magic word. ~ 좋아! 미안하다는 말은 마법 같은 말이야. 
play|friend|again|okay|hug ~ Yes! Then you are friends again. ~ 맞아! 그러면 다시 친구야. 
* ~ You can say, I'm sorry. Let's play again! ~ "미안해. 다시 놀자!" 하고 말하면 돼. 
? fr_new ~ How do you say hi to a new friend? ~ 새 친구에게 어떻게 인사해? ~ Hi! Let's play!|안녕! 같이 놀자! ~ What's your name?|이름이 뭐야? ~ I'm shy.|부끄러워.
shy|scared|no|not ~ That's okay. A small wave is enough. ~ 괜찮아. 손만 살짝 흔들어도 돼. 
* ~ Perfect! They will be happy to play with you. ~ 완벽해! 너랑 놀면 좋아할 거야. 

= play ~ fun ~ play|playing|games|game|fun
! p_inout ~ Do you like to play inside or outside? ~ 안에서 노는 게 좋아, 밖에서 노는 게 좋아? ~ Outside!|밖에서! ~ Inside!|안에서! ~ Both!|둘 다!
both ~ Both! Then you can play every day! ~ 둘 다! 그럼 매일 놀 수 있네! > p_out
outside|outdoor|playground|park|out ~ Outside! Fresh air and sunshine! ~ 밖! 맑은 공기와 햇살! > p_out
inside|home|house|room|in ~ Inside! Cozy and fun! ~ 안! 아늑하고 재밌지! > p_in
* ~ Any place is good for play! ~ 어디서든 놀 수 있어! > p_out
? p_out ~ What do you do at the playground? ~ 놀이터에서 뭐 해? ~ I go down the slide.|미끄럼틀을 타. ~ I ride the swing.|그네를 타. ~ I run!|뛰어놀아!
slide ~ Wheee! Down you go! ~ 슈웅! 내려간다! > p_brave
swing ~ Up, up, up to the sky! ~ 위로, 위로, 하늘까지! > p_brave
sand|dig|castle ~ A sandcastle! Let me live there! ~ 모래성! 나도 거기 살래! > p_who
seesaw ~ Up and down! Up and down! ~ 올라갔다 내려갔다! > p_who
run|tag|jump|hide|climb|ball|soccer ~ You have so much energy! ~ 힘이 넘치는구나! > p_who
* ~ The playground is full of fun! ~ 놀이터는 재밌는 게 가득해! > p_who
? p_brave ~ Do you like to go fast or slow? ~ 빠른 게 좋아, 느린 게 좋아? ~ Fast!|빠르게! ~ Slow, please.|천천히.
slow|slowly|scared|no ~ Slow is nice. You can look around! ~ 천천히도 좋아. 둘러볼 수 있잖아! > p_who
fast|high|yes|very ~ Whoosh! You are so brave! ~ 휙! 정말 용감하다! > p_who
* ~ Have fun and stay safe! ~ 재밌게, 안전하게 놀자! > p_who
? p_in ~ What do you play at home? ~ 집에서 뭐 하고 놀아? ~ I play with Lego.|레고 해. ~ I draw.|그림 그려. ~ I play with dolls.|인형 놀이 해.
@activity|@game ~ {X}! I could do that all day! ~ {x}! 하루 종일 할 수 있겠다! > p_who
block|robot|car|toy|build ~ Playing at home is so cozy! ~ 집에서 놀면 정말 아늑해! > t_make
* ~ Playing at home is so cozy! ~ 집에서 놀면 정말 아늑해! > p_who
? p_who ~ Who do you play with? ~ 누구랑 놀아? ~ My friends.|친구들이랑. ~ My brother.|형제랑. ~ By myself.|혼자.
friend|friends ~ The more, the better! ~ 많을수록 더 좋아! > p_win
mom|dad|mommy|daddy|family|grandpa|grandma ~ Family play time! I love it! ~ 가족이랑 노는 시간! 정말 좋다! > p_win
brother|sister|baby ~ You always have someone to play with! ~ 늘 같이 놀 사람이 있구나! > p_win
you ~ With me? Yay! Let's play! ~ 나랑? 야호! 놀자! > p_win
myself|alone|nobody|no one|me ~ You can make your own fun! ~ 혼자서도 재밌게 노는구나! > p_win
* ~ That sounds like a good team! ~ 좋은 팀이다! > p_win
? p_win ~ Do you feel sad when you lose a game? ~ 게임에서 지면 속상해? ~ Yes, a little.|응, 조금. ~ No, it's okay.|아니, 괜찮아. ~ I always win!|나는 항상 이겨!
win|winner ~ Wow! You are a champion! ~ 우와! 챔피언이네! 
NO|okay|fine ~ Good for you! Playing is what matters. ~ 멋지다! 노는 게 중요하지. 
YES|little|sad|angry|cry|mad|sometimes ~ I understand. You can always try again. ~ 이해해. 언제든 다시 하면 돼. 
* ~ Win or lose, it's fun to play! ~ 이기든 지든 노는 건 재밌어! 

= meal ~ food ~ eat|eating|lunch|dinner|snack|snacks|meal|cooking
! m_what ~ What did you eat today? ~ 오늘 뭐 먹었어? ~ I ate rice.|밥 먹었어. ~ Chicken!|치킨! ~ Nothing yet.|아직 안 먹었어.
nothing|not|no ~ Oh no! Go eat something yummy soon! ~ 저런! 얼른 맛있는 거 먹어! > m_want
@food ~ {X}! That sounds so good! ~ {x}! 정말 맛있겠다! > m_good
* ~ Mmm! That sounds yummy. ~ 음! 맛있겠다. > m_good
? m_want ~ What do you want to eat? ~ 뭐 먹고 싶어? ~ Noodles!|국수! ~ Pizza!|피자! ~ Cake!|케이크!
@food ~ {X}! Good choice! ~ {x}! 좋은 선택이야! > m_who
* ~ Ooh! I want some, too! ~ 오! 나도 먹고 싶어! > m_who
? m_good ~ Was it yummy? ~ 맛있었어? ~ Yes! So yummy!|응! 정말 맛있었어! ~ No, it was spicy.|아니, 매웠어. ~ So-so.|그저 그랬어.
spicy|hot ~ Hot, hot! Drink some milk! ~ 매워 매워! 우유 마셔! > m_who
NO|so so|yuck|yucky|bad ~ Oh no! I hope dinner is better. ~ 저런! 저녁은 더 맛있으면 좋겠다. > m_want
YES|yummy|good|delicious ~ Yay! A happy tummy! ~ 야호! 배가 행복하겠다! > m_who
* ~ Thank you for telling me! ~ 말해 줘서 고마워! > m_who
? m_who ~ Who do you eat with? ~ 누구랑 같이 먹어? ~ My family.|가족이랑. ~ My friends.|친구들이랑. ~ Alone.|혼자.
alone|myself|nobody|me ~ Next time, let's eat and talk together! ~ 다음엔 나랑 이야기하면서 먹자! > m_veg
family|mom|dad|brother|sister|grandma|grandpa|friend|teacher ~ Food is more yummy together! ~ 같이 먹으면 더 맛있어! > m_veg
* ~ That sounds like a nice meal. ~ 즐거운 식사겠다. > m_veg
! m_veg ~ Do you eat vegetables? ~ 채소도 먹어? ~ Yes, I like carrots.|응, 당근 좋아해. ~ No, yuck!|아니, 으웩! ~ A little.|조금.
NO|yuck|yucky|hate ~ Hee hee! One tiny bite is okay. ~ 히히! 아주 조금만 먹어도 괜찮아. > m_cook
@food ~ {X}! Crunchy and healthy! ~ {x}! 아삭하고 건강해! > m_cook
YES|little|some|sometimes ~ Great! Vegetables make you strong! ~ 멋지다! 채소는 튼튼하게 해 줘! > m_cook
* ~ Vegetables come in many colors! ~ 채소는 색깔이 여러 가지야! > m_cook
? m_cook ~ Can you cook something? ~ 요리할 줄 알아? ~ I can make a sandwich.|샌드위치를 만들 수 있어. ~ I help my mom.|엄마를 도와. ~ No, I can't.|아니, 못 해.
@food ~ {X}! Wow, little chef! ~ {x}! 우와, 꼬마 요리사! 
NO ~ That's okay! You can wash the vegetables first. ~ 괜찮아! 먼저 채소 씻기부터 하면 돼. 
YES|help|mom|dad ~ What a good helper in the kitchen! ~ 부엌에서 정말 잘 돕는구나! 
* ~ Cooking is like magic! ~ 요리는 마법 같아! 
! m_snack ~ Do you like sweet snacks or salty snacks? ~ 단 간식이 좋아, 짠 간식이 좋아? ~ Sweet!|단 거! ~ Salty!|짠 거! ~ Both!|둘 다!
both ~ Sweet, salty, sweet, salty! Yum! ~ 단짠단짠! 냠! > m_share
sweet|candy|chocolate|cookie|cake|ice cream|jelly ~ Sweet! Don't forget to brush your teeth! ~ 단 거! 이 닦는 거 잊지 마! > m_share
salty|chip|chips|popcorn|seaweed|cracker ~ Crunch, crunch! So salty and good! ~ 바삭바삭! 짭짤하고 맛있어! > m_share
* ~ Snack time is a happy time! ~ 간식 시간은 행복한 시간이야! > m_share
? m_share ~ You have two cookies. Do you give me one? ~ 쿠키가 두 개 있어. 나 하나 줄 거야? ~ Yes! Here you are.|응! 여기 있어. ~ No, they are mine!|아니, 내 거야!
NO|mine ~ Hee hee! Okay. Enjoy your cookies! ~ 히히! 알았어. 맛있게 먹어! 
YES|here|take|give|one ~ Thank you! You are so kind! ~ 고마워! 정말 다정하다! 
* ~ Mmm, cookies! Thank you! ~ 음, 쿠키! 고마워! 

= school ~ school ~ school|kindergarten|class|teacher|homework
! s_go ~ Do you like school or kindergarten? ~ 학교나 유치원 좋아해? ~ Yes, it's fun!|응, 재밌어! ~ So-so.|그저 그래. ~ No, I like home.|아니, 집이 좋아.
NO|boring|so so|home ~ I understand. Home is cozy, too. ~ 이해해. 집도 아늑하지. > s_recess
YES|fun|good|love ~ That's great! You must have fun there. ~ 잘됐다! 거기서 재밌게 지내는구나. > s_do
* ~ I see! Every day is a little different. ~ 그렇구나! 매일 조금씩 달라. > s_do
? s_do ~ What did you do there? ~ 거기서 뭐 했어? ~ I drew a picture.|그림을 그렸어. ~ I sang a song.|노래를 불렀어. ~ I played.|놀았어.
draw|drew|picture|paint|color|art ~ An artist! I want to see it! ~ 화가네! 보고 싶다! > s_recess
sing|sang|song|music|dance|danced ~ La la la! I love music! ~ 랄랄라! 나는 음악이 정말 좋아! > s_recess
read|write|wrote|letter|number|math|english|learn|learned|study|studied ~ Wow! You are learning so much! ~ 우와! 정말 많이 배우는구나! > s_teacher
play|played|game|playground|block ~ Play is a good way to learn! ~ 노는 것도 좋은 공부야! > s_recess
eat|ate|lunch|snack ~ School lunch! I'm a little jealous! ~ 학교 점심! 조금 부럽다! > s_lunch
* ~ That sounds interesting! ~ 재밌었겠다! > s_teacher
? s_teacher ~ Is your teacher nice? ~ 선생님은 다정하셔? ~ Yes, very nice!|응, 아주 다정하셔! ~ Sometimes scary.|가끔 무서워. 
NO|scary|strict|angry ~ Teachers want to help you. You can talk to them. ~ 선생님은 도와주고 싶어 하셔. 이야기해 봐도 돼. > s_recess
YES|nice|kind|good|funny|pretty|beautiful|cute|love ~ How lucky! Say thank you to your teacher. ~ 좋겠다! 선생님께 고맙다고 말해 봐. > s_recess
* ~ Teachers work very hard! ~ 선생님들은 정말 열심히 일하셔! > s_recess
? s_recess ~ What do you do in your free time? ~ 쉬는 시간에는 뭐 해? ~ I play with my friends.|친구들이랑 놀아. ~ I read a book.|책을 읽어. ~ I talk.|이야기해.
friend|play|tag|run|game|playground ~ Free time is too short, right? Hee hee. ~ 쉬는 시간은 너무 짧지? 히히. > s_lunch
read|book|draw ~ Quiet time is nice, too. ~ 조용한 시간도 좋아. > s_lunch
talk|sleep|rest|snack|eat|bathroom ~ A good rest helps you learn. ~ 잘 쉬면 공부도 잘돼. > s_lunch
* ~ That sounds nice! ~ 좋겠다! > s_lunch
? s_lunch ~ What lunch do you like best? ~ 점심으로 뭐가 제일 좋아? ~ Spaghetti!|스파게티! ~ Chicken!|치킨! ~ Curry!|카레!
@food ~ {X}! Can I sit next to you at lunch? ~ {x}! 점심때 옆에 앉아도 돼? > s_ready
* ~ I want to try your lunch! ~ 네 점심 먹어 보고 싶다! > s_ready
? s_ready ~ What is in your bag? ~ 가방에 뭐가 들어 있어? ~ A book and a pencil.|책이랑 연필. ~ My water bottle.|물통. ~ A toy!|장난감!
book|pencil|notebook|paper|eraser|crayon|color ~ You are ready to learn! ~ 공부할 준비가 됐네! 
water|bottle|snack|lunch ~ Good! Water is important. ~ 좋아! 물은 중요해. 
toy|doll|car|robot|secret ~ A secret friend in your bag! Hee hee! ~ 가방 속 비밀 친구! 히히! 
nothing|empty|no ~ So light! You can run fast! ~ 정말 가볍다! 빨리 뛸 수 있겠어! 
* ~ Wow! Your bag is full of things! ~ 우와! 가방이 꽉 찼네! 
! s_new ~ Are you excited to learn new things? ~ 새로운 걸 배우는 게 신나? ~ Yes! I want to read.|응! 책을 읽고 싶어. ~ I'm a little nervous.|조금 떨려.
nervous|scared|afraid|worry|worried|NO ~ That's okay. Everybody is new at first. ~ 괜찮아. 누구나 처음은 있어. > fr_new
YES|read|write|math|english|number|friend|excited ~ You will do great! ~ 정말 잘할 거야! > s_ready
* ~ Step by step! You can do it. ~ 한 걸음씩! 할 수 있어. > s_ready

= weather ~ weather ~ weather|rain|snow|winter|summer|sunny
! w_today ~ Is it cold or hot today? ~ 오늘 추워, 더워? ~ It's cold!|추워! ~ It's hot!|더워! ~ It's just right.|딱 좋아.
not cold|not hot|not so cold|not so hot ~ Perfect! A good day to go outside! ~ 완벽해! 나가기 좋은 날이야! > w_out
cold|snow|snowy|freezing|chilly|winter ~ Brr! Put on your warm coat! ~ 으, 추워! 따뜻한 외투 입어! > w_wear
hot|summer|warm|sunny ~ So hot! Drink a lot of water! ~ 정말 덥다! 물 많이 마셔! > w_cool
rain|rainy|raining|wet ~ Drip, drop! I hear the rain! ~ 똑똑! 빗소리가 들려! > w_rain
right|good|nice|okay|fine ~ Perfect! A good day to go outside! ~ 완벽해! 나가기 좋은 날이야! > w_out
* ~ Let's look out the window! ~ 창밖을 보자! > w_out
? w_wear ~ What do you wear when it's cold? ~ 추우면 뭐 입어? ~ A coat and a hat.|외투랑 모자. ~ Gloves!|장갑!
glove|mitten|hand ~ Warm hands! Clap, clap! ~ 따뜻한 손! 짝짝! > w_snow
coat|jacket|hat|scarf|sweater|boot|padding|padded ~ Now you look like a warm teddy bear! ~ 이제 따뜻한 곰 인형 같아! > w_snow
* ~ Warm and ready to go! ~ 따뜻하게 준비 끝! > w_snow
? w_snow ~ Do you like snow? ~ 눈 좋아해? ~ Yes! I make a snowman.|응! 눈사람을 만들어. ~ No, it's too cold.|아니, 너무 추워.
NO|cold ~ Then let's stay in and drink hot chocolate! ~ 그럼 안에서 핫초코 마시자! 
snowman|snowball|sled|ski|make ~ Roll, roll, roll! A big snowman! ~ 데굴데굴! 커다란 눈사람! 
YES ~ Me too! It's soft like my ears! ~ 나도! 내 귀처럼 보들보들해! 
* ~ Snow makes the world so quiet. ~ 눈이 오면 세상이 조용해져. 
? w_cool ~ How do you cool down? ~ 더우면 어떻게 시원하게 해? ~ I eat ice cream.|아이스크림 먹어. ~ I go swimming.|수영하러 가. ~ I turn on the fan.|선풍기를 켜.
ice cream|ice|water|watermelon|drink|juice ~ Cold and yummy! Ahh! ~ 차갑고 맛있어! 아! > w_out
swim|swimming|pool|beach|shower|bath ~ Splash! That feels so good! ~ 첨벙! 정말 시원하겠다! > w_out
fan|air conditioner|aircon|shade ~ Whoosh! Cool wind! ~ 휭! 시원한 바람! > w_out
* ~ Good idea! Stay cool! ~ 좋은 생각이야! 시원하게 지내! > w_out
? w_rain ~ Do you like jumping in puddles? ~ 물웅덩이에서 뛰는 거 좋아해? ~ Yes! Splash!|응! 첨벙! ~ No, my shoes get wet.|아니, 신발이 젖어.
NO|wet ~ Good point! Wear your rain boots. ~ 맞는 말이야! 장화를 신어. > w_out
YES|splash|jump|fun ~ Splash, splash! Hee hee! ~ 첨벙첨벙! 히히! > w_out
* ~ Rainy days have their own music. ~ 비 오는 날에는 비 오는 날의 음악이 있어. > w_out
? w_out ~ What do you want to do on a sunny day? ~ 맑은 날에는 뭐 하고 싶어? ~ Go to the park!|공원 가기! ~ Ride my bike.|자전거 타기. ~ Have a picnic.|소풍 가기.
picnic ~ A picnic! I'll bring a blanket! ~ 소풍! 돗자리는 내가 가져갈게! 
bike|scooter|skate|kickboard ~ Ring, ring! Here you go! ~ 따릉따릉! 출발! 
park|walk|play|run|soccer|playground|outside ~ Let's go! Don't forget your hat! ~ 가자! 모자 잊지 마! 
sleep|nap ~ A nap in the sunshine! Nice! ~ 햇볕 아래 낮잠! 좋다! 
home|nothing ~ A cozy day at home! I like that. ~ 집에서 보내는 포근한 하루! 좋다. > h_do
* ~ Ooh, nice! I like your idea! ~ 오, 좋은데! 네 생각이 마음에 들어! 

= night ~ sleep ~ night|sleep|sleeping|bed|bedtime|dream|dreams|bath
! n_sleep ~ What time do you go to bed? ~ 몇 시에 자? ~ Nine o'clock.|아홉 시. ~ Very late!|아주 늦게! ~ I don't know.|몰라.
late|ten|eleven|twelve|10|11|12 ~ Whoa, that's late! Sleep helps you grow! ~ 와, 늦다! 자야 쑥쑥 커! > n_before
seven|eight|nine|7|8|9|early ~ Good! Sleep helps you grow tall! ~ 좋아! 자면 키가 쑥쑥 커! > n_before
* ~ When the moon comes up, I feel sleepy. ~ 달이 뜨면 나는 졸려. > n_before
? n_before ~ What do you do before bed? ~ 자기 전에 뭐 해? ~ I brush my teeth.|이를 닦아. ~ I read a story.|이야기를 읽어. ~ I take a bath.|목욕해.
brush|teeth|tooth ~ Brush, brush, brush! Shiny teeth! ~ 치카치카! 반짝이는 이! > n_with
read|story|book ~ Just one more story, please! I always say that. ~ 하나만 더 읽어 줘요! 나는 늘 그래. > n_with
bath|shower|wash ~ Bubbles! Pop, pop, pop! ~ 비눗방울! 퐁퐁퐁! > n_bath
tv|game|phone|play|youtube ~ Then give your eyes a little rest, too. ~ 그럼 눈도 조금 쉬게 해 줘. > n_with
hug|kiss|pray|good night ~ A good night hug! So warm. ~ 잘 자라는 포옹! 따뜻해. > n_with
* ~ Then it's time to close your eyes. ~ 그다음엔 눈을 감을 시간이야. > n_with
? n_bath ~ Do you play in the bath? ~ 목욕하면서 놀아? ~ Yes, with my duck!|응, 오리 장난감이랑! ~ No, I wash fast.|아니, 빨리 씻어.
NO|fast ~ Quick and clean! ~ 빠르고 깨끗하게! > n_with
YES|duck|boat|toy|bubble|water ~ Quack, quack! Bath time is fun! ~ 꽥꽥! 목욕 시간은 재밌어! > n_with
* ~ Clean and fresh! I like that. ~ 깨끗하고 상쾌해! 좋다. > n_with
? n_with ~ Do you sleep with a toy or a doll? ~ 인형이나 장난감이랑 같이 자? ~ Yes, my teddy bear.|응, 곰 인형. ~ No, I sleep with my mom.|아니, 엄마랑 자. ~ I sleep alone.|혼자 자.
alone|myself ~ All by yourself? You are so brave! ~ 혼자서? 정말 용감하다! > n_dream
mom|dad|brother|sister|family|grandma ~ So warm and cozy! ~ 정말 따뜻하고 포근하겠다! > n_dream
NO ~ That's okay! A soft pillow is enough. ~ 괜찮아! 폭신한 베개면 충분해. > n_dream
YES|bear|doll|bunny|rabbit|toy|dinosaur|blanket|car|robot ~ A good friend for the night! ~ 밤을 함께하는 좋은 친구네! > n_dream
* ~ That sounds cozy. ~ 포근하겠다. > n_dream
! n_dream ~ Did you have a dream last night? ~ 어젯밤에 꿈꿨어? ~ Yes, I could fly!|응, 하늘을 날았어! ~ It was scary.|무서운 꿈이었어. ~ No, I didn't.|아니, 안 꿨어.
scary|monster|ghost|bad|nightmare ~ It was only a dream. You are safe! ~ 꿈일 뿐이야. 안전해! > n_good
fly|flying|flew|sky ~ You flew! How was the sky? Whoosh! ~ 날았구나! 하늘은 어땠을까? 휙! > n_good
NO|forgot|remember ~ That's okay! Dreams are good at hiding. ~ 괜찮아! 꿈은 숨기를 잘해. > n_good
* ~ Wow! Dreams are like movies. ~ 우와! 꿈은 영화 같아. > n_good
? n_good ~ What do you want to dream about tonight? ~ 오늘 밤엔 무슨 꿈을 꾸고 싶어? ~ Flying!|하늘 날기! ~ A candy house!|사탕 집! ~ You!|너!
you|tori|tohee|gangi|bunny|rabbit ~ Me? I'll see you in the dream! ~ 나? 꿈에서 만나자! 
candy|cake|chocolate|ice cream|food|cookie ~ Yum! Save some for me! ~ 냠! 내 것도 남겨 줘! 
fly|sky|space|star|moon ~ Let's fly to the moon together! ~ 같이 달까지 날아가자! 
* ~ What a sweet dream! ~ 정말 달콤한 꿈이다! 

= home ~ home ~ home|house|room|my room|cleaning
! h_room ~ What do you have in your room? ~ 네 방에 뭐가 있어? ~ A bed and toys.|침대랑 장난감. ~ A lot of books.|책이 많아. ~ I don't have a room.|내 방은 없어.
do not have|no|not ~ That's okay! Every home has a cozy corner. ~ 괜찮아! 어느 집에나 아늑한 구석이 있지. > h_do
toy|doll|robot|lego|car|block ~ So many toys! Can I visit? ~ 장난감이 많구나! 놀러 가도 돼? > h_clean
book|desk|pencil ~ A reading room! I love it! ~ 책 읽는 방! 정말 좋다! > h_clean
bed|pillow|blanket|closet|chair ~ Soft bed! Boing, boing! ~ 폭신한 침대! 퐁퐁! > h_clean
* ~ That sounds like a nice room! ~ 멋진 방 같다! > h_clean
? h_clean ~ Is your room clean or messy? ~ 방이 깨끗해, 어질러져 있어? ~ It's clean!|깨끗해! ~ It's messy!|어질러져 있어!
messy|dirty|not clean|mess ~ Hee hee! Toys everywhere! Let's clean up later. ~ 히히! 장난감이 여기저기! 나중에 치우자. > h_do
clean|tidy ~ Wow! It's shiny! ~ 우와! 반짝반짝하겠다! > h_do
* ~ A little mess is okay! ~ 조금 어질러져도 괜찮아! > h_do
! h_do ~ What do you do at home? ~ 집에서 뭐 해? ~ I watch TV.|TV를 봐. ~ I play with my family.|가족이랑 놀아. ~ I read books.|책을 읽어.
tv|youtube|cartoon|movie|watch|video ~ Popcorn time! ~ 팝콘 먹을 시간이다! > k_show
family|mom|dad|brother|sister ~ Family time is the best time! ~ 가족과 있는 시간이 최고야! > fam_do
read|book ~ Books take you far away! ~ 책은 너를 먼 곳으로 데려가! > k_book
@game|@activity ~ {X}! I could do that all day! ~ {x}! 하루 종일 할 수 있겠다! > p_who
draw|make|lego|block|toy|play ~ Playing at home is so cozy! ~ 집에서 놀면 정말 아늑해! > t_make
sleep|rest|nothing ~ Rest is important, too! ~ 쉬는 것도 중요해! > n_sleep
* ~ Home is a cozy place. ~ 집은 아늑한 곳이야. > h_like
? h_like ~ What place do you like at home? ~ 집에서 어디가 제일 좋아? ~ My bed!|내 침대! ~ The sofa.|소파. ~ The kitchen!|부엌!
sofa|living room|couch ~ Everybody sits together there! ~ 모두 함께 앉는 곳이지! 
bed|room|bedroom ~ Soft and warm! Me too! ~ 폭신하고 따뜻해! 나도! 
kitchen|table|refrigerator|fridge ~ Because of the yummy smells! ~ 맛있는 냄새 때문이구나! 
bathroom|bath|tub ~ Splash, splash! Hee hee! ~ 첨벙첨벙! 히히! 
* ~ Everybody needs a special place. ~ 누구에게나 특별한 장소가 필요해. 

= out ~ weekend ~ weekend|trip|travel|vacation|zoo|park|picnic|beach
! o_where ~ Where do you like to go on weekends? ~ 주말에 어디 가는 거 좋아해? ~ The park!|공원! ~ The zoo!|동물원! ~ Grandma's house.|할머니 댁.
zoo|aquarium|farm ~ Animals everywhere! Hello, friends! ~ 동물이 가득! 안녕, 친구들! > o_zoo
grandma|grandpa|grandmother|grandfather|aunt|uncle|cousin ~ They must be so happy to see you! ~ 너를 보면 정말 기뻐하시겠다! > o_grand
beach|sea|ocean|pool|water park ~ Waves! Splash! ~ 파도다! 첨벙! > o_beach
park|playground|mountain|forest|picnic|camping|outside ~ Green trees and fresh air! ~ 초록 나무와 맑은 공기! > o_who
mart|store|shop|shopping|market|mall ~ So many things to see! ~ 볼 게 정말 많지! > o_buy
library|book|museum|movie|theater|cinema ~ What a cool place! ~ 정말 멋진 곳이야! > o_who
home|nowhere|nothing ~ A cozy day at home! I like that. ~ 집에서 보내는 포근한 하루! 좋다. > h_do
* ~ Ooh! I want to go there! ~ 오! 나도 가 보고 싶다! > o_who
? o_who ~ Who do you go with? ~ 누구랑 가? ~ My family.|가족이랑. ~ My friends.|친구들이랑. ~ My dad.|아빠랑.
family|mom|dad|mommy|daddy|brother|sister|grandma|grandpa ~ A happy family trip! ~ 행복한 가족 나들이! > o_fun
friend|friends|teacher|class ~ With friends! Double fun! ~ 친구들이랑! 재미가 두 배! > o_fun
alone|myself|nobody ~ Always go with a grown-up, okay? ~ 꼭 어른이랑 같이 가야 해, 알았지? > o_fun
* ~ That sounds nice! ~ 좋겠다! > o_fun
? o_fun ~ What is the most fun thing there? ~ 거기서 뭐가 제일 재밌어? ~ Running!|뛰어놀기! ~ Eating snacks!|간식 먹기! ~ Everything!|전부 다!
everything|all ~ Everything! What a perfect day! ~ 전부 다! 완벽한 날이었네! > o_how
eat|eating|ate|snack|lunch|food|ice cream ~ Food tastes better outside! ~ 밖에서 먹으면 더 맛있어! > o_how
run|running|play|playing|ride|slide|swim|swimming|jump ~ You have so much energy! ~ 힘이 넘치는구나! > o_how
* ~ Wow! I want to go there! ~ 우와! 나도 가 보고 싶다! > o_how
? o_how ~ How do you go there? ~ 거기 어떻게 가? ~ By car.|자동차로. ~ By bus.|버스로. ~ I walk.|걸어서.
car|taxi ~ Vroom, vroom! Seat belt on! ~ 부릉부릉! 안전벨트 매고! 
bus|train|subway ~ The window seat is the best seat! ~ 창가 자리가 제일 좋아! 
walk|walked|foot|run|ran ~ Step, step, step! Strong legs! ~ 저벅저벅! 튼튼한 다리! 
bike|scooter|bicycle ~ Ring, ring! Wear your helmet! ~ 따릉따릉! 헬멧 꼭 써! 
plane|airplane|ship|boat ~ Wow! That's a big trip! ~ 우와! 큰 여행이네! 
* ~ Getting there is fun, too! ~ 가는 길도 재밌지! 
? o_zoo ~ What animal do you want to see? ~ 어떤 동물을 보고 싶어? ~ A lion!|사자! ~ Penguins!|펭귄! ~ An elephant.|코끼리.
@animal ~ {X}! Let's say hi together! ~ {x}! 같이 인사하자! > o_who
* ~ I hope it comes out to say hi! ~ 나와서 인사해 주면 좋겠다! > o_who
? o_grand ~ What do you do there? ~ 거기 가면 뭐 해? ~ I eat yummy food.|맛있는 걸 먹어. ~ I play.|놀아. ~ I give hugs.|안아 드려.
eat|food|dinner|lunch|cake|snack ~ Grandma's food is the best! ~ 할머니 음식이 최고야! > o_how
hug|kiss|talk ~ They will smile all day! ~ 하루 종일 웃으시겠다! > o_how
* ~ That sounds like a fun visit! ~ 즐거운 방문이겠다! > o_how
? o_beach ~ Do you like sand or water? ~ 모래가 좋아, 물이 좋아? ~ Sand!|모래! ~ Water!|물! ~ Both!|둘 다!
both ~ Then let's build a sandcastle by the water! ~ 그럼 물가에 모래성을 짓자! > o_who
sand|castle ~ Let's build a big sandcastle! ~ 커다란 모래성을 짓자! > o_who
water|swim|wave|sea ~ Jump over the waves! One, two, jump! ~ 파도를 뛰어넘자! 하나, 둘, 점프! > o_who
* ~ The beach is so big and blue! ~ 바다는 정말 크고 파래! > o_who
? o_buy ~ What do you want to buy there? ~ 거기서 뭐 사고 싶어? ~ Toys!|장난감! ~ Snacks!|간식! ~ Nothing.|아무것도.
toy|robot|doll|lego|car|game ~ The toy corner! Of course! ~ 장난감 코너! 당연하지! > o_who
@food|snack ~ {X}! Put it in the cart! ~ {x}! 카트에 담자! > o_who
* ~ Looking around is fun, too! ~ 구경만 해도 재밌지! > o_who

= pet ~ pet ~ pet|pets|dog|cat|puppy|animal friend
! a_like ~ Do you like dogs or cats? ~ 강아지가 좋아, 고양이가 좋아? ~ Dogs!|강아지! ~ Cats!|고양이! ~ I like bunnies!|토끼가 좋아!
bunny|bunnies|rabbit ~ Bunnies? Aww! You are the best! ~ 토끼? 아잉! 네가 최고야! > a_touch
both ~ Woof and meow! All friends! ~ 멍멍, 야옹! 모두 친구! > a_touch
dog|puppy|puppies ~ Woof, woof! Dogs love to play! ~ 멍멍! 강아지는 노는 걸 좋아해! > a_touch
cat|kitty|kitten ~ Meow! Cats are soft and quiet. ~ 야옹! 고양이는 보드랍고 조용해. > a_touch
NO|scared ~ That's okay! You can look from far away. ~ 괜찮아! 멀리서 봐도 돼. > a_see
* ~ Every animal is special! ~ 모든 동물은 특별해! > a_touch
? a_touch ~ Did you pet an animal before? ~ 동물을 쓰다듬어 본 적 있어? ~ Yes, a dog.|응, 강아지. ~ No, I'm scared.|아니, 무서워.
NO|scared ~ Go slowly. Ask a grown-up first. ~ 천천히 해. 먼저 어른께 여쭤봐. > a_see
@animal ~ {X}! Was it soft? I'm soft, too! ~ {x}! 부드러웠어? 나도 보들보들해! > a_care
YES ~ Soft hands make happy animals! ~ 살살 만지면 동물이 좋아해! > a_care
* ~ Animals like gentle hands. ~ 동물은 부드러운 손을 좋아해. > a_care
? a_care ~ What does a pet need every day? ~ 반려동물에게 매일 뭐가 필요할까? ~ Food and water!|밥이랑 물! ~ A walk!|산책! ~ Love!|사랑!
food|water|eat|snack ~ Yes! Yum, yum, slurp! ~ 맞아! 냠냠, 할짝! > a_see
walk|play|run|ball ~ Yes! Let's go for a walk! ~ 맞아! 산책하러 가자! > a_see
love|hug|friend|house|bed ~ Yes! Love is the most important! ~ 맞아! 사랑이 제일 중요해! > a_see
* ~ Pets need food, water, and love. ~ 반려동물에게는 밥과 물, 사랑이 필요해. > a_see
? a_see ~ What animal can you see near your home? ~ 집 근처에서 어떤 동물을 볼 수 있어? ~ Birds!|새! ~ A cat.|고양이. ~ Ants!|개미!
@animal ~ {X}! Say hi to them for me! ~ {x}! 나 대신 인사해 줘! 
no|nothing|none ~ Look up! Maybe there's a bird. ~ 위를 봐! 새가 있을지도 몰라. 
* ~ Wow! Look closely next time! ~ 우와! 다음에 자세히 봐! 

= birthday ~ age ~ birthday|party|present|presents|gift|christmas
! bd_cake ~ What cake do you want for your birthday? ~ 생일에 어떤 케이크를 먹고 싶어? ~ Chocolate cake!|초콜릿 케이크! ~ Strawberry cake!|딸기 케이크! ~ Ice cream cake!|아이스크림 케이크!
@food ~ {X}! Happy birthday to you! ~ {x}! 생일 축하합니다! > bd_who
* ~ Blow out the candles! Whoo! ~ 촛불을 끄자! 후! > bd_who
? bd_who ~ Who do you want to invite? ~ 누구를 초대하고 싶어? ~ My friends!|친구들! ~ My family.|가족. ~ You!|너!
you|tori|tohee|gangi ~ Me? Yay! I'll wear a party hat! ~ 나? 야호! 파티 모자 쓰고 갈게! > bd_gift
everyone|everybody|all ~ What a big party! ~ 정말 큰 파티다! > bd_gift
* ~ Let's sing for you together! ~ 다 같이 노래해 줄게! > bd_gift
? bd_gift ~ What present do you like? ~ 어떤 선물이 좋아? ~ A robot!|로봇! ~ A book.|책. ~ A big teddy bear!|커다란 곰 인형!
toy|robot|car|lego|doll|block|bear|dinosaur|game ~ Unwrap it! Ta-da! ~ 포장을 뜯어 봐! 짜잔! > bd_give
book|pencil|crayon ~ What a smart present! ~ 정말 똑똑한 선물이다! > bd_give
dog|puppy|cat|pet|bunny ~ A furry friend! That's a big promise. ~ 털북숭이 친구! 그건 큰 약속이야. > a_care
bike|scooter|ball ~ Let's go outside and ride! ~ 밖에 나가서 놀자! > bd_give
* ~ Ooh! I hope you get it! ~ 오! 꼭 받으면 좋겠다! > bd_give
? bd_give ~ What do you give your friend on their birthday? ~ 친구 생일에는 뭘 줘? ~ A card!|카드! ~ A toy.|장난감. ~ A hug!|포옹!
card|letter|picture|draw ~ A card from you! So special! ~ 네가 만든 카드! 정말 특별해! 
hug|love|song|sing ~ That's the warmest present! ~ 제일 따뜻한 선물이야! 
* ~ Your friend will be so happy! ~ 친구가 정말 기뻐하겠다! 

= clothes ~ look ~ clothes|shoes|dress|shirt|hat
! c_wear ~ What are you wearing now? ~ 지금 뭐 입고 있어? ~ A blue shirt.|파란 셔츠. ~ Pajamas!|잠옷! ~ A dress.|원피스.
pajama|pajamas|pj ~ Pajamas! So soft and comfy! ~ 잠옷! 정말 보들보들 편해! > c_have
@color ~ {X}! That color looks great on you! ~ {x}! 그 색 정말 잘 어울려! > c_shoes
* ~ You look great! ~ 정말 멋져! > c_have
? c_have ~ What color is your shirt? ~ 윗옷은 무슨 색이야? ~ It's red.|빨간색이야. ~ It's white.|하얀색이야. ~ It has stripes.|줄무늬야.
@color ~ {X}! I like that color! ~ {x}! 나는 그 색이 좋아! > c_shoes
stripe|stripes|dot|dots|star|heart|picture|dinosaur|character|many ~ Cool! That's a fun shirt! ~ 멋지다! 재밌는 옷이네! > c_shoes
* ~ That sounds pretty! ~ 예쁘겠다! > c_shoes
? c_same ~ What do you have in that color? ~ 그 색으로 된 물건이 있어? ~ My bag!|내 가방! ~ My shoes.|신발. ~ A toy car.|장난감 자동차.
bag|shoe|shirt|hat|clothes|pants|dress|coat|sock ~ So stylish! I want to see it! ~ 멋쟁이네! 보고 싶다! 
toy|car|ball|robot|doll|lego|crayon|pencil|book|cup|bike ~ That's a good color for it! ~ 정말 잘 어울리는 색이야! 
nothing|no ~ That's okay! Look around for that color later. ~ 괜찮아! 나중에 그 색을 찾아봐. 
* ~ Wow! That color is everywhere! ~ 우와! 그 색은 어디에나 있네! 
? c_shoes ~ Can you tie your shoes? ~ 신발 끈 묶을 줄 알아? ~ Yes, I can!|응, 할 수 있어! ~ Not yet.|아직 못 해. ~ My shoes have no laces.|내 신발에는 끈이 없어.
lace|laces|velcro ~ Rip, rip! That's easy and fast! ~ 찍찍! 쉽고 빠르지! 
NO|yet ~ You will! Make two bunny ears with the laces! ~ 할 수 있을 거야! 끈으로 토끼 귀 두 개를 만들어 봐! 
YES ~ Wow! That's a hard one! ~ 우와! 그거 어려운 건데! 
* ~ Shoes on, let's go! ~ 신발 신고 가자! 

= body ~ feel ~ health|sick|hospital|doctor|teeth
? b_rest ~ Did you drink water and rest? ~ 물 마시고 쉬었어? ~ Yes, I did.|응. ~ Not yet.|아직.
NO|yet ~ Please drink some water. I can wait! ~ 물 좀 마셔. 기다릴게! 
YES ~ Good job! Get well soon! ~ 잘했어! 얼른 나아! 
* ~ Take good care of yourself. ~ 몸을 잘 돌봐 줘. 
! b_teeth ~ Did you lose a baby tooth? ~ 젖니가 빠졌어? ~ Yes! Look!|응! 이것 봐! ~ Not yet.|아직. ~ It's shaking!|흔들려!
shake|shaking|wiggle|wiggly|loose|move|moving ~ Wiggle, wiggle! It will come out soon! ~ 흔들흔들! 곧 빠지겠다! > b_brush
NO|yet ~ It will come one day. New teeth are waiting! ~ 언젠가 빠질 거야. 새 이가 기다리고 있어! > b_brush
YES|look|one|two|three|four ~ Wow! You are growing up! ~ 우와! 쑥쑥 크고 있구나! > b_brush
* ~ Teeth are so important! ~ 이는 정말 중요해! > b_brush
? b_brush ~ Do you brush your teeth every day? ~ 이는 매일 닦아? ~ Yes, three times!|응, 세 번! ~ Sometimes I forget.|가끔 잊어버려.
NO|forget|sometimes ~ Hee hee! Let's do it tonight! ~ 히히! 오늘 밤엔 꼭 닦자! > b_fast
YES|two|three|times|every ~ Great! Your teeth say thank you! ~ 멋지다! 이가 고맙대! > b_fast
* ~ Brush, brush, brush! Shiny teeth! ~ 치카치카! 반짝이는 이! > b_fast
! b_fast ~ Can you stand on one foot? Try it! ~ 한 발로 설 수 있어? 해 봐! ~ Yes! Look at me!|응! 나 봐! ~ Oh no, I fell!|아이고, 넘어졌어!
fell|fall|NO|hard ~ Oops! Be careful. Try again slowly! ~ 앗! 조심해. 천천히 다시 해 봐! > b_tall
YES|look|did|one|two|three ~ Wow! You are like a flamingo! ~ 우와! 꼭 플라밍고 같아! > b_tall
* ~ Good try! Shake your legs now! ~ 잘했어! 이제 다리를 털어 봐! > b_tall
? b_tall ~ Do you want to be very tall? ~ 키가 아주 컸으면 좋겠어? ~ Yes! Like a giraffe!|응! 기린처럼! ~ No, I like me now.|아니, 지금이 좋아.
NO|now|small ~ I like you just the way you are! ~ 나도 지금 그대로의 네가 좋아! 
YES|giraffe|dad|tall|building ~ Eat well, sleep well, and grow, grow, grow! ~ 잘 먹고 잘 자고 쑥쑥 크자! 
* ~ Every day you grow a tiny bit! ~ 매일 아주 조금씩 크고 있어! 

= watch ~ movie ~ book|books|tv|movie|movies|cartoon|cartoons|song|songs|music|story|youtube|show
! k_show ~ What do you like to watch? ~ 뭐 보는 거 좋아해? ~ Cartoons!|만화! ~ Animal shows.|동물 프로그램. ~ I don't watch TV.|TV 안 봐.
do not watch|no|not ~ Oh! Then you have more time to play! ~ 오! 그럼 놀 시간이 더 많겠다! > k_book
cartoon|pororo|tayo|pinkfong|anime|robot|princess|hero|frozen|elsa|pokemon ~ I love cartoons! So many colors! ~ 만화 정말 좋아! 알록달록해! > k_char
animal|dinosaur|science|nature|car|train ~ You can learn a lot from that! ~ 그걸 보면 많이 배울 수 있지! > k_char
youtube|video|game ~ Fun! Let's rest our eyes, too. ~ 재밌겠다! 눈도 쉬게 해 주자. > k_char
* ~ Ooh! Let's watch it together someday! ~ 오! 언젠가 같이 보자! > k_char
? k_char ~ Who is your favorite character? ~ 제일 좋아하는 캐릭터가 누구야? ~ Pororo!|뽀로로! ~ A robot!|로봇! ~ A princess!|공주!
you|tori|tohee|gangi ~ Me? Aww! You make me blush! ~ 나? 아잉! 부끄러워! > k_song
robot|hero|superman|spiderman|batman|iron man|transformer ~ Super strong! Beep, boom! ~ 정말 힘세! 삐빅, 쾅! > k_song
princess|prince|queen|elsa|anna|fairy ~ So pretty and brave! ~ 예쁘고 용감해! > k_song
* ~ Cool! I want to meet them! ~ 멋지다! 나도 만나 보고 싶어! > k_song
! k_song ~ Do you like singing or dancing? ~ 노래가 좋아, 춤이 좋아? ~ Singing!|노래! ~ Dancing!|춤! ~ Both!|둘 다!
both ~ A superstar! Let's have a show! ~ 슈퍼스타네! 공연하자! 
sing|singing|song ~ La la la! You sing, I hop! ~ 랄랄라! 네가 노래하면 나는 폴짝! 
dance|dancing ~ Shake, shake! Move your ears! ~ 흔들흔들! 귀를 움직여! 
NO|shy ~ That's okay! Listening is nice, too. ~ 괜찮아! 듣는 것도 좋아. 
* ~ Music makes me want to hop! ~ 음악을 들으면 폴짝 뛰고 싶어! 
! k_book ~ What kind of stories do you like? ~ 어떤 이야기를 좋아해? ~ Funny stories!|웃긴 이야기! ~ Dinosaur books.|공룡 책. ~ Scary stories!|무서운 이야기!
funny|fun|laugh ~ Ha ha! Me too! ~ 하하! 나도! > k_when
scary|ghost|monster ~ Eek! You are braver than me! ~ 으악! 나보다 용감하다! > k_when
animal|dinosaur|car|space|robot|science|building ~ You know so many things! ~ 아는 게 정말 많구나! > k_when
princess|prince|magic|fairy ~ Once upon a time! I love that. ~ 옛날 옛적에! 정말 좋아. > k_when
NO|not ~ That's okay! Pictures tell stories, too. ~ 괜찮아! 그림도 이야기를 들려주지. > k_song
* ~ That sounds like a good story! ~ 재밌는 이야기 같다! > k_when
? k_when ~ Who reads with you? ~ 누가 같이 읽어 줘? ~ My mom.|엄마. ~ My dad.|아빠. ~ I read alone.|혼자 읽어.
mom|dad|mommy|daddy|grandma|grandpa|brother|sister|teacher|family ~ Snuggle and read! So cozy! ~ 꼭 붙어서 읽기! 정말 포근해! 
alone|myself|me ~ You can read alone? Amazing! ~ 혼자 읽을 수 있어? 대단하다! 
* ~ Reading together is so nice. ~ 같이 읽으면 정말 좋아. 

= make ~ toy ~ toy|toys|drawing|lego|blocks|robot|robots|art
! t_make ~ What do you like to make? ~ 뭐 만드는 거 좋아해? ~ A Lego house!|레고 집! ~ I draw pictures.|그림을 그려. ~ A paper airplane.|종이비행기.
house|building|tower|castle|apartment|city|bridge ~ A builder! Make it tall and strong! ~ 건축가네! 높고 튼튼하게 지어 줘! > t_big
draw|picture|paint|drawing ~ An artist! I want to see it! ~ 화가네! 보고 싶다! > t_draw
car|robot|train|airplane|plane|rocket|ship|truck ~ Three, two, one, go! ~ 셋, 둘, 하나, 출발! > t_big
cookie|cake|food|bread|sandwich ~ Yummy! You are a little chef! ~ 맛있겠다! 꼬마 요리사네! > m_who
slime|clay|sand|paper|origami|card|snowman|bracelet ~ Your hands are so clever! ~ 손재주가 정말 좋구나! > t_big
* ~ You have great ideas! ~ 정말 좋은 생각이다! > t_big
? t_big ~ Is it big or small? ~ 커, 작아? ~ Very big!|아주 커! ~ Small!|작아! ~ In the middle.|중간이야.
small|little|tiny|short ~ Small and cute, like my nose! ~ 작고 귀여워, 내 코처럼! > t_show
big|tall|huge|giant ~ Wow! Bigger than me! ~ 우와! 나보다 크겠다! > t_show
* ~ Just the right size! ~ 딱 좋은 크기다! > t_show
? t_draw ~ What did you draw? ~ 뭘 그렸어? ~ My family.|우리 가족. ~ A dinosaur!|공룡! ~ A house.|집.
family|mom|dad|friend|me|brother|sister ~ I bet everyone is smiling in it! ~ 그림 속에서 모두 웃고 있겠다! > t_show
@animal ~ {X}! Did you draw a big smile? ~ {x}! 활짝 웃는 얼굴도 그렸어? > t_show
house|building|apartment|tower|city|car|train ~ You see so many small things! ~ 작은 것까지 잘 보는구나! > t_show
* ~ I can see it in my head! So pretty! ~ 머릿속에 그려져! 정말 예쁘다! > t_show
? t_show ~ Who do you show it to? ~ 누구한테 보여 줘? ~ My mom!|엄마! ~ My teacher.|선생님. ~ You!|너!
you|tori|tohee|gangi ~ Me? Wow, I love it! ~ 나? 우와, 정말 마음에 들어! 
nobody|no one|no|secret ~ A secret work of art! Shh! ~ 비밀 작품이구나! 쉿! 
* ~ I bet they say wow! ~ 분명히 우와 하실 거야! 
? t_share ~ Do you play with it every day? ~ 매일 갖고 놀아? ~ Yes, every day!|응, 매일! ~ No, sometimes.|아니, 가끔.
NO|sometimes ~ Other toys want to play, too! ~ 다른 장난감도 놀고 싶대! > t_name
YES|every ~ It must be your best friend! ~ 정말 단짝이겠다! > t_name
* ~ Lucky toy! ~ 행운의 장난감이네! > t_name
? t_name ~ Does it have a name? ~ 이름이 있어? ~ Yes, it does!|응, 있어! ~ No, not yet.|아니, 아직.
NO|yet ~ You can give it a name today! ~ 오늘 이름을 지어 줘! > fam_nice
* ~ What a great name! ~ 정말 멋진 이름이다! > fam_nice

= silly ~ fun ~ joke|jokes|riddle|riddles|funny things
! j_dino ~ Joke time! What do you call a sleeping dinosaur? ~ 농담 시간! 잠자는 공룡을 뭐라고 할까? ~ A dino-snore!|다이노스노어! ~ A sleepy dino.|졸린 공룡.
snore|snoring ~ Yes! A dino-snore! You got it! ~ 맞아! 다이노스노어! (snore는 코 골기) 맞혔어! > j_yours
* ~ A dino-snore! Snore, snore! Ha ha ha! ~ 다이노스노어! (snore는 코 골기) 드르렁드르렁! 하하하! > j_yours
! j_cow ~ Joke time! Where do cows go for fun? ~ 농담 시간! 소는 놀러 어디에 갈까? ~ To the farm?|농장? ~ To the moo-vies!|무우비관!
moo|movie|movies|vies ~ Yes! To the moo-vies! You got it! ~ 맞아! 무우비관! (영화관 movies와 음매 moo) 맞혔어! > j_yours
* ~ To the moo-vies! Moo, moo! Ha ha ha! ~ 무우비관! (영화관 movies와 음매 moo) 음매! 하하하! > j_yours
! j_clock ~ Here is a riddle! What has two hands but can't clap? ~ 수수께끼야! 손은 두 개인데 손뼉을 못 치는 건? ~ A clock!|시계! ~ A robot?|로봇?
clock|watch ~ Yes! A clock! You are so smart! ~ 맞아! 시계! (시곗바늘도 hand라고 해) 정말 똑똑하다! > j_yours
* ~ It's a clock! Tick, tock! Hee hee! ~ 시계야! (시곗바늘도 hand라고 해) 똑딱똑딱! 히히! > j_yours
! j_comb ~ Here is a riddle! What has many teeth but can't bite? ~ 수수께끼야! 이는 많은데 물지 못하는 건? ~ A comb!|빗! ~ A shark!|상어!
comb|brush|hairbrush ~ Yes! A comb! You are so smart! ~ 맞아! 빗! 정말 똑똑하다! > j_yours
shark|crocodile|dinosaur|lion|dog ~ Oh no, that one can bite! It's a comb! ~ 으악, 그건 물 수 있어! 정답은 빗이야! > j_yours
* ~ It's a comb! It can't bite you! ~ 빗이야! 빗은 못 물어! > j_yours
! j_towel ~ Here is a riddle! What gets wet when it makes you dry? ~ 수수께끼야! 너를 말려 주면서 자기는 젖는 건? ~ A towel!|수건! ~ A fish?|물고기?
towel ~ Yes! A towel! You are so smart! ~ 맞아! 수건! 정말 똑똑하다! > j_yours
* ~ It's a towel! Poor wet towel! ~ 수건이야! 불쌍한 젖은 수건! > j_yours
! j_chair ~ Joke time! An elephant sits on your chair. What time is it? ~ 농담 시간! 코끼리가 네 의자에 앉았어. 무슨 시간일까? ~ Lunch time!|점심시간! ~ Time for a new chair!|새 의자를 살 시간!
new|chair|buy|broken|fix ~ Yes! Time to get a new chair! Crash! ~ 맞아! 새 의자를 살 시간! 우당탕! > j_yours
* ~ It's time to get a new chair! Crash! Ha ha ha! ~ 새 의자를 살 시간이야! 우당탕! 하하하! > j_yours
! j_monkey ~ Joke time! What key can open a banana? ~ 농담 시간! 바나나를 까는 키는 무슨 키일까? ~ A monkey!|몽키! ~ A car key?|자동차 키?
monkey ~ Yes! A mon-key! You got it! ~ 맞아! 몽키! (원숭이 monkey에 key가 들어 있어) 맞혔어! > j_yours
* ~ A mon-key! Ooh ooh, ah ah! Ha ha ha! ~ 몽키! (원숭이 monkey에 key가 들어 있어) 우끼끼! 하하하! > j_yours
! j_snow ~ Joke time! What does a snowman eat for breakfast? ~ 농담 시간! 눈사람은 아침으로 뭘 먹을까? ~ Ice cream!|아이스크림! ~ Snowflakes!|눈송이!
snow|snowflake|flake ~ Yes! Snowflakes! You got it! ~ 맞아! 눈송이! (콘플레이크 같지?) 맞혔어! > j_yours
ice|ice cream ~ Ooh, good idea! He eats snowflakes, too! ~ 오, 좋은 생각이야! 눈송이도 먹어! > j_yours
* ~ Snowflakes! Crunch, crunch! Brrr! ~ 눈송이! (콘플레이크 같지?) 아삭아삭! 으, 추워! > j_yours
! j_toot ~ Here is a riddle! You can hear it and smell it, but you can't see it. What is it? ~ 수수께끼야! 들리고 냄새도 나는데 안 보이는 건 뭘까? ~ A fart!|방귀! ~ Pizza?|피자?
fart|toot|gas|fort ~ 💨 Yes! A toot! Pee-yew! You got it! ~ 💨 맞아! 방귀! 아이고 냄새! 맞혔어! > j_yours
* ~ 💨 It's a toot! Pee-yew! Ha ha ha! ~ 💨 정답은 방귀! 아이고 냄새! 하하하! > j_yours
? j_yours ~ Do you know a joke, too? ~ 너도 아는 농담 있어? ~ Yes! Listen!|응! 들어 봐! ~ No, tell me one more!|아니, 하나 더 해 줘! ~ Poop!|똥!
more|another|again|you tell ~ Okay! I have so many jokes! Let me think of a new one. ~ 좋아! 나 농담 정말 많아! 새로 생각해 볼게. 
poop|fart|toot|butt|pee ~ Ha ha ha! That's so silly! ~ 하하하! 정말 웃기다! 
NO ~ That's okay! Making a funny face works, too! ~ 괜찮아! 웃긴 얼굴을 해도 돼! 
* ~ Ha ha ha! You are so funny! ~ 하하하! 너 정말 웃기다! 
? g_hear ~ 💨 Oops! Did you hear that? ~ 💨 앗! 너도 들었어? ~ You farted!|너 방귀 뀌었지! ~ Yes! Ha ha!|응! 하하! ~ No.|아니.
not me ~ Okay, okay! It was me! Excuse me! ~ 알았어, 알았어! 나야! 실례했어! 
you|fart|farted|toot|tooted|stinky|smell|stink ~ Hee hee! You got me! Excuse me! ~ 히히! 들켰다! 실례했어! 
NO ~ Phew! It was a tiny, tiny toot! ~ 휴! 아주아주 작은 방귀였거든! 
* ~ Hee hee! It was me! Everybody toots! ~ 히히! 나야! 누구나 방귀를 뀌어! 
? g_who ~ 💨 Uh-oh! Who did that? ~ 💨 어라! 누가 뀌었지? ~ You did!|네가 그랬어! ~ Not me!|나 아니야! ~ It was me!|내가 그랬어!
not me|not i|do not|NO ~ Hmm, was it the chair? Hee hee! Okay, it was me! ~ 음, 의자가 그랬나? 히히! 알았어, 나야! 
you|tori|tohee|gangi ~ Hee hee! You got me! Excuse me! ~ 히히! 들켰다! 실례했어! 
me|i|i did ~ You did? Ha ha! We are a toot team! ~ 너라고? 하하! 우리는 방귀 팀이네! 
mom|dad|brother|sister|grandpa|grandma|baby ~ Ha ha ha! Don't tell them I said that! ~ 하하하! 내가 그랬다고 말하지 마! 
* ~ It's a mystery! Hee hee! Okay, it was me! ~ 수수께끼네! 히히! 알았어, 나야! 
? g_smell ~ 💨 Pee-yew! What is that smell? ~ 💨 아이고 냄새! 이게 무슨 냄새지? ~ It's your fart!|네 방귀야! ~ Stinky socks!|냄새나는 양말! ~ Pizza?|피자?
fart|toot|farted|tooted|you|your ~ Hee hee! You got me! Excuse me! ~ 히히! 들켰다! 실례했어! 
sock|feet|foot|shoe ~ Stinky socks? Ha ha! No, it was my toot! ~ 냄새나는 양말? 하하! 아니, 내 방귀였어! 
@food ~ {X}! No, silly! It was my toot! ~ {x}? 아니야! 내 방귀였어! 
* ~ It was my toot! Open the window! Hee hee! ~ 내 방귀였어! 창문 열어! 히히! 
`,

  // 아이가 먼저 꺼내는 말 (norm을 거친 글에 맞는 정규식 ~ 대꾸 ~ 뜻 > 이어서 물을 질문). 위에서부터 맞는 것을 쓴다
  // 'not'이 들어간 말은 정규식에도 not이 있을 때만 맞는다
  starts: `
(?:i |we )(?:\\w+ )*(?:hospital|doctor|dentist) ~ Oh! I hope you feel better soon. ~ 아! 얼른 나았으면 좋겠다. > b_rest
(?:my )?(?:mom|dad|mommy|daddy|grandma|grandpa|brother|sister) (?:is|was|got) (?:\\w+ )?(?:angry|mad|sick|sad|tired|hurt|busy|working|at work) ~ Oh. A big hug can help. ~ 아. 꼭 안아 드리면 힘이 날 거야. > f_hug
i (?:want to be|will be) ~ That's a cool dream! You can do it! ~ 멋진 꿈이다! 넌 할 수 있어!
i am going to (?:bed|sleep) ~ Sleep tight! Press Bye when you want to rest. ~ 푹 자! 쉬고 싶으면 Bye를 눌러. > n_good
i can not sleep ~ Close your eyes and count bunnies. One, two, three! ~ 눈을 감고 토끼를 세어 봐. 하나, 둘, 셋! > n_with
i (?:had|have) (?:a )?(?:\\w+ )?(?:bad|scary) dream|i had a nightmare ~ It was only a dream. You are safe! ~ 꿈일 뿐이야. 안전해! > n_good
(?:it is|today is) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|the weekend) ~ What a good day! ~ 좋은 날이네! > d_today
i live in ~ That sounds like a nice home! ~ 좋은 집 같다! > h_room
i miss ~ Missing someone means you love them. ~ 보고 싶은 건 사랑한다는 뜻이야. > f_better
i want to go home ~ Okay! Press Bye when you want to rest. ~ 알았어! 쉬고 싶으면 Bye를 눌러. > h_like
i am not (?:hungry|tired|sleepy|sad|sick|cold|hot|scared|bored|angry) ~ Good! I'm glad. ~ 좋아! 다행이다. > d_best
my (?:dog|cat|puppy|kitten|hamster|rabbit|bird|fish|turtle|pet)(?: \\w+)* ~ Aww! I want to say hi! ~ 아잉! 나도 인사하고 싶다! > a_care
i (?:have|had|got) (?:a |my )?(?:cold|cough|fever|headache|stomachache|toothache)|my (?:head|tummy|stomach|belly|tooth|throat|leg|arm|foot|knee|finger|ear|eye) (?:hurts?|is sore)|i am (?:so |very |really )?sick|i do not feel (?:good|well) ~ Oh no! I hope you feel better soon. ~ 저런! 얼른 나았으면 좋겠다. > b_rest
i (?:fell|fell down|got hurt)|i am hurt|i hurt my ~ Ouch! Are you okay? Show a grown-up. ~ 아야! 괜찮아? 어른께 보여 드려. > b_rest
i (?:have a |lost a |lost my |lost one )?(?:loose |wiggly |baby )?(?:tooth|teeth)(?: \\w+)* (?:out|loose|shaking|off)|i lost (?:a|my|one) (?:baby )?tooth|my tooth (?:came|fell|is) ~ Wow! You are growing up! ~ 우와! 쑥쑥 크고 있구나! > b_brush
(?:today|tomorrow) is my birthday|it is my birthday|my birthday is|i had (?:a |my )?birthday ~ Happy birthday! Hooray! ~ 생일 축하해! 만세! > bd_cake
i (?:got|have|bought) (?:a |some |my )?new (?:\\w+ )?(?:toy|robot|doll|car|lego|game) ~ A new thing! How exciting! ~ 새 거라니! 신난다! > t_share
i (?:got|have|bought|received) (?:a |some |my )?(?:\\w+ )?(?:present|gift)s?|(?:mom|dad|mommy|daddy|grandma|grandpa|santa) (?:gave|bought|got) me ~ A present! Lucky you! ~ 선물! 좋겠다! > bd_give
i (?:fought|had a fight)|i (?:am )?fight(?:ing)? with|my friend (?:is (?:so )?(?:mad|angry|mean|bad)|does not like me|will not play) ~ Oh no. Friends fight sometimes. ~ 저런. 친구끼리 싸울 때도 있어. > fr_sorry
i do not have (?:any )?friends?|i have no friends?|nobody plays with me|no one plays with me ~ I'm your friend! And new friends will come. ~ 내가 네 친구야! 새 친구도 생길 거야. > fr_new
i (?:made|have|met|got) (?:a )?new friend ~ A new friend! How exciting! ~ 새 친구! 신난다! > fr_play
(?:i |we )(?:\\w+ )?(?:play|played|am playing|was playing|like to play|like playing) with (?:my )?(?:friends?|classmates?) ~ Playing with friends is the best! ~ 친구들이랑 노는 게 최고야! > fr_play
(?:i |we )(?:play|played|am playing) with (?:my )?(?:\\w+ )?(?:brother|sister|baby|twin) ~ You always have someone to play with! ~ 늘 같이 놀 사람이 있구나! > fam_play
(?:i |we )(?:\\w+ )*(?:play|played|playing) with (?:my )?(?:mom|dad|mommy|daddy|family|grandma|grandpa) ~ Family play time! I love it! ~ 가족이랑 노는 시간! 정말 좋다! > fam_do
(?:i |we )(?:\\w+ )*(?:zoo|aquarium|farm) ~ Animals everywhere! Hello, friends! ~ 동물이 가득! 안녕, 친구들! > o_zoo
(?:i |we )(?:\\w+ )*(?:beach|sea|ocean|swimming pool|pool|water park) ~ Waves! Splash! ~ 파도다! 첨벙! > o_beach
(?:i |we )(?:\\w+ )*(?:grandma|grandpa|grandmother|grandfather|grandparents|cousin)(?: (?:house|home|place))? ~ They must be so happy to see you! ~ 너를 보면 정말 기뻐하시겠다! > o_grand
(?:i |we )(?:\\w+ )*(?:mart|store|shop|shopping|market|mall) ~ So many things to see! ~ 볼 게 정말 많지! > o_buy
(?:i |we )(?:\\w+ )*(?:playground|slide|swings?) ~ The playground is full of fun! ~ 놀이터는 재밌는 게 가득해! > p_brave
(?:i |we )(?:\\w+ )*(?:park|mountain|camping|picnic|trip|vacation|museum|library|movie theater|amusement park) ~ You went out! How fun! ~ 나갔다 왔구나! 재밌었겠다! > o_who
(?:i |we )(?:go|went|am going|are going|will go|have to go|come|came)(?: back)?(?: home)?(?: to| from)? (?:school|kindergarten|preschool|academy|class) ~ School days are busy days! ~ 학교 가는 날은 바쁘지! > s_do
my friend (?:is|was|has|can|likes) ~ What a nice friend! ~ 좋은 친구다! > fr_play
i (?:do not (?:like|want to go to)|hate) (?:school|kindergarten)|school is (?:boring|hard|bad) ~ I understand. Some days are hard. ~ 이해해. 힘든 날도 있어. > s_recess
i (?:really )?(?:like|love) (?:my )?(?:school|kindergarten) ~ That's great! You must have fun there. ~ 잘됐다! 거기서 재밌게 지내는구나. > s_do
i (?:really )?(?:like|love) my teacher|my teacher (?:is|was) ~ How lucky! Say thank you to your teacher. ~ 좋겠다! 선생님께 고맙다고 말해 봐. > s_do
i (?:have|had|did|do|finished) (?:my |a lot of |some )?homework ~ Homework time! You work so hard. ~ 숙제 시간! 정말 열심히 한다. > s_ready
i (?:learned|learn|studied|study|am learning|am studying) ~ Wow! You are learning so much! ~ 우와! 정말 많이 배우는구나! > s_teacher
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:hungry|starving)|i want (?:to eat|a snack|some food|food) ~ Me too! Let's think about yummy food! ~ 나도! 맛있는 걸 생각해 보자! > f_hungry
i (?:am|was|feel|got) (?:so |very |really |a little |too )*thirsty ~ Gulp, gulp! Drink some water. ~ 꿀꺽꿀꺽! 물 좀 마셔. > m_snack
i (?:am|feel) (?:so |very |really |too )*full ~ Yay! A happy tummy! ~ 야호! 배가 행복하겠다! > m_who
(?:i |we )(?:just )?(?:ate|eat|had|am eating|cooked|made) (?:\\w+ )*(?:lunch|dinner|breakfast|snacks?) ~ Mmm! That sounds yummy. ~ 음! 맛있겠다. > m_what
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:tired|sleepy)|i want to sleep ~ Oh, you need some rest. ~ 아, 좀 쉬어야겠구나. > f_tired
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:sad|upset|lonely|unhappy|not happy)|i (?:cried|cry|am crying|want to cry)|i am not happy ~ Oh no. I'm here with you. ~ 저런. 내가 옆에 있을게. > f_sad
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:angry|mad)|(?:brother|sister|friend) (?:took|broke|hid) my ~ Oh! Let's take a deep breath first. ~ 아! 먼저 숨을 크게 쉬어 보자. > f_angry
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:scared|afraid|frightened)|(?:it is|it was) (?:so |too )?(?:scary|dark) ~ It's okay. I'm right here. ~ 괜찮아. 내가 바로 여기 있어. > f_scared
i (?:am|was|feel|got) (?:so |very |really |a little |too )*(?:nervous|worried|shy) ~ That's okay. Everybody feels that way sometimes. ~ 괜찮아. 누구나 그럴 때가 있어. > f_better
i (?:am|feel) (?:so |very |really |a little |too )*bored|it is boring|this is boring ~ Okay! Let's do something fun! ~ 좋아! 재밌는 거 하자! > f_bored
i (?:am|feel|was) (?:so |very |really |a little |too )*excited|i can not wait|guess what ~ Ooh! Tell me, tell me! ~ 오! 말해 줘, 말해 줘! > f_excited
i (?:am|feel|was) (?:so |very |really )*(?:happy|glad)|i had (?:a )?(?:\\w+ )?(?:fun|good|great|happy)(?: day| time)?|today (?:was|is) (?:\\w+ )?(?:fun|good|great) ~ Yay! Your happy voice makes me happy! ~ 야호! 네 행복한 목소리에 나도 행복해! > f_happy
i (?:broke|lost) my|my \\w+ (?:is broken|broke|is lost|is gone) ~ Oh no! That was special to you. ~ 저런! 너한테 소중한 거였구나. > f_better
i (?:had|have) (?:a )?(?:\\w+ )?dream|i dreamed ~ Wow! Dreams are like movies. ~ 우와! 꿈은 영화 같아. > n_good
i (?:just )?(?:woke up|wake up|got up|get up|slept) ~ Good morning! Stretch, stretch! ~ 좋은 아침! 쭉쭉 기지개! > d_first
i (?:just )?(?:brush|brushed|wash|washed|took a (?:bath|shower)|am taking a (?:bath|shower)) ~ Splash, splash! So clean and fresh! ~ 첨벙첨벙! 깨끗하고 상쾌해! > n_with
i (?:cleaned|clean|am cleaning|helped|help) ~ What a good helper! ~ 정말 잘 도와주는구나! > fam_love
i (?:drew|draw|painted|am drawing|like drawing|like to draw|love drawing) ~ An artist! I want to see it! ~ 화가네! 보고 싶다! > t_draw
(?:i |we )(?:made|built|am making|am building|like to (?:make|build)) ~ You made something! Cool! ~ 뭔가 만들었구나! 멋지다! > t_big
(?:i |we )(?:watch|watched|saw|am watching) (?:\\w+ )*(?:tv|movie|cartoon|youtube|video|show) ~ Popcorn time! ~ 팝콘 먹을 시간이다! > k_char
i (?:read|am reading|like to read|like reading|love reading|like books?|love books?) ~ Books take you far away! ~ 책은 너를 먼 곳으로 데려가! > k_book
i (?:sing|sang|dance|danced|like singing|like dancing|like to (?:sing|dance)|can (?:sing|dance)) ~ La la la! I love music! ~ 랄랄라! 나는 음악이 정말 좋아! > k_song
i (?:have|got) (?:a |an |one |two |three |many )?(?:\\w+ )?(?:brothers?|sisters?) ~ You always have someone to play with! ~ 늘 같이 놀 사람이 있구나! > fam_play
i have (?:a |an )?(?:\\w+ )?(?:dog|puppy|cat|kitten|hamster|rabbit|bird|fish|turtle|pet) ~ A furry family member! How cute! ~ 털북숭이 가족도 있구나! 귀여워! > a_care
i (?:want|wish i had|want to have) (?:a |an )?(?:dog|puppy|cat|kitten|hamster|rabbit|pet) ~ A furry friend! That's a big promise. ~ 털북숭이 친구! 그건 큰 약속이야. > a_care
i saw (?:a |an |some )?(?:\\w+ )?(?:bird|dog|cat|ant|bee|butterfly|bug|squirrel|rabbit|duck) ~ Wow! Did it say hi to you? Hee hee! ~ 우와! 너한테 인사했을까? 히히! > a_see
i (?:really )?(?:love|like) my (?:mom|dad|mommy|daddy|family|brother|sister|grandma|grandpa|parents)|(?:my )?(?:mom|dad|mommy|daddy|grandma|grandpa) (?:is|was|makes|made|can|likes|has|goes|went|works|cooks|reads) ~ Aww! That's so sweet. ~ 아잉! 정말 다정하다. > fam_do
i (?:have|like|love) (?:\\w+ )*(?:toys?|robots?|dolls?|teddy bear|blocks) ~ So many toys! Can I visit? ~ 장난감이 많구나! 놀러 가도 돼? > t_share
i (?:have|got|bought|am wearing|like) (?:\\w+ )*(?:shoes|dress|shirt|hat|coat|pants|socks|pajamas) ~ You look great! ~ 정말 멋져! > c_have
(?:it is|it was|today is) (?:\\w+ )*(?:snowing|snowy)|it snowed|i like snow ~ Snow! Snow! Catch it with your hand! ~ 눈이다, 눈! 손으로 잡아 봐! > w_snow
(?:it is|it was|today is) (?:\\w+ )*(?:raining|rainy)|it rained|i like rain ~ Drip, drop! I hear the rain! ~ 똑똑! 빗소리가 들려! > w_rain
(?:it is|today is|i am|i feel) (?:so |very |really |too |a little )*(?:cold|freezing) ~ Brr! Put on your warm coat! ~ 으, 추워! 따뜻한 외투 입어! > w_wear
(?:it is|today is|i am|i feel) (?:so |very |really |too |a little )*hot ~ So hot! Drink a lot of water! ~ 정말 덥다! 물 많이 마셔! > w_cool
(?:it is|today is) (?:so |very |really )*(?:sunny|warm) ~ Perfect! A good day to go outside! ~ 완벽해! 나가기 좋은 날이야! > w_out
i (?:stayed|stay|am) (?:at )?home ~ A cozy day at home! I like that. ~ 집에서 보내는 포근한 하루! 좋다. > h_do
(?:i |we )(?:rode|ride|took|am on) (?:a |the |my )?(?:bike|bus|train|subway|car|taxi|airplane|plane|scooter) ~ Let's go! Look out the window! ~ 출발! 창밖을 봐! > o_who
i (?:won|win) ~ Hooray! You did it! ~ 만세! 해냈구나! > p_who
i lost(?: the game)?$ ~ Losing is hard. You can try again! ~ 지는 건 속상해. 다시 해 보면 돼! > p_win
i (?:ran|run|jumped|jump|climbed|swam|swim|played soccer|played) ~ You have so much energy! ~ 힘이 넘치는구나! > p_who
i can (?!not)\\w+ ~ Wow! You can do so many things! ~ 우와! 할 수 있는 게 정말 많구나! > d_best
i do not (?:like|eat) (?:vegetables?|carrots?|broccoli|kimchi|onions?) ~ Hee hee! One tiny bite is okay. ~ 히히! 아주 조금만 먹어도 괜찮아. > m_cook
`,

  // 아이가 친구에게 묻는 말 (정규식 ~ 대답 ~ 뜻). 어느 토끼가 말해도 맞는 대답만 둔다. 강이에게 맞지 않는 말은 index.html의 FRIENDS.gangi.swap에서 바꾼다
  asks: `
what do you want to (?:eat|drink|have) ~ Carrots, please! Crunch, crunch! ~ 당근 주세요! 아삭아삭!
what do you want to (?:do|play) ~ Let's keep talking! It's so fun! ~ 계속 이야기하자! 정말 재밌어!
what are you eating|what did you eat (?:today|for lunch|for dinner)|did you (?:eat|have) ~ I had a crunchy carrot! Yum! ~ 아삭한 당근을 먹었어! 냠!
what do you (?:like to )?play|what games? do you play ~ Hide and seek! I hide behind my ears! ~ 숨바꼭질! 나는 귀 뒤에 숨어!
where do you (?:like to )?go ~ To the garden! It's full of flowers! ~ 꽃밭에 가! 꽃이 가득해!
what is your job|do you work ~ My job is to be your friend! ~ 내 일은 네 친구가 되는 거야!
do you want (?:some|a|an|my|this) ~ Yes, please! Thank you! ~ 응, 줘! 고마워!
how many friends ~ I have many friends! And you are one! ~ 친구가 아주 많아! 너도 그중 하나야!
do you like my ~ Yes! It's wonderful! ~ 응! 정말 멋져!
where are you going ~ Nowhere! I'm staying here with you! ~ 아무 데도 안 가! 너랑 여기 있을 거야!
did you sleep(?: well| good)?|how did you sleep ~ Yes! I slept like a baby bunny! ~ 응! 아기 토끼처럼 잘 잤어!
what makes you (?:happy|smile|laugh) ~ You do! And warm hugs! ~ 너! 그리고 따뜻한 포옹!
what makes you (?:sad|angry|mad) ~ I'm sad when I can't talk with you! ~ 너랑 이야기 못 하면 슬퍼!
what do you do (?:at night|in the morning|every day|everyday|at home|on weekends) ~ I hop, eat, nap, and talk with you! ~ 뛰고, 먹고, 낮잠 자고, 너랑 이야기해!
did you (?:have fun|play|go out|go outside) ~ Yes! I hopped on the soft grass! ~ 응! 폭신한 풀밭에서 깡충 뛰었어!
did you (?:brush|wash) ~ Yes! I like bubbles! ~ 응! 나는 거품이 좋아!
where is (?:tori|tohee|your friend) ~ Playing in the garden! Hop, hop! ~ 꽃밭에서 놀고 있어! 깡충깡충!
why are you ~ I was born this way! Hee hee! ~ 이렇게 태어났어! 히히!
is it your turn|whose turn ~ It's your turn! You can say anything! ~ 네 차례야! 아무 말이나 해도 돼!
can you (?:see|hear) me ~ I can hear your lovely voice! ~ 네 예쁜 목소리가 들려!
can you (?:cook|draw|read|swim|run|fly) ~ I can try! But hopping is easier! ~ 해 볼 수 있어! 그래도 깡충 뛰기가 더 쉬워!
(?:tell|read) me (?:a |another )?(?:\\w+ )?story|tell a story|i want (?:a|to hear a) story ~ Once there was a tiny bunny. She found a big, big carrot! ~ 옛날에 아주 작은 토끼가 살았어. 아주아주 큰 당근을 찾았대! > f_story
sing(?: me)? (?:a |another )?song|(?:can|will) you sing|sing (?:for me|with me|please) ~ Twinkle, twinkle, little star! La la la! ~ 반짝반짝 작은 별! 랄랄라! > k_song
(?:do you want to be|will you be|are you|can you be|can we be) (?:my )?(?:best )?friends? ~ Yes! We are best friends! ~ 응! 우리는 단짝이야!
where is your (?:mom|dad|mommy|daddy|family) ~ At home! They are making warm carrot soup! ~ 집에! 따뜻한 당근 수프를 만들고 있어!
what do you like$|what do you like (?:the )?(?:most|best) ~ I like hugs, carrots, and you! ~ 나는 포옹이랑 당근이랑 네가 좋아!
who do you like(?: the)?(?: most| best)? ~ You! And my bunny family! ~ 너! 그리고 우리 토끼 가족!
is it (?:night|morning|day|day time|evening) ~ Look out the window! The sun or the moon will tell you! ~ 창밖을 봐! 해님이나 달님이 알려 줄 거야!
how do you (?:do|feel)$ ~ I'm happy because I'm talking with you! ~ 너랑 이야기해서 행복해!
are you (?:happy|good|great|fine) ~ I'm happy because I'm talking with you! ~ 너랑 이야기해서 행복해!
do you have (?:a )?(?:brother|sister|baby) ~ I have many bunny cousins! ~ 토끼 사촌이 아주 많아!
do you have (?:a )?(?:girlfriend|boyfriend) ~ Hee hee! I have good friends like you! ~ 히히! 너처럼 좋은 친구들이 있어!
are you (?:smart|strong|fast|cute|pretty|big|small|tall|funny) ~ I'm small, soft, and very good at hopping! ~ 나는 작고 보들보들하고 깡충 뛰기를 정말 잘해!
what did you do (?:today|yesterday)|how was your day|what is up$|what is new ~ I hopped around and waited for you! ~ 깡충깡충 뛰면서 너를 기다렸어!
what are you going to do|what will you do ~ I will take a nap and dream about carrots! ~ 낮잠 자면서 당근 꿈을 꿀 거야!
what time (?:do|did) you (?:wake|get) up|when do you (?:wake|get) up ~ I wake up when the birds sing! ~ 새가 노래하면 일어나!
what time do you (?:go to bed|sleep)|when do you (?:go to bed|sleep) ~ I sleep when the stars come out! ~ 별이 나오면 자!
do you (?:brush|wash|take a bath) ~ Yes! I like bubbles! ~ 응! 나는 거품이 좋아!
do you (?:ever )?(?:cry|get sad|feel sad) ~ Sometimes! Then I ask for a hug. ~ 가끔! 그럴 땐 안아 달라고 해.
do you (?:ever )?get (?:angry|mad) ~ Sometimes! Then I take a deep breath. ~ 가끔! 그럴 땐 숨을 크게 쉬어.
are you (?:scared|afraid)|what are you (?:scared|afraid) of|do you get scared ~ I'm a little scared of thunder. Boom! ~ 나는 천둥이 조금 무서워. 쾅!
do you miss me|did you miss me ~ Yes! I missed you so much! ~ 응! 정말 보고 싶었어!
do you love me|do you like me ~ Yes! I like you a whole lot! ~ 응! 정말 정말 좋아해!
do you love your (?:mom|dad|family) ~ Yes! I love my family so much! ~ 응! 우리 가족을 정말 사랑해!
can i (?:touch|pet|hug) you|can you hug me|give me a hug|can i have a hug ~ Yes! Here is a big, soft hug! ~ 응! 크고 폭신한 포옹이야!
do you (?:watch|like) (?:tv|cartoons?|movies?|youtube) ~ I like funny cartoons with animals! ~ 나는 동물이 나오는 웃긴 만화가 좋아!
do you do homework|do you have homework ~ My homework is to hop ten times! ~ 내 숙제는 열 번 깡충 뛰기야!
do you like (?:rain|rainy days) ~ I like the sound. But my ears get wet! ~ 소리는 좋아. 그런데 귀가 젖어!
do you like (?:snow|winter) ~ Yes! Snow is soft and cold! ~ 응! 눈은 보드랍고 차가워!
do you like vegetables|do you eat vegetables|do you (?:like|eat) carrots? ~ Yes! Carrots go crunch, crunch! ~ 응! 당근은 아삭아삭해!
do you (?:drink|like) (?:milk|water|juice) ~ I like cool, fresh water! ~ 나는 시원한 물이 좋아!
do you have (?:a )?(?:phone|computer|tablet) ~ No! I use my long ears to listen! ~ 아니! 나는 긴 귀로 들어!
do you have (?:a )?(?:teeth|tooth) ~ Yes! I have two big front teeth! ~ 응! 커다란 앞니가 두 개 있어!
do you have (?:a )?tail ~ Yes! It's small and round! ~ 응! 작고 동그래!
do you have hands|do you have feet|how many feet ~ I have two hands and two big feet! ~ 손 두 개랑 커다란 발 두 개가 있어!
do you wear (?:clothes|shoes|a hat|pajamas)|why are you not wearing|where are your clothes ~ No! My fur keeps me warm! ~ 아니! 털이 있어서 따뜻해!
do you (?:go|like) (?:to )?(?:the )?(?:playground|park|zoo|beach) ~ Yes! I like to hop on the grass! ~ 응! 풀밭에서 깡충 뛰는 게 좋아!
are you (?:busy|bored) ~ No! I always have time for you! ~ 아니! 너를 위한 시간은 언제나 있어!
are you (?:sick|okay|ok|all right) ~ I'm okay! Thank you for asking! ~ 괜찮아! 물어봐 줘서 고마워!
are you (?:alone|lonely) ~ Not now! I'm with you! ~ 지금은 아니야! 너랑 있잖아!
what do you want for (?:your )?(?:birthday|christmas)|what present do you want ~ I want a big soft pillow! ~ 커다랗고 폭신한 베개가 갖고 싶어!
can you (?:come|visit)|come to my (?:house|home) ~ I wish I could! Let's meet here every day! ~ 그러고 싶다! 여기서 매일 만나자!
will you play with me|can we play|do you want to play ~ Yes! Let's play with words! ~ 응! 말놀이 하자!
what should (?:we|i) (?:do|talk about)|what can we talk about ~ We can talk about your day, food, or friends! ~ 오늘 하루, 음식, 친구 이야기를 할 수 있어!
what should i (?:eat|have) ~ How about some fruit? It's sweet and fresh! ~ 과일은 어때? 달콤하고 신선해!
do you know my name|what is my name ~ I love your name! Say it to me again! ~ 네 이름 정말 좋아! 다시 말해 줘!
how do i make friends|how can i make (?:a )?friends? ~ Smile and say, let's play! ~ 웃으면서 "같이 놀자!" 하고 말해 봐!
do you (?:fart|poop|pee) ~ Hee hee! That's a secret! ~ 히히! 그건 비밀이야!
do you sleep (?:a lot|at night|in a bed) ~ Yes! I love my cozy bed! ~ 응! 아늑한 내 침대가 정말 좋아!
do you dream ~ Yes! I dream about flying carrots! ~ 응! 날아다니는 당근 꿈을 꿔!
do you speak (?:other languages|chinese|japanese|spanish) ~ I speak English and Bunny! ~ 나는 영어랑 토끼 말을 해!
`,

  // 어느 질문에서나 알아듣는 짧은 말 (정규식 ~ 대꾸 ~ 뜻). 대꾸한 뒤 하던 질문으로 돌아간다
  chat: `
my (?:phone number|address|password) is|i live at \\d ~ Shh! That's private. Keep it safe with your family. ~ 쉿! 그건 비밀이야. 가족하고만 알고 있자.
^(?:ha )*(?:ha|haha|hahaha|hehe|lol|that is (?:so |very )?funny|you are (?:so )?funny)$ ~ Hee hee! I like to laugh with you! ~ 히히! 너랑 웃으니까 좋아!
^(?:wow|cool|nice|great|awesome|amazing|yay|good job|hooray|that is (?:cool|nice|great|good|awesome|amazing))$ ~ Yay! I'm glad you like it! ~ 야호! 마음에 든다니 기뻐!
^(?:nice to meet you|good to see you|nice to see you)(?: too)?$ ~ Nice to see you, too! ~ 나도 만나서 반가워!
^(?:i missed you|i miss you) ~ I missed you, too! Big hug! ~ 나도 보고 싶었어! 꼭!
^(?:happy birthday|merry christmas|happy new year)$ ~ Thank you! The same to you! ~ 고마워! 너도!
^(?:i (?:really )?like you|i like talking (?:with|to) you|i like (?:tori|tohee|gangi))(?: too| so much| very much| a lot)?$ ~ Aww! I like you, too! ~ 아잉! 나도 너 좋아해!
^i (?:do not want to|want to stop)(?: talk| talking| speak| play| do it)?(?: anymore| now)?$ ~ That's okay! Press Bye when you want to rest. ~ 괜찮아! 쉬고 싶으면 Bye를 눌러.
^(?:me too|same|same here|i think so)$ ~ Yay! We are the same! ~ 야호! 우리 똑같네!
^(?:i know|i know that|i see)$ ~ You know so much! ~ 정말 많이 아는구나!
^(?:really|is that true|for real|are you sure)$ ~ Yes, really! Hee hee! ~ 응, 정말이야! 히히!
^(?:maybe|i guess|sometimes|a little)$ ~ Maybe is okay, too! ~ 그럴 수도 있지!
^(?:please|please please)$ ~ What a nice word! ~ 정말 예쁜 말이야!
^(?:oh no|oops|uh oh)$ ~ It's okay! Don't worry. ~ 괜찮아! 걱정 마.
^(?:look at (?:this|me|that)|look|watch me|see this)(?: please)?$ ~ Wow! That's so cool! ~ 우와! 정말 멋지다!
^(?:come here|come on) ~ Here I come! Hop, hop! ~ 나 간다! 깡충깡충!
^(?:it is my turn|my turn|i have a question|i want to ask) ~ Okay! Go ahead! ~ 좋아! 말해 봐!
^(?:you are|you look) (?:so |very |really )?(?:soft|big|small|tall|strong|fluffy|good|happy|beautiful|a (?:good|cute|nice) \\w+)$|^(?:i (?:like|love) )?your (?:\\w+ )*(?:ears?|nose|eyes?|tail|fur|face|hair|voice|name) ~ Thank you! You are so kind! ~ 고마워! 정말 다정하다!
^(?:wait|wait a minute|just a minute|one second|hold on|hang on)(?: please)?$ ~ Sure! Take your time. ~ 그럼! 천천히 해.
^(?:i am back|i am here)$ ~ Welcome back! I was waiting for you! ~ 어서 와! 기다리고 있었어!
^(?:i can not (?:speak|say|do)|english is (?:hard|difficult)|it is (?:too )?(?:hard|difficult)|too (?:hard|difficult)|this is (?:hard|difficult)) ~ You are doing great! One word is okay, too. ~ 정말 잘하고 있어! 한 낱말만 말해도 괜찮아.
^(?:you are my (?:best )?friend|let us be friends|be my friend) ~ Yes! We are best friends! ~ 응! 우리는 단짝이야!
^(?:good morning|good evening|good afternoon) (?:tori|tohee|gangi)$ ~ Hello, hello! It's a good day to talk! ~ 안녕, 안녕! 이야기하기 좋은 날이야!
`,

  // 질문과 상관없는 흔한 말. 위의 어느 것에도 맞지 않을 때만 쓴다. 다음 질문은 하던 이야기에서 고른다
  misc: `
i am (?:a |an )?(?:boy|girl|kid|child|student) ~ Nice! And I'm a bunny! ~ 좋아! 그리고 나는 토끼야!
i am (?:korean|from korea) ~ Korea is a wonderful place! ~ 한국은 정말 멋진 곳이야!
i am (?:so |very |really |the )?(?:big|strong|fast|smart|tall|best|brave|pretty|cute|cool|good at \\w+|a \\w+) ~ Yes, you are! Wow! ~ 응, 맞아! 우와!
i do not have ~ That's okay! We can still have fun! ~ 괜찮아! 그래도 재밌게 놀 수 있어!
i do not (?:like|want|eat|play) ~ That's okay! Everybody is different. ~ 괜찮아! 사람마다 다르니까.
i (?:have|got|found|bought) ~ Wow! Lucky you! ~ 우와! 좋겠다!
i (?:want|wish|would like) ~ Ooh! That would be so nice! ~ 오! 그러면 정말 좋겠다!
i (?:really |also )?(?:like|love) ~ Ooh! I like that, too! ~ 오! 나도 그거 좋아해!
i (?:will|am going to) ~ Good plan! That sounds fun! ~ 좋은 계획이야! 재밌겠다!
i (?:ate|eat|drank|drink) ~ Yay! A happy tummy! ~ 야호! 배가 행복하겠다!
i am late ~ Hurry, hurry! Hop, hop! ~ 서둘러, 서둘러! 깡충깡충!
i (?:went|go) ~ Ooh! That sounds fun! ~ 오! 재밌겠다!
we (?:went|go|have|like|will|are|did) ~ Ooh! That sounds fun! ~ 오! 재밌겠다!
let us ~ Okay! Let's go! ~ 좋아! 가자!
my (?!name)\\w+(?: \\w+)? (?:is|are|was|has|can) ~ Wow! That's nice to know! ~ 우와! 알려 줘서 고마워!
(?:this|that|it|the \\w+|\\w+) (?:is|was|are) (?:so |very |really |too )?(?:fun|good|yummy|delicious|cool|cute|pretty|big|nice|beautiful|great|interesting|funny|amazing) ~ I think so, too! ~ 나도 그렇게 생각해!
`,

  // 먼저 있던 질문에 대답한 다음 이어서 물을 질문 (Q의 이름 → 질문 이름)
  after: { color: 'c_same', food: 'm_who', animal: 'a_see', sport: 'p_who', fun: 'p_who', game: 'p_who', toy: 't_share', family: 'fam_play', friend: 'fr_play',
    weather: 'w_out', breakfast: 'm_good', weekend: 'o_who', book: 'k_book', sweet: 'm_share', fruit: 'm_veg', subject: 's_teacher', schoolbest: 's_recess', holiday: 'bd_gift', season: 'w_out' },
  // 좋아하는 놀이에 따라 다르게 이어 갈 때 (activity의 첫 낱말)
  activities: { 'watching TV': 'k_char', 'watching YouTube': 'k_char', 'reading books': 'k_book', drawing: 't_draw', singing: 'k_song', dancing: 'k_song', cooking: 'm_cook', homework: 's_ready', academy: 's_do', sleep: 'n_with', 'eat snacks': 'm_snack', origami: 't_make' },
  // "How are you?"의 대답(feeling의 첫 낱말) → 이어서 물을 질문
  feelings: { excited: 'f_excited', happy: 'f_happy', great: 'f_happy', good: 'd_today', tired: 'f_tired', hungry: 'f_hungry', sad: 'f_sad', angry: 'f_angry', scared: 'f_scared', sick: 'f_sick',
    bored: 'f_bored', nervous: 'f_better', lonely: 'f_better', bad: 'f_sad', 'so so': 'f_better' },

  // 앞에서 한 말을 기억했다가 다시 꺼내는 질문 (단어 종류나 기분 ~ 질문 ~ 뜻 ~ 예시 답...)
  recall: `
? r_food ~ {X}! I remember that! Do you eat it at home? ~ {x}! 기억나! 집에서도 먹어? ~ Yes, I do!|응! ~ No, at a restaurant.|아니, 식당에서.
NO|restaurant|outside|school|store ~ Eating out is fun, too! ~ 밖에서 먹는 것도 재밌지! 
* ~ Home food is the best! ~ 집밥이 최고야! 
? r_animal ~ {X}! I remember that! Can you make its sound? ~ {x}! 기억나! 울음소리를 흉내 낼 수 있어? ~ Yes! Listen!|응! 들어 봐! ~ No, I can't.|아니, 못 해.
NO ~ That's okay! Some animals are very quiet. ~ 괜찮아! 아주 조용한 동물도 있어. 
* ~ Wow! That sounds real! ~ 우와! 진짜 같아! 
? r_color ~ {X}! I remember that color! Can you see it now? ~ {x}! 그 색 기억나! 지금 보여? ~ Yes, over there!|응, 저기! ~ No, I can't.|아니, 안 보여.
NO ~ That's okay! Let's find it later. ~ 괜찮아! 나중에 찾아보자. 
* ~ Good eyes! ~ 눈이 좋구나! 
? r_play ~ {X}! I remember that! When do you do it? ~ {x}! 기억나! 언제 해? ~ After school.|학교 끝나고. ~ On weekends.|주말에. ~ Every day!|매일!
every|always ~ Every day? You must be so good at it! ~ 매일? 정말 잘하겠다! 
* ~ That sounds like a good time for it! ~ 딱 좋은 시간이네! 
? r_tired ~ You were tired before. Are you okay now? ~ 아까 피곤하다고 했지. 지금은 괜찮아? ~ Yes, I'm okay.|응, 괜찮아. ~ I'm still tired.|아직 피곤해.
NO|still|tired|sleepy ~ Then let's talk just a little more. ~ 그럼 조금만 더 이야기하자. 
* ~ Good! I'm glad. ~ 좋아! 다행이다. 
? r_hungry ~ You were hungry before. Did you eat something? ~ 아까 배고프다고 했지. 뭐 좀 먹었어? ~ Yes, I did!|응, 먹었어! ~ Not yet.|아직.
NO|yet|still|hungry ~ Ask for a snack! I can wait. ~ 간식 달라고 해 봐! 기다릴게. 
* ~ Yay! A happy tummy! ~ 야호! 배가 행복하겠다! 
? r_sad ~ You were sad before. Do you feel better now? ~ 아까 슬프다고 했지. 지금은 좀 나아졌어? ~ Yes, a little.|응, 조금. ~ No, I'm still sad.|아니, 아직 슬퍼.
NO|still|sad ~ That's okay. Tell your family how you feel. ~ 괜찮아. 가족에게 네 기분을 말해 줘. 
* ~ I'm so glad! Big hug! ~ 정말 다행이야! 꼭! 
`,
  // 이야기를 마치고 다른 이야기로 넘어갈 때 가끔 하는 말
  bridge: [["I like talking with you!", '너랑 이야기하는 거 좋아!'], ['I want to know more about you!', '너를 더 알고 싶어!'], ['Here is another question!', '질문 하나 더!']]
};
