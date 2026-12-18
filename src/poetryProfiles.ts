import type { Lang } from './data'

export type LocalizedText = Record<Lang, string>
export type PoetProfile = {
  id: string
  name: string
  country: LocalizedText
  tradition: LocalizedText
  biography: LocalizedText
  style: LocalizedText
  works: LocalizedText[]
  context: LocalizedText
  sourceUrl: string
  sourceLabel: string
}

const t = (en: string, mn: string): LocalizedText => ({ en, mn })

export const poetProfiles: PoetProfile[] = [
  {
    id: 'natsagdorj', name: 'D. Natsagdorj',
    country: t('Mongolia', 'Монгол'), tradition: t('Modern Mongolian literature', 'Орчин үеийн Монголын уран зохиол'),
    biography: t('Dashdorjiin Natsagdorj (1906–1937) is widely regarded as a founder of modern Mongolian literature. He wrote poetry, prose, and drama.', 'Дашдоржийн Нацагдорж (1906–1937) нь орчин үеийн Монголын уран зохиолыг үндэслэгчдийн нэг гэж өргөнөөр үнэлэгддэг. Тэрээр яруу найраг, үргэлжилсэн үг, жүжиг бичжээ.'),
    style: t('Clear lyric language, close attention to homeland and nature, and a modern sense of individual feeling.', 'Эх орон, байгальд ойр, уянгын тод хэл найруулга, хувь хүний мэдрэмжийг илэрхийлдэг.'),
    works: [t('My Native Land', 'Миний нутаг'), t('Selected poems and short prose', 'Шүлэг, өгүүллэгийн түүвэр')],
    context: t('His work appeared during the early twentieth-century transformation of Mongolian society and literary life.', 'Түүний бүтээлүүд Монголын нийгэм, уран зохиол шинэчлэгдэж байсан XX зууны эхэн үед туурвигджээ.'),
    sourceUrl: 'https://en.wikipedia.org/wiki/D._Natsagdorj', sourceLabel: 'Biography reference',
  },
  {
    id: 'yavuukhulan', name: 'B. Yavuukhulan',
    country: t('Mongolia', 'Монгол'), tradition: t('Modern Mongolian lyric poetry', 'Орчин үеийн Монголын уянгын яруу найраг'),
    biography: t('Begziin Yavuukhulan (1929–1982) was a major twentieth-century Mongolian lyric poet and translator.', 'Бэгзийн Явуухулан (1929–1982) нь XX зууны Монголын нэрт уянгын яруу найрагч, орчуулагч байв.'),
    style: t('Musical, image-rich verse shaped by the Mongolian landscape, memory, love, and everyday life.', 'Монгол орны байгаль, дурсамж, хайр, ахуй амьдралыг хөг аялгуу, дүрслэлээр илэрхийлсэн шүлэг.'),
    works: [t('Selected lyric poems', 'Уянгын шүлгүүдийн түүвэр'), t('Autumn-themed poems', 'Намрын сэдэвт шүлгүүд')],
    context: t('He wrote through a period when modern Mongolian poetry developed a broad readership and a strong lyric tradition.', 'Түүний бүтээл туурвисан үед орчин үеийн Монголын яруу найраг өргөн уншигчтай болж, уянгын уламжлал хөгжиж байв.'),
    sourceUrl: 'https://en.wikipedia.org/wiki/Begziin_Yavuukhulan', sourceLabel: 'Biography reference',
  },
  {
    id: 'shakespeare', name: 'William Shakespeare',
    country: t('England', 'Англи'), tradition: t('English Renaissance', 'Английн Сэргэн мандалтын үе'),
    biography: t('William Shakespeare (1564–1616) was a playwright and poet whose tragedies, comedies, histories, and sonnets remain central to world literature.', 'Уильям Шекспир (1564–1616) нь эмгэнэлт жүжиг, инээдмийн жүжиг, түүхэн жүжиг, сонетоороо дэлхийн уран зохиолд чухал байр суурь эзэлдэг жүжгийн зохиолч, яруу найрагч юм.'),
    style: t('Inventive wordplay, memorable imagery, flexible blank verse, and complex characters.', 'Үгийн наадам, мартагдашгүй дүрслэл, уян хатан шүлэглэл, олон талт дүрээрээ онцлог.'),
    works: [t('Hamlet', 'Гамлет'), t('Romeo and Juliet', 'Ромео ба Жульетта'), t('Sonnets', 'Сонетууд')],
    context: t('His writing belongs to the English Renaissance and the public theatre culture of Elizabethan and Jacobean London.', 'Түүний бүтээл Английн Сэргэн мандалт болон Элизабет, Якобын үеийн Лондоны нийтийн театрын соёлтой холбоотой.'),
    sourceUrl: 'https://www.britannica.com/biography/William-Shakespeare', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'wordsworth', name: 'William Wordsworth',
    country: t('England', 'Англи'), tradition: t('British Romanticism', 'Английн романтизм'),
    biography: t('William Wordsworth (1770–1850), a leading English Romantic poet, served as Poet Laureate and helped shape Lyrical Ballads with Samuel Taylor Coleridge.', 'Уильям Вордсворт (1770–1850) нь Английн романтик яруу найргийн гол төлөөлөгчдийн нэг бөгөөд Сэмюэл Тейлор Колрижтэй хамтран “Уянгын балладууд”-ыг бүтээжээ.'),
    style: t('Everyday speech, remembered experience, and close observation of nature.', 'Өдөр тутмын ярианы хэл, дурсамж, байгалийг анхааралтай ажигласан дүрслэл.'),
    works: [t('Lyrical Ballads', 'Уянгын балладууд'), t('The Prelude', 'Прелюд'), t('“I Wandered Lonely as a Cloud”', '“Үүл мэт ганцаар тэнүүчлэв”')],
    context: t('Romantic writers emphasized imagination and feeling in response to rapid social and industrial change.', 'Нийгэм, аж үйлдвэр эрчимтэй өөрчлөгдөж байсан үед романтик зохиолчид төсөөлөл, мэдрэмжийг онцолж байв.'),
    sourceUrl: 'https://www.britannica.com/biography/William-Wordsworth', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'frost', name: 'Robert Frost',
    country: t('United States', 'АНУ'), tradition: t('American poetry', 'Америкийн яруу найраг'),
    biography: t('Robert Frost (1874–1963) was an American poet known for poems rooted in rural New England life and for receiving four Pulitzer Prizes for Poetry.', 'Роберт Фрост (1874–1963) нь Шинэ Английн хөдөөгийн амьдралыг дүрсэлсэн шүлгүүдээрээ танигдсан Америкийн яруу найрагч бөгөөд Яруу найргийн Пулитцерийн шагналыг дөрвөн удаа хүртжээ.'),
    style: t('Conversational rhythms, rural settings, and deceptively simple scenes that open into difficult questions.', 'Ярианы хэмнэл, хөдөөгийн орчин, энгийн мэт боловч гүн асуулт нээдэг дүрслэл.'),
    works: [t('“The Road Not Taken”', '“Сонгоогүй зам”'), t('“Stopping by Woods on a Snowy Evening”', '“Цастай үдэш ойд саатах нь”'), t('“Mending Wall”', '“Хана засах нь”')],
    context: t('His poetry bridged traditional forms and modern American concerns; many texts remain under copyright, so this library links to authorized reading instead of reproducing them.', 'Түүний яруу найраг уламжлалт хэлбэрийг орчин үеийн Америкийн сэдэвтэй холбодог. Зарим бүтээл зохиогчийн эрхтэй тул энд бүрэн хуулбарлахгүй, хууль ёсны унших эх сурвалж руу холбоно.'),
    sourceUrl: 'https://www.poetryfoundation.org/poets/robert-frost', sourceLabel: 'Poetry Foundation',
  },
  {
    id: 'dickinson', name: 'Emily Dickinson',
    country: t('United States', 'АНУ'), tradition: t('American lyric poetry', 'Америкийн уянгын яруу найраг'),
    biography: t('Emily Dickinson (1830–1886) was an American poet whose compressed, experimental poems were mostly published after her death.', 'Эмили Дикинсон (1830–1886) нь нягт, туршилтын хэлбэртэй шүлгүүдийнх нь ихэнх нь нас барсных нь дараа хэвлэгдсэн Америкийн яруу найрагч юм.'),
    style: t('Short lines, slant rhyme, dashes, and striking turns of thought on nature, mortality, and inner life.', 'Богино мөр, ойролцоо холбоц, зураас, байгаль, амьдралын төгсгөл, дотоод ертөнцийн тухай гэнэтийн эргэлт.'),
    works: [t('“Because I could not stop for Death”', '“Би Үхлийг хүлээлгэж чадаагүй учраас”'), t('“Hope” is the thing with feathers', '“Итгэл найдвар” бол өдтэй зүйл'), t('Selected poems', 'Шүлгүүдийн түүвэр')],
    context: t('Her original manuscripts often used distinctive punctuation and capitalization; editions differ in how they present them.', 'Түүний гар бичмэлд өвөрмөц цэг тэмдэг, том үсгийн хэрэглээ бий. Хэвлэлүүдэд тэдгээрийг өөр өөрөөр буулгасан байдаг.'),
    sourceUrl: 'https://www.poetryfoundation.org/poets/emily-dickinson', sourceLabel: 'Poetry Foundation',
  },
  {
    id: 'poe', name: 'Edgar Allan Poe',
    country: t('United States', 'АНУ'), tradition: t('American Romanticism and Gothic literature', 'Америкийн романтизм ба готик уран зохиол'),
    biography: t('Edgar Allan Poe (1809–1849) was an American poet, critic, and short-story writer associated with Gothic fiction and early detective stories.', 'Эдгар Аллан По (1809–1849) нь готик өгүүллэг, детектив зохиолын эхлэлтэй холбогддог Америкийн яруу найрагч, шүүмжлэгч, өгүүллэгийн зохиолч юм.'),
    style: t('Musical sound, tightly controlled form, mystery, and intense psychological atmosphere.', 'Хөг аялгуу, нягт хэлбэр, нууцлаг байдал, сэтгэлзүйн хүчтэй уур амьсгал.'),
    works: [t('“The Raven”', '“Хэрээ”'), t('“Annabel Lee”', '“Аннабел Ли”'), t('“The Tell-Tale Heart”', '“Зүрхний илчлэгч цохилт”')],
    context: t('Poe helped develop the short story and detective fiction in nineteenth-century American letters.', 'По XIX зууны Америкийн уран зохиолд богино өгүүллэг, детектив зохиолын хөгжлийг дэмжсэн.'),
    sourceUrl: 'https://www.britannica.com/biography/Edgar-Allan-Poe', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'rumi', name: 'Jalāl al-Dīn Rūmī',
    country: t('Persia (present-day Afghanistan and Iran)', 'Персийн уламжлал (өнөөгийн Афганистан, Иран)'),
    tradition: t('Persian Sufi poetry', 'Персийн суфийн яруу найраг'),
    biography: t('Rūmī (1207–1273) was a Persian-language poet and Sufi teacher whose works travelled widely across languages and cultures.', 'Руми (1207–1273) нь перс хэлт яруу найрагч, суфийн багш бөгөөд бүтээлүүд нь олон хэл, соёлд өргөн түгжээ.'),
    style: t('Spiritual longing, parable, music, and images of love and transformation.', 'Сүнслэг эрэл, сургаалт өгүүлэмж, хөгжим, хайр ба өөрчлөлтийн дүрслэл.'),
    works: [t('Mas̱navī-ye Maʿnavī', '“Маснави-е Маʿнави”'), t('Dīvān-e Shams', '“Шамсын диван”')],
    context: t('Rūmī wrote in Persian; English versions are translations, and popular sayings attributed to him are often unreliable. This library links to references rather than repeating unsourced quotes.', 'Руми перс хэлээр бичсэн. Англи хувилбарууд орчуулга бөгөөд түүнд хамаатуулдаг түгээмэл үгсийн эх сурвалж найдваргүй байх нь бий. Иймээс энд эх сурвалжгүй эшлэл давтахын оронд лавлах холбоос өгнө.'),
    sourceUrl: 'https://www.britannica.com/biography/Rumi', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'basho', name: 'Matsuo Bashō',
    country: t('Japan', 'Япон'), tradition: t('Japanese haiku', 'Японы хайку'),
    biography: t('Matsuo Bashō (1644–1694) was a Japanese poet who helped establish haiku as a major literary form.', 'Мацуо Башё (1644–1694) нь хайкуг чухал уран зохиолын хэлбэр болгон хөгжүүлэхэд хувь нэмэр оруулсан Японы яруу найрагч юм.'),
    style: t('Brief seasonal images, attentive observation, and a quiet opening for reflection.', 'Улирлын богино дүрслэл, анхааралтай ажиглалт, эргэцүүлэлд нээсэн нам гүм зай.'),
    works: [t('The Narrow Road to the Deep North', '“Алс хойд нутгийн нарийн зам”'), t('Travel journals and haiku', 'Аяллын тэмдэглэл, хайку')],
    context: t('His travel writing connects poetic observation with the landscapes and literary practices of Edo-period Japan.', 'Түүний аяллын зохиол Эдогийн үеийн Японы байгаль, уран зохиолын уламжлалыг яруу ажиглалттай холбодог.'),
    sourceUrl: 'https://www.britannica.com/biography/Matsuo-Basho-Japanese-poet', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'pushkin', name: 'Alexander Pushkin',
    country: t('Russia', 'Орос'), tradition: t('Russian Romanticism', 'Оросын романтизм'),
    biography: t('Alexander Pushkin (1799–1837) is widely regarded as a founding figure of modern Russian literature and a major poet and prose writer.', 'Александр Пушкин (1799–1837) нь орчин үеийн Оросын уран зохиолыг үндэслэгчдийн нэг, нэрт яруу найрагч, үргэлжилсэн үгийн зохиолч гэж өргөнөөр үнэлэгддэг.'),
    style: t('Precise, musical Russian, with a range from lyric poems to narrative verse and prose.', 'Уянгын шүлгээс хүүрнэл шүлэг, үргэлжилсэн үг хүртэлх өргөн хүрээтэй, хөгжмийн хэмнэлтэй хэл найруулга.'),
    works: [t('Eugene Onegin', 'Евгений Онегин'), t('The Bronze Horseman', 'Хүрэл морьтон'), t('Selected lyric poems', 'Уянгын шүлгүүд')],
    context: t('Pushkin shaped Russian literary language in the nineteenth century; translations vary in rhythm and nuance.', 'Пушкин XIX зуунд Оросын уран зохиолын хэлийг төлөвшүүлэхэд нөлөөлсөн. Орчуулгууд хэмнэл, өнгө аясаараа ялгаатай.'),
    sourceUrl: 'https://www.britannica.com/biography/Aleksandr-Sergeyevich-Pushkin', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'goethe', name: 'Johann Wolfgang von Goethe',
    country: t('German lands', 'Германы нутаг дэвсгэр'),
    tradition: t('German literature; Sturm und Drang and Weimar Classicism', 'Германы уран зохиол; “Штурм унд Дранг”, Веймарын сонгодог үе'),
    biography: t('Johann Wolfgang von Goethe (1749–1832) was a German writer whose work includes poetry, drama, fiction, and scientific writing.', 'Иоганн Вольфганг фон Гёте (1749–1832) нь яруу найраг, жүжиг, роман, шинжлэх ухааны бүтээл туурвисан Германы зохиолч юм.'),
    style: t('A wide-ranging voice that moves between emotional intensity, classical form, and close observation.', 'Сэтгэлийн эрчим, сонгодог хэлбэр, нямбай ажиглалтыг хослуулсан өргөн хүрээтэй бүтээл.'),
    works: [t('Faust', 'Фауст'), t('The Sorrows of Young Werther', 'Залуу Вертерийн шаналал'), t('Selected poems', 'Шүлгүүдийн түүвэр')],
    context: t('Goethe lived through major political and intellectual shifts in Europe and became a central figure in German letters.', 'Гёте Европын улс төр, оюун санааны томоохон өөрчлөлтийн үед амьдарч, Германы уран зохиолын гол төлөөлөгч болжээ.'),
    sourceUrl: 'https://www.britannica.com/biography/Johann-Wolfgang-von-Goethe', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'libai', name: 'Li Bai (Li Po)',
    country: t('China', 'Хятад'), tradition: t('Tang dynasty poetry', 'Тан улсын үеийн яруу найраг'),
    biography: t('Li Bai (701–762) was a major Chinese poet of the Tang dynasty, remembered for poems that combine vivid imagination with a sense of freedom.', 'Ли Бай (701–762) нь Тан улсын үеийн Хятадын нэрт яруу найрагч бөгөөд тод төсөөлөл, эрх чөлөөний мэдрэмжийг хослуулсан бүтээлээрээ танигдсан.'),
    style: t('Lyrical movement, striking natural imagery, friendship, wine, and journeys; translations differ substantially.', 'Уянгын хөдөлгөөн, байгалийн тод дүрслэл, нөхөрлөл, дарс, аяллын сэдэвтэй. Орчуулгууд нэлээд ялгаатай.'),
    works: [t('“Quiet Night Thought”', '“Нам гүм шөнийн бодол”'), t('“Drinking Alone by Moonlight”', '“Сарны гэрэлд ганцаар уухуй”')],
    context: t('Tang poetry flourished in a cosmopolitan period of Chinese history; the Chinese originals and later translations have distinct literary forms.', 'Тан улсын үед Хятадын яруу найраг олон соёлтой харилцсан орчинд цэцэглэжээ. Хятад эх болон хожмын орчуулгууд өөр өөр уран зохиолын хэлбэртэй.'),
    sourceUrl: 'https://www.britannica.com/biography/Li-Bai', sourceLabel: 'Encyclopaedia Britannica',
  },
  {
    id: 'hugo', name: 'Victor Hugo',
    country: t('France', 'Франц'), tradition: t('French Romanticism', 'Францын романтизм'),
    biography: t('Victor Hugo (1802–1885) was a French writer and poet whose work spans lyric poetry, drama, novels, and political writing.', 'Виктор Гюго (1802–1885) нь уянгын яруу найраг, жүжиг, роман, улс төрийн бичвэр туурвисан Францын зохиолч юм.'),
    style: t('Expansive imagery, emotional intensity, social conscience, and a dramatic sense of history.', 'Өргөн дүрслэл, сэтгэлийн эрчим, нийгмийн ухамсар, түүхийг жүжигчилсэн өнгөөр харуулдаг.'),
    works: [t('Les Contemplations', '“Бясалгалууд”'), t('Les Misérables', '“Шоовдор хүмүүс”'), t('The Hunchback of Notre-Dame', '“Парисын Дарь Эхийн сүм”')],
    context: t('Hugo became a central French Romantic figure and a public voice during periods of political change in nineteenth-century France.', 'Гюго XIX зууны Францын улс төрийн өөрчлөлтийн үед романтизмын гол төлөөлөгч, нийгмийн дуу хоолой болжээ.'),
    sourceUrl: 'https://www.britannica.com/biography/Victor-Hugo', sourceLabel: 'Encyclopaedia Britannica',
  },
]

export type CuratedQuote = {
  id: string
  text: string
  author: LocalizedText
  originLanguage: LocalizedText
  mongolian: string
  explanation: LocalizedText
  sourceUrl: string
  sourceLabel: string
  rightsNote: LocalizedText
}

export const curatedQuotes: CuratedQuote[] = [
  {
    id: 'shakespeare-stage',
    text: 'All the world’s a stage, and all the men and women merely players.',
    author: t('William Shakespeare · As You Like It, Act II, Scene VII', 'Уильям Шекспир · “Таны хүссэнээр”, II бүлэг, VII үзэгдэл'),
    originLanguage: t('English', 'Англи'),
    mongolian: 'Дэлхий бүхэлдээ тайз, эрэгтэй эмэгтэй хүмүүс түүн дээрх жүжигчид.',
    explanation: t('The speaker compares human life to a play, where people move through different roles and stages.', 'Хүн амьдралынхаа турш өөр өөр дүр, үе шатыг туулдгийг жүжигтэй зүйрлэсэн санаа.'),
    sourceUrl: 'https://www.gutenberg.org/files/1523/1523-h/1523-h.htm', sourceLabel: 'Project Gutenberg · primary text',
    rightsNote: t('Public-domain text; the Mongolian rendering here is a NEXUS translation.', 'Нийтийн өмчийн эх; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
  {
    id: 'shakespeare-hamlet',
    text: 'To be, or not to be, that is the question.',
    author: t('William Shakespeare · Hamlet, Act III, Scene I', 'Уильям Шекспир · “Гамлет”, III бүлэг, I үзэгдэл'),
    originLanguage: t('English', 'Англи'),
    mongolian: 'Орших уу, эс орших уу — энэ л асуулт.',
    explanation: t('Hamlet begins a meditation on existence, suffering, and the difficult choices people face.', 'Гамлет оршихуй, зовлон, хүний өмнө тулгардаг хүнд сонголтын тухай эргэцүүллээ эхлүүлдэг.'),
    sourceUrl: 'https://www.gutenberg.org/files/1524/1524-h/1524-h.htm', sourceLabel: 'Project Gutenberg · primary text',
    rightsNote: t('Public-domain text; the Mongolian rendering here is a NEXUS translation.', 'Нийтийн өмчийн эх; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
  {
    id: 'dickinson-hope',
    text: '“Hope” is the thing with feathers —',
    author: t('Emily Dickinson · Poem 314', 'Эмили Дикинсон · 314-р шүлэг'),
    originLanguage: t('English', 'Англи'),
    mongolian: '“Итгэл найдвар” бол өдтэй зүйл —',
    explanation: t('Dickinson imagines hope as a bird that keeps singing through difficulty without asking for anything in return.', 'Дикинсон итгэл найдварыг бэрхшээлийн дундуур ч дуулсаар, хариу нэхдэггүй шувуугаар төсөөлжээ.'),
    sourceUrl: 'https://www.poetryfoundation.org/poems/42889/hope-is-the-thing-with-feathers-314', sourceLabel: 'Poetry Foundation · poem and rights note',
    rightsNote: t('The cited edition identifies the poem as public domain; the Mongolian rendering here is a NEXUS translation.', 'Эх сурвалжид шүлгийг нийтийн өмч гэж тэмдэглэсэн; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
  {
    id: 'dickens-times',
    text: 'It was the best of times, it was the worst of times.',
    author: t('Charles Dickens · A Tale of Two Cities, Book I, Chapter I', 'Чарльз Диккенс · “Хоёр хотын үлгэр”, I ном, I бүлэг'),
    originLanguage: t('English', 'Англи'),
    mongolian: 'Энэ бол хамгийн сайхан үе байлаа, бас хамгийн муу үе байлаа.',
    explanation: t('Dickens opens with opposing judgments to show how one historical moment can hold hope and hardship at once.', 'Диккенс эсрэгцсэн үнэлгээгээр эхэлж, нэгэн цаг үед найдвар ба бэрхшээл зэрэгцэн оршиж болохыг харуулдаг.'),
    sourceUrl: 'https://www.gutenberg.org/files/98/98-h/98-h.htm', sourceLabel: 'Project Gutenberg · primary text',
    rightsNote: t('Public-domain text; the Mongolian rendering here is a NEXUS translation.', 'Нийтийн өмчийн эх; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
  {
    id: 'melville-ishmael',
    text: 'Call me Ishmael.',
    author: t('Herman Melville · Moby-Dick, Chapter 1', 'Херман Мелвилл · “Моби Дик”, I бүлэг'),
    originLanguage: t('English', 'Англи'),
    mongolian: 'Намайг Ишмаэл гэ.',
    explanation: t('The direct opening invites the reader into the narrator’s voice before the story explains who he is.', 'Зохиол өгүүлэгчийн хэн болохыг тайлбарлахаасаа өмнө шууд хандсанаар уншигчийг түүний дуу хоолойд урьдаг.'),
    sourceUrl: 'https://www.gutenberg.org/files/2701/2701-h/2701-h.htm', sourceLabel: 'Project Gutenberg · primary text',
    rightsNote: t('Public-domain text; the Mongolian rendering here is a NEXUS translation.', 'Нийтийн өмчийн эх; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
  {
    id: 'austen-reading',
    text: 'I declare after all there is no enjoyment like reading!',
    author: t('Jane Austen · Pride and Prejudice, Chapter 11', 'Жэйн Остин · “Бардамнал ба барьцгүй байдал”, XI бүлэг'),
    originLanguage: t('English', 'Англи'),
    mongolian: 'Эцсийн эцэст ном уншихаас илүү таашаал үгүй гэж би хэлнэ!',
    explanation: t('The line praises reading while its speaker’s later behavior adds a playful layer of irony to the declaration.', 'Энэ мөр уншихыг магтдаг ч өгүүлэгчийн дараах үйлдэл нь уг мэдэгдэлд егөөдлийн өнгө нэмж өгдөг.'),
    sourceUrl: 'https://www.gutenberg.org/files/1342/1342-h/1342-h.htm', sourceLabel: 'Project Gutenberg · primary text',
    rightsNote: t('Public-domain text; the Mongolian rendering here is a NEXUS translation.', 'Нийтийн өмчийн эх; Монгол орчуулгыг NEXUS боловсруулав.'),
  },
]

export const localized = (value: LocalizedText, lang: Lang) => value[lang]
