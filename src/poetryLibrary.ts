import type { Copy } from './data'

export type PoetryCategory = {
  id: string
  label: Copy
  symbol: string
  colors: [string, string]
  targetCount: number
}

export type LibraryPoem = {
  id: string
  category: string
  title: Copy
  author: string
  language: 'en' | 'mn'
  text: string
  description: Copy
  authorBio: Copy
  translation?: { language: 'en' | 'mn'; text: string; note: Copy }
}

const c = (en: string, mn: string): Copy => ({ en, mn })

export const poetryCategories: PoetryCategory[] = [
  { id: 'love', label: c('Love & Romance', 'Хайр ба дурлал'), symbol: '♡', colors: ['#f3c6d4', '#f9e4d7'], targetCount: 12 },
  { id: 'nature', label: c('Nature & Seasons', 'Байгаль ба улирал'), symbol: '❋', colors: ['#a8d7c0', '#e4edc7'], targetCount: 10 },
  { id: 'life', label: c('Life & Philosophy', 'Амьдрал ба гүн ухаан'), symbol: '⌁', colors: ['#c5c6e8', '#e8d5c1'], targetCount: 10 },
  { id: 'healing', label: c('Sadness & Healing', 'Гуниг ба эдгэрэл'), symbol: '☾', colors: ['#b9c9e8', '#e2d9ed'], targetCount: 10 },
  { id: 'dreams', label: c('Dreams & Ambitions', 'Мөрөөдөл ба тэмүүлэл'), symbol: '✦', colors: ['#c5b7e9', '#f3d9b8'], targetCount: 8 },
  { id: 'friendship', label: c('Friendship', 'Нөхөрлөл'), symbol: '∞', colors: ['#f1d2a8', '#d2e8de'], targetCount: 8 },
  { id: 'hope', label: c('Hope & Inspiration', 'Найдвар ба урам зориг'), symbol: '☼', colors: ['#f4d28f', '#f6e8bd'], targetCount: 8 },
  { id: 'self', label: c('Self-Discovery', 'Өөрийгөө таних'), symbol: '◌', colors: ['#c7d7e9', '#dfd4ee'], targetCount: 8 },
  { id: 'mystery', label: c('Mystery & Darkness', 'Нууц ба харанхуй'), symbol: '◐', colors: ['#9ea9c2', '#d2c8dd'], targetCount: 6 },
  { id: 'space', label: c('Space & Universe', 'Сансар ба орчлон'), symbol: '✧', colors: ['#bac8ef', '#dbd1ef'], targetCount: 6 },
  { id: 'peace', label: c('Peace & Silence', 'Амар амгалан ба нам гүм'), symbol: '≈', colors: ['#b8dcd9', '#e6e5ca'], targetCount: 6 },
  { id: 'childhood', label: c('Childhood & Memories', 'Хүүхэд нас ба дурсамж'), symbol: '◇', colors: ['#f2d5a5', '#d5e5e9'], targetCount: 8 },
  { id: 'freedom', label: c('Freedom & Adventure', 'Эрх чөлөө ба адал явдал'), symbol: '➶', colors: ['#afd6e7', '#d8e9c5'], targetCount: 4 },
  { id: 'time', label: c('Time', 'Цаг хугацаа'), symbol: '◷', colors: ['#bbd2e8', '#e7d8c5'], targetCount: 4 },
  { id: 'imagination', label: c('Imagination', 'Төсөөлөл'), symbol: '✺', colors: ['#c7b9ef', '#e8d4e4'], targetCount: 4 },
]

type PoemSeed = [category: string, title: string, titleMn: string, language: 'en' | 'mn', text: string, translationMn?: string]
const seeds: PoemSeed[] = [
  ['love','The Space Between Cups','Аяганы хоорондох зай','en','Your cup beside my cup|steam braids the morning air|nothing needs explaining|the table knows we are here'],
  ['love','A Thread of Gold','Алтан утас','en','A quiet thread of gold|runs through the ordinary day|it catches when you call my name|and turns the dusk to May'],
  ['love','Two Umbrellas','Хоёр шүхэр','mn','Бороо зөөлөн шиврэхэд|хоёр шүхэр зэрэг дэлгэнэ|чиний талд салхи үлээхэд|миний мөр ч бас норно'],
  ['love','Letter Left Open','Нээлттэй үлдсэн захиа','en','I left the letter open|for the light to cross the page|your answer was the window|brightening the room with age'],
  ['love','The Known Road','Танил зам','en','The road home bends at the cedar|where your laugh once overtook mine|now every passing season|sets that landmark back to shine'],
  ['love','A Bowl of Plums','Нэг аяга чавга','mn','Ширээн дээрх чавганы өнгө|намрын нарыг санагдуулна|чамтай хуваасан амт бүхэн|сэтгэлд удаан үлдэнэ'],
  ['love','Small Weather','Жижигхэн цаг агаар','en','You bring a little weather|a sunbreak through my thought|the clouds do not surrender|but the room feels warm, not caught'],
  ['love','When You Listen','Чи сонсох үед','en','When you listen without fixing|my unfinished words can breathe|they find their own direction|like grass beneath the eaves'],
  ['love','A Seat Kept Warm','Дулаан хадгалсан суудал','mn','Хажууд чинь үлдээсэн суудал|хоосон биш, итгэл дүүрэн|ирэх эсэхийг чинь яаралгүй|инээмсэглэн хүлээнэ'],
  ['love','The First Snow Together','Хамт үзсэн анхны цас','en','The first snow softens rooftops|your footprints cross with mine|we walk without a promise|and still the evening shines'],
  ['love','Ordinary Constellation','Энгийн оддын зураг','en','A spoon, a key, two tired hands|the small things that we share|make an ordinary constellation|bright enough to find us there'],
  ['love','Home in a Voice','Дуу хоолойд гэр бий','mn','Холын өдрүүдэд чиний дуу|хаалганы гэрэл шиг дулаан|нэрийг минь намуухан дуудахад|нутаг ойртон ирэх шиг'],
  ['nature','Rain Writes Slowly','Бороо удаан бичдэг','en','Rain writes slowly on the glass|in a script the trees can read|each drop makes room for listening|each root answers with a seed'],
  ['nature','Apricot Spring','Гүйлсний цэцэг','mn','Гүйлсний цагаан цэцэгс|гудамжийг чимээгүй дүүргэнэ|өвөл холдсоныг зарлахгүй|зөөлөн л мэдрүүлнэ'],
  ['nature','The Field After Wind','Салхины дараах тал','en','The grass keeps no record|of the wind that bent it low|it lifts a thousand green replies|when gentler hours blow'],
  ['nature','November Orchard','Арван нэгдүгээр сарын цэцэрлэг','en','Bare branches hold the sky|like patient hands at rest|winter is not an ending|only a quieter guest'],
  ['nature','River Pebbles','Голын хайрга','mn','Голын усанд бөөрөнхий чулуу|жилүүдийн аяар элэгдэнэ|урсгалын хүчээр бус, харин|хүрэлцэх бүрээр зөөлөрнө'],
  ['nature','The Moth at Noon','Үдийн эрвээхэй','en','A moth rests in the daylight|wings folded like a letter|the garden does not ask it|to be brighter or be better'],
  ['nature','Cloud Herd','Үүлэн сүрэг','mn','Уулын дээгүүр цагаан үүл|удаан нүүдэллэх сүрэг|тэдний араас хөх тэнгэр|алсын замаа нээнэ'],
  ['nature','Seed Under Snow','Цасан доорх үр','en','Under the field of winter|a seed keeps no clock|it gathers dark and quiet|before it greets the flock'],
  ['nature','The Tide Returns','Давалгаа эргэн ирнэ','en','The tide leaves shells like commas|along the listening shore|the sea takes back its sentence|then writes a little more'],
  ['nature','Blue Larch Morning','Хөх шинэсний өглөө','mn','Шинэсний мөчирт шүүдэр гялалзаж|өглөөний хөхийг тогтооно|алсын салхи навч хөдөлгөхөд|ой сэрж эхэлнэ'],
  ['life','The Unfinished Map','Дуусаагүй газрын зураг','en','I drew the road in pencil|and left the borders wide|some places need a question|before they can be tried'],
  ['life','A Useful Question','Хэрэгтэй асуулт','mn','Хариуг мэдэхгүй явахад|асуулт замын эхлэл болно|эргэлзээгээ нуухын оронд|эргэцүүлэхэд ухаан нэмнэ'],
  ['life','Measure of a Day','Өдрийн хэмжүүр','en','Not every day is counted|by what the hands produce|some days mend a hidden seam|and that is work with use'],
  ['life','Borrowed Hour','Зээлсэн цаг','en','The hour is not our property|it passes through the room|we choose what to notice|while sunlight moves to bloom'],
  ['life','Stone and Water','Чулуу ба ус','mn','Чулуу хатуу хэвээрээ|ус замаа олсон хэвээр|зөрөлдөөн бус, уулзалт нь|хавцлыг бүтээсэн түүх'],
  ['life','The Second Draft','Хоёр дахь ноорог','en','A life is not a verdict|written once in ink|we cross a line, revise a word|and learn a way to think'],
  ['life','What We Carry','Бидний тээдэг зүйл','en','The bag grows light by naming|what can be set aside|a promise kept, a lesson learned|are lighter things to guide'],
  ['life','Small Arithmetic','Жижиг тооцоо','mn','Өнөөдрийн жижиг оролдлого|маргаашийн туршлагад нэмэгдэнэ|алдаа хасах тэмдэг биш|өөр замын тоо болно'],
  ['life','The Honest Scale','Шударга жин','en','A scale that weighs our progress|must leave room for rest|the longest road is not always|the measure of the best'],
  ['life','Threshold','Босго','en','A threshold is a question|posed by wood and stone|you answer it by stepping|not by standing there alone'],
  ['healing','A Chair by the Window','Цонхны дэргэдэх сандал','en','The chair stays by the window|through the difficult rain|it asks for no explanation|and keeps a place again'],
  ['healing','After the Call','Дуудлагын дараа','mn','Утасны цаана нам гүм|цай аягалаад сууна|гуниг арилаагүй ч гэсэн|амьсгал буцаад ирнэ'],
  ['healing','Mending the Blue','Хөхийг нөхөх нь','en','I mend the blue with silence|a stitch along the seam|the cloth is still its color|but holds a steadier dream'],
  ['healing','Room for Missing','Санах орон зай','en','There is room for missing|beside the bread and tea|love does not leave the table|when someone cannot be'],
  ['healing','Dawn Is Not a Deadline','Үүр цайх хугацаатай биш','mn','Үүр цайхыг яаруулдаггүй|шөнө өөрийн цагтай|гэрэл ирэх мөчдөө ирнэ|чи ч бас өөрийн хэмтэй'],
  ['healing','A Softer Name','Зөөлөн нэр','en','I called myself a failure|for a road I could not see|then learned to name the moment|instead of naming all of me'],
  ['healing','The Long Exhale','Урт амьсгаа','en','The long exhale loosens|one knot, not every thread|that small untying matters|when the heart is tired'],
  ['healing','Clouds Have Edges','Үүлэнд хөвөө бий','mn','Үүлс бүх тэнгэр биш|хөвөөнд нь гэрэл бий|өнөөдрийн бараан өнгө|бүх өдрийн өнгө биш'],
  ['healing','A Place to Begin Again','Дахин эхлэх газар','en','The page has no accusation|for the line you could not write|it waits in patient whiteness|to receive the morning light'],
  ['healing','Winter Room','Өвлийн өрөө','en','We let the winter settle|without calling it a home|then leave one lamp beside the door|for when we choose to roam'],
  ['dreams','Blueprint of Air','Агаарын зураг төсөл','en','The blueprint starts in air|a sketch against the blue|then one measured line of effort|makes the drawing true'],
  ['dreams','A Name for the Summit','Оргилын нэр','mn','Оргилыг нэрлэхээс өмнө|алсын бараа тодорно|өгсөх зам алхам бүрээр|өөрийн дүрээ олно'],
  ['dreams','The Practice Room','Дадлагын өрөө','en','The stage is far from ready|the room is small and plain|still, every careful rehearsal|teaches courage to remain'],
  ['dreams','Future in a Jar','Саванд буй ирээдүй','en','I save a little daylight|in a jar of ordinary hours|each task becomes a window|each question turns to flowers'],
  ['dreams','Compass of Work','Хөдөлмөрийн луужин','mn','Мөрөөдөл зүгийг заана|хөдөлмөр замыг зурна|салхи эсрэг үлээсэн ч|луужин гартаа байна'],
  ['dreams','The Unsent Application','Илгээгээгүй өргөдөл','en','The cursor blinks like courage|at the bottom of the page|I press send, not knowing|what will open with that change'],
  ['dreams','Far Shore','Алсын эрэг','en','A far shore is a promise|made by water, not by land|we learn the shape of crossing|with an oar in hand'],
  ['dreams','Numbers on the Wall','Ханан дээрх тоонууд','mn','Хананд тэмдэглэсэн өдрүүд|хүсэл биш, дадлыг тоолно|зорьсон зүгээ санахад|жижиг алхам тусална'],
  ['friendship','The Spare Key','Нөөц түлхүүр','en','You keep a spare key|not because I often fall|but so a locked and tiring day|need not become a wall'],
  ['friendship','Two Languages of Tea','Цайны хоёр хэл','mn','Үг хүрэхгүй үед ч|цайгаа хувааж сууна|аяганы бүлээн ирмэгээр|нөхөрлөл ярьж чадна'],
  ['friendship','Bench at the Stop','Буудлын сандал','en','We wait beneath the timetable|our plans rearranged by rain|the bus arrives much later|the story does not complain'],
  ['friendship','A Friend Says Wait','Найз минь түр хүлээ гэдэг','en','A friend can say “wait”|when hurry clouds the view|then walk beside your choosing|without choosing it for you'],
  ['friendship','The Shared Umbrella','Хамтын шүхэр','mn','Шүхэр жижиг байсан ч|хоёул багтах гэж инээнэ|борооны урт замыг|ярилцсаар богиносгоно'],
  ['friendship','Good News, Sent Twice','Хоёр удаа илгээсэн баяр','en','I send the news to you|though you already know|your joy returns it brighter|than the first small glow'],
  ['friendship','The Honest Bench','Шударга сандал','en','We leave a little silence|between the things we say|it gives the truth a seat|and lets the blame walk away'],
  ['friendship','Names in the Sand','Элсэн дээрх нэрс','mn','Элсэн дээр бичсэн нэрсийг|давлагаа зөөлөн арчина|хамт өнгөрүүлсэн өдрүүд|сэтгэлд үлдэж хоцорно'],
  ['hope','A Small Lantern','Бяцхан дэнлүү','en','One kind thought, held through the night|can teach a quiet room to glow|the road is still a road to walk|but now you know which way to go'],
  ['hope','Morning Has No Applause','Өглөө алга ташилт хүсдэггүй','mn','Өглөө чимээгүй ирнэ|хэн ч түүнийг магтахгүй|гэвч цонхонд гэрэл асахад|шинэ өдөр эхэлнэ'],
  ['hope','A Pocket of Seeds','Халаас дүүрэн үр','en','I carry seeds, not answers|in a pocket worn and small|the ground will ask its questions|and spring will meet them all'],
  ['hope','The Bridge Is Being Built','Гүүр баригдсаар','en','We cannot see the far bank|through the river’s sudden spray|but plank by plank the bridge grows|under hands that choose to stay'],
  ['hope','When the Song Returns','Дуу эргэн ирэхэд','mn','Дуу хоолойд эргэн ирэхэд|аялгуу нь өөр болсон|чимээгүй давсан замаа|аяархан сануулсан'],
  ['hope','Keep Beginning','Эхэлсээр бай','en','The page forgives a slower start|the path can bend and still go on|begin with what your hands can do|a little light is still a dawn'],
  ['hope','A Window Left Unlatched','Түгжээгүй үлдээсэн цонх','en','A window left unlatched|lets in a modest breeze|hope does not need a trumpet|to move the curtain leaves'],
  ['hope','After the Last Bell','Сүүлийн хонхны дараа','mn','Хонх дуугараад намдсан ч|сурах зам үргэлжилнэ|мэдэхгүйгээ асуух зориг|маргаашид гэрэл нэмнэ'],
  ['self','Unfolding','Дэлгэрэхүй','en','I am not only what I knew|before the question crossed my mind|I grow by listening, trying, choosing|a self still learning how to find'],
  ['self','Borrowed Mirror','Зээлсэн толь','mn','Бусдын нүдэнд туссан дүр|миний бүхэл төрх биш|өөрийн дууг сонсох бүрд|толины цонх нээгдэнэ'],
  ['self','The Quiet Preference','Чимээгүй сонголт','en','I learned the shape of wanting|by noticing what stayed|the path that felt like breathing|the work I chose to make'],
  ['self','Many Drafts','Олон ноорог','en','The first draft says “be certain”|the next one leaves a door|the third makes space for wonder|and asks a kinder question more'],
  ['self','My Own Footprints','Өөрийн мөр','mn','Бусдын мөрийг дагасан ч|гуталд минь өөрийн тоос|эргэж харах өдөр ирэхэд|зам минь надад танигдана'],
  ['self','Not Yet a Label','Одоохондоо нэр биш','en','A label is a small container|I am wider than its seam|let me change my mind in daylight|let me outgrow its name'],
  ['self','The Voice I Keep','Хадгалж явдаг дуу','en','My voice was never missing|only waiting for its pace|it finds a steady vowel|in a room that offers space'],
  ['self','Name the Weather','Цаг агаараа нэрлэх','mn','Сэтгэлийн тэнгэр бүрхэг|гэж хэлэхэд л цэлмэнэ биш|гэхдээ мэдрэмжээ нэрлэхэд|өөртөө ойртох алхам бий'],
  ['mystery','The House of Blue Hours','Хөх цагийн байшин','en','At four, the hallway listens|to a clock behind the wall|the house keeps one unspoken room|and lends no key at all'],
  ['mystery','The Unlit Stair','Гэрэлгүй шат','mn','Гэрэлгүй шатны үзүүрт|салхи хаалгыг хөдөлгөнө|айдас уу, эсвэл өглөө юу|чимээгүйхэн хүлээнэ'],
  ['mystery','Ink Beneath the Map','Газрын зургийн доорх бэх','en','A coastline shifts at midnight|though no tide touched the page|someone drew a hidden doorway|then vanished from the age'],
  ['mystery','Footsteps in the Library','Номын сангийн мөр','en','The dust records a footstep|that leads to a shelf of rain|each book is dry and silent|yet the floor remembers pain'],
  ['mystery','The Silver Door','Мөнгөн хаалга','mn','Мөнгөн хаалга нээгдэхгүй|түлхүүр нь алган дээр бий|хаалга биш, харин асуулт|түгжээг нь тайлж мэднэ'],
  ['mystery','A Candle Counts to Three','Гурвыг тоолох лаа','en','The candle bends, then straightens|three shadows cross the floor|the wind has left the windows shut|who touched the hidden door?'],
  ['space','Light from Long Ago','Эртний гэрлийн аялал','en','A star sends out its message|before we learn its name|the night receives the ancient light|and makes the distance flame'],
  ['space','Blue Dot, Wide Dark','Хөх цэг, уудам харанхуй','mn','Хар хөх уудамд цэнхэр цэг|гэрлээ зөөлөн түгээнэ|алс холын чимээгүй дунд|амьдрал ямар ойрхон бэ'],
  ['space','Moon in the Window','Цонхон дахь сар','en','The moon keeps no appointment|yet finds the window frame|it makes a silver landing|without announcing its name'],
  ['space','Orbit Is a Promise','Тойрог замын амлалт','en','An orbit is not a straight road|but falling shaped by speed|the planet keeps its turning|and gives the dark a beat'],
  ['space','The Radio Telescope','Радио дуран','mn','Оддын хэлгүй дохиог|антенн алсад тосно|чимээгүй сансар дотроос|хэмнэлийн мөрийг олно'],
  ['space','Dust of a Comet','Сүүлт одны тоос','en','A comet writes a brief tail|across the patient night|old ice meets the warming sun|and lets its dust take flight'],
  ['peace','A Quiet Shore','Нам гүм эрэг','en','The tide arrives without a race|then leaves the sand a softer place|I breathe, I pause, I hear the day|and let one hurried thought drift away'],
  ['peace','Unfolding Silence','Нээгдэх нам гүм','mn','Нам гүм бол хоосон биш|навчны чимээ багтана|алгуур сонсох зуурт|сэтгэл амарч эхэлнэ'],
  ['peace','The Unrushed Kettle','Яараагүй данх','en','The kettle takes its time|the cup does not complain|a minute held in quiet|can soften more than rain'],
  ['peace','Snow Between Sounds','Чимээний хоорондох цас','en','Snow gathers between footsteps|a hush with room to hear|the world has not gone silent|it simply draws us near'],
  ['peace','Evening Breath','Оройн амьсгаа','mn','Оройн салхи хацар илбэхэд|өдрийн бодол холдоно|амьсгалаа анзаарах төдийд|амар амгалан ойртоно'],
  ['peace','The Lake Holds Sky','Нуур тэнгэрийг тогтооно','en','The lake holds half the evening|without a hand or seam|the sky becomes less distant|reflected in its dream'],
  ['childhood','Chalk Constellations','Шохойн оддын зураг','en','We drew the stars with sidewalk chalk|and named the cracks as seas|our shoes came home in silver dust|our hands smelled like the breeze'],
  ['childhood','Grandmother’s Tin Box','Эмээгийн төмөр хайрцаг','mn','Эмээгийн төмөр хайрцагт|товч, зүү, хуучин зураг|нээх бүрд бага нас минь|үнэрээрээ эргэн ирнэ'],
  ['childhood','The Blue Bicycle','Цэнхэр дугуй','en','The blue bicycle leaned|against the garden gate|I thought the road was endless|and breakfast could wait'],
  ['childhood','Paper Boat Season','Цаасан завины улирал','en','We folded yesterday’s paper|into a boat for rain|it crossed the gutter kingdom|then came back home again'],
  ['childhood','A Song from the Kitchen','Гал тогооны дуу','mn','Гал тогооноос дуу сонсогдоход|гэрийн үнэр дагана|бага насны энгийн орой|зүрхэнд минь гэрэл асаана'],
  ['childhood','The Fort We Built','Бидний барьсан цайз','en','A blanket made a ceiling|two chairs became a wall|we ruled a kingdom after school|and feared no giant at all'],
  ['childhood','Pocket Marble','Халаасны гантиг','en','One marble, blue as weather|rolled softly in my coat|a whole remembered summer|fit inside that little globe'],
  ['childhood','First Snow Boots','Анхны цасны гутал','mn','Анхны цасан дээр гишгэхэд|гутал том, мөр жижиг|ертөнц тэр өглөө надад|шинэ хуудас шиг санагдсан'],
  ['freedom','Open Road, Open Mind','Нээлттэй зам, нээлттэй бодол','en','The road unrolls its question|beyond the town’s last light|I pack a map and listening|and leave the answer wide'],
  ['freedom','Wind on the Ridge','Нурууны салхи','mn','Уулын нуруунд салхи|нэрийг минь асуухгүй|би өөрийн зүгээ сонгоод|алсын хөндий рүү алхана'],
  ['freedom','A Door Without a Lock','Түгжээгүй хаалга','en','A door without a lock|still asks you where you’ll go|freedom is a chosen step|not merely open road'],
  ['freedom','Trail of New Weather','Шинэ цагийн мөр','en','We follow no old footprints|the trail is ours to make|the weather changes gladly|with every turn we take'],
  ['time','The Borrowed Minute','Зээлсэн хором','en','A minute rests between us|like sunlight on the floor|we cannot keep its quiet|but can notice something more','Бидний дунд нэг хором|шалан дээрх нар шиг амарна|түүнийг хадгалж чадахгүй ч|анзаарч болох зүйл бий'],
  ['time','Clock Without Hands','Зүүгүй цаг','en','The clock forgot its numbers|the room forgot to race|a slower breath returned to me|and time regained its place','Цаг тоогоо мартлаа|өрөө яарахаа болилоо|удаан амьсгаа наддаа ирж|хугацаа байрандаа буцлаа'],
  ['time','At the Window Again','Цонхны дэргэд дахин','en','The same light finds the window|but never quite the same|each day arrives with different eyes|and quietly leaves its name','Ижил гэрэл цонхонд тусавч|яг адил өдөр гэж үгүй|өдөр бүр өөр нүдээр ирээд|нэрээ аяархан үлдээнэ'],
  ['time','After the Bell','Хонхны дараа','en','The bell releases the hallway|the lesson stays awhile|a question walks beside me|and turns the road to mile','Хонх хонгилыг суллавч|хичээл сэтгэлд үлдэнэ|нэг асуулт надтай хамт алхаж|замыг уртасгана'],
  ['imagination','The Paper Moon','Цаасан сар','en','I folded up a paper moon|and set it by the door|it lit a path through make-believe|to places not seen before','Цаасан сарыг нугалаад|хаалганы дэргэд тавив|төсөөллийн гэрлээр урьд үзээгүй|газар руу зам нээв'],
  ['imagination','A Map of Maybe','Магадгүйгийн газрын зураг','en','I drew a map of maybe|with rivers made of blue|each blank became a doorway|to something I could do','Магадгүйгийн газрын зургийг|хөх голоор зурлаа|хоосон зай бүр хаалга болж|хийж болох зүйл нээв'],
  ['imagination','The Clockwork Garden','Механик цэцэрлэг','en','A little brass seed opened|with petals made of light|the garden hummed a new idea|and turned the gears to flight','Гуулин үр дэлбээлж|гэрлэн дэлбээ дэлгэлээ|цэцэрлэг шинэ санаа аялж|арааг нисэхүйд эргүүллээ'],
  ['imagination','Clouds in a Teacup','Цайны аяганд буй үүл','en','A cloud sailed in my teacup|past islands made of steam|I drank the shore at breakfast|and carried home a dream','Цайны аяганд үүл хөвж|уурын арлуудыг өнгөрөв|өглөөний цайгаар эргийг уугаад|мөрөөдлөө гэртээ авчрав'],
]

const authorBios: Record<string, Copy> = {
  'NEXUS Poetry Studio': c('An original NEXUS collection created for curious readers. These poems are newly written for this library.', 'Сониуч уншигчдад зориулан NEXUS-ийн бүтээсэн эх шүлгийн цуглуулга. Эдгээр шүлгийг энэ санд зориулан шинээр бичив.'),
}

export const originalPoems: LibraryPoem[] = seeds.map(([category, title, titleMn, language, text, translationMn], index) => {
  const categoryLabel = poetryCategories.find(item => item.id === category)?.label ?? c(category, category)
  const lines = text.split('|')
  const description = language === 'en'
    ? c(`${lines[0]} — a short original poem in ${categoryLabel.en.toLowerCase()}.`, `${categoryLabel.mn} сэдвийг уран дүрслэлээр илэрхийлсэн NEXUS-ийн эх шүлэг.`)
    : c(`An original Mongolian poem about ${categoryLabel.en.toLowerCase()}.`, `${categoryLabel.mn} сэдэвт монгол эх шүлэг.`)
  return {
    id: `nexus-poem-${String(index + 1).padStart(3, '0')}`,
    category,
    title: c(title, titleMn),
    author: 'NEXUS Poetry Studio',
    language,
    text,
    description,
    authorBio: authorBios['NEXUS Poetry Studio'],
    ...(translationMn ? { translation: { language: 'mn' as const, text: translationMn, note: c('Original NEXUS translation.', 'NEXUS-ийн орчуулга.') } } : {}),
  }
})

export const poetryCountByCategory = (categoryId: string) => originalPoems.filter(poem => poem.category === categoryId).length
