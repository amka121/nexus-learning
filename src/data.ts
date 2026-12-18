export type Lang = 'en' | 'mn'
export type Copy = { en: string; mn: string }
export type Subject = {
  id: string; icon: string; color: string; title: Copy; intro: Copy; topics: Copy[];
  definition: Copy; example: Copy; visual: Copy; question: Copy; options: Copy[]; answer: number
}
export type QuestionFormat = 'multiple-choice' | 'true-false' | 'fill-blank'
export type QuestionDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert'
export type Question = {
  id: string
  question: Copy
  options: Copy[]
  answer: number
  explanation: Copy
  topic: Copy
  difficulty: QuestionDifficulty
  format: QuestionFormat
}

const c = (en: string, mn: string): Copy => ({ en, mn })
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const addArticle = (value: string) => {
  if (/^(a|an|the|[0-9])/i.test(value) || /[\d₂₃]/.test(value)) return value
  const article = /^[aeiou]/i.test(value) ? 'an' : 'a'
  return `${article} ${value.charAt(0).toLowerCase()}${value.slice(1)}`
}
const answerSentence = (question: string, option: string, lang: Lang, topic: Copy): string => {
  if (/[.!?]$/.test(option.trim()) && option.trim().split(/\s+/).length > 4) return option
  if (lang === 'mn') return `“${option}” нь энэ асуултын зөв хариулт юм.`

  const stem = question.replace(/\s+\[[^\]]+\]$/, '').trim().replace(/[?!.]+$/, '')
  const blank = /_{2,}|…|\[\s*\]/.test(stem)
  if (blank) {
    const completed = capitalize(stem.replace(/_{2,}|…|\[\s*\]/, option))
      .replace(/^[^:]+:\s*/, '')
      .replace(/^[“"]|[”"]$/g, '')
    return /[.!?]["”']$/.test(completed) || /[.!?]$/.test(completed) ? completed : `${completed}.`
  }
  let match = stem.match(/^Which word means ["“](.+?)["”]$/i)
  if (match) return `“${option}” means ${match[1]}.`
  match = stem.match(/^Which is a (synonym|antonym) for ["“](.+?)["”]$/i)
  if (match) return `“${option}” is a ${match[1]} for “${match[2]}”.`
  match = stem.match(/^Which word is closest in meaning to ["“](.+?)["”]$/i)
  if (match) return `“${option}” is closest in meaning to “${match[1]}”.`
  match = stem.match(/^What does ["“](.+?)["”] mean$/i)
  if (match) return `“${match[1]}” means ${option}.`
  match = stem.match(/^What does (.+?) (help|allow|enable) (.+?) do$/i)
  if (match) return `${capitalize(match[1])} ${match[2]}s ${match[3]} ${option.charAt(0).toLowerCase()}${option.slice(1)}.`
  match = stem.match(/^What does (.+?) (measure|mean|represent|contain|include|describe|indicate|show|define)$/i)
  if (match) {
    const subject = match[1].replace(/^(a|an|the)\s+/i, '')
    const verb = match[2].replace(/^([a-z]+)$/i, value => `${value}${/s$/.test(value) ? 'es' : 's'}`)
    return `${capitalize(subject)} ${verb} ${option}.`
  }
  match = stem.match(/^Why do (.+?) (.+)$/i)
  if (match) return `${capitalize(match[1])} ${match[2]} to ${option}.`
  match = stem.match(/^Which \w+ do (.+?) (.+)$/i)
  if (match) return `${capitalize(match[1])} ${match[2]} ${option}.`
  match = stem.match(/^Which (?:particle|force|instrument|part|organ|line|word|number|source|state|gas|civilization|invention|energy source) (.+)$/i)
  if (match) {
    const predicate = match[1]
    if (/^is a synonym for/i.test(predicate)) return `“${option}” ${predicate}.`
    if (/^is an antonym for/i.test(predicate)) return `“${option}” ${predicate}.`
    if (/^(has|have|is|are|was|were|contains|measures|divides|built|helped|carries|absorbs|attracts|pulls|produces|uses|represents|means|describes|explains|shows)\b/i.test(predicate)) {
      const target = stem.match(/^Which (\w+)/i)?.[1] || ''
      const noun = /^civilization$/i.test(target)
        ? `The ${option.toLowerCase()} civilization`
        : target === 'word'
          ? `The word “${option}”`
          : target === 'number'
            ? `The number ${option}`
            : /^(line|part|state|source)$/i.test(target)
            ? `The ${capitalize(option)}`
          : addArticle(option)
      return `${capitalize(noun)} ${predicate}.`
    }
  }
  match = stem.match(/^Which is (.+)$/i)
  if (match) return `${capitalize(option)} is ${match[1]}.`
  match = stem.match(/^What is (.+)$/i)
  if (match) {
    const rawSubject = match[1]
    const leadingArticle = rawSubject.match(/^(the|a|an)\s+/i)?.[1]?.toLowerCase()
    const subject = rawSubject.replace(/^(the|a|an)\s+/i, '')
    if (/^[\d(]|^[A-Za-z]\s*[=+\-×÷²³^]/.test(subject)) return `${capitalize(subject)} equals ${option}.`
    const subjectPhrase = leadingArticle === 'a'
      ? `A ${subject}`
      : leadingArticle === 'an'
        ? `An ${subject}`
        : leadingArticle === 'the'
          ? `The ${subject}`
          : capitalize(subject)
    const optionText = /^(understand|skip|choose|publish|buy|copy|start|examine|repeat|finish|hide|forget|make|do)\b/i.test(option)
      ? `to ${option.charAt(0).toLowerCase()}${option.slice(1)}`
      : (leadingArticle ? addArticle(option) : option)
    return `${subjectPhrase} is ${optionText.charAt(0).toLowerCase()}${optionText.slice(1)}.`
  }
  return `The answer to “${stem}?” in ${topic.en} is ${option}.`
}

export const subjects: Subject[] = [
  { id: 'math', icon: '∑', color: 'blue', title: c('Mathematics', 'Математик'), intro: c('Discover the patterns and ideas that help us describe the world—from numbers to shapes and change.', 'Тоон, дүрс, өөрчлөлтөөс эхлээд ертөнцийг дүрслэх хэв маяг, санаануудыг нээцгээе.'), topics: [c('Algebra & equations', 'Алгебр ба тэгшитгэл'), c('Geometry & measurement', 'Геометр ба хэмжилт'), c('Statistics & probability', 'Статистик ба магадлал'), c('Functions & graphs', 'Функц ба график')], definition: c('A variable is a symbol, often x, that represents a number we do not yet know.', 'Хувьсагч гэдэг нь бидний хараахан мэдэхгүй тоог төлөөлөх x зэрэг тэмдэг юм.'), example: c('Solve 2x + 3 = 11: subtract 3 from both sides, then divide by 2. So x = 4.', '2x + 3 = 11-ийг бодъё: хоёр талаас 3-ыг хасаад 2-т хуваана. Тэгэхээр x = 4.'), visual: c('2x + 3 = 11  →  2x = 8  →  x = 4', '2x + 3 = 11  →  2x = 8  →  x = 4'), question: c('What is 25% of 80?', '80-ын 25% хэд вэ?'), options: [c('10', '10'), c('20', '20'), c('25', '25'), c('40', '40')], answer: 1 },
  { id: 'science', icon: '⚛', color: 'purple', title: c('Science', 'Байгалийн ухаан'), intro: c('Ask questions, test ideas, and use evidence to understand life, matter, energy, and our planet.', 'Асуулт тавьж, санаагаа туршин, амьдрал, бодис, энерги, эх дэлхийгээ нотолгоонд тулгуурлан ойлгоорой.'), topics: [c('Biology & ecosystems', 'Биологи ба экосистем'), c('Chemistry & materials', 'Хими ба материал'), c('Physics & energy', 'Физик ба энерги'), c('Scientific investigation', 'Шинжлэх ухааны судалгаа')], definition: c('A hypothesis is a testable, evidence-based prediction about what may happen.', 'Таамаглал гэдэг нь юу болохыг нотолгоонд тулгуурлан урьдчилан хэлсэн, шалгаж болох санаа юм.'), example: c('If a plant receives more light, then it may grow faster. Change light only and measure growth to test the idea.', 'Ургамал илүү их гэрэл авбал хурдан ургаж магадгүй. Зөвхөн гэрлийг өөрчилж, өсөлтийг хэмжин шалгана.'), visual: c('Question → Hypothesis → Test → Evidence → Conclusion', 'Асуулт → Таамаглал → Туршилт → Нотолгоо → Дүгнэлт'), question: c('Which state of matter has a fixed volume but no fixed shape?', 'Бодисын аль төлөв тогтмол эзлэхүүнтэй ч тогтмол хэлбэргүй вэ?'), options: [c('Solid', 'Хатуу'), c('Liquid', 'Шингэн'), c('Gas', 'Хий'), c('Plasma', 'Плазм')], answer: 1 },
  { id: 'english', icon: 'Aa', color: 'pink', title: c('English', 'Англи хэл'), intro: c('Build confident reading, writing, speaking, and listening through language and literature.', 'Хэл, уран зохиолоор дамжуулан унших, бичих, ярих, сонсох чадвараа итгэлтэй хөгжүүлээрэй.'), topics: [c('Grammar & sentence craft', 'Дүрэм ба өгүүлбэр зохиох'), c('Vocabulary & word roots', 'Үгийн сан ба язгуур'), c('Reading comprehension', 'Уншиж ойлгох'), c('Creative writing', 'Бүтээлч бичих')], definition: c('A metaphor describes one thing as another to create a vivid comparison without using “like” or “as.”', 'Зүйрлэл нь “шиг” гэх үггүйгээр нэг зүйлийг нөгөө зүйлээр дүрсэлж, тод харьцуулалт үүсгэдэг.'), example: c('“The classroom was a beehive” suggests it was lively and busy; it is not literally a hive.', '“Анги зөгийн үүр байлаа” гэдэг нь анги үнэхээр үүр байсан гэсэн үг биш, харин хөл хөдөлгөөнтэй байсныг дүрсэлнэ.'), visual: c('Clear idea + precise words + thoughtful revision = strong writing', 'Тод санаа + оновчтой үг + нягт засвар = сайн бичвэр'), question: c('Choose the correct word: “She ___ to school every day.”', 'Зөв үгийг сонгоно уу: “She ___ to school every day.”'), options: [c('go', 'go'), c('goes', 'goes'), c('going', 'going'), c('gone', 'gone')], answer: 1 },
  { id: 'history', icon: '◷', color: 'orange', title: c('History', 'Түүх'), intro: c('Explore how people, ideas, and events shaped societies—and how we know what happened.', 'Хүмүүс, үзэл санаа, үйл явдал нийгмийг хэрхэн өөрчилснийг болон өнгөрснийг яаж мэддэгээ судлаарай.'), topics: [c('Ancient civilizations', 'Эртний иргэншлүүд'), c('Mongolian history', 'Монголын түүх'), c('World-changing events', 'Дэлхийг өөрчилсөн үйл явдал'), c('Sources & perspectives', 'Эх сурвалж ба үзэл бодол')], definition: c('A primary source was created during the time being studied, such as a letter, law, or photograph.', 'Анхдагч эх сурвалж нь судалж буй цаг үед бүтээгдсэн захидал, хууль, гэрэл зураг зэрэг баримт юм.'), example: c('A diary from a historical event shows one person’s perspective. Compare it with other sources before drawing conclusions.', 'Түүхэн үйл явдлын үеийн өдрийн тэмдэглэл нэг хүний үзэл бодлыг харуулна. Дүгнэхээсээ өмнө бусад эх сурвалжтай харьцуул.'), visual: c('Source → Context → Compare perspectives → Evidence-based interpretation', 'Эх сурвалж → Нөхцөл байдал → Үзэл бодол харьцуулах → Нотолгоонд суурилсан тайлбар'), question: c('What is a primary historical source?', 'Түүхийн анхдагч эх сурвалж гэж юу вэ?'), options: [c('A modern textbook summary', 'Орчин үеийн сурах бичгийн хураангуй'), c('A document from the time studied', 'Судалж буй үеийн баримт'), c('A fictional story set in the past', 'Өнгөрсөн үед өрнөх зохиомол өгүүллэг'), c('A recent opinion video', 'Саяхны үзэл бодлын бичлэг')], answer: 1 },
  { id: 'geography', icon: '◎', color: 'green', title: c('Geography', 'Газар зүй'), intro: c('Understand places, people, environments, and the connections that link them across our planet.', 'Манай гараг дахь газар нутаг, хүмүүс, орчин, тэдгээрийг холбодог харилцааг ойлгоорой.'), topics: [c('Maps & coordinates', 'Газрын зураг ба солбицол'), c('Climate & landforms', 'Уур амьсгал ба газрын хэлбэр'), c('People & places', 'Хүн ам ба газар нутаг'), c('Sustainability', 'Тогтвортой хөгжил')], definition: c('Latitude measures how far north or south a place is from the Equator, in degrees.', 'Өргөрөг нь тухайн газар Экватороос хойш эсвэл урагш хэдэн хэм зайтайг хэмждэг.'), example: c('Ulaanbaatar is about 48° north of the Equator. Longitude helps locate it east or west.', 'Улаанбаатар Экватороос хойш ойролцоогоор 48°-т оршдог. Уртраг нь зүүн, баруун байршлыг тогтооход тусалдаг.'), visual: c('Location = latitude (N/S) + longitude (E/W)', 'Байршил = өргөрөг (хойд/өмнөд) + уртраг (зүүн/баруун)'), question: c('Which line divides Earth into Northern and Southern Hemispheres?', 'Дэлхийг хойд ба өмнөд хагаст хуваадаг шугам аль вэ?'), options: [c('Prime Meridian', 'Гринвичийн голдож'), c('Equator', 'Экватор'), c('Tropic of Cancer', 'Мэлхийн зам'), c('Arctic Circle', 'Хойд туйлын тойрог')], answer: 1 },
  { id: 'technology', icon: '⌘', color: 'cyan', title: c('Technology', 'Технологи'), intro: c('See how people design and use tools and systems to solve real problems responsibly.', 'Хүмүүс бодит асуудлыг хариуцлагатай шийдэхийн тулд хэрэгсэл, системийг хэрхэн зохион бүтээж ашигладгийг мэдээрэй.'), topics: [c('Design thinking', 'Дизайн сэтгэлгээ'), c('Digital citizenship', 'Дижитал иргэншил'), c('Engineering systems', 'Инженерийн систем'), c('Privacy & safety', 'Нууцлал ба аюулгүй байдал')], definition: c('An algorithm is a clear sequence of steps for completing a task or solving a problem.', 'Алгоритм гэдэг нь даалгавар гүйцэтгэх эсвэл асуудал шийдэх тодорхой алхмуудын дараалал юм.'), example: c('A recipe is an algorithm: follow its ordered steps to make the same dish reliably.', 'Жор бол алгоритмын жишээ: дараалсан алхмыг дагаснаар хоолыг тогтмол амттай хийж болно.'), visual: c('Need → Imagine → Plan → Create → Test → Improve', 'Хэрэгцээ → Төсөөлөх → Төлөвлөх → Бүтээх → Турших → Сайжруулах'), question: c('What is the best first step in solving a design problem?', 'Дизайны асуудлыг шийдэх хамгийн эхний зөв алхам аль вэ?'), options: [c('Buy the newest tool', 'Хамгийн шинэ хэрэгсэл авах'), c('Understand who needs help and why', 'Хэнд, яагаад тусламж хэрэгтэйг ойлгох'), c('Skip testing', 'Туршилтыг алгасах'), c('Copy the first idea', 'Эхний санааг хуулбарлах')], answer: 1 },
  { id: 'computer-science', icon: '</>', color: 'indigo', title: c('Computer Science', 'Компьютерын шинжлэх ухаан'), intro: c('Think computationally: break problems into steps, spot patterns, and build programs that help people.', 'Асуудлыг алхам болгон задлах, хэв маяг олох, хүмүүст туслах программ бүтээх сэтгэлгээг хөгжүүлээрэй.'), topics: [c('Algorithms & logic', 'Алгоритм ба логик'), c('Programming basics', 'Программчлалын үндэс'), c('Data & networks', 'Өгөгдөл ба сүлжээ'), c('AI & ethics', 'Хиймэл оюун ба ёс зүй')], definition: c('A variable in a program is a named place to store a value that the program can use or update.', 'Программ дахь хувьсагч нь программ ашиглах эсвэл өөрчилж болох утгыг хадгалах нэртэй байр юм.'), example: c('score = score + 1 adds one to the current score. The variable keeps the updated value.', 'score = score + 1 нь одоогийн оноонд нэгийг нэмнэ. Хувьсагч шинэ утгыг хадгална.'), visual: c('Input → Process (algorithm) → Output', 'Оролт → Боловсруулалт (алгоритм) → Гаралт'), question: c('What does a loop help a program do?', 'Давталт программд юу хийхэд тусалдаг вэ?'), options: [c('Repeat steps', 'Алхмуудыг давтах'), c('Delete every value', 'Бүх утгыг устгах'), c('Turn off the computer', 'Компьютер унтраах'), c('Change the screen size', 'Дэлгэцийн хэмжээг өөрчлөх')], answer: 0 },
  { id: 'physics', icon: '↯', color: 'purple', title: c('Physics', 'Физик'), intro: c('Investigate motion, forces, energy, waves, electricity, and the rules that describe matter.', 'Хөдөлгөөн, хүч, энерги, долгион, цахилгаан болон материйн дүрмийг судлаарай.'), topics: [c('Motion', 'Хөдөлгөөн'), c('Forces', 'Хүч'), c('Energy', 'Энерги'), c('Waves & electricity', 'Долгион ба цахилгаан')], definition: c('A force is an interaction that can change an object’s motion.', 'Хүч гэдэг нь биеийн хөдөлгөөнийг өөрчилж болох харилцан үйлчлэл юм.'), example: c('A net force of 10 N accelerates a 2 kg object by 5 m/s².', 'Цэвэр 10 N хүч 2 кг биеийг 5 м/с² хурдатгалд оруулна.'), visual: c('F = ma', 'F = ma'), question: c('A 2 kg object has 10 N acting on it. What is its acceleration?', '2 кг биеид 10 Н хүч үйлчилж байна. Хурдатгал нь хэд вэ?'), options: [c('2 m/s²','2 м/с²'), c('5 m/s²','5 м/с²'), c('10 m/s²','10 м/с²'), c('20 m/s²','20 м/с²')], answer: 1 },
  { id: 'chemistry', icon: '⚗', color: 'cyan', title: c('Chemistry', 'Хими'), intro: c('Explore atoms, elements, compounds, reactions, and the materials around us.', 'Атом, элемент, нэгдэл, урвал болон биднийг хүрээлсэн бодисыг судлаарай.'), topics: [c('Atoms & elements', 'Атом ба элемент'), c('Bonding', 'Холбоо'), c('Chemical reactions', 'Химийн урвал'), c('Solutions', 'Уусмал')], definition: c('A chemical reaction rearranges atoms to form new substances.', 'Химийн урвал нь атомыг дахин байрлуулж шинэ бодис үүсгэдэг.'), example: c('2H₂ + O₂ → 2H₂O shows hydrogen reacting with oxygen to make water.', '2H₂ + O₂ → 2H₂O нь устөрөгч хүчилтөрөгчтэй урвалдэж ус үүсэхийг харуулна.'), visual: c('Reactants → Products', 'Реактант → Бүтээгдэхүүн'), question: c('What is the chemical formula for water?', 'Усны химийн томъёо юу вэ?'), options: [c('H₂O','H₂O'), c('CO₂','CO₂'), c('NaCl','NaCl'), c('O₂','O₂')], answer: 0 },
  { id: 'biology', icon: '◉', color: 'green', title: c('Biology', 'Биологи'), intro: c('Discover cells, organisms, genetics, evolution, and living ecosystems.', 'Эс, организм, удамшил, хувьсал, амьд экосистемийг нээнэ үү.'), topics: [c('Cells', 'Эс'), c('Genetics', 'Генетик'), c('Human biology', 'Хүний биологи'), c('Ecology', 'Экологи')], definition: c('A cell is the basic structural and functional unit of living organisms.', 'Эс бол амьд организмын бүтэц, үйл ажиллагааны үндсэн нэгж юм.'), example: c('Plant and animal cells both have nuclei and membranes.', 'Ургамал, амьтны эс хоёулаа цөм, мембрантай.'), visual: c('Cell → Tissue → Organ → System', 'Эс → Эд → Эрхтэн → Систем'), question: c('Which organelle carries out photosynthesis in plant cells?', 'Ургамлын аль органоид фотосинтез хийх вэ?'), options: [c('Nucleus','Бөөм'), c('Mitochondrion','Митохондри'), c('Chloroplast','Хлоропласт'), c('Vacuole','Вакуоль')], answer: 2 },
  { id: 'vocabulary', icon: 'V', color: 'pink', title: c('Vocabulary', 'Үгийн сан'), intro: c('Build accurate word knowledge through meaning, context, synonyms, antonyms, and usage.', 'Утга, нөхцөл, ижил-сөрөг утга, хэрэглээгээр үгийн сангаа хөгжүүлээрэй.'), topics: [c('Word meaning', 'Үгийн утга'), c('Synonyms', 'Ижил утгатай үг'), c('Antonyms', 'Сөрөг утгатай үг'), c('Academic & IELTS', 'Академик ба IELTS')], definition: c('Context is the surrounding language that helps explain a word’s meaning.', 'Контекст гэдэг нь үгийн утгыг ойлгуулах хүрээлэн буй хэллэг юм.'), example: c('In “The path was steep,” context suggests steep means difficult to climb.', '“Зам эгц байсан” хэлийг нягтлан “эгц” нь дээшлэхэд хэцүү гэсэн утгыг ойлгож болно.'), visual: c('Word + context + example + meaning', 'Үг + контекст + жишээ + утга'), question: c('Which word means “very important”?', '“Маш чухал” гэсэн утгатай үг аль вэ?'), options: [c('Trivial','Жижиг'), c('Essential','Зайлшгүй'), c('Casual','Энгийн'), c('Distant','Алс')], answer: 1 },
]

let generatedQuestionId = 0
const q = (
  question: string,
  mn: string,
  options: string[],
  optsMn: string[],
  answer: number,
  explanation: string,
  expMn: string,
  topic: [string, string] = ['General practice', 'Ерөнхий дадлага'],
  difficulty: QuestionDifficulty = 'beginner',
  format: QuestionFormat = 'multiple-choice',
): Question => ({
  id: `question-${++generatedQuestionId}`,
  question: c(question, mn),
  options: options.map((value, index) => {
    const questionTopic = c(topic[0], topic[1])
    return c(
      answerSentence(question, value, 'en', questionTopic),
      answerSentence(mn, optsMn[index], 'mn', questionTopic),
    )
  }),
  answer,
  explanation: c(explanation, expMn),
  topic: c(topic[0], topic[1]),
  difficulty,
  format,
})

const quizBank: Record<string, Question[]> = {
  math: [
    q('What is 25% of 80?', '80-ын 25% хэд вэ?', ['10','20','25','40'], ['10','20','25','40'],1,'25% is one quarter; 80 ÷ 4 = 20.','25% нь дөрөвний нэг тул 80 ÷ 4 = 20.'),
    q('Solve: 3x = 21.', 'Бод: 3x = 21.', ['6','7','18','24'], ['6','7','18','24'],1,'Divide both sides by 3: x = 7.','Хоёр талыг 3-т хуваавал x = 7.'),
    q('What is the area of a 6 by 4 rectangle?', '6 ба 4 хэмжээтэй тэгш өнцөгтийн талбай хэд вэ?', ['10','20','24','48'], ['10','20','24','48'],2,'Area = length × width = 6 × 4 = 24 square units.','Талбай = урт × өргөн = 6 × 4 = 24 нэгж.кв.'),
    q('Which is a prime number?', 'Аль нь анхны тоо вэ?', ['21','27','29','33'], ['21','27','29','33'],2,'29 has no positive factors other than 1 and 29.','29 нь 1 ба 29-өөс өөр эерэг хуваагчгүй.'),
    q('What is 2⁴?', '2⁴ хэд вэ?', ['8','12','16','24'], ['8','12','16','24'],2,'2⁴ means 2 × 2 × 2 × 2 = 16.','2⁴ гэдэг нь 2 × 2 × 2 × 2 = 16 гэсэн үг.'),
    q('What is the mean of 2, 4, and 9?', '2, 4, 9 тоонуудын дундаж хэд вэ?', ['4','5','6','15'], ['4','5','6','15'],1,'Add the values and divide by 3: 15 ÷ 3 = 5.','Тоонуудын нийлбэрийг 3-т хуваана: 15 ÷ 3 = 5.'),
    q('A triangle has angles 60° and 70°. What is the third angle?', 'Гурвалжны хоёр өнцөг 60° ба 70°. Гурав дахь өнцөг хэд вэ?', ['40°','50°','60°','70°'], ['40°','50°','60°','70°'],1,'Triangle angles total 180°; 180 − 60 − 70 = 50°.','Гурвалжны өнцгүүдийн нийлбэр 180° тул 180 − 60 − 70 = 50°.'),
    q('Simplify the ratio 12:8.', '12:8 харьцааг хураа.', ['2:1','3:2','4:3','6:4'], ['2:1','3:2','4:3','6:4'],1,'Divide both parts by their greatest common factor, 4.','Хоёр тоог хамгийн их ерөнхий хуваагч 4-т хуваана.'),
    q('What is the probability of heads on a fair coin?', 'Шударга зоос шидэхэд сүлд буух магадлал хэд вэ?', ['0','1/4','1/2','1'], ['0','1/4','1/2','1'],2,'There are two equally likely outcomes, so the probability is 1/2.','Хоёр үр дүн ижил магадлалтай тул 1/2 байна.'),
    q('What is the perimeter of a square with side 5 cm?', 'Тал нь 5 см квадратын периметр хэд вэ?', ['10 cm','20 cm','25 cm','30 cm'], ['10 см','20 см','25 см','30 см'],1,'A square has four equal sides: 4 × 5 = 20 cm.','Квадрат дөрвөн тэнцүү талтай: 4 × 5 = 20 см.'),
  ],
  science: [
    q('Which state has fixed volume but no fixed shape?', 'Тогтмол эзлэхүүнтэй ч хэлбэргүй төлөв аль вэ?', ['Solid','Liquid','Gas','Vacuum'], ['Хатуу','Шингэн','Хий','Вакуум'],1,'A liquid keeps its volume but takes the shape of its container.','Шингэн эзлэхүүнээ хадгалж, савныхаа хэлбэрийг авдаг.'),
    q('Which gas do plants absorb for photosynthesis?', 'Ургамал фотосинтезэд ямар хий шингээдэг вэ?', ['Oxygen','Carbon dioxide','Nitrogen','Hydrogen'], ['Хүчилтөрөгч','Нүүрсхүчлийн хий','Азот','Устөрөгч'],1,'Plants use carbon dioxide, water, and light to make sugars.','Ургамал нүүрсхүчлийн хий, ус, гэрлийг ашиглан сахар үүсгэдэг.'),
    q('What force pulls objects toward Earth?', 'Юмсыг Дэлхий рүү татдаг хүч аль вэ?', ['Friction','Gravity','Magnetism','Buoyancy'], ['Үрэлт','Таталцал','Соронзон хүч','Хөвөх хүч'],1,'Gravity attracts objects with mass toward one another.','Таталцал нь масстай биетүүдийг бие бие рүү нь татдаг.'),
    q('Which part of a cell contains most genetic information?', 'Эсийн аль хэсэгт удамшлын мэдээллийн ихэнх нь байдаг вэ?', ['Nucleus','Cell wall','Ribosome','Membrane'], ['Бөөм','Эсийн хана','Рибосом','Мембран'],0,'In most cells, DNA is primarily stored in the nucleus.','Ихэнх эсэд ДНХ голчлон бөөмд хадгалагддаг.'),
    q('At sea level, water boils at approximately…', 'Далайн түвшинд ус ойролцоогоор хэдэн хэмд буцлах вэ?', ['0°C','50°C','100°C','150°C'], ['0°C','50°C','100°C','150°C'],2,'At standard atmospheric pressure, water boils at 100°C.','Хэвийн атмосферийн даралтад ус 100°C-д буцална.'),
    q('Which is a renewable energy source?', 'Аль нь сэргээгдэх эрчим хүчний эх үүсвэр вэ?', ['Coal','Oil','Wind','Natural gas'], ['Нүүрс','Газрын тос','Салхи','Байгалийн хий'],2,'Wind is naturally replenished and does not run out with use.','Салхи байгалийн жамаар нөхөгдөж, ашиглахад дуусдаггүй.'),
    q('What is the basic unit of life?', 'Амьдралын үндсэн нэгж юу вэ?', ['Atom','Cell','Organ','Tissue'], ['Атом','Эс','Эрхтэн','Эд'],1,'All living organisms are made of one or more cells.','Бүх амьд организм нэг буюу олон эсээс тогтдог.'),
    q('Which particle has a negative electric charge?', 'Аль бөөм сөрөг цахилгаан цэнэгтэй вэ?', ['Proton','Neutron','Electron','Nucleus'], ['Протон','Нейтрон','Электрон','Цөм'],2,'Electrons carry negative charge; protons are positive.','Электрон сөрөг, протон эерэг цэнэгтэй.'),
    q('What is the closest star to Earth?', 'Дэлхийд хамгийн ойр од аль вэ?', ['Sirius','The Sun','Polaris','Proxima Centauri'], ['Сириус','Нар','Алтан гадас','Проксима Центавр'],1,'The Sun is our nearest star, about 150 million km away.','Нар бол бидэнд хамгийн ойр, ойролцоогоор 150 сая км зайтай од юм.'),
    q('What do decomposers do in an ecosystem?', 'Экосистемд задлагчид ямар үүрэгтэй вэ?', ['Make sunlight','Recycle nutrients','Stop all growth','Create rocks'], ['Нарны гэрэл үүсгэх','Шим бодисыг эргэлтэд оруулах','Бүх өсөлтийг зогсоох','Чулуу үүсгэх'],1,'Decomposers break down dead matter and return nutrients to ecosystems.','Задлагчид үхсэн биетийг задалж, шим бодисыг экосистемд буцаадаг.'),
  ],
  english: [
    q('Choose the correct form: “She ___ to school every day.”','Зөв хэлбэрийг сонго: “She ___ to school every day.”',['go','goes','going','gone'],['go','goes','going','gone'],1,'With he, she, or it in the present simple, add -s to most verbs.','Одоо цагт he, she, it-ийн дараах ихэнх үйл үгэнд -s нэмдэг.'),
    q('Which word is closest in meaning to “curious”?','“Curious” гэдэг үгтэй ойролцоо утгатай нь аль вэ?',['Eager to know','Very tired','Quite angry','Not ready'],['Мэдэхийг хүссэн','Их ядарсан','Нэлээд ууртай','Бэлэн биш'],0,'A curious person is interested and wants to learn more.','Сониуч хүн аливааг сонирхож, илүү ихийг мэдэхийг хүсдэг.'),
    q('What is a metaphor?','Зүйрлэл гэж юу вэ?',['A direct comparison without “like” or “as”','A repeated sound','A question with no answer','A list of events'],['“шиг” гэхгүй шууд дүрслэн харьцуулах','Давтагдсан авиа','Хариултгүй асуулт','Үйл явдлын жагсаалт'],0,'A metaphor describes one thing as another for effect.','Зүйрлэл нь нэг зүйлийг нөгөө зүйлээр дүрслэн илэрхийлдэг.'),
    q('Choose the correct past tense of “write.”','“Write” үйл үгийн өнгөрсөн цагийг сонгоно уу.',['Writed','Written','Wrote','Writing'],['Writed','Written','Wrote','Writing'],2,'“Wrote” is the simple past; “written” is the past participle.','“Wrote” нь энгийн өнгөрсөн цаг, “written” нь өнгөрсөн төгс цагийн хэлбэр.'),
    q('Which sentence uses “their” correctly?','“Their”-ийг зөв хэрэглэсэн өгүүлбэрийг сонгоно уу.',['Their going home.','The students packed their books.','Put it over their.','Their is sunny.'],['Their going home.','The students packed their books.','Put it over their.','Their is sunny.'],1,'“Their” shows possession: the books belong to the students.','“Their” нь эзэмшлийг заана: номнууд сурагчдынх.'),
    q('What is the main idea of a passage?','Эх бичвэрийн гол санаа гэж юу вэ?',['Its central point','The last word','Every small detail','The author’s name'],['Төв санаа','Сүүлийн үг','Жижиг дэлгэрэнгүй бүр','Зохиогчийн нэр'],0,'The main idea is the central message supported by details.','Гол санаа нь дэлгэрэнгүй баримтуудаар дэмжигдсэн төв агуулга юм.'),
    q('Which word is an adjective?','Аль нь тэмдэг нэр вэ?',['Quickly','Bright','Think','Under'],['Quickly','Bright','Think','Under'],1,'“Bright” describes a noun, so it is an adjective.','“Bright” нь нэр үгийг тодорхойлдог тул тэмдэг нэр.'),
    q('Choose the correct plural of “child.”','“Child” үгийн олон тоог сонгоно уу.',['Childs','Childes','Children','Childrens'],['Childs','Childes','Children','Childrens'],2,'“Children” is the irregular plural form of “child.”','“Children” нь “child” үгийн дүрмийн бус олон тоо.'),
    q('What does a conclusion usually do in an essay?','Эсээний дүгнэлт ихэвчлэн ямар үүрэгтэй вэ?',['Introduces a new unrelated topic','Summarizes and closes the main argument','Lists only sources','Repeats the title only'],['Хамааралгүй сэдэв эхлүүлэх','Гол санааг нэгтгэж төгсгөх','Зөвхөн эх сурвалж жагсаах','Зөвхөн гарчиг давтах'],1,'A conclusion brings the argument together and leaves a final impression.','Дүгнэлт нь гол санааг нэгтгэн, эцсийн сэтгэгдэл үлдээнэ.'),
    q('Which is a synonym for “begin”?','“Begin” үгийн ижил утга аль вэ?',['Finish','Start','Hide','Forget'],['Төгсгөх','Эхлэх','Нуух','Мартах'],1,'“Start” and “begin” both mean to commence.','“Start” ба “begin” нь эхлүүлэх гэсэн ижил утгатай.'),
  ],
  history: [
    q('What is a primary historical source?','Түүхийн анхдагч эх сурвалж аль вэ?',['A textbook written today','A document created during the time studied','A modern film review','A fictional legend'],['Өнөөдөр бичсэн сурах бичиг','Судалж буй үеийн баримт','Орчин үеийн кино шүүмж','Зохиомол домог'],1,'A primary source comes directly from the time or people being studied.','Анхдагч эх сурвалж нь судалж буй үе эсвэл хүмүүсээс шууд үлдсэн баримт юм.'),
    q('Which civilization built the pyramids at Giza?','Гизагийн пирамидыг аль иргэншил байгуулсан бэ?',['Ancient Egyptian','Maya','Roman','Persian'],['Эртний Египет','Маяа','Ром','Перс'],0,'The pyramids at Giza were built in ancient Egypt.','Гизагийн пирамидыг эртний Египетэд байгуулсан.'),
    q('What was the Silk Road?','Торгоны зам гэж юу байсан бэ?',['A single modern highway','A network of trade routes','A river in Egypt','A type of ship'],['Орчин үеийн нэг авто зам','Худалдааны замын сүлжээ','Египетийн гол','Усан онгоцны төрөл'],1,'The Silk Road connected trade and cultural exchange across regions.','Торгоны зам нь олон бүс нутгийн худалдаа, соёлын солилцоог холбосон.'),
    q('Who was the first person to walk on the Moon?','Саран дээр анх алхсан хүн хэн бэ?',['Yuri Gagarin','Neil Armstrong','Buzz Aldrin','John Glenn'],['Юрий Гагарин','Нил Армстронг','Базз Олдрин','Жон Гленн'],1,'Neil Armstrong stepped onto the Moon in 1969.','Нил Армстронг 1969 онд Саран дээр алхсан.'),
    q('The Mongol Empire expanded rapidly under which leader?','Монголын эзэнт гүрэн аль удирдагчийн үед эрчимтэй тэлсэн бэ?',['Kublai Khan','Genghis Khan','Ogedei Khan','Tamerlane'],['Хубилай хаан','Чингис хаан','Өгэдэй хаан','Төмөр'],1,'Genghis Khan united Mongol tribes and began major expansion.','Чингис хаан Монгол аймгуудыг нэгтгэж, их тэлэлтийг эхлүүлсэн.'),
    q('Why do historians compare multiple sources?','Түүхчид яагаад олон эх сурвалжийг харьцуулдаг вэ?',['To check perspectives and evidence','To make every account identical','To avoid asking questions','To remove all context'],['Үзэл бодол, баримтыг шалгахын тулд','Бүх тэмдэглэлийг ижил болгохын тулд','Асуулт асуухгүй байхын тулд','Бүх нөхцөл байдлыг арилгахын тулд'],0,'Sources can be incomplete or biased; comparison helps build a fuller account.','Эх сурвалж дутуу эсвэл өрөөсгөл байж болох тул харьцуулалт илүү бүрэн дүр зураг гаргана.'),
    q('What invention helped spread books in Europe in the 1400s?','1400-аад онд Европт ном түгээхэд ямар нээлт тусалсан бэ?',['Printing press','Steam engine','Telephone','Radio'],['Хэвлэх машин','Уурын хөдөлгүүр','Утас','Радио'],0,'Movable-type printing made books faster and cheaper to produce.','Хөдөлгөөнт үсгийн хэвлэл номыг хурдан, хямд үйлдвэрлэх боломж олгосон.'),
    q('What does “chronology” mean?','“Он дараалал” гэж юу гэсэн үг вэ?',['Events arranged by time','A map of rivers','A list of opinions','A type of monument'],['Үйл явдлыг цаг хугацаагаар эрэмбэлэх','Голын зураг','Үзэл бодлын жагсаалт','Хөшөөний төрөл'],0,'Chronology places events in the order they happened.','Он дараалал нь үйл явдлыг болсон цагийнх нь дарааллаар байрлуулна.'),
    q('Which is an example of a secondary source?','Хоёрдогч эх сурвалжийн жишээ аль вэ?',['A soldier’s letter from 1915','A historian’s later analysis of letters','An original treaty','A photograph taken at an event'],['1915 оны цэргийн захидал','Захидлуудад хийсэн түүхчийн хожмын дүн шинжилгээ','Эх гэрээ','Үйл явдлын үеийн гэрэл зураг'],1,'A secondary source interprets or analyzes evidence after the event.','Хоёрдогч эх сурвалж нь үйл явдлын дараа баримтыг тайлбарлаж, шинжилдэг.'),
    q('What is one reason civilizations developed near rivers?','Иргэншлүүд гол мөрний дэргэд хөгжсөн нэг шалтгаан юу вэ?',['Reliable water and fertile land','No need for transport','Rivers prevent farming','They have no seasonal changes'],['Ус, үржил шимтэй газар','Тээвэр хэрэггүй болох','Гол газар тариаланг хориглодог','Улирал өөрчлөгддөггүй'],0,'Rivers provided water, fertile soil, food, and routes for travel.','Гол мөрөн ус, үржил шимтэй хөрс, хүнс, зорчих зам өгдөг байв.'),
  ],
  geography: [
    q('Which line divides Earth into Northern and Southern Hemispheres?','Дэлхийг хойд ба өмнөд хагаст хуваадаг шугам аль вэ?',['Prime Meridian','Equator','Tropic of Cancer','Arctic Circle'],['Гринвичийн голдож','Экватор','Мэлхийн зам','Хойд туйлын тойрог'],1,'The Equator is at 0° latitude and separates the hemispheres.','Экватор 0° өргөрөгт оршиж, хагас бөмбөрцгүүдийг заагладаг.'),
    q('What does longitude measure?','Уртраг юуг хэмждэг вэ?',['Distance east or west of the Prime Meridian','Height above sea level','Distance from the Equator','Temperature'],['Гринвичийн голдожоос зүүн эсвэл баруун зай','Далайн түвшнээс өндөр','Экватороос зай','Температур'],0,'Longitude measures angular position east or west of 0° longitude.','Уртраг нь 0° уртрагаас зүүн эсвэл баруун байрлалыг хэмждэг.'),
    q('Which is the largest ocean?','Хамгийн том далай аль вэ?',['Atlantic','Indian','Arctic','Pacific'],['Атлантын','Энэтхэгийн','Хойд мөсөн','Номхон'],3,'The Pacific Ocean is Earth’s largest ocean.','Номхон далай бол Дэлхийн хамгийн том далай.'),
    q('What is weather?','Цаг агаар гэж юу вэ?',['Long-term pattern over decades','Short-term atmospheric conditions','A type of rock','Movement of continents'],['Олон арван жилийн урт хугацааны хэв маяг','Агаар мандлын богино хугацааны төлөв','Чулууны төрөл','Тивүүдийн хөдөлгөөн'],1,'Weather describes atmospheric conditions over a short period.','Цаг агаар нь агаар мандлын богино хугацааны төлөвийг хэлнэ.'),
    q('Which map feature explains symbols?','Газрын зургийн тэмдгийг тайлбарладаг хэсэг аль вэ?',['Legend or key','Scale bar','Title only','Compass needle'],['Тэмдгийн тайлбар','Масштабын шугам','Зөвхөн гарчиг','Луужингийн зүү'],0,'A legend explains what map symbols and colors represent.','Тэмдгийн тайлбар нь газрын зургийн тэмдэг, өнгөний утгыг тайлбарладаг.'),
    q('What is an ecosystem?','Экосистем гэж юу вэ?',['Living things and their environment interacting','Only animals in a zoo','A weather map','A single mountain'],['Амьд биет ба орчны харилцан үйлчлэл','Амьтны хүрээлэнгийн амьтад','Цаг агаарын зураг','Нэг уул'],0,'An ecosystem includes organisms and the nonliving environment they interact with.','Экосистемд амьд биет болон харилцан үйлчилдэг амьгүй орчин багтана.'),
    q('Which is a landform created by moving glaciers?','Мөсөн голын хөдөлгөөнөөр үүсэж болох газрын хэлбэр аль вэ?',['U-shaped valley','Coral reef','Sand dune only','Volcanic island'],['U хэлбэрийн хөндий','Шүрэн арал','Зөвхөн элсэн манхан','Галт уулын арал'],0,'Glaciers can carve broad U-shaped valleys into rock.','Мөсөн гол чулуулгийг элээж өргөн U хэлбэрийн хөндий үүсгэдэг.'),
    q('What is a renewable natural resource?','Сэргээгдэх байгалийн нөөц аль вэ?',['Sunlight','Coal','Petroleum','Natural gas'],['Нарны гэрэл','Нүүрс','Газрын тос','Байгалийн хий'],0,'Sunlight is continually replenished and can be used as energy.','Нарны гэрэл тасралтгүй нөхөгдөж, эрчим хүч болгон ашиглаж болно.'),
    q('Which continent is the Sahara Desert in?','Сахарын цөл аль тивд байдаг вэ?',['Asia','Africa','South America','Europe'],['Ази','Африк','Өмнөд Америк','Европ'],1,'The Sahara stretches across northern Africa.','Сахарын цөл Африкийн хойд хэсгээр үргэлжилдэг.'),
    q('What can a scale bar on a map help you find?','Газрын зургийн масштабын шугам юуг олоход туслах вэ?',['Real-world distance','Population age','Rainfall history','Language families'],['Бодит зай','Хүн амын нас','Хур тунадасны түүх','Хэлний бүлэг'],0,'A scale bar relates map distance to real distance.','Масштабын шугам газрын зургийн зайг бодит зайтай харьцуулдаг.'),
  ],
  technology: [
    q('What is a good first step in a design process?','Дизайны үйл явцын эхний зөв алхам аль вэ?',['Understand the user’s need','Skip research','Choose a color','Publish immediately'],['Хэрэглэгчийн хэрэгцээг ойлгох','Судалгааг алгасах','Өнгө сонгох','Шууд нийтлэх'],0,'Understanding the need helps you solve the right problem.','Хэрэгцээг ойлгох нь зөв асуудлыг шийдэхэд тусална.'),
    q('What does strong password practice include?','Найдвартай нууц үгийн зөв дадалд юу багтах вэ?',['Reuse one password everywhere','Use a long, unique passphrase','Share it with friends','Use your birthday'],['Бүх газар ижил нууц үг хэрэглэх','Урт, давтагдашгүй үг хэллэг ашиглах','Найзуудтай хуваалцах','Төрсөн өдрөө ашиглах'],1,'A long unique password limits damage if another account is exposed.','Урт, давтагдашгүй нууц үг бусад бүртгэл алдагдсан ч эрсдэлийг бууруулна.'),
    q('What does “prototype” mean in design?','Дизайнд “эх загвар” гэж юу вэ?',['An early model to test an idea','A final law','A computer virus','A user password'],['Санааг турших эхний загвар','Эцсийн хууль','Компьютерын вирус','Хэрэглэгчийн нууц үг'],0,'A prototype lets a team test and improve an idea early.','Эх загвар нь санааг эрт туршиж, сайжруулах боломж өгдөг.'),
    q('What is phishing?','Фишинг гэж юу вэ?',['A deceptive attempt to steal information','A safe backup method','A kind of keyboard','A coding language'],['Мэдээлэл хулгайлах хуурмаг оролдлого','Аюулгүй нөөцлөлт','Гарны төрөл','Программчлалын хэл'],0,'Phishing messages impersonate trusted sources to trick people.','Фишинг нь итгэмжлэгдсэн эх сурвалж мэт дүр эсгэн хүмүүсийг хуурдаг.'),
    q('Why should you check a source before sharing a claim?','Мэдээлэл түгээхээсээ өмнө эх сурвалжийг яагаад шалгах хэрэгтэй вэ?',['To reduce misinformation','To make it go viral','To remove context','To avoid evidence'],['Худал мэдээллийг багасгахын тулд','Олон хүнд түгээхийн тулд','Нөхцөл байдлыг арилгахын тулд','Нотолгооноос зайлсхийх'],0,'Checking date, author, and evidence helps assess reliability.','Огноо, зохиогч, нотолгоог шалгах нь найдвартай эсэхийг үнэлэхэд тусална.'),
    q('What is an example of renewable energy technology?','Сэргээгдэх эрчим хүчний технологийн жишээ аль вэ?',['Solar panel','Coal furnace','Oil drill','Diesel generator'],['Нарны хавтан','Нүүрсний зуух','Газрын тосны өрөм','Дизель генератор'],0,'Solar panels convert sunlight into electricity.','Нарны хавтан нарны гэрлийг цахилгаан болгон хувиргадаг.'),
    q('What is accessibility in digital design?','Дижитал дизайны хүртээмж гэж юу вэ?',['Making products usable by people with different needs','Adding more animation','Using tiny text','Removing keyboard support'],['Янз бүрийн хэрэгцээтэй хүмүүст ашиглах боломж бүрдүүлэх','Илүү олон хөдөлгөөнт дүрс нэмэх','Жижиг үсэг хэрэглэх','Гарын удирдлагыг хасах'],0,'Accessible design supports people with different abilities and ways of interacting.','Хүртээмжтэй дизайн нь өөр өөр чадвар, харилцах арга барилтай хүмүүст тусалдаг.'),
    q('What does a sensor do?','Мэдрэгч ямар үүрэгтэй вэ?',['Detects a change in its environment','Writes an essay','Stores a password only','Prints a book'],['Орчны өөрчлөлтийг илрүүлэх','Эсээ бичих','Зөвхөн нууц үг хадгалах','Ном хэвлэх'],0,'Sensors detect inputs such as light, temperature, or movement.','Мэдрэгч гэрэл, температур, хөдөлгөөн зэрэг оролтыг илрүүлдэг.'),
    q('What does “digital footprint” describe?','“Дижитал мөр” гэж юуг хэлэх вэ?',['Traces of online activity','A computer’s shoe size','A type of monitor','A paper map'],['Интернэт дэх үйл ажиллагааны ул мөр','Компьютерын гутлын хэмжээ','Дэлгэцийн төрөл','Цаасан газрын зураг'],0,'Posts, searches, and interactions can leave a digital footprint.','Нийтлэл, хайлт, харилцаа нь дижитал мөр үлдээж болно.'),
    q('Why test a product with users?','Бүтээгдэхүүнийг хэрэглэгчдээр яагаад туршдаг вэ?',['To find issues and improve usability','To avoid learning','To guarantee perfection instantly','To remove all features'],['Асуудал олж, ашиглахад хялбар болгохын тулд','Суралцахаас зайлсхийх','Шууд төгс болгох','Бүх боломжийг хасах'],0,'User testing reveals where real people get stuck or need support.','Хэрэглэгчийн туршилтаар хүмүүс хаана гацаж, тусламж хэрэгтэйг илрүүлдэг.'),
  ],
  'computer-science': [
    q('What does a loop help a program do?','Давталт программд юу хийхэд туслах вэ?',['Repeat steps','Erase the screen','Create a monitor','Change the keyboard'],['Алхмуудыг давтах','Дэлгэц арилгах','Дэлгэц бүтээх','Гар өөрчлөх'],0,'A loop repeats instructions while a condition is met or for a set number of times.','Давталт нь нөхцөл биелэх эсвэл тогтсон удаа хүртэл зааврыг давтдаг.'),
    q('What is an algorithm?','Алгоритм гэж юу вэ?',['A clear sequence of steps','A computer brand','A screen color','A type of battery'],['Тодорхой алхмуудын дараалал','Компьютерын брэнд','Дэлгэцийн өнгө','Зайны төрөл'],0,'Algorithms describe steps to solve a problem or complete a task.','Алгоритм нь асуудал шийдэх эсвэл даалгавар гүйцэтгэх алхмыг тодорхойлдог.'),
    q('Which is a valid reason to use a variable?','Хувьсагч ашиглах зөв шалтгаан аль вэ?',['Store a value that may change','Decorate a screen only','Replace all instructions','Turn off the network'],['Өөрчлөгдөж болох утга хадгалах','Зөвхөн дэлгэц чимэх','Бүх зааврыг орлуулах','Сүлжээ унтраах'],0,'Variables give values names so programs can reuse or update them.','Хувьсагч утгад нэр өгч программ дахин ашиглах, өөрчлөх боломж олгодог.'),
    q('What is debugging?','Алдаа засах гэж юу вэ?',['Finding and fixing program errors','Deleting every file','Drawing a logo','Connecting a printer'],['Программын алдааг олох, засах','Бүх файл устгах','Лого зурах','Принтер холбох'],0,'Debugging means locating and correcting errors in a program.','Алдаа засах нь программын алдааг олж засах үйл явц юм.'),
    q('What does binary use to represent data?','Хоёртын тоолол өгөгдлийг юугаар дүрсэлдэг вэ?',['0 and 1','1 and 2','A to Z only','Colors only'],['0 ба 1','1 ба 2','Зөвхөн A-Z','Зөвхөн өнгө'],0,'Binary is a base-2 system using the digits 0 and 1.','Хоёртын тоолол нь 0 ба 1 цифртэй суурь 2 систем юм.'),
    q('What is a conditional in programming?','Программчлалын нөхцөл гэж юу вэ?',['An instruction that makes a choice based on a test','A kind of screen','A saved image','A keyboard key'],['Шалгалтын үр дүнд үндэслэн сонголт хийх заавар','Дэлгэцийн төрөл','Хадгалсан зураг','Гарын товч'],0,'Conditionals let a program choose different actions depending on a condition.','Нөхцөл нь тодорхой нөхцөлөөс хамааран өөр үйлдэл сонгох боломж олгодог.'),
    q('What is data privacy about?','Өгөгдлийн нууцлал юуг хамгаалдаг вэ?',['How personal information is collected and used','How fast a screen refreshes','The color of a cable','The size of a keyboard'],['Хувийн мэдээллийг хэрхэн цуглуулж, ашиглах','Дэлгэцийн сэргэлтийн хурд','Кабелийн өнгө','Гарын хэмжээ'],0,'Data privacy concerns control and responsible use of personal information.','Өгөгдлийн нууцлал нь хувийн мэдээллийг хянах, хариуцлагатай ашиглахтай холбоотой.'),
    q('Which step usually comes first in computational thinking?','Тооцоолон бодох сэтгэлгээний эхний алхам аль вэ?',['Break a problem into smaller parts','Write random code','Ignore the goal','Remove all information'],['Асуудлыг жижиг хэсгүүдэд хуваах','Санамсаргүй код бичих','Зорилгыг үл тоох','Бүх мэдээлэл устгах'],0,'Decomposition makes a complex problem easier to understand and solve.','Задлан хуваах нь төвөгтэй асуудлыг ойлгож шийдэхэд хялбар болгодог.'),
    q('What is artificial intelligence (AI)?','Хиймэл оюун ухаан гэж юу вэ?',['Computer systems performing tasks associated with human intelligence','A type of battery','A faster keyboard','A file format'],['Хүний оюун ухаантай холбоотой даалгавар гүйцэтгэх компьютерын систем','Зайны төрөл','Хурдан гар','Файлын формат'],0,'AI systems perform tasks such as recognizing patterns or generating language.','ХОУ систем хэв маяг таних, хэл үүсгэх зэрэг даалгавар гүйцэтгэдэг.'),
    q('What is a function in a program?','Программын функц гэж юу вэ?',['A reusable block that performs a task','A computer desk','A type of cable','A screen saver'],['Даалгавар гүйцэтгэдэг дахин ашиглах блок','Компьютерын ширээ','Кабелийн төрөл','Дэлгэц хамгаалагч'],0,'Functions package instructions so they can be called when needed.','Функц нь зааврыг багцалж хэрэгтэй үед дуудаж ашиглах боломж олгоно.'),
  ],
  general: [
    q('How many planets are in our Solar System?','Манай Нарны аймагт хэдэн гараг байдаг вэ?',['7','8','9','10'],['7','8','9','10'],1,'There are eight recognized planets orbiting the Sun.','Нарыг тойрдог албан ёсоор хүлээн зөвшөөрсөн найман гараг бий.'),
    q('What is the largest mammal?', 'Хамгийн том хөхтөн амьтан аль вэ?', ['African elephant','Blue whale','Giraffe','Polar bear'], ['Африкийн заан','Хөх халим','Анааш','Цагаан баавгай'],1,'The blue whale is the largest animal known to have lived on Earth.','Хөх халим бол Дэлхийд амьдарч байсан хамгийн том амьтан юм.'),
    q('Which language is primarily spoken in Brazil?','Бразилд голчлон ямар хэлээр ярьдаг вэ?',['Spanish','Portuguese','French','English'],['Испани','Португал','Франц','Англи'],1,'Portuguese is Brazil’s official and most widely spoken language.','Португал хэл нь Бразилын албан ёсны, хамгийн өргөн хэрэглээтэй хэл юм.'),
    q('How many sides does a hexagon have?','Зургаан өнцөгт хэдэн талтай вэ?',['5','6','7','8'],['5','6','7','8'],1,'The prefix “hex-” means six.','“Hex-” угтвар нь зургаа гэсэн утгатай.'),
    q('Which ocean is east of Africa and south of Asia?','Африкийн зүүн, Азийн өмнөд талд аль далай оршдог вэ?',['Atlantic','Indian','Pacific','Arctic'],['Атлантын','Энэтхэгийн','Номхон','Хойд мөсөн'],1,'The Indian Ocean lies between Africa, Asia, and Australia.','Энэтхэгийн далай Африк, Ази, Австралийн хооронд оршдог.'),
    q('What is the chemical symbol for water?','Усны химийн томьёо аль вэ?',['CO₂','H₂O','O₂','NaCl'],['CO₂','H₂O','O₂','NaCl'],1,'A water molecule has two hydrogen atoms and one oxygen atom.','Усны молекул хоёр устөрөгч, нэг хүчилтөрөгчийн атомтой.'),
    q('Which instrument measures temperature?','Температурыг ямар багажаар хэмждэг вэ?',['Barometer','Thermometer','Compass','Ruler'],['Барометр','Термометр','Луужин','Шугам'],1,'A thermometer measures temperature.','Термометр температурыг хэмждэг.'),
    q('What is the capital city of Mongolia?','Монгол Улсын нийслэл хот аль вэ?',['Darkhan','Ulaanbaatar','Erdenet','Khovd'],['Дархан','Улаанбаатар','Эрдэнэт','Ховд'],1,'Ulaanbaatar is the capital and largest city of Mongolia.','Улаанбаатар бол Монгол Улсын нийслэл, хамгийн том хот юм.'),
    q('Which planet is known for its prominent rings?','Тод цагиргаараа алдартай гараг аль вэ?',['Mars','Venus','Saturn','Mercury'],['Ангараг','Сугар','Санчир','Буд'],2,'Saturn’s rings are made mostly of ice and rocky particles.','Санчирын цагираг голчлон мөс, чулуулгийн хэсгүүдээс тогтдог.'),
    q('What does a plant root mainly absorb from soil?','Ургамлын үндэс хөрснөөс голчлон юуг шингээдэг вэ?',['Water and minerals','Sunlight','Oxygen only','Seeds'],['Ус ба эрдэс бодис','Нарны гэрэл','Зөвхөн хүчилтөрөгч','Үр'],0,'Roots take up water and dissolved minerals from the soil.','Үндэс хөрснөөс ус болон ууссан эрдэс бодисыг шингээдэг.'),
  ],
}

type BankTopic = { en: string; mn: string; prompts: [string, string][] }

const generatedTopicFacts: Record<string, Record<string, Copy>> = {
  Mathematics: {
    Arithmetic: c('Subtraction finds the difference between two quantities.', 'Хасах үйлдлээр хоёр хэмжигдэхүүний ялгаврыг олно.'),
    Fractions: c('A fraction represents equal parts of a whole.', 'Бутархай нь бүхлийн тэнцүү хэсгүүдийг илэрхийлнэ.'),
    Percentages: c('A percentage expresses a ratio out of one hundred.', 'Хувь нь зуугаар илэрхийлсэн харьцаа юм.'),
    Algebra: c('Algebra uses symbols to represent unknown or changing quantities.', 'Алгебр нь үл мэдэгдэх эсвэл өөрчлөгдөх хэмжигдэхүүнийг тэмдгээр илэрхийлдэг.'),
    Geometry: c('The area of a rectangle is its length multiplied by its width.', 'Тэгш өнцөгтийн талбай нь уртыг өргөнөөр үржүүлсэнтэй тэнцүү.'),
    Functions: c('A function assigns exactly one output to each valid input.', 'Функц нь боломжит оролт бүрд яг нэг гаралт оноодог.'),
    Exponents: c('When multiplying powers with the same base, add their exponents.', 'Ижил суурьтай зэргүүдийг үржүүлэхэд зэргүүдийг нэмнэ.'),
    Probability: c('Probability measures how likely an event is, from zero to one.', 'Магадлал нь үйл явдал тохиолдох боломжийг тэгээс нэгийн хооронд хэмждэг.'),
    Statistics: c('The arithmetic mean is the sum of values divided by their count.', 'Арифметик дундаж нь утгуудын нийлбэрийг тоонд нь хуваасантай тэнцүү.'),
    Inequalities: c('Multiplying or dividing an inequality by a negative number reverses its sign.', 'Тэнцэтгэл бишийн хоёр талыг сөрөг тоонд үржүүлэх эсвэл хуваахад тэмдэг урвуу болно.'),
  },
  'English Grammar': {
    'Present tenses': c('The present simple describes routines and general truths.', 'Present simple нь дадал болон ерөнхий үнэнийг илэрхийлдэг.'),
    'Past tenses': c('The past simple describes a completed action at a definite past time.', 'Past simple нь тодорхой өнгөрсөн үед дууссан үйлдлийг илэрхийлдэг.'),
    'Future tenses': c('“Will” can express a prediction or a decision made at the moment of speaking.', '“Will” нь таамаглал эсвэл ярих мөчид гаргасан шийдвэрийг илэрхийлж болно.'),
    'Passive voice': c('The passive voice makes the receiver of an action the grammatical subject.', 'Passive voice-д үйлдлийг хүлээн авагч нь өгүүлбэрийн өгүүлэгдэхүүн болдог.'),
    Modals: c('Modal verbs are followed by the bare infinitive in standard constructions.', 'Модаль үйл үгийн дараа түгээмэл бүтцэд to-гүй үйл үгийн үндсэн хэлбэр ордог.'),
    Conditionals: c('The third conditional describes an unreal past condition and its imagined result.', 'Гурав дахь нөхцөлт хэлбэр нь бодит болоогүй өнгөрсөн нөхцөл ба төсөөлсөн үр дүнг илэрхийлдэг.'),
    Articles: c('“A” and “an” introduce a singular countable noun that is not yet identified.', '“A”, “an” нь тодорхойлоогүй ганц тооны тоологдох нэр үгийг анх танилцуулдаг.'),
    Prepositions: c('Prepositions express relationships such as place, time, and direction.', 'Угтвар үг нь байрлал, цаг, чиглэл зэрэг харилцааг илэрхийлдэг.'),
    'Relative clauses': c('“Who” introduces a relative clause referring to a person.', '“Who” нь хүнийг заасан тодотгол өгүүлбэрийг эхлүүлдэг.'),
    'Sentence agreement': c('A singular third-person subject takes a singular present-tense verb.', 'Гуравдугаар биеийн ганц тооны өгүүлэгдэхүүнтэй ганц тооны одоо цагийн үйл үг тохирно.'),
  },
  Science: {
    Biology: c('Cells are the basic structural and functional units of living organisms.', 'Эс нь амьд организмын бүтэц, үйл ажиллагааны үндсэн нэгж юм.'),
    Chemistry: c('Chemical reactions rearrange atoms while conserving the total number of each element.', 'Химийн урвал атомыг дахин байрлуулдаг ч элемент бүрийн нийт атомын тоо хадгалагдана.'),
    Physics: c('A net force can change an object’s velocity.', 'Цэвэр хүч биетийн хурдыг өөрчилж чадна.'),
    'Earth science': c('Weathering breaks rocks down at or near Earth’s surface.', 'Өгөршил нь Дэлхийн гадарга дээр эсвэл ойролцоо чулуулгийг задалдаг.'),
    Astronomy: c('Stars produce energy through nuclear processes in their interiors.', 'Одод дотоод цөмийн процессоор энерги үүсгэдэг.'),
    Ecology: c('Food chains show how energy passes between organisms through feeding.', 'Идэш тэжээлийн хэлхээ нь энерги организм хооронд хооллолтоор дамжихыг харуулдаг.'),
    'Human body': c('The heart pumps blood through the circulatory system.', 'Зүрх цусыг цусны эргэлтийн системээр шахдаг.'),
    'Scientific method': c('A testable hypothesis makes a prediction that evidence can evaluate.', 'Шалгаж болох таамаглал нь нотолгоогоор үнэлэх боломжтой таамгийг дэвшүүлдэг.'),
    Matter: c('A liquid has a definite volume but takes the shape of its container.', 'Шингэн тогтмол эзлэхүүнтэй боловч савныхаа хэлбэрийг авдаг.'),
    Energy: c('Gravitational potential energy depends on an object’s position in a gravitational field.', 'Таталцлын потенциал энерги нь биетийн таталцлын орон дахь байрлалаас хамаарна.'),
  },
  History: {
    'Ancient civilizations': c('Ancient civilizations often developed near reliable water sources and fertile land.', 'Эртний иргэншлүүд ихэвчлэн найдвартай усны эх үүсвэр, үржил шимтэй газрын ойролцоо хөгжсөн.'),
    'Mongolian history': c('Temüjin was proclaimed Chinggis Khan in 1206, marking the unification of Mongol tribes.', 'Тэмүжинг 1206 онд Чингис хаанаар өргөмжилсөн нь Монгол аймгууд нэгдсэнийг илтгэсэн.'),
    'World wars': c('Historians use contemporary records and later analysis to study the world wars.', 'Түүхчид дэлхийн дайныг судлахдаа тухайн үеийн баримт болон хожмын дүн шинжилгээг ашигладаг.'),
    'Primary sources': c('A primary source was created by a witness or participant during the period studied.', 'Анхдагч эх сурвалжийг судалж буй үед гэрч эсвэл оролцогч бүтээсэн байдаг.'),
    'Historical interpretation': c('Comparing sources helps historians identify perspective, omission, and bias.', 'Эх сурвалжийг харьцуулах нь үзэл бодол, орхигдол, өрөөсгөл байдлыг илрүүлэхэд тусалдаг.'),
    'Trade routes': c('Trade routes carried goods as well as ideas, technologies, and cultural practices.', 'Худалдааны замаар бараа төдийгүй санаа, технологи, соёлын дадал тархсан.'),
    Empire: c('An empire governs multiple peoples or territories under a central authority.', 'Эзэнт гүрэн олон ард түмэн эсвэл нутаг дэвсгэрийг төвлөрсөн эрх мэдлээр захирдаг.'),
    Revolutions: c('Revolutions are major changes to a political or social system.', 'Хувьсгал нь улс төрийн эсвэл нийгмийн тогтолцоонд гарах томоохон өөрчлөлт юм.'),
    Chronology: c('Chronology arranges events in the order in which they occurred.', 'Он дараалал нь үйл явдлыг болсон цагийнх нь дарааллаар эрэмбэлдэг.'),
    Archaeology: c('Archaeology studies past human societies through material remains.', 'Археологи нь материаллаг үлдэгдлээр дамжуулан өнгөрсөн үеийн хүний нийгмийг судалдаг.'),
  },
  Geography: {
    Maps: c('A map legend explains the symbols and colors used on a map.', 'Газрын зургийн таних тэмдэг нь зурагт ашигласан тэмдэг, өнгийг тайлбарладаг.'),
    Coordinates: c('Latitude measures angular distance north or south of the Equator.', 'Өргөрөг нь Экватороос хойш эсвэл урагш өнцгийн зайг хэмждэг.'),
    Climate: c('Climate describes long-term patterns of atmospheric conditions in a region.', 'Уур амьсгал нь тухайн бүсийн агаар мандлын нөхцөлийн урт хугацааны хэв маяг юм.'),
    Landforms: c('A river delta forms where deposited sediment builds up at a river mouth.', 'Голын адагт хурдсаг хуримтлагдан дельта үүсдэг.'),
    Population: c('Population density is the number of people per unit of area.', 'Хүн амын нягтрал нь нэгж талбайд ногдох хүний тоо юм.'),
    Resources: c('Renewable resources can be replenished naturally on a human timescale.', 'Сэргээгдэх нөөц хүний хугацааны хэмжээнд байгалийн жамаар нөхөн сэргэж чадна.'),
    Migration: c('Migration is the movement of people from one place to another to live.', 'Шилжилт хөдөлгөөн нь хүмүүс амьдрахын тулд нэг газраас нөгөөд нүүхийг хэлнэ.'),
    Environment: c('Sustainable practices meet present needs while protecting future resources.', 'Тогтвортой дадал нь ирээдүйн нөөцийг хамгаалан өнөөгийн хэрэгцээг хангадаг.'),
    'Urban geography': c('Urbanization is the growth in the share of people living in towns and cities.', 'Хотжилт нь хот, сууринд амьдардаг хүмүүсийн эзлэх хувь өсөх үйл явц юм.'),
    Biomes: c('Deserts receive little precipitation and support organisms adapted to dry conditions.', 'Цөлд хур тунадас бага ордог бөгөөд хуурай нөхцөлд зохицсон организм амьдардаг.'),
  },
  Technology: {
    Design: c('Human-centered design begins by understanding users and their needs.', 'Хүнд төвлөрсөн дизайн нь хэрэглэгч болон хэрэгцээг нь ойлгохоос эхэлдэг.'),
    Systems: c('A system is a set of connected parts that work together toward a purpose.', 'Систем нь нэг зорилгын төлөө хамтран ажилладаг холбоотой хэсгүүдийн цогц юм.'),
    'Digital safety': c('Using unique, long passwords and multifactor authentication improves account security.', 'Урт, давтагдашгүй нууц үг болон олон хүчин зүйлийн баталгаажуулалт дансны хамгаалалтыг сайжруулна.'),
    Privacy: c('Personal information can identify a person directly or when combined with other data.', 'Хувийн мэдээлэл хүнийг шууд эсвэл бусад өгөгдөлтэй нийлж таних боломжтой.'),
    Engineering: c('A prototype lets designers test an idea and improve it using evidence.', 'Прототип нь зохион бүтээгчдэд санаагаа туршиж, нотолгоонд үндэслэн сайжруулах боломж олгодог.'),
    Materials: c('Engineers select materials according to properties such as strength and durability.', 'Инженерүүд бат бөх, эдэлгээ зэрэг шинжээр нь материалыг сонгодог.'),
    Automation: c('Automation uses technology to perform tasks with reduced human intervention.', 'Автоматжуулалт нь хүний оролцоог багасган технологиор даалгавар гүйцэтгэдэг.'),
    Internet: c('The Domain Name System translates domain names into network addresses.', 'Домэйн нэрийн систем нь домэйн нэрийг сүлжээний хаяг болгон хөрвүүлдэг.'),
    Ethics: c('Responsible technology use considers safety, privacy, fairness, and consequences.', 'Технологийг хариуцлагатай хэрэглэхэд аюулгүй байдал, нууцлал, шударга байдал, үр дагаврыг харгалздаг.'),
    Innovation: c('A useful innovation solves a real need and works reliably for its intended users.', 'Хэрэгтэй шинэчлэл нь бодит хэрэгцээг шийдэж, зорьсон хэрэглэгчдэд найдвартай ажилладаг.'),
  },
  'Computer Science': {
    Algorithms: c('An algorithm is a finite, ordered set of steps for solving a problem.', 'Алгоритм нь асуудал шийдэх төгсгөлтэй, дараалсан алхмууд юм.'),
    Variables: c('A variable is a named location that stores a value a program can use or update.', 'Хувьсагч нь программ ашиглах эсвэл өөрчлөх утгыг хадгалдаг нэртэй байр юм.'),
    Loops: c('A loop repeats a block of instructions while a condition or count allows.', 'Давталт нь нөхцөл эсвэл тоо зөвшөөрөх үед зааврын хэсгийг дахин гүйцэтгэдэг.'),
    Conditions: c('A conditional statement chooses a path based on whether a test is true or false.', 'Нөхцөлт өгүүлбэр шалгалт үнэн эсвэл худал эсэхээс хамаарч зам сонгодог.'),
    Data: c('A key-value map associates each key with a corresponding value.', 'Түлхүүр-утгын бүтэц түлхүүр бүрийг харгалзах утгатай холбодог.'),
    Networks: c('IP addresses identify endpoints that communicate over an Internet Protocol network.', 'IP хаяг нь Интернэт протоколын сүлжээнд холбогдож буй төгсгөлийн төхөөрөмжийг танина.'),
    Binary: c('Binary represents values using the two digits zero and one.', 'Хоёртын тоолол утгыг тэг ба нэг гэсэн хоёр цифрээр илэрхийлдэг.'),
    Software: c('A compiler translates source code into another form that a computer can execute.', 'Компилятор эх кодыг компьютер гүйцэтгэх өөр хэлбэрт хөрвүүлдэг.'),
    'AI ethics': c('AI systems should be evaluated for bias, privacy risks, and their effects on people.', 'Хиймэл оюуны системийг хазайлт, нууцлалын эрсдэл, хүмүүст үзүүлэх нөлөөгөөр нь үнэлэх хэрэгтэй.'),
    Debugging: c('Debugging is the process of finding, understanding, and correcting software defects.', 'Алдаа засах нь программын доголдлыг илрүүлж, ойлгон, засах үйл явц юм.'),
  },
}

const makeBank = (
  bank: BankTopic[],
  subjectEn: string,
): Question[] => {
  const result: Question[] = []
  bank.forEach((topic, topicIndex) => {
    const facts = generatedTopicFacts[subjectEn]
    const correctFact = facts?.[topic.en]
    if (!facts || !correctFact) throw new Error(`Missing question-bank fact for ${subjectEn}: ${topic.en}`)
    const otherFacts = Object.entries(facts).filter(([name]) => name !== topic.en).map(([, fact]) => fact)
    for (let variant = 0; variant < 20; variant += 1) {
      const difficulty: QuestionDifficulty =
        variant < 5 ? 'beginner' : variant < 10 ? 'intermediate' : variant < 15 ? 'advanced' : 'expert'
      const answer = variant % 4
      const options: Copy[] = [correctFact]
      for (let offset = 0; offset < 3; offset += 1) {
        options.push(otherFacts[(topicIndex + variant + offset) % otherFacts.length])
      }
      const orderedOptions = options.slice(1)
      orderedOptions.splice(answer, 0, correctFact)
      const questionForms: [string, string][] = [
        [`Which statement best describes ${topic.en}?`, `${topic.mn}-ийг хамгийн зөв тодорхойлсон өгүүлбэр аль вэ?`],
        [`How is ${topic.en} best defined?`, `${topic.mn}-ийг хамгийн зөвөөр хэрхэн тодорхойлох вэ?`],
        [`Choose the accurate explanation of ${topic.en}.`, `${topic.mn}-ийн зөв тайлбарыг сонгоно уу.`],
        [`Which sentence about ${topic.en} is accurate?`, `${topic.mn}-ийн тухай аль өгүүлбэр үнэн зөв бэ?`],
        [`Select the statement that correctly explains ${topic.en}.`, `${topic.mn}-ийг зөв тайлбарласан өгүүлбэрийг сонгоно уу.`],
      ]
      const prompt = questionForms[variant % questionForms.length]
      result.push(q(
        prompt[0],
        prompt[1],
        orderedOptions.map(option => option.en),
        orderedOptions.map(option => option.mn),
        answer,
        correctFact.en,
        correctFact.mn,
        [topic.en, topic.mn],
        difficulty,
      ))
    }
  })
  return result
}

const uniqueTextBank = (
  subjectEn: string,
  subjectMn: string,
  topics: { en: string; mn: string; items: [string, string, string[], string[]][] }[],
): Question[] => {
  const result: Question[] = []
  topics.forEach(topic => {
    for (let variant = 0; variant < 20; variant += 1) {
      const source = topic.items[variant % topic.items.length]
      const difficulty: QuestionDifficulty =
        variant < 5 ? 'beginner' : variant < 10 ? 'intermediate' : variant < 15 ? 'advanced' : 'expert'
      result.push(q(
        `${source[0]} [${subjectEn}: ${topic.en}]`,
        `${source[1]} [${subjectMn}: ${topic.mn}]`,
        [...source[2], `None of the above`].slice(0, 4),
        [...source[3], `Дээрх нь бүгд биш`].slice(0, 4),
        0,
        source[0].length ? `The answer is supported by the ${topic.en.toLowerCase()} concept described in this item.` : '',
        `${topic.mn} ойлголлын үндсэн дүрэм эсвэл баримтыг ашиглана.`,
        [topic.en, topic.mn],
        difficulty,
        variant === 19 ? 'true-false' : 'multiple-choice',
      ))
    }
  })
  return result
}

const expandedTopicBanks: Record<string, Question[]> = {
  physics: uniqueTextBank('Physics', 'Физик', [
    { en: 'Motion', mn: 'Хөдөлгөөн', items: [['What is velocity?', 'Хурд вэ?', ['Speed with direction','Speed only','Distance only','Force'], ['Чиглэлтэй хурд','Зөвхөн хурд','Зөвхөн зай','Хүч']] ] },
    { en: 'Forces', mn: 'Хүч', items: [['According to F = ma, if mass doubles and acceleration stays constant, what happens to force?', 'F = ma-ийн дагуу массын 2 дахин өсөж хурдатгал тогтмол бол хүч яах вэ?', ['It doubles','It halves','It stays zero','It becomes negative'], ['2 дахин өснэ','Хагас болно','Тэг болно','Сөрөг болно']] ] },
    { en: 'Energy', mn: 'Энерги', items: [['Which quantity is conserved in an isolated system?', 'Хаалттай системд ямар хэмжээ хадгалагдах вэ?', ['Total energy','Temperature','Volume','Time'], ['Нийт энерги','Температур','Эзлэхүүн','Цаг']] ] },
    { en: 'Waves', mn: 'Долгион', items: [['What is the distance between two matching wave crests called?', 'Хоёр адил толгодын хоорондох зайг юу гэдэг вэ?', ['Wavelength','Amplitude','Frequency','Period'], ['Долгионы урт','Амплитуд','Давтамж','Хугацаа']] ] },
    { en: 'Electricity', mn: 'Цахилгаан', items: [['Ohm’s law relates voltage, current, and which quantity?', 'Омын хуулиар хүчдэл, гүйдэл ямар хэмжигдэхүүнтэй холбогдох вэ?', ['Resistance','Power','Charge','Capacitance'], ['Эсэргүүцэл','Эрчим хүч','Цэнэг','Ижил багтаамж']] ] },
    { en: 'Gravity', mn: 'Таталцал', items: [['What force attracts an object toward Earth?', 'Биеийг Дэлхий рүү татдаг хүч юу вэ?', ['Gravity','Friction','Lift','Tension'], ['Таталцал','Үрэлт','Өргөх хүч','Татах хүч']] ] },
    { en: 'Pressure', mn: 'Даралт', items: [['Pressure equals force divided by which quantity?', 'Даралт нь хүчийг ямар хэмжигдэхүүнд хуваасан үр дүн вэ?', ['Area','Volume','Mass','Time'], ['Талбай','Эзлэхүүн','Масс','Цаг']] ] },
    { en: 'Momentum', mn: 'Импульс', items: [['Momentum is the product of mass and what?', 'Импульс нь масс ба юугийн үржвэр вэ?', ['Velocity','Acceleration','Force','Temperature'], ['Хурд','Хурдатгал','Хүч','Температур']] ] },
    { en: 'Light', mn: 'Гэрэл', items: [['Light from a denser medium to a less dense medium bends toward or away from the normal?', 'Нягт орчноос сул орчин руу явах гэрэл хэвийн шугамаас хойш гарна уу ойртоно вэ?', ['Away in refraction','Toward always','No path change','Backwards'], ['Хугарвал хойш гарна','Үргэлж ойртоно','Зам өөрчлөгдөхгүй','Буцна']] ] },
    { en: 'Thermodynamics', mn: 'Термодинамик', items: [['Heat naturally flows from which temperature region?', 'Дулаан байгалийн жамаар ямар температурын бүсээс урсах вэ?', ['Hot to cold','Cold to hot','Cold to cold','No direction'], ['Халуунаас хүйтэн рүү','Хүйтнээс халаан рүү','Хүйтнээс хүйтэн рүү','Чиглэлгүй']] ] },
  ]),
  chemistry: uniqueTextBank('Chemistry', 'Хими', [
    { en: 'Atoms', mn: 'Атом', items: [['Which particle has a positive charge?', 'Аль бөөм эерэг цэнэгтэй вэ?', ['Proton','Electron','Neutron','Photon'], ['Протон','Электрон','Нейтрон','Фотон']] ] },
    { en: 'Elements', mn: 'Элемент', items: [['What is the symbol for sodium?', 'Натрийн тэмдэг юу вэ?', ['Na','S','N','So'], ['Na','S','N','So']] ] },
    { en: 'Bonding', mn: 'Холбоо', items: [['A bond formed by sharing electrons is called what?', 'Электроныг хамтран эзэмшсэн холбоог юу гэдэг вэ?', ['Covalent','Ionic','Metallic','Nuclear'], ['Ковалент','Ионы','Металлын','Цөмийн']] ] },
    { en: 'Reactions', mn: 'Урвал', items: [['What is conserved in a balanced chemical equation?', 'Тэнцэтгэлтэй химийн урвалын тэгшитгэлд юу хадгалагдах вэ?', ['Atoms','Volume','Temperature','Color'], ['Атом','Эзлэхүүн','Температур','Өнгө']] ] },
    { en: 'Acids and bases', mn: 'Хүчил ба суурь', items: [['A pH value of 3 indicates what type of solution?', 'pH утга 3 гэж ямар уусмал болох вэ?', ['Acidic','Basic','Neutral','Radioactive'], ['Хүчиллэг','Шүлтлэг','Төвийг сахисан','Цацраг идэвхтэй']] ] },
    { en: 'Solutions', mn: 'Уусмал', items: [['In a salt water solution, what is the solvent?', 'Давстай усны уусмалд растворч юу вэ?', ['Water','Salt','Air','Sand'], ['Ус','Давс','Агаар','Элс']] ] },
    { en: 'Periodic table', mn: 'Үелэх систем', items: [['Elements in the same group generally have what in common?', 'Ижил бүлгийн элементүүд ямар шинж чанар хуваалцдаг вэ?', ['Valence electrons','Atomic mass exactly','Same state','Same period'], ['Валент электрон','Яг ижил атомын масстай','Ижил төлөв','Ижил үе']] ] },
    { en: 'Gases', mn: 'Хий', items: [['At constant temperature, Boyle’s law relates pressure and what?', 'Тогтмол температурт Бойлын хуулийн хоёр хэмжигдэхүүн юу вэ?', ['Volume','Mass','Moles','Time'], ['Эзлэхүүн','Масс','Молийн тоо','Цаг']] ] },
    { en: 'Moles', mn: 'Мол', items: [['What does molar mass tell you?', 'Молийн массын утга юуг илэрхийлэх вэ?', ['Mass of one mole','Number of atoms','Charge','Volume'], ['Нэг молын массаар','Атомын тоо','Цэнэг','Эзлэхүүн']] ] },
    { en: 'Redox', mn: 'Редокс', items: [['Oxidation is best described as what?', 'Исэлдэлт гэж юуг хэлж болох вэ?', ['Loss of electrons','Gain of electrons','Gain of neutrons','Loss of protons'], ['Электрон алдсан','Электрон авсан','Нейтрон авсан','Протон алдсан']] ] },
  ]),
  biology: uniqueTextBank('Biology', 'Биологи', [
    { en: 'Cells', mn: 'Эс', items: [['What is the basic unit of life?', 'Амьдралын үндсэн нэгж юу вэ?', ['Cell','Atom','Organ','Tissue'], ['Эс','Атом','Эрхтэн','Эд']] ] },
    { en: 'DNA', mn: 'ДНХ', items: [['Where is DNA mainly stored in eukaryotic cells?', 'Эукариот эсийн ДНХ голчлон хаана хадгалагдах вэ?', ['Nucleus','Cell membrane','Cytoplasm only','Ribosome'], ['Цөм','Эсийн мембран','Зөвхөн цитоплазм','Рибосом']] ] },
    { en: 'Genetics', mn: 'Генетик', items: [['A segment of DNA that codes for a trait is called what?', 'Нэг шинж чанарыг кодлодог ДНХ-ийн хэсгийг юу гэдэг вэ?', ['Gene','Chromosome','Enzyme','Cell wall'], ['Ген','Хромосом','Фермент','Эсийн хана']] ] },
    { en: 'Evolution', mn: 'Хувьсал', items: [['Natural selection acts on inherited variation within a population over time.', 'Байгалийн сонголт популяцийн удамшсан өөрчлөлтөд цаг хугацааны явцад үйлчилнэ.', ['True','False','No evidence','Unrelated'], ['Үнэн','Худал','Нотолгоогүй','Холбоогүй']] ] },
    { en: 'Ecology', mn: 'Экологи', items: [['What is the role of decomposers?', 'Задлагчийн үүрэг юу вэ?', ['Recycle nutrients','Produce sunlight','Stop all growth','Create rocks'], ['Шим тэжээл эргэлтэд оруулах','Нарны гэрэл үүсгэх','Өсөлт зогсоох','Чулуу үүсгэх']] ] },
    { en: 'Human systems', mn: 'Хүний систем', items: [['Which organ pumps blood through the body?', 'Биеийн цусыг шахаж эргэлдүүлэгч эрхтэн аль вэ?', ['Heart','Liver','Lung','Stomach'], ['Зүрх','Элэг','Уушги','Ходоод']] ] },
    { en: 'Respiration', mn: 'Амьсгал', items: [['Where does aerobic cellular respiration mainly occur?', 'Агаарын эсийн амьсгал голчлон хаана явагдах вэ?', ['Mitochondria','Nucleus','Chloroplast','Vacuole'], ['Митохондри','Цөм','Хлоропласт','Вакуоль']] ] },
    { en: 'Photosynthesis', mn: 'Фотосинтез', items: [['Which gas do plants take in for photosynthesis?', 'Ургамал фотосинтезэд ямар хий шингээдэг вэ?', ['Carbon dioxide','Oxygen','Nitrogen','Helium'], ['Нүүрсхүчлийн хий','Хүчилтөрөгч','Азот','Гели']] ] },
    { en: 'Microbiology', mn: 'Бактери, микроб', items: [['Which microbe is neither a prokaryote nor a eukaryote?', 'Аль микроб прокариот ч, эукариот ч биш вэ?', ['Virus','Bacterium','Fungus','Alga'], ['Вирус','Бактери','Мөөг','Замаг']] ] },
    { en: 'Classification', mn: 'Ангилал', items: [['Which level is broader than genus?', 'Гэндэсээс илүү өргөн ангиллын түвшин аль вэ?', ['Family','Species','Subspecies','Population'], ['Онгорц','Зүйл','Дэд зүйл','Популяци']] ] },
  ]),
  vocabulary: uniqueTextBank('Vocabulary', 'Үгийн сан', [
    { en: 'Context meaning', mn: 'Контекст утга', items: [['Which word means to examine carefully?', 'Анхааралтай судлах утгатай үг аль вэ?', ['Scrutinize','Ignore','Scatter','Delay'], ['Нягтлан үзэх','Анзаарахгүй байх','Тархаах','Саатуулах']] ] },
    { en: 'Synonyms', mn: 'Ижил утга', items: [['Which is a synonym for “rapid”?', '“Rapid” үгийн ижил утга аль вэ?', ['Fast','Slow','Quiet','Heavy'], ['Хурдан','Удаан','Чимээгүй','Хүнд']] ] },
    { en: 'Antonyms', mn: 'Сөрөг утга', items: [['Which is an antonym for “scarce”?', '“Scarce” үгийн сөрөг утга аль вэ?', ['Abundant','Tiny','Hidden','Ancient'], ['Их элбэг','Жижиг','Нуугдсан','Эртний']] ] },
    { en: 'Academic vocabulary', mn: 'Академик үг', items: [['What does “methodology” mean?', '“Methodology” юуг илэрхийлэх вэ?', ['System of methods','Final result','Personal opinion','List of sources'], ['Арга зүйн систем','Эцсийн үр дүн','Хувийн санал','Эх сурвалжийн жагсаалт']] ] },
    { en: 'IELTS vocabulary', mn: 'IELTS үг', items: [['What does “significant” mean in an academic graph?', 'Академик графикт “significant” юуг илэрхийлэх вэ?', ['Noteworthy','Unnoticed','Small always','Imaginary'], ['Анхаарал татахуйц','Анзаарагдаагүй','Үргэлж жижиг','Төсөөлөл']] ] },
    { en: 'Word forms', mn: 'Үгийн хэлбэр', items: [['Choose the noun form of “innovate.”', '“Innovate” үгийн нэрийн хэлбэр аль вэ?', ['Innovation','Innovative','Innovatively','Innovator only'], ['Innovation','Innovative','Innovatively','Innovator only']] ] },
    { en: 'Collocations', mn: 'Хамт хэрэглээ', items: [['Which verb naturally collocates with “a decision”?', '“A decision” хамт байгалийн хэрэглэгдэх үйл үг аль вэ?', ['Make','Do','Say','Become'], ['Make','Do','Say','Become']] ] },
    { en: 'Prefixes', mn: 'Угтвар', items: [['What does “dis-” usually indicate in “disagree”?', '“Disagree”-ийн “dis-” угтвар юуг илтгэдэг вэ?', ['Opposition or reversal','Time','Place','Size'], ['Эсэргүүцэл эсвэл буцаалт','Цаг','Газар','Хэмжээ']] ] },
    { en: 'Reading inference', mn: 'Уншлагаар дүгнэх', items: [['If a passage says “despite the rain, they continued,” what is true?', '“Борооны үл хамааран үргэлжлүүлсэн” гэсэн бол юу үнэн вэ?', ['They continued','They stopped','They went indoors','They canceled'], ['Үргэлжлүүлсэн','Зогссон','Байшин руу орсон','Цуцалсан']] ] },
    { en: 'Usage', mn: 'Хэрэглээ', items: [['Which sentence uses “affect” as a verb?', 'Аль өгүүлбэрт “affect” үйл үг хэрэглэгдсэн бэ?', ['Noise can affect sleep','The affect was positive','An effect','Affect noun'], ['Чимээ унтахаар нөлөөлнэ','The affect was positive','An effect','Affect noun']] ] },
  ]),
}

const expandExistingBanks = () => {
  const result: Record<string, Question[]> = { ...quizBank }
  const bankDefinitions: [string, string, string, BankTopic[]][] = [
    ['math', 'Mathematics', 'Математик', [
      { en: 'Arithmetic', mn: 'Арифметик', prompts: [['What operation is required to find a difference?', 'Ялгааг олох үйлдэл аль вэ?']] },
      { en: 'Fractions', mn: 'Бутархай', prompts: [['Which fraction is equivalent to one half?', '1/2-тэй тэнцүү бутархай аль вэ?']] },
      { en: 'Percentages', mn: 'Хувь', prompts: [['How do you calculate 25 percent of a value?', 'Утгын 25 хувийг яаж олдог вэ?']] },
      { en: 'Algebra', mn: 'Алгебр', prompts: [['Which step isolates x in a linear equation?', 'Шугаман тэгшитгэлд x-г тусгаарлах алхам аль вэ?']] },
      { en: 'Geometry', mn: 'Геометр', prompts: [['Which formula gives the area of a rectangle?', 'Тэгш өнцөгтийн талбайг олдог томъёо аль вэ?']] },
      { en: 'Functions', mn: 'Функц', prompts: [['What is the output of a function?', 'Функцийн гаралт гэж юу вэ?']] },
      { en: 'Exponents', mn: 'Зэрэг', prompts: [['Which rule applies when multiplying powers with the same base?', 'Ижил суурьтай зэргүүдийг үржүүлэх дүрэм юу вэ?']] },
      { en: 'Probability', mn: 'Магадлал', prompts: [['What must all probabilities between 0 and 1 represent?', 'Магадлал нь 0-ээс 1 хооронд ямар утга авч болох вэ?']] },
      { en: 'Statistics', mn: 'Статистик', prompts: [['What is the mean of a data set?', 'Өгөгдлийн дундаж гэж юу вэ?']] },
      { en: 'Inequalities', mn: 'Тэнцэтгэл биш', prompts: [['What happens to an inequality sign when multiplying by a negative number?', 'Сөрөг тоонд үржүүлэхэд тэнцэтгэл бишийн тэмдэг яах вэ?']] },
    ]],
  ]
  bankDefinitions.forEach(([id, en, , topics]) => { result[id] = [...(result[id] || []), ...makeBank(topics, en)] })
  Object.entries(expandedTopicBanks).forEach(([id, questions]) => { result[id] = [...(result[id] || []), ...questions] })
  const genericSets: [string, string, string, BankTopic[]][] = [
    ['english', 'English Grammar', 'Англи дүрэм', [
      { en: 'Present tenses', mn: 'Одоо цаг', prompts: [['Choose the correct present simple form.', 'Зөв present simple хэлбэрийг сонгоно уу.']] },
      { en: 'Past tenses', mn: 'Өнгөрсөн цаг', prompts: [['Which verb form is used for a completed past action?', 'Дууссан өнгөрсөн үйлдлийг яаж илэрхийлэх вэ?']] },
      { en: 'Future tenses', mn: 'Ирээдүйн цаг', prompts: [['Which structure expresses a planned future event?', 'Төлөвлөгдсөн ирээдүйн үйлдлийн бүтцийг сонго.']] },
      { en: 'Passive voice', mn: 'Хандлагын цаг', prompts: [['Which sentence uses the passive voice?', 'Аль өгүүлбэрт passive voice хэрэглэгдсэн бэ?']] },
      { en: 'Modals', mn: 'Модаль үйл үг', prompts: [['Which modal expresses strong necessity?', 'Аль модаль үйл үг хүчтэй шаардлага илэрхийлэх вэ?']] },
      { en: 'Conditionals', mn: 'Нөхцөлт өгүүлбэр', prompts: [['Which conditional describes an impossible past outcome?', 'Боломжгүй өнгөрсөн үр дүнг илэрхийлэх нөхцөлт өгүүлбэр аль вэ?']] },
      { en: 'Articles', mn: 'Тодорхой үг', prompts: [['Which article fits a singular countable noun first mentioned?', 'Анх дурдсан ганц тоологдох нэр үгтэй аль article тохирох вэ?']] },
      { en: 'Prepositions', mn: 'Туслах үг', prompts: [['Which preposition shows location at a place?', 'Газар оршихыг илэрхийлэх preposition аль вэ?']] },
      { en: 'Relative clauses', mn: 'Харьцуулах өгүүлбэр', prompts: [['Which pronoun introduces a defining clause for a person?', 'Хүн тухай тодорхойлох өгүүлбэрийг нээх pronoun аль вэ?']] },
      { en: 'Sentence agreement', mn: 'Өгүүлбэрийн нийцэл', prompts: [['Which verb agrees with a singular subject?', 'Ганц тооны subject-тэй нийцэх үйл үг аль вэ?']] },
    ]],
    ['science', 'Science', 'Байгалийн ухаан', [
      { en: 'Biology', mn: 'Биологи', prompts: [['Which statement describes a living process?', 'Амьдралын үйл явцын өгүүлэл аль вэ?']] },
      { en: 'Chemistry', mn: 'Хими', prompts: [['Which statement follows conservation of matter?', 'Материйн нөөцлөлтийн зарчимд нийцэх үг аль вэ?']] },
      { en: 'Physics', mn: 'Физик', prompts: [['Which principle relates force and motion?', 'Хүч ба хөдөлгөөний хамааг илэрхийлэх зарчим аль вэ?']] },
      { en: 'Earth science', mn: 'Дэлхийн шинжлэх ухаан', prompts: [['Which process changes rocks over time?', 'Чулууг хугацааны явцад өөрчлөх үйл явц аль вэ?']] },
      { en: 'Astronomy', mn: 'Сансрын судлал', prompts: [['Which object produces light by nuclear fusion?', 'Цөмийн синтезээр гэрэл үүсгэгч объект аль вэ?']] },
      { en: 'Ecology', mn: 'Экологи', prompts: [['Which relationship describes a food chain?', 'Хоолны гинжин холбоог илэрхийлэх харилцаа аль вэ?']] },
      { en: 'Human body', mn: 'Хүний бие', prompts: [['Which organ supports circulation?', 'Цусны эргэлтэд туслах эрхтэн аль вэ?']] },
      { en: 'Scientific method', mn: 'Шинжлэх ухааны арга', prompts: [['What makes a hypothesis testable?', 'Таамаглалыг шалгаж болохуйц болгох нөхцөл юу вэ?']] },
      { en: 'Matter', mn: 'Бодис', prompts: [['Which property distinguishes a liquid?', 'Шингэнийг ялгах шинж аль вэ?']] },
      { en: 'Energy', mn: 'Энерги', prompts: [['Which energy form depends on position or height?', 'Өндрөөс хамаарах энергийн төрөл аль вэ?']] },
    ]],
    ['history', 'History', 'Түүх', [
      { en: 'Ancient civilizations', mn: 'Эртний иргэншил', prompts: [['Which evidence identifies an ancient civilization?', 'Эртний иргэншлийг тэмдэглэх нотолгоо аль вэ?']] },
      { en: 'Mongolian history', mn: 'Монголын түүх', prompts: [['Which event changed Mongolian statehood?', 'Монголын төрийг өөрчилсөн үйл явдал аль вэ?']] },
      { en: 'World wars', mn: 'Дэлхийн дайн', prompts: [['Which source is useful for studying a war?', 'Дайныг судлахад ашигтай эх сурвалж аль вэ?']] },
      { en: 'Primary sources', mn: 'Анхдагч эх сурвалж', prompts: [['Which item is a primary source?', 'Аль нь анхдагч эх сурвалж вэ?']] },
      { en: 'Historical interpretation', mn: 'Түүхэн тайлбар', prompts: [['Why should historians compare perspectives?', 'Яагаад түүхчид үзэл бодлыг харьцуулах ёстой вэ?']] },
      { en: 'Trade routes', mn: 'Худалдааны зам', prompts: [['What did major trade routes exchange?', 'Том худалдааны замууд юуг солилцдог байсан бэ?']] },
      { en: 'Empire', mn: 'Эзэнт гүрэн', prompts: [['What was a central feature of empire?', 'Эзэнт гүрний гол шинж аль вэ?']] },
      { en: 'Revolutions', mn: 'Хувьсгал', prompts: [['What often drives political revolution?', 'Улс төрийн хувьсгалд юу нөлөөлдөг вэ?']] },
      { en: 'Chronology', mn: 'Он дараалал', prompts: [['How are events placed in chronological order?', 'Үйл явдлыг он дарааллаар яаж эрэмбэлэх вэ?']] },
      { en: 'Archaeology', mn: 'Археологи', prompts: [['What does archaeology study?', 'Археологи юуг судалдаг вэ?']] },
    ]],
    ['geography', 'Geography', 'Газар зүй', [
      { en: 'Maps', mn: 'Газрын зураг', prompts: [['What does a map legend explain?', 'Газрын зургийн тэмдгийн тайлбар юуг тайлбарлах вэ?']] },
      { en: 'Coordinates', mn: 'Солбицол', prompts: [['What does latitude measure?', 'Өргөрөг юуг хэмждэг вэ?']] },
      { en: 'Climate', mn: 'Уур амьсгал', prompts: [['Which factor strongly affects regional climate?', 'Бүс нутгийн уур амьсгалд нөлөөлөх гол хүчин зүйл юу вэ?']] },
      { en: 'Landforms', mn: 'Газрын хэлбэр', prompts: [['How is a delta formed?', 'Дельта хэрхэн үүсдэг вэ?']] },
      { en: 'Population', mn: 'Хүн ам', prompts: [['What does population density measure?', 'Хүн амын нягтрал юуг хэмждэг вэ?']] },
      { en: 'Resources', mn: 'Нөөц', prompts: [['Which resource is renewable?', 'Аль нөөц сэргээгдэх вэ?']] },
      { en: 'Migration', mn: 'Нүүдэл', prompts: [['What can motivate migration?', 'Нүүдлийг юу өдөөж болно вэ?']] },
      { en: 'Environment', mn: 'Орчин', prompts: [['Which practice supports sustainability?', 'Аль үйлдэл тогтвортой байдлыг дэмжих вэ?']] },
      { en: 'Urban geography', mn: 'Хотын газар зүй', prompts: [['What is a major feature of urbanization?', 'Хотжилтын гол шинж аль вэ?']] },
      { en: 'Biomes', mn: 'Биом', prompts: [['Which biome has low precipitation and sparse vegetation?', 'Аль биомд бага хур тунадас, цөөн ургамал байдаг вэ?']] },
    ]],
    ['technology', 'Technology', 'Технологи', [
      { en: 'Design', mn: 'Дизайн', prompts: [['Which step comes after understanding a user need?', 'Хэрэглэгчийн хэрэгцээг ойлгосны дараах алхам юу вэ?']] },
      { en: 'Systems', mn: 'Систем', prompts: [['What is a system boundary?', 'Системийн хүрээ юу вэ?']] },
      { en: 'Digital safety', mn: 'Дижитал аюулгүй байдал', prompts: [['What is a strong password practice?', 'Нууц үг сайн хадгалах арга юу вэ?']] },
      { en: 'Privacy', mn: 'Нууцлал', prompts: [['Which data is personal information?', 'Аль өгөгдөл хувийн мэдээлэл вэ?']] },
      { en: 'Engineering', mn: 'Инженер', prompts: [['What is the purpose of prototyping?', 'Прототипийн зорилго юу вэ?']] },
      { en: 'Materials', mn: 'Материал', prompts: [['Which property is important in a bridge?', 'Гүүрт ямар шинж чухал вэ?']] },
      { en: 'Automation', mn: 'Автоматжуулалт', prompts: [['What is automation?', 'Автоматжуулалт гэж юу вэ?']] },
      { en: 'Internet', mn: 'Интернет', prompts: [['What service locates websites by domain name?', 'Домайн нэрээр вэбсайтыг олох үйлчилгээ юу вэ?']] },
      { en: 'Ethics', mn: 'Ёс зүй', prompts: [['Which behavior is responsible technology use?', 'Аль нь хариуцлагатай технологийн хэрэглээ вэ?']] },
      { en: 'Innovation', mn: 'Шинэлэг', prompts: [['What makes an invention useful?', 'Нээлтийг хэрэгтэй болгох гол зүйл юу вэ?']] },
    ]],
    ['computer-science', 'Computer Science', 'Компьютерын шинжлэх ухаан', [
      { en: 'Algorithms', mn: 'Алгоритм', prompts: [['What is an algorithm?', 'Алгоритм гэж юу вэ?']] },
      { en: 'Variables', mn: 'Хувьсагч', prompts: [['What does a variable store?', 'Хувьсагч юуг хадгалдаг вэ?']] },
      { en: 'Loops', mn: 'Давталт', prompts: [['What does a loop repeat?', 'Давталт юуг давтдаг вэ?']] },
      { en: 'Conditions', mn: 'Нөхцөл', prompts: [['What does an if statement evaluate?', 'If өгүүлбэр юуг шалгадаг вэ?']] },
      { en: 'Data', mn: 'Өгөгдөл', prompts: [['Which structure is a key-value collection?', 'Аль бүтцэд түлхүүр-утга хадгалагдана вэ?']] },
      { en: 'Networks', mn: 'Сүлжээ', prompts: [['What identifies a device on a network?', 'Сүлжээний төхөөрөмжийг юу таних вэ?']] },
      { en: 'Binary', mn: 'Хоёртын', prompts: [['How many digits does binary use?', 'Хоёртын систем хэдэн цифр ашигладаг вэ?']] },
      { en: 'Software', mn: 'Програм хангамж', prompts: [['What is compiled code for?', 'Компайлдсан код юунд хэрэглэгдэх вэ?']] },
      { en: 'AI ethics', mn: 'ХИ ёс зүй', prompts: [['Why should AI systems be evaluated for bias?', 'ХИ системийн хазайлт яагаад шалгагдах ёстой вэ?']] },
      { en: 'Debugging', mn: 'Алдаа засах', prompts: [['What is debugging?', 'Алдаа засах гэж юу вэ?']] },
    ]],
  ]
  genericSets.forEach(([id, en, , topics]) => { result[id] = [...(result[id] || []), ...makeBank(topics, en)] })
  return result
}

export const quizzes: Record<string, Question[]> = expandExistingBanks()
export const factCategories: Copy[] = [
  c('Space', 'Сансар'), c('Science', 'Шинжлэх ухаан'), c('Human Body', 'Хүний бие'), c('Animals', 'Амьтад'),
  c('Technology', 'Технологи'), c('Artificial Intelligence', 'Хиймэл оюун ухаан'), c('World History', 'Дэлхийн түүх'), c('Geography', 'Газар зүй'),
]
export type Fact = { category: number; text: Copy; explanation: Copy; source: string }
export const facts: Fact[] = [
  { category: 0, text: c('A day on Venus is longer than its year.', 'Сугар гарагийн нэг өдөр нь нэг жилээсээ урт.'), explanation: c('Venus rotates very slowly: one rotation takes about 243 Earth days, while one orbit around the Sun takes about 225.', 'Сугар маш удаан эргэдэг: нэг эргэлт нь Дэлхийн 243 өдөр орчим, Нарыг нэг тойрох хугацаа нь 225 өдөр орчим.'), source: 'NASA Solar System Exploration' },
  { category: 2, text: c('Your skin is the body’s largest organ.', 'Арьс бол хүний биеийн хамгийн том эрхтэн.'), explanation: c('Skin forms a protective barrier, helps regulate temperature, and contains sensory receptors.', 'Арьс хамгаалах бүрхүүл үүсгэж, температурыг зохицуулж, мэдрэхүйн рецептор агуулдаг.'), source: 'National Geographic Education' },
  { category: 3, text: c('Octopuses have three hearts.', 'Наймаалж гурван зүрхтэй.'), explanation: c('Two hearts move blood to the gills; a third circulates it to the rest of the body.', 'Хоёр зүрх нь цусыг заламгай руу, гурав дахь нь биеийн бусад хэсэгт шахдаг.'), source: 'Smithsonian Ocean' },
  { category: 1, text: c('The first image of a black hole was released in 2019.', 'Хар нүхний анхны зургийг 2019 онд нийтэлсэн.'), explanation: c('The Event Horizon Telescope combined observations from radio telescopes around the world to make the image.', 'Event Horizon Telescope дэлхийн радио дурангуудын ажиглалтыг нэгтгэн зургийг бүтээсэн.'), source: 'Event Horizon Telescope / NSF' },
  { category: 4, text: c('The first computer “bug” was a real moth.', 'Компьютерын анхны “bug” нь жинхэнэ эрвээхэй байжээ.'), explanation: c('In 1947, engineers found a moth in a relay of the Harvard Mark II computer. The word “bug” for a fault was already in use.', '1947 онд инженерүүд Harvard Mark II компьютерын релед эрвээхэй олжээ. “Bug” гэдэг алдааны нэр өмнө нь ч хэрэглэгддэг байсан.'), source: 'Smithsonian National Museum of American History' },
  { category: 6, text: c('The University of al-Qarawiyyin is often described as the oldest existing university.', 'Аль-Карауины их сургуулийг одоо хүртэл үйл ажиллагаатай хамгийн эртний их сургууль гэж үздэг.'), explanation: c('Founded in Fez, Morocco, in 859 CE, it grew from a learning center into a major institution.', 'МЭ 859 онд Мароккогийн Фес хотод байгуулагдсан бөгөөд сургалтын төвөөс томоохон байгууллага болон өргөжжээ.'), source: 'UNESCO / Guinness World Records' },
  { category: 7, text: c('Earth is not a perfect sphere; it bulges slightly at the Equator.', 'Дэлхий төгс бөмбөрцөг биш; Экватор орчимдоо бага зэрэг төвийдөг.'), explanation: c('Earth’s rotation causes a small equatorial bulge, making it an oblate spheroid.', 'Дэлхийн эргэлт Экватор орчимд бага зэрэг төвийлт үүсгэдэг тул хавтгайрсан бөмбөрцөг хэлбэртэй.'), source: 'NASA Earth Observatory' },
  { category: 0, text: c('Light from the Sun takes about 8 minutes to reach Earth.', 'Нарны гэрэл Дэлхийд хүрэхэд ойролцоогоор 8 минут зарцуулдаг.'), explanation: c('Sunlight travels at about 300,000 kilometers per second across roughly 150 million kilometers.', 'Нарны гэрэл секундэд 300,000 км орчим хурдтайгаар 150 сая км орчим зам туулдаг.'), source: 'NASA Space Place' },
  { category: 2, text: c('The human heart beats roughly 100,000 times a day.', 'Хүний зүрх өдөрт ойролцоогоор 100,000 удаа цохилдог.'), explanation: c('The exact number varies with age, activity, and individual health; a resting adult pulse is often 60–100 beats per minute.', 'Яг тоо нас, хөдөлгөөн, эрүүл мэндээс хамаарна; насанд хүрсэн хүний тайван үеийн судасны цохилт ихэвчлэн минутанд 60–100 байдаг.'), source: 'American Heart Association' },
  { category: 3, text: c('A group of flamingos is called a flamboyance.', 'Фламинго шувуудын сүргийг “flamboyance” гэж нэрлэдэг.'), explanation: c('Flamingos gather in large, social flocks, often in shallow lakes and lagoons.', 'Фламинго ихэвчлэн гүехэн нуур, лагунад нийгмийн том сүргээр цуглардаг.'), source: 'National Geographic' },
  { category: 1, text: c('Penicillin was discovered by Alexander Fleming in 1928.', 'Пенициллинийг Александр Флеминг 1928 онд нээсэн.'), explanation: c('Fleming noticed that mold had stopped bacteria growing in a lab dish. Antibiotics later transformed medicine.', 'Лабораторийн тавганд хөгц бактери үржихийг зогсоосныг Флеминг ажигласан. Дараа нь антибиотик анагаах ухааныг өөрчилсөн.'), source: 'Nobel Prize' },
  { category: 4, text: c('The first website went live in 1991.', 'Анхны вэбсайт 1991 онд ажиллаж эхэлсэн.'), explanation: c('Tim Berners-Lee created the World Wide Web at CERN to make information easier to share.', 'Тим Бернерс-Ли CERN-д мэдээллийг хялбар хуваалцахын тулд World Wide Web-ийг бүтээжээ.'), source: 'CERN' },
  { category: 6, text: c('The Great Wall of China is not a single continuous wall.', 'Хятадын Цагаан хэрэм нь нэг бүхэл тасралтгүй хана биш.'), explanation: c('It is a network of walls and fortifications built by different dynasties over many centuries.', 'Олон зууны турш өөр өөр хаант улсын барьсан хэрэм, бэхлэлтийн сүлжээ юм.'), source: 'UNESCO World Heritage Centre' },
  { category: 7, text: c('Mongolia is one of the world’s least densely populated countries.', 'Монгол Улс дэлхийн хүн амын нягтшил хамгийн багатай орнуудын нэг.'), explanation: c('Its large land area and relatively small population give it a low average population density.', 'Өргөн уудам газар нутаг, харьцангуй цөөн хүн ам нь хүн амын дундаж нягтшлыг бага болгодог.'), source: 'World Bank Data' },
  { category: 5, text: c('An AI language model can produce an answer that sounds convincing but is incorrect.', 'Хиймэл оюуны хэлний загвар үнэмшилтэй сонсогдох ч буруу хариулт үүсгэж болно.'), explanation: c('These systems generate text from learned patterns; they do not automatically verify every statement against a trusted source. Check important claims.', 'Эдгээр систем сурсан хэв маягт тулгуурлан текст үүсгэдэг бөгөөд өгүүлбэр бүрийг найдвартай эх сурвалжаар автоматаар баталгаажуулдаггүй. Чухал мэдээллийг шалгаарай.'), source: 'NIST AI Risk Management Framework' },
  { category: 5, text: c('Machine learning is one approach within artificial intelligence.', 'Машин сургалт нь хиймэл оюуны нэг арга юм.'), explanation: c('Machine-learning systems use data to learn patterns for tasks such as classification or prediction; their results still need suitable evaluation.', 'Машин сургалтын систем өгөгдлөөс хэв маяг сурч ангилах, таамаглах зэрэг ажил хийдэг ч үр дүнг нь зохих ёсоор үнэлэх шаардлагатай.'), source: 'IBM Research / NIST' },
]

export const studyMethods = [
  { id: 'time', icon: '⏳', title: c('Time management', 'Цагаа зөв удирдах'), desc: c('Plan around priorities, not just a long to-do list.', 'Зөвхөн урт жагсаалт бус, чухал ажлуудаа эхэлж төлөвлө.'), detail: c('Break big assignments into small actions and give each a realistic time slot. Start with the task that matters most, then leave a buffer for breaks and surprises.', 'Том даалгаврыг жижиг алхам болгож, тус бүрт бодит хугацаа оноо. Хамгийн чухал ажлаас эхлээд амралт, гэнэтийн зүйлд нөөц цаг үлдээ.'), tips: c('Try a 3-task daily priority list. Estimate how long each step takes, then check what you learned about your pace.', 'Өдөрт хийх 3 чухал ажлын жагсаалт гарга. Алхам бүрийн хугацааг таамаглаад, өөрийн хурдаа ажигла.'), iconColor: 'blue' },
  { id: 'pomodoro', icon: '◷', title: c('Pomodoro focus', 'Помодоро төвлөрөл'), desc: c('Work in focused bursts and use breaks to reset.', 'Төвлөрсөн хугацаагаар ажиллаж, завсарлагаар хүчээ сэлбэ.'), detail: c('Choose one task, work without distractions for 25 minutes, then take a 5-minute break. After four sessions, take a longer 15–30-minute break. Adjust the intervals to suit your attention and task.', 'Нэг ажил сонгон 25 минут сарнилтгүй ажиллаад 5 минут амар. Дөрвөн давталтын дараа 15–30 минут урт амралт ав. Хугацааг өөрийн анхаарал, ажилдаа тааруул.'), tips: c('Put your phone out of reach, decide the next tiny action, and stand up during breaks.', 'Утсаа хол тавьж, хийх дараагийн жижиг алхмаа тодорхойлоод завсарлагаар босож хөдөл.'), iconColor: 'pink' },
  { id: 'recall', icon: '🧠', title: c('Active recall', 'Идэвхтэй сэргээн санах'), desc: c('Remember more by retrieving ideas from memory.', 'Мэдээллээ санах ойгоосоо сэргээж илүү сайн тогтоо.'), detail: c('After reading a section, close your notes and explain the key idea in your own words. Use flashcards or practice questions, then check and correct your answer.', 'Нэг хэсэг уншсаны дараа тэмдэглэлээ хааж, гол санааг өөрийн үгээр тайлбарла. Флаш карт эсвэл дасгал ашиглаад хариултаа шалгаж зас.'), tips: c('Turn headings into questions. If you cannot explain an idea simply, revisit that part.', 'Гарчгийг асуулт болго. Санааг энгийнээр тайлбарлаж чадахгүй бол тухайн хэсгийг дахин үз.'), iconColor: 'purple' },
  { id: 'spaced', icon: '📅', title: c('Spaced repetition', 'Зайтай давталт'), desc: c('Review information over time instead of cramming.', 'Шалгалтын өмнө бөөндөх бус, хугацааны зайтай давт.'), detail: c('Return to material after increasing intervals—such as the next day, a few days later, then a week later. Spend more time on ideas you almost forgot.', 'Материалаа улам урт зайтайгаар, жишээ нь маргааш, хэд хоногийн дараа, дараа нь долоо хоногийн дараа давт. Мартах шахсан зүйлдээ илүү цаг зарцуул.'), tips: c('Keep a small review schedule and mix older topics into today’s practice.', 'Жижиг давталтын хуваарь гаргаж, өмнөх сэдвийг өнөөдрийн дасгалтай холь.'), iconColor: 'green' },
  { id: 'notes', icon: '✎', title: c('Note-taking', 'Тэмдэглэл хөтлөх'), desc: c('Capture meaning, questions, and connections.', 'Утга санаа, асуулт, холбоог тэмдэглэ.'), detail: c('Use short phrases rather than copying every sentence. Organize ideas with headings, examples, diagrams, and a short summary in your own words.', 'Өгүүлбэр бүрийг хуулалгүй товч хэллэг хэрэглэ. Гарчиг, жишээ, зураглал ашиглаад өөрийн үгээр богино дүгнэлт бич.'), tips: c('After class, spend five minutes adding one question and one real-life example.', 'Хичээлийн дараа таван минут зарцуулж нэг асуулт, бодит амьдралын нэг жишээ нэм.'), iconColor: 'orange' },
  { id: 'exam', icon: '✧', title: c('Exam preparation', 'Шалгалтад бэлдэх'), desc: c('Prepare early with practice, sleep, and a plan.', 'Эртнээс дасгал, нойр, төлөвлөгөөгөөр бэлд.'), detail: c('List the topics, mark what you know, and schedule short practice sessions. Simulate exam conditions for some questions, then review mistakes to find patterns.', 'Сэдвүүдээ жагсааж, мэддэгээ тэмдэглээд богино давталтууд төлөвлө. Зарим асуултыг шалгалтын нөхцөлд хийж, дараа нь алдаагаа шинжил.'), tips: c('The night before, review lightly, prepare what you need, and prioritize a full night of sleep.', 'Өмнөх орой нь хөнгөн давтаж, хэрэгтэй зүйлээ бэлдээд сайн унтахыг чухалчил.'), iconColor: 'cyan' },
  { id: 'focus', icon: '◉', title: c('Focus & distractions', 'Төвлөрөл ба сарнилт'), desc: c('Make your study space work for your attention.', 'Сурах орчноо анхаарал төвлөрөхөд тохируул.'), detail: c('Choose one task, clear only the space you need, and silence non-essential alerts. Keep a “later” list for distracting thoughts so you can return to work without losing them.', 'Нэг ажил сонгож, хэрэгтэй орчноо цэгцэлж, шаардлагагүй мэдэгдлийг хаа. Сарниулах бодлоо “дараа” жагсаалтад бичээд ажилдаа буц.'), tips: c('Use headphones or a quiet shared space if helpful, and take a movement break when your focus fades.', 'Тустай бол чихэвч эсвэл нам гүм орчин сонгож, анхаарал суларвал хөдөлгөөний завсарлага ав.'), iconColor: 'indigo' },
  { id: 'memory', icon: '✷', title: c('Memory & understanding', 'Ой тогтоолт ба ойлголт'), desc: c('Connect new learning to ideas you already know.', 'Шинэ мэдлэгээ өмнө мэддэг зүйлтэйгээ холбо.'), detail: c('Memory improves when you make meaning: explain ideas, create examples, compare concepts, and sleep well. Understanding helps you adapt knowledge to unfamiliar questions.', 'Утга учиртай сурахад ой тогтоолт сайжирна: тайлбарлах, жишээ бүтээх, ойлголт харьцуулах, сайн унтах. Ойлголт нь мэдлэгээ шинэ асуултад хэрэглэхэд тусална.'), tips: c('Teach the idea to an imaginary beginner, then draw how its parts connect.', 'Санааг төсөөллийн анхлан суралцагчид зааж, хэсгүүдийн холбоог зур.'), iconColor: 'yellow' },
]

export const translations = {
  en: {
    navHome:'Home', navExplore:'Explore', navQuizzes:'Quizzes', navKnowledge:'Knowledge', navStudy:'Smart study', navChallenge:'Daily challenge', navDashboard:'My progress', navAbout:'About',
    heroEyebrow:'A brighter way to learn', heroTitle:'Your curiosity can take you anywhere.', heroText:'Small steps today. Extraordinary possibilities tomorrow. Find your next big idea at NEXUS.', exploreSubjects:'Explore subjects', tryQuiz:'Try a quick quiz', slogan:'Learn Smart. Explore More. Achieve More.', startLearning:'Start learning', freeAlways:'Free. Curious. Yours.', students:'curious learners', topics:'topics to explore', questions:'practice questions', todayMinutes:'minutes of learning today',
    featured:'Pick your next discovery', featuredSub:'Seven subjects. A million directions to grow.', viewAll:'Explore all subjects', dailyQuiz:'A little brain boost', takeQuiz:'Take the quiz', factDay:'A curious fact', anotherFact:'Another fact', recent:'Your next read', why:'Made for the way you learn', whySub:'Good learning should feel clear, inspiring, and yours.', whyItems:[['Learn at your pace','Explore in small steps and return whenever you like.'],['Built for real understanding','Clear explanations, useful examples, and practice that teaches.'],['Your progress stays yours','Your saved items, goals, and scores stay on this device.']],
    subjects:'Subjects', lessons:'Quick lesson', topicsLabel:'Explore these topics', definition:'Key idea', example:'See it in action', visual:'Picture it', practice:'Try this', startSubjectQuiz:'Practice this subject', allSubjects:'All subjects', backSubjects:'Back to subjects',
    quizArena:'Quiz arena', quizIntro:'Practice is how progress happens. Pick a topic and give it a go.', chooseTopic:'Choose a topic', chooseLevel:'Challenge level', easy:'Easy', medium:'Medium', hard:'Hard', questionsCount:'10 questions', startQuiz:'Start quiz', randomQuiz:'Surprise me', nextQuestion:'Next question', submitAnswer:'Check answer', correct:'That’s right!', incorrect:'Not quite', explanation:'Why?', quizFinished:'You did it!', score:'Your score', correctAnswers:'Correct', wrongAnswers:'To review', reviewWrong:'Review your answers', playAgain:'Play again', backToQuizzes:'Choose another quiz', questionOf:'Question', seconds:'seconds', selectAnswer:'Choose an answer first.', timeUp:'Time is up. Here’s the explanation.', dailyQuizLabel:'Daily quiz',
    knowledgeTitle:'Knowledge zone', knowledgeIntro:'Wonder opens doors. Follow a question into something new.', allCategories:'All facts', previous:'Previous fact', next:'Next fact', random:'Surprise fact', source:'Explore the source', factIndex:'Fact',
    studyTitle:'Study smarter, not longer.', studyIntro:'Evidence-inspired habits make learning feel lighter. Find a method that works for you.', benefits:'Why it helps', tryIt:'Make it yours', pomodoroTitle:'Focus timer', focusSession:'Focus session', breakSession:'Short break', longBreak:'Long break', startTimer:'Start', pauseTimer:'Pause', resetTimer:'Reset', planner:'Today’s plan', plannerHint:'Add a small, clear next step.', addTask:'Add task', taskPlaceholder:'What would you like to work on?', checklist:'Study checklist', checklistItems:['Choose one priority','Set up a distraction-light space','Take a screen break','Review what you learned'],
    challengeTitle:'Your daily spark', challengeIntro:'Five quick questions, one fresh fact, one new word, one little action. Progress is yours to keep.', question:'Question', challengeFact:'Today’s spark', wordOfDay:'Word to grow', challengeTask:'A tiny challenge', markDone:'I did it!', completed:'Completed today', points:'points', startChallenge:'Begin today’s challenge', challengeFinished:'Challenge complete — brilliant work!', alreadyDone:'You’ve already completed today’s challenge. See you tomorrow!', answerAll:'Finish all five questions to complete your challenge.', challengePoints:'Challenge points',
    dashboardTitle:'Your learning, at a glance.', dashboardIntro:'Every small step adds up. This dashboard is saved only on this device.', totalQuizzes:'Quizzes taken', averageScore:'Average score', accuracy:'Answer accuracy', savedMaterials:'Saved materials', recentHistory:'Recent quiz activity', noHistory:'Your story starts with one small step.', startFirst:'Try your first quiz', noSaved:'Save a subject or fact to find it here.', completedChallenges:'Challenges completed', goal:'Weekly learning goal', minutesGoal:'minutes this week', saveGoal:'Save goal', progress:'Progress', remove:'Remove', open:'Open',
    aboutTitle:'A little curiosity goes a long way.', aboutText:'NEXUS is a free learning companion for students aged 13–18. We turn big subjects into friendly explanations, thoughtful practice, and habits that help you grow — one question at a time.', aboutValues:[['Curiosity first','Questions are the beginning of every discovery.'],['Clear by design','Simple language, good examples, no gatekeeping.'],['Learning belongs to you','Your preferences and progress stay in your browser.']],
    searchPlaceholder:'Search subjects, facts, tips…', searchResults:'Search results', noResults:'No matches yet. Try another word or subject.', searchHint:'Search lessons, quizzes, facts and study tips', close:'Close', language:'Language', english:'English', mongolian:'Монгол', theme:'Theme', light:'Light', dark:'Dark', saved:'Saved', save:'Save', savedSuccess:'Saved to your learning list.', removedSuccess:'Removed from your saved list.', search:'Search', menu:'Menu', menuOpen:'Open menu', backTop:'Back to top', loading:'Getting your learning space ready…', empty:'Nothing here yet — your next step is waiting.', notificationError:'Something went wrong. Please try again.', footerTagline:'Your future starts with knowledge.', footerNote:'Made for curious minds, everywhere.', explore:'Explore', resources:'Learning resources', quickLinks:'Quick links', privacy:'Your progress stays on this device. We never need your account.', today:'Today', dayStreak:'Learning days', goalLabel:'Daily goal', minutes:'min', cancel:'Cancel', delete:'Delete', removeTask:'Remove task', addedTask:'Added to your plan.', taskRequired:'Write a task before adding it.', goalUpdated:'Your weekly goal is updated.', resetQuiz:'Restart quiz', closeDialog:'Close dialog', page:'Page',
  },
  mn: {
    navHome:'Нүүр', navExplore:'Судлах', navQuizzes:'Сорил', navKnowledge:'Сонирхолтой мэдлэг', navStudy:'Үр дүнтэй сурах', navChallenge:'Өдрийн сорил', navDashboard:'Миний ахиц', navAbout:'Бидний тухай',
    heroEyebrow:'Сурах шинэ өнгө төрх', heroTitle:'Мэдлэгээр дэлхий нээ.', heroText:'Өнөөдрийн жижиг алхам маргаашийн том боломж. NEXUS-ээс дараагийн шинэ санаагаа нээгээрэй.', exploreSubjects:'Хичээлүүдтэй танилцах', tryQuiz:'Богино сорил үзэх', slogan:'Ухаалгаар сур. Илүүг нээ. Амжилтад хүр.', startLearning:'Суралцаж эхлэх', freeAlways:'Үнэгүй. Сониуч. Чинийх.', students:'сониуч суралцагч', topics:'судлах сэдэв', questions:'дасгалын асуулт', todayMinutes:'өнөөдөр сурсан минут',
    featured:'Дараагийн нээлтээ сонго', featuredSub:'Долоон хичээл. Өсөж хөгжих хязгааргүй боломж.', viewAll:'Бүх хичээлийг үзэх', dailyQuiz:'Оюунаа сэргээх мөч', takeQuiz:'Сорил эхлэх', factDay:'Сонирхолтой баримт', anotherFact:'Өөр баримт', recent:'Дараагийн унших материал', why:'Чиний сурах арга барилд зориулсан', whySub:'Сайн суралцах нь ойлгомжтой, урамтай, чиний сонголт байх ёстой.', whyItems:[['Өөрийн хурдаар сур','Бага багаар судлаад хүссэн үедээ үргэлжлүүл.'],['Жинхэнэ ойлголтод чиглэнэ','Тодорхой тайлбар, хэрэгтэй жишээ, сургадаг дасгал.'],['Ахиц дэвшил зөвхөн чинийх','Хадгалсан зүйл, зорилго, оноо энэ төхөөрөмжид үлдэнэ.']],
    subjects:'Хичээлүүд', lessons:'Богино хичээл', topicsLabel:'Судлах сэдвүүд', definition:'Гол ойлголт', example:'Жишээгээр ойлгоё', visual:'Дүрслэн харъя', practice:'Өөрийгөө сорь', startSubjectQuiz:'Энэ хичээлээр сорих', allSubjects:'Бүх хичээл', backSubjects:'Хичээлүүд рүү буцах',
    quizArena:'Сорилын талбар', quizIntro:'Дасгал хийснээр ахиц гарна. Сэдвээ сонгоод туршаад үзээрэй.', chooseTopic:'Сэдэв сонгох', chooseLevel:'Түвшнээ сонгох', easy:'Хялбар', medium:'Дунд', hard:'Хүнд', questionsCount:'10 асуулт', startQuiz:'Сорил эхлэх', randomQuiz:'Санамсаргүй сонгох', nextQuestion:'Дараагийн асуулт', submitAnswer:'Хариултаа шалгах', correct:'Зөв байна!', incorrect:'Бараг зөв', explanation:'Яагаад?', quizFinished:'Чи чадлаа!', score:'Чиний оноо', correctAnswers:'Зөв', wrongAnswers:'Дахин үзэх', reviewWrong:'Алдаагаа шинжлэх', playAgain:'Дахин тоглох', backToQuizzes:'Өөр сорил сонгох', questionOf:'Асуулт', seconds:'секунд', selectAnswer:'Эхлээд хариултаа сонгоно уу.', timeUp:'Хугацаа дууслаа. Тайлбарыг уншаарай.', dailyQuizLabel:'Өдрийн сорил',
    knowledgeTitle:'Сонирхолтой мэдлэг', knowledgeIntro:'Гайхах мэдрэмж шинэ ертөнцийг нээнэ. Асуултаа дагаад шинэ зүйл мэдээрэй.', allCategories:'Бүх баримт', previous:'Өмнөх баримт', next:'Дараагийн баримт', random:'Санамсаргүй баримт', source:'Эх сурвалж үзэх', factIndex:'Баримт',
    studyTitle:'Удаан биш, ухаалгаар сур.', studyIntro:'Нотолгоонд суурилсан дадал суралцахыг хөнгөвчилнө. Өөрт тохирох аргаа олоорой.', benefits:'Яагаад тустай вэ', tryIt:'Хэрэгжүүлж үз', pomodoroTitle:'Төвлөрөх цаг', focusSession:'Төвлөрөх хугацаа', breakSession:'Богино амралт', longBreak:'Урт амралт', startTimer:'Эхлүүлэх', pauseTimer:'Түр зогсоох', resetTimer:'Дахин тохируулах', planner:'Өнөөдрийн төлөвлөгөө', plannerHint:'Хийх дараагийн жижиг алхмаа нэмээрэй.', addTask:'Даалгавар нэмэх', taskPlaceholder:'Юун дээр ажилламаар байна?', checklist:'Сурах дадлын жагсаалт', checklistItems:['Нэг чухал зүйлээ сонго','Сарнилт багатай орчноо бэлд','Дэлгэцээс завсарлага ав','Сурснаа эргэн сана'],
    challengeTitle:'Өдрийн оч', challengeIntro:'Таван богино асуулт, нэг шинэ баримт, нэг шинэ үг, нэг жижиг даалгавар. Ахиц чинийх.', question:'Асуулт', challengeFact:'Өнөөдрийн баримт', wordOfDay:'Шинэ үг', challengeTask:'Бяцхан даалгавар', markDone:'Хийж дуусгалаа!', completed:'Өнөөдөр дуусгасан', points:'оноо', startChallenge:'Өдрийн сорил эхлэх', challengeFinished:'Сорил дууслаа — гайхалтай!', alreadyDone:'Өнөөдрийн сорилоо аль хэдийн дуусгасан байна. Маргааш уулзъя!', answerAll:'Сорилоо дуусгахын тулд таван асуултад хариулна уу.', challengePoints:'Сорилын оноо',
    dashboardTitle:'Суралцсан зүйлсээ нэг дороос.', dashboardIntro:'Жижиг алхам бүр нийлж ахиц болдог. Энэ самбар зөвхөн таны төхөөрөмжид хадгалагдана.', totalQuizzes:'Өгсөн сорил', averageScore:'Дундаж оноо', accuracy:'Хариултын нарийвчлал', savedMaterials:'Хадгалсан материал', recentHistory:'Сүүлийн сорилын түүх', noHistory:'Чиний суралцах зам нэг жижиг алхмаас эхэлнэ.', startFirst:'Эхний сорилоо туршаарай', noSaved:'Хичээл эсвэл баримт хадгалбал энд харагдана.', completedChallenges:'Дуусгасан сорил', goal:'Долоо хоногийн сурах зорилго', minutesGoal:'энэ долоо хоногийн минут', saveGoal:'Зорилго хадгалах', progress:'Ахиц', remove:'Хасах', open:'Нээх',
    aboutTitle:'Сониуч зан холыг туулна.', aboutText:'NEXUS бол 13–18 насны сурагчдад зориулсан үнэгүй суралцах туслах. Том сэдвийг ойлгомжтой тайлбар, ухаалаг дасгал, өсөж хөгжих дадал болгон хувааж өгнө — нэг асуултаар нэг алхам.', aboutValues:[['Сониуч зан нэгдүгээрт','Асуулт бүхэн шинэ нээлтийн эхлэл.'],['Ойлгомжтойгоор бүтээв','Энгийн хэл, сайн жишээ, хүн бүрт нээлттэй.'],['Суралцах эрх чинийх','Тохиргоо, ахиц дэвшил хөтөч дээр чинь хадгалагдана.']],
    searchPlaceholder:'Хичээл, баримт, зөвлөгөө хайх…', searchResults:'Хайлтын үр дүн', noResults:'Илэрц олдсонгүй. Өөр үг эсвэл хичээлээр хайж үзээрэй.', searchHint:'Хичээл, сорил, баримт, сурах зөвлөгөө хайх', close:'Хаах', language:'Хэл', english:'English', mongolian:'Монгол', theme:'Загвар', light:'Цайвар', dark:'Бараан', saved:'Хадгалсан', save:'Хадгалах', savedSuccess:'Суралцах жагсаалтад хадгаллаа.', removedSuccess:'Хадгалсан жагсаалтаас хаслаа.', search:'Хайх', menu:'Цэс', menuOpen:'Цэс нээх', backTop:'Дээш буцах', loading:'Суралцах орчныг бэлдэж байна…', empty:'Одоогоор энд зүйл алга — дараагийн алхам чинь хүлээж байна.', notificationError:'Алдаа гарлаа. Дахин оролдоно уу.', footerTagline:'Ирээдүй чинь мэдлэгээс эхэлнэ.', footerNote:'Дэлхийн өнцөг булан бүрийн сониуч хүмүүст зориулав.', explore:'Судлах', resources:'Суралцах материал', quickLinks:'Шуурхай холбоос', privacy:'Ахиц зөвхөн энэ төхөөрөмжид хадгалагдана. Бүртгэл шаардлагагүй.', today:'Өнөөдөр', dayStreak:'Суралцсан өдөр', goalLabel:'Өдрийн зорилго', minutes:'мин', cancel:'Болих', delete:'Устгах', removeTask:'Даалгавар хасах', addedTask:'Төлөвлөгөөнд нэмлээ.', taskRequired:'Эхлээд даалгавраа бичнэ үү.', goalUpdated:'Долоо хоногийн зорилго шинэчлэгдлээ.', resetQuiz:'Сорилыг дахин эхлүүлэх', closeDialog:'Цонх хаах', page:'Хуудас',
  },
}
