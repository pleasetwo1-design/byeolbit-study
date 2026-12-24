/* 영어 단어장 101번부터. 한 줄 = 영어|뜻|예문|예문 뜻. 묶음도 단어도 뒤에만 붙여요(기록 번호가 순서라서) */
BANK.vocaAdd = function (id, name, ico, lv, text) {
  var lo = BANK.voca.length;
  text.trim().split('\n').forEach(function (l) { BANK.voca.push(l.trim().split('|')); });
  BANK.vocaSets.push({ id: id, name: name, ico: ico, lv: lv, lo: lo, hi: BANK.voca.length });
};
BANK.vocaAdd('animal', '동물', '🐶', '기초', `
dog|개|My dog runs fast.|우리 개는 빨리 달려요.
cat|고양이|The cat is under the chair.|고양이가 의자 아래에 있어요.
bird|새|A bird is singing.|새 한 마리가 노래하고 있어요.
rabbit|토끼|The rabbit has long ears.|토끼는 귀가 길어요.
horse|말|She can ride a horse.|그녀는 말을 탈 수 있어요.
cow|소, 젖소|The cow gives us milk.|젖소는 우리에게 우유를 줘요.
pig|돼지|The pig is on the farm.|돼지가 농장에 있어요.
sheep|양|The sheep has soft wool.|그 양은 털이 부드러워요.
duck|오리|A duck swims in the pond.|오리 한 마리가 연못에서 헤엄쳐요.
monkey|원숭이|The monkey climbs a tree.|원숭이가 나무에 올라가요.
tiger|호랑이|A tiger has black stripes.|호랑이는 검은 줄무늬가 있어요.
lion|사자|The lion is sleeping now.|사자는 지금 자고 있어요.
bear|곰|The bear likes honey.|그 곰은 꿀을 좋아해요.
elephant|코끼리|An elephant has a long nose.|코끼리는 코가 길어요.
giraffe|기린|A giraffe has a long neck.|기린은 목이 길어요.
snake|뱀|The snake has no legs.|뱀은 다리가 없어요.
frog|개구리|The frog can jump high.|개구리는 높이 뛸 수 있어요.
turtle|거북|The turtle walks slowly.|거북은 천천히 걸어요.
mouse|쥐, 생쥐|A mouse is eating cheese.|쥐 한 마리가 치즈를 먹고 있어요.
whale|고래|A whale is not a fish.|고래는 물고기가 아니에요.
`);
BANK.vocaAdd('body', '우리 몸', '🖐️', '기초', `
head|머리|Put the hat on your head.|머리에 모자를 써요.
hair|머리카락|She has long hair.|그녀는 머리카락이 길어요.
eye|눈|Close one eye.|한쪽 눈을 감아요.
ear|귀|I hurt my left ear.|나는 왼쪽 귀를 다쳤어요.
nose|코|My nose is cold.|내 코가 차가워요.
mouth|입|Open your mouth, please.|입을 벌려 주세요.
tooth|이, 치아|I lost a tooth yesterday.|나는 어제 이가 하나 빠졌어요.
face|얼굴|Wash your face.|얼굴을 씻어요.
neck|목|I wear a scarf around my neck.|나는 목에 목도리를 둘러요.
shoulder|어깨|The bird sat on my shoulder.|새가 내 어깨에 앉았어요.
arm|팔|He broke his arm.|그는 팔이 부러졌어요.
hand|손|Raise your hand.|손을 들어요.
finger|손가락|I cut my finger.|나는 손가락을 베었어요.
leg|다리|My leg hurts.|다리가 아파요.
knee|무릎|I fell and hurt my knee.|나는 넘어져서 무릎을 다쳤어요.
foot|발|Stand on one foot.|한 발로 서 봐요.
body|몸|Water is good for your body.|물은 몸에 좋아요.
heart|심장, 마음|My heart beats fast.|내 심장이 빨리 뛰어요.
skin|피부|A baby has soft skin.|아기는 피부가 부드러워요.
stomach|위, 배|My stomach is full.|배가 불러요.
`);
BANK.vocaAdd('color', '색과 모양', '🎨', '기초', `
red|빨간색|I like the red car.|나는 빨간색 차가 좋아요.
blue|파란색|The sky is blue.|하늘은 파란색이에요.
yellow|노란색|This banana is yellow.|이 바나나는 노란색이에요.
green|초록색|The frog is green.|그 개구리는 초록색이에요.
black|검은색|He has black shoes.|그는 검은색 신발이 있어요.
white|흰색|Snow is white.|눈은 흰색이에요.
pink|분홍색|She has a pink bag.|그녀는 분홍색 가방이 있어요.
purple|보라색|I drew a purple flower.|나는 보라색 꽃을 그렸어요.
brown|갈색|The bear is brown.|그 곰은 갈색이에요.
gray|회색|The elephant is gray.|그 코끼리는 회색이에요.
color|색깔|What color do you like?|너는 무슨 색깔을 좋아하니?
shape|모양|What shape is the clock?|그 시계는 무슨 모양이니?
circle|동그라미, 원|Draw a big circle.|큰 동그라미를 그려요.
square|정사각형|A square has four equal sides.|정사각형은 네 변의 길이가 같아요.
triangle|삼각형|A triangle has three sides.|삼각형은 변이 세 개예요.
line|선, 줄|Draw a straight line.|곧은 선을 그어요.
star|별|I see a bright star.|밝은 별이 하나 보여요.
bright|밝은|The room is bright.|그 방은 밝아요.
dark|어두운|It is dark outside.|밖은 어두워요.
round|둥근|The ball is round.|그 공은 둥글어요.
`);
BANK.vocaAdd('clothes', '옷과 몸에 쓰는 것', '👕', '기초', `
shirt|셔츠|This shirt is too small.|이 셔츠는 너무 작아요.
pants|바지|My pants are wet.|내 바지가 젖었어요.
skirt|치마|She is wearing a long skirt.|그녀는 긴 치마를 입고 있어요.
dress|원피스, 드레스|I like your new dress.|네 새 원피스가 마음에 들어.
coat|외투|Put on your coat.|외투를 입어요.
jacket|재킷, 짧은 겉옷|His jacket has two pockets.|그의 재킷에는 주머니가 두 개 있어요.
sweater|스웨터|This sweater is warm.|이 스웨터는 따뜻해요.
hat|모자|Take off your hat.|모자를 벗어요.
glove|장갑|I lost one glove.|나는 장갑 한 짝을 잃어버렸어요.
scarf|목도리|Grandma made this scarf.|할머니가 이 목도리를 만드셨어요.
sock|양말|There is a hole in my sock.|내 양말에 구멍이 났어요.
shoe|신발|Where is my other shoe?|내 신발 다른 한 짝은 어디 있지?
belt|허리띠|This belt is too long.|이 허리띠는 너무 길어요.
button|단추, 버튼|Press the red button.|빨간 버튼을 눌러요.
pocket|주머니|The coin is in my pocket.|동전이 내 주머니에 있어요.
glasses|안경|My father wears glasses.|우리 아버지는 안경을 쓰세요.
watch|손목시계|My watch is slow.|내 손목시계는 느리게 가요.
ring|반지|She has a gold ring.|그녀는 금반지가 있어요.
uniform|유니폼, 교복|Our team has a blue uniform.|우리 팀은 파란색 유니폼이 있어요.
clothes|옷|Put your clothes in the box.|옷을 상자에 넣어요.
`);
BANK.vocaAdd('play', '놀이와 운동', '⚽', '기초', `
ball|공|Kick the ball.|공을 차요.
game|게임, 경기|This game is fun.|이 게임은 재미있어요.
kite|연|We fly a kite on windy days.|우리는 바람 부는 날에 연을 날려요.
bike|자전거|I ride my bike to the park.|나는 공원까지 자전거를 타고 가요.
swim|수영하다|I can swim well.|나는 수영을 잘할 수 있어요.
run|달리다|Do not run in the hall.|복도에서 달리지 마세요.
jump|뛰어오르다|How high can you jump?|너는 얼마나 높이 뛸 수 있니?
walk|걷다|We walk in the park.|우리는 공원에서 걸어요.
dance|춤추다|They dance to the music.|그들은 음악에 맞춰 춤을 춰요.
sing|노래하다|Let us sing together.|함께 노래하자.
skate|스케이트를 타다|I skate on the ice.|나는 얼음 위에서 스케이트를 타요.
kick|발로 차다|You can kick with your left foot.|왼발로 차도 돼.
team|팀, 편|Our team won the game.|우리 팀이 경기에서 이겼어요.
player|선수|She is a tennis player.|그녀는 테니스 선수예요.
race|달리기 시합, 경주|He finished the race.|그는 경주를 끝까지 마쳤어요.
puzzle|퍼즐|This puzzle is hard.|이 퍼즐은 어려워요.
robot|로봇|The robot can talk.|그 로봇은 말할 수 있어요.
doll|인형|The doll has blue eyes.|그 인형은 눈이 파란색이에요.
toy|장난감|Put the toy in the box.|장난감을 상자에 넣어요.
picture|그림, 사진|I drew a picture of my dog.|나는 우리 개를 그렸어요.
`);
BANK.vocaAdd('time', '날과 시간', '📅', '기초', `
morning|아침|I get up early in the morning.|나는 아침에 일찍 일어나요.
afternoon|오후|We play in the afternoon.|우리는 오후에 놀아요.
evening|저녁|It rained in the evening.|저녁에 비가 왔어요.
night|밤|The stars shine at night.|별은 밤에 빛나요.
day|하루, 날|It was a good day.|좋은 하루였어요.
week|일주일|There are seven days in a week.|일주일은 7일이에요.
month|달, 월|My birthday is this month.|내 생일은 이번 달이에요.
year|해, 1년|A year has twelve months.|1년은 열두 달이에요.
today|오늘|It is cold today.|오늘은 추워요.
hour|한 시간|I waited for an hour.|나는 한 시간 동안 기다렸어요.
minute|분, 1분|Wait a minute, please.|잠깐만 기다려 주세요.
weekend|주말|What do you do on the weekend?|너는 주말에 무엇을 하니?
now|지금|I am busy now.|나는 지금 바빠요.
soon|곧|The bus will come soon.|버스가 곧 올 거예요.
before|~ 전에|Wash your hands before lunch.|점심 먹기 전에 손을 씻어요.
after|~ 뒤에|I play after school.|나는 학교가 끝난 뒤에 놀아요.
again|다시|Try it again.|다시 해 봐요.
once|한 번|I went there once.|나는 거기에 한 번 갔어요.
calendar|달력|Look at the calendar on the wall.|벽에 있는 달력을 봐요.
date|날짜|What is the date today?|오늘은 며칠이에요?
`);
BANK.vocaAdd('town', '마을과 탈것', '🚌', '도전', `
city|도시|Seoul is a big city.|서울은 큰 도시예요.
village|마을|My uncle lives in a small village.|우리 삼촌은 작은 마을에 살아요.
street|길, 거리|Do not play on the street.|길에서 놀지 마세요.
park|공원|There is a park near my house.|우리 집 근처에 공원이 있어요.
bank|은행|The bank closes at four.|은행은 네 시에 문을 닫아요.
market|시장|We buy fish at the market.|우리는 시장에서 생선을 사요.
theater|극장|We saw a movie at the theater.|우리는 극장에서 영화를 봤어요.
building|건물|That building is very tall.|저 건물은 아주 높아요.
corner|모퉁이|Turn left at the corner.|모퉁이에서 왼쪽으로 돌아요.
map|지도|Find the river on the map.|지도에서 강을 찾아요.
car|자동차|My mother drives a car.|우리 어머니는 자동차를 운전하세요.
bus|버스|I take the bus to school.|나는 버스를 타고 학교에 가요.
train|기차|The train leaves at ten.|기차는 열 시에 떠나요.
subway|지하철|The subway is fast.|지하철은 빨라요.
airplane|비행기|The airplane is in the sky.|비행기가 하늘에 있어요.
ship|큰 배|The ship carries many cars.|그 큰 배는 자동차를 많이 실어 날라요.
truck|트럭|The truck is carrying boxes.|트럭이 상자를 나르고 있어요.
ticket|표|I bought a train ticket.|나는 기차표를 샀어요.
traffic|교통, 오가는 차들|There is a lot of traffic today.|오늘은 오가는 차가 많아요.
address|주소|Write your address here.|여기에 주소를 써요.
`);
BANK.vocaAdd('job', '직업', '👩‍🚒', '도전', `
doctor|의사|The doctor helped me.|의사 선생님이 나를 도와주셨어요.
nurse|간호사|The nurse is kind.|그 간호사는 친절해요.
driver|운전사|The bus driver said hello.|버스 운전사가 인사했어요.
pilot|조종사|The pilot flies an airplane.|조종사는 비행기를 조종해요.
singer|가수|She is a famous singer.|그녀는 유명한 가수예요.
actor|배우|The actor is in a new movie.|그 배우는 새 영화에 나와요.
artist|예술가, 화가|The artist painted the sea.|그 화가는 바다를 그렸어요.
writer|작가|The writer wrote ten books.|그 작가는 책을 열 권 썼어요.
reporter|기자|The reporter asked a question.|기자가 질문을 했어요.
engineer|기술자|The engineer fixed the machine.|기술자가 기계를 고쳤어요.
soldier|군인|My brother is a soldier.|우리 형은 군인이에요.
firefighter|소방관|The firefighter saved a cat.|소방관이 고양이를 구했어요.
baker|제빵사|The baker gets up at four.|제빵사는 네 시에 일어나요.
judge|판사, 심사 위원|The judge listened to them.|판사는 그들의 말을 들었어요.
lawyer|변호사|The lawyer helps people.|변호사는 사람들을 도와요.
musician|음악가|The musician plays the violin.|그 음악가는 바이올린을 연주해요.
king|왕|The king lived in a palace.|왕은 궁전에 살았어요.
queen|여왕, 왕비|The queen had a gold crown.|여왕은 금으로 된 왕관이 있었어요.
job|직업, 일|What is your dream job?|네가 꿈꾸는 직업은 뭐니?
model|모델|The model walked slowly.|모델이 천천히 걸었어요.
`);
BANK.vocaAdd('feel', '느낌과 성격', '😊', '도전', `
happy|행복한|I am happy to see you.|너를 만나서 행복해.
sad|슬픈|The movie was sad.|그 영화는 슬펐어요.
angry|화난|Why are you angry?|너는 왜 화가 났니?
tired|피곤한|I am tired after the race.|나는 경주가 끝나서 피곤해요.
hungry|배고픈|The baby is hungry.|아기가 배고파요.
thirsty|목마른|I am thirsty. I want some water.|나는 목이 말라요. 물을 마시고 싶어요.
sick|아픈|He is sick in bed.|그는 아파서 누워 있어요.
scared|무서워하는|She is scared of snakes.|그녀는 뱀을 무서워해요.
excited|신난|We are excited about the trip.|우리는 여행 생각에 신이 나요.
bored|지루해하는|I am bored at home.|나는 집에서 지루해요.
surprised|놀란|He looked surprised.|그는 놀란 것 같았어요.
proud|자랑스러워하는|I am proud of you.|나는 네가 자랑스러워.
worried|걱정하는|She is worried about the test.|그녀는 시험을 걱정해요.
lonely|외로운|The old man was lonely.|그 할아버지는 외로웠어요.
kind|친절한|Be kind to your friends.|친구들에게 친절하게 대해요.
brave|용감한|The brave boy helped us.|그 용감한 소년이 우리를 도왔어요.
honest|정직한|She is an honest student.|그녀는 정직한 학생이에요.
shy|수줍어하는|I am shy in front of people.|나는 사람들 앞에서 수줍어해요.
lazy|게으른|The lazy cat sleeps all day.|그 게으른 고양이는 하루 종일 자요.
careful|조심하는|Be careful on the ice.|얼음 위에서 조심해요.
`);
BANK.vocaAdd('look', '모습을 나타내는 말', '🐘', '도전', `
big|큰|An elephant is a big animal.|코끼리는 큰 동물이에요.
small|작은|The ant is small.|개미는 작아요.
tall|키가 큰, 높은|My sister is tall.|우리 언니는 키가 커요.
short|짧은|I have a short pencil.|나는 짧은 연필이 있어요.
long|긴|This is a long story.|이것은 긴 이야기예요.
new|새로운|I have new shoes.|나는 새 신발이 있어요.
old|오래된, 나이 많은|This is an old house.|이것은 오래된 집이에요.
fast|빠른|He is a fast runner.|그는 빠른 달리기 선수예요.
slow|느린|The turtle is slow.|거북은 느려요.
strong|힘센, 강한|The horse is strong.|그 말은 힘이 세요.
weak|약한|My legs felt weak.|다리에 힘이 없었어요.
clean|깨끗한|My hands are clean.|내 손은 깨끗해요.
dirty|더러운|Your shoes are dirty.|네 신발은 더러워.
hot|뜨거운, 더운|The soup is hot.|국이 뜨거워요.
cold|차가운, 추운|I want cold water.|나는 차가운 물을 마시고 싶어요.
soft|부드러운|This pillow is soft.|이 베개는 부드러워요.
hard|딱딱한|The bread is hard.|그 빵은 딱딱해요.
full|가득 찬|The box is full of toys.|상자가 장난감으로 가득 차 있어요.
empty|비어 있는|The bottle is empty.|병이 비어 있어요.
wide|넓은|The road is wide.|그 길은 넓어요.
`);
