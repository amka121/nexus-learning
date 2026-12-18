import { vocabulary as starterWords, vocabularyCategories as starterCategories, type VocabularyWord as StarterWord } from './advancedData'
import type { Copy } from './data'

const c = (en: string, mn: string): Copy => ({ en, mn })

export const vocabularyCategories: Copy[] = [
  ...starterCategories,
  c('Education', 'Боловсрол'), c('Health', 'Эрүүл мэнд'), c('Society', 'Нийгэм'), c('Business', 'Бизнес'),
  c('Psychology', 'Сэтгэл судлал'), c('Culture', 'Соёл'), c('Environment', 'Байгаль орчин'),
  c('Government', 'Төр засаг'), c('Economy', 'Эдийн засаг'), c('Globalization', 'Даяаршил'),
  c('Crime & justice', 'Гэмт хэрэг ба шударга ёс'), c('Media', 'Хэвлэл мэдээлэл'),
]

export type VocabularyEntry = StarterWord & {
  partOfSpeech: string
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
  americanPronunciation?: string
  synonyms: string[]
  antonyms: string[]
  wordFamily: string[]
  collocations: string[]
  difficulty: number
  ielts: boolean
}

type WordSeed = {
  word: string; meaning: string; pronunciation: string; part: string; level: VocabularyEntry['level']
  example: string; category: number; synonyms: string; antonyms?: string; family: string; collocations: string; ielts?: boolean
}

const seeds: WordSeed[] = [
  {word:'curriculum',meaning:'сургалтын хөтөлбөр',pronunciation:'/kəˈrɪkjələm/',part:'noun',level:'B2',example:'The new curriculum includes more project-based learning.',category:9,synonyms:'syllabus',family:'curricular',collocations:'national curriculum; school curriculum',ielts:true},
  {word:'attain',meaning:'хүрэх, олж авах',pronunciation:'/əˈteɪn/',part:'verb',level:'B2',example:'With steady practice, learners can attain their goals.',category:9,synonyms:'achieve; reach',antonyms:'lose',family:'attainment; attainable',collocations:'attain a goal; attain a standard',ielts:true},
  {word:'literacy',meaning:'бичиг үсгийн чадвар',pronunciation:'/ˈlɪtərəsi/',part:'noun',level:'B2',example:'Digital literacy helps students evaluate online sources.',category:9,synonyms:'reading and writing ability',family:'literate; illiterate',collocations:'digital literacy; improve literacy',ielts:true},
  {word:'wellbeing',meaning:'сайн сайхан байдал',pronunciation:'/ˌwelˈbiːɪŋ/',part:'noun',level:'B2',example:'Regular sleep supports a student’s wellbeing.',category:10,synonyms:'welfare; health',family:'well; be',collocations:'mental wellbeing; support wellbeing',ielts:true},
  {word:'symptom',meaning:'шинж тэмдэг',pronunciation:'/ˈsɪmptəm/',part:'noun',level:'B1',example:'A fever can be a symptom of an infection.',category:10,synonyms:'sign; indication',family:'symptomatic',collocations:'common symptom; show symptoms',ielts:true},
  {word:'prevent',meaning:'урьдчилан сэргийлэх',pronunciation:'/prɪˈvent/',part:'verb',level:'B1',example:'Washing hands can help prevent the spread of illness.',category:10,synonyms:'stop; avert',antonyms:'cause',family:'prevention; preventive',collocations:'prevent illness; prevent damage',ielts:true},
  {word:'equity',meaning:'тэгш шударга байдал',pronunciation:'/ˈekwəti/',part:'noun',level:'C1',example:'Equity in education means responding to different learner needs.',category:11,synonyms:'fairness',antonyms:'inequality',family:'equitable; equitably',collocations:'social equity; promote equity',ielts:true},
  {word:'community',meaning:'хамт олон, нийгэмлэг',pronunciation:'/kəˈmjuːnəti/',part:'noun',level:'A2',example:'The community organized a clean-up day.',category:11,synonyms:'neighbourhood; group',family:'communal',collocations:'local community; community support',ielts:true},
  {word:'volunteer',meaning:'сайн дурын ажилтан; сайн дураар ажиллах',pronunciation:'/ˌvɒlənˈtɪə/',part:'noun / verb',level:'B1',example:'Students volunteer at the local animal shelter.',category:11,synonyms:'helper; offer',family:'voluntary; volunteerism',collocations:'volunteer work; volunteer to help',ielts:true},
  {word:'budget',meaning:'төсөв',pronunciation:'/ˈbʌdʒɪt/',part:'noun / verb',level:'B1',example:'Our science club made a small budget for materials.',category:12,synonyms:'spending plan',family:'budgetary',collocations:'annual budget; stay within budget',ielts:true},
  {word:'innovate',meaning:'шинэ санаа нэвтрүүлэх',pronunciation:'/ˈɪnəveɪt/',part:'verb',level:'B2',example:'Small teams can innovate by testing simple ideas.',category:12,synonyms:'create; introduce',family:'innovation; innovative; innovator',collocations:'innovate in; drive innovation',ielts:true},
  {word:'consumer',meaning:'хэрэглэгч',pronunciation:'/kənˈsjuːmə/',part:'noun',level:'B1',example:'A careful consumer compares product information.',category:12,synonyms:'customer; buyer',family:'consume; consumption',collocations:'consumer choice; consumer rights',ielts:true},
  {word:'motivation',meaning:'сэдэл, урам зориг',pronunciation:'/ˌməʊtɪˈveɪʃən/',part:'noun',level:'B1',example:'A clear, achievable goal can strengthen motivation.',category:13,synonyms:'drive; encouragement',family:'motivate; motivated; motivating',collocations:'intrinsic motivation; maintain motivation',ielts:true},
  {word:'perception',meaning:'ойлголт, хүртэхүй',pronunciation:'/pəˈsepʃən/',part:'noun',level:'C1',example:'Perception can change when we learn more about a topic.',category:13,synonyms:'view; awareness',family:'perceive; perceptive',collocations:'public perception; visual perception',ielts:true},
  {word:'resilient',meaning:'даван туулах чадвартай, тэсвэртэй',pronunciation:'/rɪˈzɪliənt/',part:'adjective',level:'B2',example:'A resilient learner uses mistakes to plan the next practice.',category:13,synonyms:'adaptable; hardy',antonyms:'fragile',family:'resilience; resiliently',collocations:'resilient community; build resilience',ielts:true},
  {word:'heritage',meaning:'өв соёл',pronunciation:'/ˈherɪtɪdʒ/',part:'noun',level:'B2',example:'The museum protects the region’s cultural heritage.',category:14,synonyms:'legacy; inheritance',family:'inherit; hereditary',collocations:'cultural heritage; protect heritage',ielts:true},
  {word:'tradition',meaning:'уламжлал',pronunciation:'/trəˈdɪʃən/',part:'noun',level:'A2',example:'Sharing stories is a tradition in many families.',category:14,synonyms:'custom; practice',family:'traditional; traditionally',collocations:'local tradition; family tradition',ielts:true},
  {word:'diverse',meaning:'олон янзын',pronunciation:'/daɪˈvɜːs/',part:'adjective',level:'B2',example:'A diverse class brings many useful perspectives.',category:14,synonyms:'varied; wide-ranging',antonyms:'uniform',family:'diversity; diversify',collocations:'diverse cultures; diverse range',ielts:true},
  {word:'biodiversity',meaning:'биологийн олон янз байдал',pronunciation:'/ˌbaɪəʊdaɪˈvɜːsəti/',part:'noun',level:'C1',example:'Healthy wetlands support local biodiversity.',category:15,synonyms:'variety of life',family:'biological; diverse',collocations:'protect biodiversity; biodiversity loss',ielts:true},
  {word:'emission',meaning:'ялгаруулалт',pronunciation:'/ɪˈmɪʃən/',part:'noun',level:'B2',example:'Walking short distances can reduce vehicle emissions.',category:15,synonyms:'release; discharge',family:'emit; emitter',collocations:'carbon emissions; reduce emissions',ielts:true},
  {word:'sustainable',meaning:'тогтвортой',pronunciation:'/səˈsteɪnəbəl/',part:'adjective',level:'B2',example:'The school chose a sustainable source of energy.',category:15,synonyms:'lasting; renewable',antonyms:'unsustainable',family:'sustain; sustainability',collocations:'sustainable development; sustainable choice',ielts:true},
  {word:'legislation',meaning:'хууль тогтоомж',pronunciation:'/ˌledʒɪsˈleɪʃən/',part:'noun',level:'C1',example:'New legislation can set safety standards for public spaces.',category:16,synonyms:'law; statute',family:'legislate; legislative',collocations:'pass legislation; environmental legislation',ielts:true},
  {word:'policy',meaning:'бодлого',pronunciation:'/ˈpɒləsi/',part:'noun',level:'B2',example:'The city introduced a policy to improve road safety.',category:16,synonyms:'guideline; plan',family:'policymaker',collocations:'public policy; policy decision',ielts:true},
  {word:'regulate',meaning:'зохицуулах, журамлах',pronunciation:'/ˈreɡjəleɪt/',part:'verb',level:'C1',example:'Clear rules regulate how shared equipment is used.',category:16,synonyms:'control; govern',family:'regulation; regulator; regulatory',collocations:'regulate an industry; regulate access',ielts:true},
  {word:'income',meaning:'орлого',pronunciation:'/ˈɪnkʌm/',part:'noun',level:'B1',example:'The survey compared household income across regions.',category:17,synonyms:'earnings; revenue',family:'income',collocations:'annual income; household income',ielts:true},
  {word:'inflation',meaning:'инфляц',pronunciation:'/ɪnˈfleɪʃən/',part:'noun',level:'C1',example:'Inflation can affect the price of everyday goods.',category:17,synonyms:'rising prices',family:'inflate; inflationary',collocations:'rate of inflation; control inflation',ielts:true},
  {word:'resource',meaning:'нөөц',pronunciation:'/rɪˈzɔːs/',part:'noun',level:'B1',example:'Water is a valuable resource that communities share.',category:17,synonyms:'asset; supply',family:'resourceful; resourcefully',collocations:'natural resources; limited resources',ielts:true},
  {word:'migration',meaning:'шилжилт хөдөлгөөн',pronunciation:'/maɪˈɡreɪʃən/',part:'noun',level:'B2',example:'Seasonal migration changes where some birds feed.',category:18,synonyms:'movement; relocation',family:'migrate; migrant',collocations:'human migration; seasonal migration',ielts:true},
  {word:'interconnected',meaning:'харилцан холбоотой',pronunciation:'/ˌɪntəkəˈnektɪd/',part:'adjective',level:'C1',example:'Food systems are interconnected with climate and trade.',category:18,synonyms:'linked; related',antonyms:'separate',family:'connect; connection',collocations:'interconnected systems; closely interconnected',ielts:true},
  {word:'trade',meaning:'худалдаа',pronunciation:'/treɪd/',part:'noun / verb',level:'B1',example:'Countries trade goods and ideas across borders.',category:18,synonyms:'exchange; commerce',family:'trader; trading',collocations:'international trade; trade agreement',ielts:true},
  {word:'justice',meaning:'шударга ёс',pronunciation:'/ˈdʒʌstɪs/',part:'noun',level:'B2',example:'Fair access to legal help supports justice.',category:19,synonyms:'fairness; lawfulness',family:'just; unjust; justify',collocations:'social justice; seek justice',ielts:true},
  {word:'evidence',meaning:'нотлох баримт',pronunciation:'/ˈevɪdəns/',part:'noun',level:'B1',example:'Investigators collected evidence from the scene.',category:19,synonyms:'proof; indication',family:'evident; evidently',collocations:'strong evidence; gather evidence',ielts:true},
  {word:'prevent',meaning:'урьдчилан сэргийлэх',pronunciation:'/prɪˈvent/',part:'verb',level:'B1',example:'Education can help prevent online fraud.',category:19,synonyms:'stop; avert',antonyms:'allow',family:'prevention; preventive',collocations:'prevent crime; prevent harm',ielts:true},
  {word:'journalism',meaning:'сэтгүүл зүй',pronunciation:'/ˈdʒɜːnəlɪzəm/',part:'noun',level:'B2',example:'Responsible journalism checks claims before publishing.',category:20,synonyms:'reporting; news work',family:'journalist; journalistic',collocations:'investigative journalism; digital journalism',ielts:true},
  {word:'bias',meaning:'нэг талыг баримтлах байдал',pronunciation:'/ˈbaɪəs/',part:'noun',level:'B2',example:'Compare several sources to notice possible bias.',category:20,synonyms:'prejudice; partiality',antonyms:'impartiality',family:'biased; unbiased',collocations:'media bias; unconscious bias',ielts:true},
  {word:'verify',meaning:'шалгаж баталгаажуулах',pronunciation:'/ˈverɪfaɪ/',part:'verb',level:'B2',example:'Readers can verify the date using the original report.',category:20,synonyms:'confirm; check',family:'verification; verifiable',collocations:'verify information; verify a source',ielts:true},
  {word:'ubiquitous',meaning:'хаа сайгүй түгээмэл',pronunciation:'/juːˈbɪkwɪtəs/',part:'adjective',level:'C2',example:'Smartphones have become ubiquitous in many communities.',category:20,synonyms:'widespread; pervasive',antonyms:'rare',family:'ubiquity',collocations:'ubiquitous technology; ubiquitous presence',ielts:true},
  {word:'contentious',meaning:'маргаан дагуулсан',pronunciation:'/kənˈtenʃəs/',part:'adjective',level:'C2',example:'The class discussed a contentious issue by comparing evidence respectfully.',category:11,synonyms:'controversial; disputed',family:'contention; contentiously',collocations:'contentious issue; contentious debate',ielts:true},
  {word:'mitigate',meaning:'сөрөг нөлөөг бууруулах',pronunciation:'/ˈmɪtɪɡeɪt/',part:'verb',level:'C2',example:'Planting trees can help mitigate some effects of urban heat.',category:15,synonyms:'lessen; reduce',antonyms:'worsen',family:'mitigation; mitigative',collocations:'mitigate risk; mitigate the impact',ielts:true},
]

const levelByCategory: VocabularyEntry['level'][] = ['A2','B1','A2','B1','B1','A2','A1','A2','B1']
const oldPos: Record<string, string> = {
  curious:'adjective',borrow:'verb',usually:'adverb',decide:'verb',analyze:'verb',evidence:'noun',compare:'verb',conclude:'verb',
  assignment:'noun',schedule:'noun',subject:'noun',revise:'verb',device:'noun',privacy:'noun',algorithm:'noun',reliable:'adjective',
  organism:'noun',gravity:'noun',habitat:'noun',energy:'noun',journey:'noun',explore:'verb',luggage:'noun',destination:'noun',
  ingredient:'noun',boil:'verb',flavor:'noun',nutritious:'adjective',confident:'adjective',relieved:'adjective',frustrated:'adjective',
  proud:'adjective',shelter:'noun',drought:'noun',conserve:'verb',species:'noun',
}
const oldMeta: Record<string, { synonyms: string; antonyms?: string; family: string; collocations: string }> = {
  curious:{synonyms:'inquisitive',family:'curiosity; curiously',collocations:'curious about; curious mind'},
  borrow:{synonyms:'take temporarily',antonyms:'lend',family:'borrower; borrowing',collocations:'borrow a book; borrow from'},
  usually:{synonyms:'normally; commonly',antonyms:'rarely',family:'usual; unusual',collocations:'usually do; as usual'},
  decide:{synonyms:'choose; determine',family:'decision; decisive',collocations:'decide to do; make a decision'},
  analyze:{synonyms:'examine; study',family:'analysis; analytical',collocations:'analyze data; analyze results'},
  evidence:{synonyms:'proof; support',family:'evident; evidently',collocations:'strong evidence; evidence for'},
  compare:{synonyms:'contrast; examine',family:'comparison; comparable',collocations:'compare with; compare results'},
  conclude:{synonyms:'infer; finish',family:'conclusion; conclusive',collocations:'conclude that; draw a conclusion'},
  assignment:{synonyms:'task; project',family:'assign; assigned',collocations:'complete an assignment; school assignment'},
  schedule:{synonyms:'timetable; plan',family:'scheduled; scheduling',collocations:'study schedule; on schedule'},
  subject:{synonyms:'topic; course',family:'subjective; subject matter',collocations:'school subject; subject to'},
  revise:{synonyms:'review; edit',family:'revision; revised',collocations:'revise for an exam; revise a draft'},
  device:{synonyms:'tool; instrument',family:'devices',collocations:'digital device; mobile device'},
  privacy:{synonyms:'secrecy; confidentiality',family:'private; privately',collocations:'online privacy; privacy settings'},
  algorithm:{synonyms:'procedure; method',family:'algorithmic',collocations:'search algorithm; follow an algorithm'},
  reliable:{synonyms:'dependable; trustworthy',antonyms:'unreliable',family:'rely; reliability',collocations:'reliable source; reliable information'},
  organism:{synonyms:'living thing',family:'organismic',collocations:'living organism; single-celled organism'},
  gravity:{synonyms:'gravitational force',family:'gravitate; gravitational',collocations:'force of gravity; gravity pulls'},
  habitat:{synonyms:'natural home',family:'habitation; inhabit',collocations:'natural habitat; habitat loss'},
  energy:{synonyms:'power; vitality',family:'energetic; energize',collocations:'renewable energy; save energy'},
  journey:{synonyms:'trip; voyage',family:'journeyed',collocations:'long journey; begin a journey'},
  explore:{synonyms:'investigate; discover',family:'exploration; explorer',collocations:'explore an idea; explore a region'},
  luggage:{synonyms:'baggage',family:'luggage',collocations:'carry luggage; piece of luggage'},
  destination:{synonyms:'goal; endpoint',family:'destine; destined',collocations:'final destination; reach a destination'},
  ingredient:{synonyms:'component; element',family:'ingredients',collocations:'main ingredient; fresh ingredients'},
  boil:{synonyms:'heat; simmer',antonyms:'freeze',family:'boiled; boiling',collocations:'boil water; bring to a boil'},
  flavor:{synonyms:'taste; essence',family:'flavorful; flavoring',collocations:'add flavor; rich flavor'},
  nutritious:{synonyms:'nourishing; healthy',family:'nutrition; nutritionist',collocations:'nutritious meal; highly nutritious'},
  confident:{synonyms:'assured; self-reliant',antonyms:'uncertain',family:'confidence; confidently',collocations:'confident about; feel confident'},
  relieved:{synonyms:'reassured; relaxed',antonyms:'worried',family:'relief; relieve',collocations:'feel relieved; visibly relieved'},
  frustrated:{synonyms:'annoyed; discouraged',antonyms:'satisfied',family:'frustration; frustrate',collocations:'feel frustrated; deeply frustrated'},
  proud:{synonyms:'pleased; satisfied',antonyms:'ashamed',family:'pride; proudly',collocations:'proud of; take pride in'},
  shelter:{synonyms:'refuge; protection',family:'sheltered; sheltering',collocations:'seek shelter; animal shelter'},
  drought:{synonyms:'dry spell',antonyms:'flood',family:'drought-stricken',collocations:'severe drought; drought conditions'},
  conserve:{synonyms:'preserve; save',family:'conservation; conservationist',collocations:'conserve water; conserve energy'},
  species:{synonyms:'kind; type',family:'speciation; subspecies',collocations:'endangered species; species diversity'},
}

const oldWords: VocabularyEntry[] = starterWords.map((word, index) => {
  const meta = oldMeta[word.word] || { synonyms: '', family: word.word, collocations: '' }
  const pos = oldPos[word.word] || 'noun'
  return {
    ...word,
    partOfSpeech: pos,
    level: levelByCategory[word.category] || 'B1',
    synonyms: meta.synonyms ? meta.synonyms.split('; ') : [],
    antonyms: meta.antonyms ? meta.antonyms.split('; ') : [],
    wordFamily: meta.family.split('; '),
    collocations: meta.collocations.split('; ').filter(Boolean),
    difficulty: Math.min(5, Math.max(1, (levelByCategory[word.category] || 'B1').charCodeAt(1) - 48)),
    ielts: word.category === 1 || word.category === 3 || word.category === 4 || word.category === 8,
    americanPronunciation: index === 1 ? '/ˈbɔːroʊ/' : undefined,
  }
})

const newWords: VocabularyEntry[] = seeds.map((seed, index) => ({
  id: `nexus-${index}`, word: seed.word, meaning: seed.meaning, pronunciation: seed.pronunciation,
  example: seed.example, category: seed.category, partOfSpeech: seed.part, level: seed.level,
  synonyms: seed.synonyms.split('; '), antonyms: seed.antonyms ? seed.antonyms.split('; ') : [],
  wordFamily: seed.family.split('; '), collocations: seed.collocations.split('; '),
  difficulty: Math.max(1, seed.level.charCodeAt(1) - 48), ielts: Boolean(seed.ielts),
}))

export const vocabulary: VocabularyEntry[] = [...oldWords, ...newWords]

export const cefrLevels = [
  { value: 'all', en: 'All CEFR levels', mn: 'CEFR бүх түвшин' },
  { value: 'A1', en: 'A1 · Beginner', mn: 'A1 · Анхан шат' },
  { value: 'A2', en: 'A2 · Elementary', mn: 'A2 · Суурь шат' },
  { value: 'B1', en: 'B1 · Intermediate', mn: 'B1 · Дунд шат' },
  { value: 'B2', en: 'B2 · Upper intermediate', mn: 'B2 · Дундаас дээш' },
  { value: 'C1', en: 'C1 · Advanced', mn: 'C1 · Ахисан шат' },
  { value: 'C2', en: 'C2 · Proficiency', mn: 'C2 · Мэргэшсэн шат' },
]
