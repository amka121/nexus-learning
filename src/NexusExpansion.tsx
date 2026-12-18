import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import {
  ArrowDown, ArrowRight, BookOpen, Bookmark, Check, CheckCircle2, ChevronDown, Copy, ExternalLink, Flame,
  Globe2, Heart, Lightbulb, Pause, Play, Plus, RotateCcw, Search, Share2, Sparkles,
  Star, Target, Trash2, Trophy, Type, X,
} from 'lucide-react'
import { vocabulary, type VocabularyEntry } from './vocabularyCurriculum'
import { discoveryArticles, discoveryCategories } from './nexusContent'
import { originalPoems, poetryCategories as poemCategories } from './poetryLibrary'
import { curatedQuotes, localized as localizedPoetry, poetProfiles } from './poetryProfiles'
import type { Lang } from './data'
import { MascotPair } from './Mascots'
import { applyMovingAction, chooseMovingAiAction, createMovingGame, legalMovingActions, movingWinner, selectMovingPiece, type MovingAction, type MovingGame, type PlayerMark } from './playroomGames'
import CheckersPanel from './CheckersPanel'
import { CosmicDefenderPanel, MemoryMatchPanel } from './PlayroomArcade'
import { useAuth } from './auth/AuthProvider'
import { supabase } from './lib/supabase'

type ExpansionPage = 'discover' | 'typingArena' | 'poetry' | 'discipline' | 'playroom'
type Copy = { en: string; mn: string }
type TypingMode = 'words' | 'sentences' | 'paragraphs' | 'quotes' | 'english' | 'ielts' | 'mongolian' | 'custom'
type TypingRecord = { id: string; date: string; mode: TypingMode; seconds: number; wpm: number; rawWpm: number; accuracy: number; correct: number; incorrect: number; total: number; errors: number; challenge?: boolean }
type Habit = { id: string; title: string; category: string; days: string[] }
type Goal = { id: string; title: string; period: 'day' | 'week' | 'month'; done: boolean }
type PoemDraft = { id: string; title: string; category: string; body: string; createdAt: string; collection: string; isPublic: false }
type ChessRecord = { id: string; date: string; result: string; moves: number }
type WordQuestRecord = { date: string; guesses: string[]; solved: boolean; points: number }
type BattleRecord = { id: string; date: string; score: number; correct: number; answered: number }
type JournalEntry = { id: string; date: string; title: string; body: string }
type PlayroomGameId = 'moving' | 'classic' | 'puzzle' | 'chess' | 'secret' | 'checkers' | 'cosmic' | 'memory'
type PlayroomRecord = { id: string; date: string; game: PlayroomGameId; outcome: string; moves: number; score?: number; seconds?: number }
type ChessHint = { from: string; to: string; reason: Copy }
type StoredExpansion = {
  discoveryBookmarks: string[]
  typingRecords: TypingRecord[]
  typingSavedWords: string[]
  poemFavorites: string[]
  poemBookmarks: string[]
  quoteFavorites: string[]
  poemsRead: string[]
  poemCollections: string[]
  poemJournal: PoemDraft[]
  habits: Habit[]
  goals: Goal[]
  readingChallengeDays: string[]
  studyChallengeDays: string[]
  reflections: Record<string, { learned: string; wentWell: string; improve: string; tomorrow: string }>
  puzzle: { board: number[][]; pieces: (number[][] | null)[]; score: number; best: number; history: number[]; moves: number; paused: boolean; over: boolean; daily: boolean }
  chessRecords: ChessRecord[]
  wordQuestRecords: WordQuestRecord[]
  vocabularyBattleRecords: BattleRecord[]
  journalEntries: JournalEntry[]
  playroomRecords: PlayroomRecord[]
  playroomFavorites: PlayroomGameId[]
}

const STORAGE_KEY = 'nexus-3-local-features'
const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const copy = (en: string, mn: string): Copy => ({ en, mn })
const tx = (value: Copy, lang: Lang) => value[lang]
const blankBoard = () => Array.from({ length: 8 }, () => Array(8).fill(0) as number[])
const shapes: number[][][] = [
  [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
]
const randomPieces = () => Array.from({ length: 3 }, () => shapes[Math.floor(Math.random() * shapes.length)])
const defaultPuzzle = () => ({ board: blankBoard(), pieces: randomPieces(), score: 0, best: 0, history: [] as number[], moves: 0, paused: false, over: false, daily: false })
const defaultStore = (): StoredExpansion => ({
  discoveryBookmarks: [], typingRecords: [], typingSavedWords: [], poemFavorites: [], poemBookmarks: [], quoteFavorites: [], poemsRead: [], poemCollections: ['My Poems'], poemJournal: [],
  habits: [
    { id: 'starter-reading', title: 'Read for 10 minutes', category: 'learning', days: [] },
    { id: 'starter-plan', title: 'Choose one priority', category: 'wellbeing', days: [] },
  ],
  goals: [], readingChallengeDays: [], studyChallengeDays: [], reflections: {}, puzzle: defaultPuzzle(), chessRecords: [],
  wordQuestRecords: [], vocabularyBattleRecords: [], journalEntries: [], playroomRecords: [], playroomFavorites: [],
})
const readStore = (): StoredExpansion => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<StoredExpansion>
    const base = defaultStore()
    return {
      ...base, ...raw,
      discoveryBookmarks: Array.isArray(raw.discoveryBookmarks) ? raw.discoveryBookmarks : [],
      typingRecords: Array.isArray(raw.typingRecords) ? raw.typingRecords.map(record => ({ ...record, rawWpm: record.rawWpm ?? record.wpm ?? 0, total: record.total ?? ((record.correct ?? 0) + (record.incorrect ?? 0)) })) : [],
      typingSavedWords: Array.isArray(raw.typingSavedWords) ? raw.typingSavedWords : [],
      poemFavorites: Array.isArray(raw.poemFavorites) ? raw.poemFavorites : [],
      poemBookmarks: Array.isArray(raw.poemBookmarks) ? raw.poemBookmarks : [],
      quoteFavorites: Array.isArray(raw.quoteFavorites) ? raw.quoteFavorites : [],
      poemsRead: Array.isArray(raw.poemsRead) ? raw.poemsRead : [],
      poemCollections: Array.isArray(raw.poemCollections) ? raw.poemCollections : ['My Poems'],
      poemJournal: Array.isArray(raw.poemJournal) ? raw.poemJournal.map(poem => ({ ...poem, collection: poem.collection || 'My Poems', isPublic: false })) : [],
      habits: Array.isArray(raw.habits) ? raw.habits : base.habits,
      goals: Array.isArray(raw.goals) ? raw.goals : [],
      readingChallengeDays: Array.isArray(raw.readingChallengeDays) ? raw.readingChallengeDays : [],
      studyChallengeDays: Array.isArray(raw.studyChallengeDays) ? raw.studyChallengeDays : [],
      reflections: raw.reflections && typeof raw.reflections === 'object' ? raw.reflections : {},
      puzzle: { ...base.puzzle, ...(raw.puzzle || {}) },
      chessRecords: Array.isArray(raw.chessRecords) ? raw.chessRecords : [],
      wordQuestRecords: Array.isArray(raw.wordQuestRecords) ? raw.wordQuestRecords : [],
      vocabularyBattleRecords: Array.isArray(raw.vocabularyBattleRecords) ? raw.vocabularyBattleRecords : [],
      journalEntries: Array.isArray(raw.journalEntries) ? raw.journalEntries : [],
      playroomRecords: Array.isArray(raw.playroomRecords) ? raw.playroomRecords : [],
      playroomFavorites: Array.isArray(raw.playroomFavorites) ? raw.playroomFavorites : [],
    }
  } catch { return defaultStore() }
}

const wordPool = 'curious explore discover bright careful create focus learn wonder connect reflect notice solve imagine patient thoughtful journey evidence pattern culture orbit gentle question adventure reason nature design memory'.split(' ')
const sentencePool = [
  'Small questions can lead to thoughtful discoveries.',
  'A clear plan makes a difficult task easier to begin.',
  'Learning grows when we practise, reflect, and try again.',
  'Good ideas become stronger when we test them with evidence.',
]
const paragraphs = [
  'A map is more than a picture of places. It is a model that selects details for a purpose. A hiking map may emphasize trails and elevation, while a transit map focuses on routes and stations. Every map asks its reader to interpret symbols and scale.',
  'Memory is strengthened by retrieving ideas, not only rereading them. After studying a short section, close the book and explain the main idea in your own words. Then return to the material and notice what you missed. This gentle cycle helps learning become more durable.',
]
const ieltsPractice = 'Public parks offer more than open space. They give people a place to exercise, meet neighbours, and experience nature within a city. However, maintaining a park requires thoughtful planning, accessible design, and long-term investment. Communities can help by sharing how these spaces are used and what improvements would make them more welcoming.'
const mongolianPractice = 'Өдөр бүрийн жижиг дадал суралцахад тусалдаг. Хичээлийн зорилгоо тодорхойлж, анхаарал сарниулах зүйлсээ багасгаад, богино хугацаанд төвлөрөн ажиллаарай. Дараа нь юу ойлгосноо эргэн санахад мэдлэг илүү тогтоцтой болно.'
const dailyQuotes: { text: Copy; author: string; note: Copy }[] = [
  { text: copy('A question is a small door; curiosity is the hand that opens it.', 'Асуулт бол жижиг хаалга, сониуч зан түүнийг нээх гар юм.'), author: 'NEXUS original', note: copy('Learning begins when we make room to ask, test, and revise.', 'Асууж, шалгаж, бодлоо засах зай гаргахад суралцах эхэлдэг.') },
  { text: copy('Rest is not the opposite of progress; it is part of its rhythm.', 'Амралт ахицын эсрэг зүйл биш, харин түүний хэмнэлийн нэг хэсэг.'), author: 'NEXUS original', note: copy('A sustainable pace makes it easier to return with attention.', 'Тогтвортой хэмнэл анхаарлаа төвлөрүүлэн эргэн суралцахад тусална.') },
  { text: copy('A useful mistake leaves a map of what to try next.', 'Хэрэгтэй алдаа дараа нь юуг турших газрын зураг үлдээнэ.'), author: 'NEXUS original', note: copy('Reflection turns an attempt into information, not a judgment about a person.', 'Эргэцүүлэл оролдлогыг хүнийг дүгнэх шүүлт биш, мэдээлэл болгодог.') },
  { text: copy('Small practice, returned to often, can outgrow a perfect plan.', 'Байнга давтсан жижиг дадал төгс төлөвлөгөөнөөс илүү үр дүнтэй байж болно.'), author: 'NEXUS original', note: copy('Choose one manageable action and build from there.', 'Давахад боломжтой нэг алхам сонгоод түүнээс үргэлжлүүлээрэй.') },
  { text: copy('Listen long enough for another person’s meaning to arrive.', 'Өөр хүний санаа хүрч иртэл хангалттай удаан сонс.'), author: 'NEXUS original', note: copy('Careful listening makes space for clearer questions and kinder replies.', 'Анхааралтай сонсох нь тодорхой асуулт, зөөлөн хариултад зай гаргана.') },
  { text: copy('The page ahead is not a test of who you were yesterday.', 'Өмнөх хуудас өчигдөр хэн байсныг шалгах шалгалт биш.'), author: 'NEXUS original', note: copy('A fresh start can be practical and modest: one line, one problem, one try.', 'Шинээр эхлэх нь энгийн байж болно: нэг мөр, нэг бодлого, нэг оролдлого.') },
  { text: copy('Wonder is a way of paying attention.', 'Гайхах мэдрэмж бол анхаарал хандуулах нэг арга.'), author: 'NEXUS original', note: copy('Noticing one detail can lead to a bigger idea worth exploring.', 'Нэг нарийн зүйлийг анзаарах нь судлах үнэ цэнтэй том санаанд хүргэж болно.') },
]
const questWords = [
  { word: 'PLANT', clue: copy('A living thing that grows toward light.', 'Гэрэл рүү ургадаг амьд биет.'), meaning: 'Ургамал' },
  { word: 'BRAVE', clue: copy('Facing something difficult with courage.', 'Хэцүү зүйлтэй зоригтой нүүр тулах.'), meaning: 'Зоригтой' },
  { word: 'LIGHT', clue: copy('It helps you see, and travels from stars.', 'Харахад тусалж, одноос ирдэг зүйл.'), meaning: 'Гэрэл' },
  { word: 'RIVER', clue: copy('A natural stream of water moving toward a lake or sea.', 'Нуур эсвэл далай руу урсах байгалийн ус.'), meaning: 'Гол' },
  { word: 'LEARN', clue: copy('To gain knowledge or a new skill through study or practice.', 'Суралцах, дадлагаар мэдлэг эсвэл чадвар эзэмших.'), meaning: 'Сурах' },
  { word: 'PEACE', clue: copy('A calm state without conflict or disturbance.', 'Зөрчил, үймээнгүй тайван байдал.'), meaning: 'Амар амгалан' },
  { word: 'DREAM', clue: copy('A hope or ambition for the future.', 'Ирээдүйн хүсэл, тэмүүлэл.'), meaning: 'Мөрөөдөл' },
]
const dailyIndex = (values: unknown[]) => {
  const date = today()
  const seed = Array.from(date).reduce((sum, character) => sum + character.charCodeAt(0), 0)
  return values.length ? seed % values.length : 0
}
const quotePractice = dailyQuotes[dailyIndex(dailyQuotes)].text.en
const makePrompt = (mode: TypingMode, customText: string, wordCount = 65) => {
  if (mode === 'custom') return customText.trim() || sentencePool[0]
  if (mode === 'quotes') return quotePractice
  if (mode === 'english') return sentencePool[Math.floor(Math.random() * sentencePool.length)]
  if (mode === 'sentences') return Array.from({ length: 8 }, () => sentencePool[Math.floor(Math.random() * sentencePool.length)]).join(' ')
  if (mode === 'paragraphs') return `${paragraphs[Math.floor(Math.random() * paragraphs.length)]} ${paragraphs[Math.floor(Math.random() * paragraphs.length)]}`
  if (mode === 'ielts') return ieltsPractice
  if (mode === 'mongolian') return mongolianPractice
  return Array.from({ length: wordCount }, () => wordPool[Math.floor(Math.random() * wordPool.length)]).join(' ')
}
const localDate = (date: string, lang: Lang) => new Date(`${date}T12:00:00`).toLocaleDateString(lang === 'en' ? 'en-US' : 'mn-MN', { month: 'short', day: 'numeric' })
const formatClock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const poemBody = (poem: (typeof originalPoems)[number], lang: Lang) => poem.translation?.language === lang ? poem.translation.text : poem.text
const poemTextLanguage = (poem: (typeof originalPoems)[number], lang: Lang) => poem.translation?.language === lang ? lang : poem.language
const poemLines = (poem: (typeof originalPoems)[number], lang: Lang) => poemBody(poem, lang).split('|')
const findPoemCategory = (id: string) => poemCategories.find(category => category.id === id)
const readingMinutes = (poem: (typeof originalPoems)[number]) => Math.max(1, Math.ceil(poem.text.split(/\s+/).length / 180))
const typingStreak = (records: TypingRecord[]) => {
  const activeDays = new Set(records.map(record => record.date))
  const cursor = new Date()
  if (!activeDays.has(today())) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (activeDays.has(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`)) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

type Props = {
  page: ExpansionPage
  lang: Lang
  mascotsEnabled: boolean
  initialSearch?: string
  searchRevision: number
  onToast: (message: string) => void
  onSaveVocabularyWord: (id: string) => void
}

export default function NexusExpansion({ page, lang, mascotsEnabled, initialSearch = '', searchRevision, onToast, onSaveVocabularyWord }: Props) {
  const auth = useAuth()
  const [store, setStore] = useState<StoredExpansion>(readStore)
  const [query, setQuery] = useState(initialSearch)
  const [selectedCategory, setSelectedCategory] = useState(-1)
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null)
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false)
  const [articleAnswer, setArticleAnswer] = useState<boolean | null>(null)
  const [typingMode, setTypingMode] = useState<TypingMode>('words')
  const [typingPrompt, setTypingPrompt] = useState(() => makePrompt('words', ''))
  const [typingCount, setTypingCount] = useState(25)
  const [testKind, setTestKind] = useState<'time' | 'words'>('time')
  const [typingText, setTypingText] = useState('')
  const [customText, setCustomText] = useState('')
  const [duration, setDuration] = useState(30)
  const [activeDuration, setActiveDuration] = useState(30)
  const [customSeconds, setCustomSeconds] = useState(45)
  const [typingStartedAt, setTypingStartedAt] = useState<number | null>(null)
  const [typingRunning, setTypingRunning] = useState(false)
  const [typingFinished, setTypingFinished] = useState(false)
  const [virtualKeyboard, setVirtualKeyboard] = useState(false)
  const [typingTheme, setTypingTheme] = useState<'pastel' | 'cream' | 'midnight'>('pastel')
  const [typingFont, setTypingFont] = useState<'sans' | 'serif' | 'mono'>('sans')
  const [caretStyle, setCaretStyle] = useState<'line' | 'block' | 'underline'>('line')
  const [pressedKey, setPressedKey] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(30)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [poemCategory, setPoemCategory] = useState('all')
  const [poemFavoritesOnly, setPoemFavoritesOnly] = useState(false)
  const [poemSort, setPoemSort] = useState<'featured' | 'title' | 'shortest'>('featured')
  const [showPoemAnalysis, setShowPoemAnalysis] = useState(false)
  const [readerSize, setReaderSize] = useState(18)
  const [readerSpacing, setReaderSpacing] = useState(1.9)
  const [readerDark, setReaderDark] = useState(false)
  const [readerFullscreen, setReaderFullscreen] = useState(false)
  const [poemEditing, setPoemEditing] = useState<string | null>(null)
  const [poemCollection, setPoemCollection] = useState('all')
  const [collectionName, setCollectionName] = useState('')
  const [draftCollection, setDraftCollection] = useState('')
  const [wordGuess, setWordGuess] = useState('')
  const [battleLevel, setBattleLevel] = useState<'all' | VocabularyEntry['level']>('all')
  const [battleRunning, setBattleRunning] = useState(false)
  const [battleEndsAt, setBattleEndsAt] = useState<number | null>(null)
  const [battleSecondsLeft, setBattleSecondsLeft] = useState(30)
  const [battleScore, setBattleScore] = useState(0)
  const [battleCorrect, setBattleCorrect] = useState(0)
  const [battleAnswered, setBattleAnswered] = useState(0)
  const [battleQuestion, setBattleQuestion] = useState<VocabularyEntry | null>(null)
  const [battleOptions, setBattleOptions] = useState<VocabularyEntry[]>([])
  const [battleSelected, setBattleSelected] = useState<string | null>(null)
  const [journalTitle, setJournalTitle] = useState('')
  const [journalBody, setJournalBody] = useState('')
  const [selectedPoem, setSelectedPoem] = useState<string>(originalPoems[0].id)
  const [poemTitle, setPoemTitle] = useState('')
  const [poemText, setPoemText] = useState('')
  const [draftCategory, setDraftCategory] = useState('self')
  const [habitTitle, setHabitTitle] = useState('')
  const [goalTitle, setGoalTitle] = useState('')
  const [goalPeriod, setGoalPeriod] = useState<Goal['period']>('week')
  const [reflection, setReflection] = useState({ learned: '', wentWell: '', improve: '', tomorrow: '' })
  const [gameTab, setGameTab] = useState<PlayroomGameId>('moving')
  const [playroomSearch, setPlayroomSearch] = useState('')
  const [playroomCategory, setPlayroomCategory] = useState<'all' | 'strategy' | 'multiplayer' | 'arcade' | 'puzzle'>('all')
  const [movingGame, setMovingGame] = useState<MovingGame>(() => createMovingGame())
  const [movingMode, setMovingMode] = useState<'local' | 'ai'>('local')
  const [movingDifficulty, setMovingDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [movingSnapshots, setMovingSnapshots] = useState<MovingGame[]>([])
  const [classicBoard, setClassicBoard] = useState<(PlayerMark | null)[]>(Array(9).fill(null))
  const [classicTurn, setClassicTurn] = useState<PlayerMark>('X')
  const [classicResult, setClassicResult] = useState<PlayerMark | 'draw' | null>(null)
  const [classicHistory, setClassicHistory] = useState<{ board: (PlayerMark | null)[]; turn: PlayerMark; result: PlayerMark | 'draw' | null }[]>([])
  const [secretStage, setSecretStage] = useState<'setup' | 'guess' | 'finished'>('setup')
  const [secretMode, setSecretMode] = useState<'classic' | 'survival' | 'points' | 'custom'>('classic')
  const [secretPlayerCount, setSecretPlayerCount] = useState(2)
  const [secretNames, setSecretNames] = useState(['Nova', 'Orion', 'Luna', 'Atlas', 'Echo', 'Comet'])
  const [secretPlayers, setSecretPlayers] = useState<{ name: string; color: string; score: number; lives: number; active: boolean }[]>([])
  const [secretPlayerIndex, setSecretPlayerIndex] = useState(0)
  const [secretSize, setSecretSize] = useState(4)
  const [secretBombCount, setSecretBombCount] = useState(4)
  const [secretMistakes, setSecretMistakes] = useState(3)
  const [secretBombs, setSecretBombs] = useState<number[]>([])
  const [secretRevealed, setSecretRevealed] = useState<number[]>([])
  const [secretOutcome, setSecretOutcome] = useState<string | null>(null)
  const [secretSound, setSecretSound] = useState(false)
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)
  const [chessFen, setChessFen] = useState(() => new Chess().fen())
  const [chessSelected, setChessSelected] = useState<string | null>(null)
  const [chessLastMove, setChessLastMove] = useState<{ from: string; to: string } | null>(null)
  const [chessPromotion, setChessPromotion] = useState<'q' | 'r' | 'b' | 'n'>('q')
  const [chessRunning, setChessRunning] = useState(false)
  const [chessTimerEnabled, setChessTimerEnabled] = useState(false)
  const [chessResult, setChessResult] = useState('')
  const [chessHintLevel, setChessHintLevel] = useState<'basic' | 'strategic' | 'advanced'>('basic')
  const [chessHint, setChessHint] = useState<ChessHint | null>(null)
  const [chessClocks, setChessClocks] = useState({ w: 600, b: 600 })
  const [chessMoveRevision, setChessMoveRevision] = useState(0)
  const chessGame = useRef(new Chess())
  const chessClockRef = useRef(chessClocks)
  const typingFinishedRef = useRef(false)
  const typingTextRef = useRef('')
  const typingPromptRef = useRef(typingPrompt)
  const battleScoreRef = useRef(0)
  const battleCorrectRef = useRef(0)
  const battleAnsweredRef = useRef(0)
  const battleFinishedRef = useRef(false)
  const chessFinishedRef = useRef(false)
  const chessResultRef = useRef<(result: string) => void>(() => undefined)
  const movingRoundId = useRef(`${Date.now()}`)
  const classicRoundId = useRef(`${Date.now()}`)
  const secretRoundId = useRef(`${Date.now()}`)
  const puzzleRoundId = useRef(`${Date.now()}`)
  const poetryAccountLoaded = useRef<string | null>(null)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)) }
    catch { onToast(lang === 'en' ? 'Could not save this feature data in local storage.' : 'Энэ мэдээллийг хөтчийн дотоод санах ойд хадгалж чадсангүй.') }
  }, [store, lang, onToast])
  useEffect(() => {
    const userId = auth.user?.id
    const client = supabase
    if (!userId || !client) {
      poetryAccountLoaded.current = null
      return
    }
    let active = true
    poetryAccountLoaded.current = null
    const loadPoetryProgress = async () => {
      const { data, error } = await client.from('learning_progress').select('settings').eq('user_id', userId).maybeSingle()
      if (error) {
        onToast(lang === 'en' ? 'Could not load saved learning progress from your account; this device copy is unchanged.' : 'Бүртгэлээс хадгалсан ахицыг уншиж чадсангүй; энэ төхөөрөмжийн хуулбар хэвээр.')
        return
      }
      if (!active) return
      const settings = data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings) ? data.settings as Record<string, unknown> : {}
      const remote = settings.nexusPoetry && typeof settings.nexusPoetry === 'object' && !Array.isArray(settings.nexusPoetry) ? settings.nexusPoetry as Record<string, unknown> : {}
      const stringList = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
      const remoteFavorites = stringList(remote.poemFavorites)
      const remoteBookmarks = stringList(remote.poemBookmarks)
      const remoteQuotes = stringList(remote.quoteFavorites)
      const remoteRead = stringList(remote.poemsRead)
      const remotePlayroom = settings.nexusPlayroom && typeof settings.nexusPlayroom === 'object' && !Array.isArray(settings.nexusPlayroom) ? settings.nexusPlayroom as Record<string, unknown> : {}
      const validGames: PlayroomGameId[] = ['moving', 'classic', 'puzzle', 'chess', 'secret', 'checkers', 'cosmic', 'memory']
      const remoteFavoriteGames = Array.isArray(remotePlayroom.favorites) ? remotePlayroom.favorites.filter((item): item is PlayroomGameId => typeof item === 'string' && validGames.includes(item as PlayroomGameId)) : []
      const remotePuzzleBest = typeof remotePlayroom.puzzleBest === 'number' && Number.isFinite(remotePlayroom.puzzleBest) ? remotePlayroom.puzzleBest : 0
      const remoteRecords: PlayroomRecord[] = []
      if (Array.isArray(remotePlayroom.records)) {
        for (const value of remotePlayroom.records) {
          if (!value || typeof value !== 'object' || Array.isArray(value)) continue
          const item = value as Record<string, unknown>
          if (typeof item.id !== 'string' || typeof item.date !== 'string' || typeof item.game !== 'string' || !validGames.includes(item.game as PlayroomGameId) || typeof item.outcome !== 'string' || typeof item.moves !== 'number') continue
          remoteRecords.push({ id: item.id, date: item.date, game: item.game as PlayroomGameId, outcome: item.outcome, moves: item.moves, ...(typeof item.score === 'number' ? { score: item.score } : {}), ...(typeof item.seconds === 'number' ? { seconds: item.seconds } : {}) })
        }
      }
      const remoteChessRecords: ChessRecord[] = []
      if (Array.isArray(remotePlayroom.chessRecords)) {
        for (const value of remotePlayroom.chessRecords) {
          if (!value || typeof value !== 'object' || Array.isArray(value)) continue
          const item = value as Record<string, unknown>
          if (typeof item.id === 'string' && typeof item.date === 'string' && typeof item.result === 'string' && typeof item.moves === 'number') remoteChessRecords.push({ id: item.id, date: item.date, result: item.result, moves: item.moves })
        }
      }
      setStore(current => ({
        ...current,
        poemFavorites: [...new Set([...current.poemFavorites, ...remoteFavorites])],
        poemBookmarks: [...new Set([...current.poemBookmarks, ...remoteBookmarks])],
        quoteFavorites: [...new Set([...current.quoteFavorites, ...remoteQuotes])],
        poemsRead: [...new Set([...current.poemsRead, ...remoteRead])],
        playroomRecords: [...new Map([...remoteRecords, ...current.playroomRecords].map(record => [record.id, record])).values()].slice(0, 100),
        chessRecords: [...new Map([...remoteChessRecords, ...current.chessRecords].map(record => [record.id, record])).values()].slice(0, 50),
        playroomFavorites: [...new Set([...current.playroomFavorites, ...remoteFavoriteGames])],
        puzzle: { ...current.puzzle, best: Math.max(current.puzzle.best, remotePuzzleBest) },
      }))
      poetryAccountLoaded.current = userId
    }
    void loadPoetryProgress()
    return () => { active = false }
  }, [auth.user?.id])
  useEffect(() => {
    const userId = auth.user?.id
    if (!userId || poetryAccountLoaded.current !== userId) return
    const timeout = window.setTimeout(() => {
      void auth.syncProgress({
        settings: {
          nexusPoetry: {
            poemFavorites: store.poemFavorites,
            poemBookmarks: store.poemBookmarks,
            quoteFavorites: store.quoteFavorites,
            poemsRead: store.poemsRead,
          },
          nexusPlayroom: {
            records: store.playroomRecords,
            chessRecords: store.chessRecords,
            favorites: store.playroomFavorites,
            puzzleBest: store.puzzle.best,
          },
        },
      }).then(({ error }) => {
        if (error) onToast(lang === 'en' ? 'Poetry progress could not sync; your device copy is saved.' : 'Яруу найргийн ахиц синк хийгдсэнгүй; төхөөрөмжийн хуулбар хадгалагдсан.')
      })
    }, 500)
    return () => window.clearTimeout(timeout)
  }, [auth.user?.id, store.poemFavorites, store.poemBookmarks, store.quoteFavorites, store.poemsRead, store.playroomRecords, store.chessRecords, store.playroomFavorites, store.puzzle.best])
  useEffect(() => { setQuery(initialSearch) }, [initialSearch, searchRevision])
  useEffect(() => {
    if (!typingRunning || typingStartedAt === null) return
    const timer = window.setInterval(() => {
      if (testKind === 'words') {
        setSecondsLeft(Math.floor((Date.now() - typingStartedAt) / 1000))
        return
      }
      const remaining = Math.max(0, Math.ceil((typingStartedAt + activeDuration * 1000 - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0) finishTyping()
    }, 200)
    return () => window.clearInterval(timer)
  }, [typingRunning, typingStartedAt, activeDuration, testKind])
  useEffect(() => {
    if (!battleRunning || battleEndsAt === null) return
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((battleEndsAt - Date.now()) / 1000))
      setBattleSecondsLeft(remaining)
      if (remaining === 0) finishVocabularyBattle()
    }, 200)
    return () => window.clearInterval(timer)
  }, [battleRunning, battleEndsAt])
  useEffect(() => {
    if (!chessRunning || !chessTimerEnabled || page !== 'playroom' || gameTab !== 'chess' || chessResult) return
    const timer = window.setInterval(() => {
      const turn = chessGame.current.turn()
      const next = { ...chessClockRef.current, [turn]: Math.max(0, chessClockRef.current[turn] - 1) }
      chessClockRef.current = next
      setChessClocks(next)
      if (next[turn] === 0) chessResultRef.current(turn === 'w' ? 'Black wins on time' : 'White wins on time')
    }, 1000)
    return () => window.clearInterval(timer)
  }, [chessRunning, chessTimerEnabled, page, gameTab, chessResult, chessMoveRevision])
  useEffect(() => {
    const entry = store.reflections[today()]
    setReflection(entry || { learned: '', wentWell: '', improve: '', tomorrow: '' })
  }, [store.reflections])
  useEffect(() => {
    if (page === 'poetry' && selectedPoem && !store.poemsRead.includes(selectedPoem)) {
      setStore(current => ({ ...current, poemsRead: [...current.poemsRead, selectedPoem] }))
    }
  }, [page, selectedPoem, store.poemsRead])

  const filteredDiscoveries = useMemo(() => discoveryArticles.filter(article => {
    const text = `${article.title.en} ${article.title.mn} ${article.summary.en} ${article.summary.mn} ${article.fact.en} ${article.fact.mn} ${discoveryCategories[article.category].label.en} ${discoveryCategories[article.category].label.mn}`.toLocaleLowerCase()
    return (selectedCategory < 0 || article.category === selectedCategory)
      && (!showBookmarksOnly || store.discoveryBookmarks.includes(article.id))
      && text.includes(query.trim().toLocaleLowerCase())
  }), [query, selectedCategory, showBookmarksOnly, store.discoveryBookmarks])
  const activeArticle = discoveryArticles.find(item => item.id === selectedArticle) || null
  const dailyArticle = discoveryArticles[new Date().getDate() % discoveryArticles.length]
  const filteredPoems = useMemo(() => originalPoems.filter(poem => {
    const text = `${poem.title.en} ${poem.title.mn} ${poem.category} ${poemBody(poem, lang)} ${poem.description.en} ${poem.description.mn}`.toLocaleLowerCase()
    return (poemCategory === 'all' || poem.category === poemCategory)
      && (!poemFavoritesOnly || store.poemFavorites.includes(poem.id))
      && (!query || text.includes(query.toLocaleLowerCase()))
  }).sort((a, b) => poemSort === 'title' ? a.title.en.localeCompare(b.title.en) : poemSort === 'shortest' ? poemBody(a, lang).split(/\s+/).length - poemBody(b, lang).split(/\s+/).length : originalPoems.indexOf(a) - originalPoems.indexOf(b)), [lang, poemCategory, poemFavoritesOnly, poemSort, query, store.poemFavorites])
  const activePoem = originalPoems.find(poem => poem.id === selectedPoem) || originalPoems[0]
  const typingChars = Array.from(typingText)
  const promptChars = Array.from(typingPrompt)
  const typedCorrect = typingChars.reduce((sum, char, index) => sum + Number(char === promptChars[index]), 0)
  const liveAccuracy = typingChars.length ? Math.round(typedCorrect / typingChars.length * 100) : 100
  const elapsed = typingStartedAt === null ? 0 : Math.max(1, testKind === 'words' ? (Date.now() - typingStartedAt) / 1000 : Math.min(activeDuration, (Date.now() - typingStartedAt) / 1000))
  const liveWpm = Math.round(typedCorrect / 5 / (Math.max(1, elapsed) / 60))
  const averageWpm = store.typingRecords.length ? Math.round(store.typingRecords.reduce((sum, item) => sum + item.wpm, 0) / store.typingRecords.length) : 0
  const personalBest = Math.max(0, ...store.typingRecords.map(item => item.wpm))
  const weekRecords = store.typingRecords.filter(item => item.date >= (() => { const date = new Date(); date.setDate(date.getDate() - 6); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` })())
  const monthRecords = store.typingRecords.filter(item => item.date.slice(0, 7) === today().slice(0, 7))
  const habitCompletions = store.habits.reduce((sum, habit) => sum + Number(habit.days.includes(today())), 0)

  function finishTyping(finalText = typingTextRef.current) {
    if (typingFinishedRef.current || typingStartedAt === null) return
    typingFinishedRef.current = true
    const elapsedMs = Date.now() - typingStartedAt
    const durationMs = Math.max(1000, testKind === 'words' ? elapsedMs : Math.min(activeDuration * 1000, elapsedMs))
    const chars = Array.from(finalText)
    const prompt = Array.from(typingPromptRef.current)
    const correct = chars.reduce((sum, char, index) => sum + Number(char === prompt[index]), 0)
    const incorrect = Math.max(0, chars.length - correct)
    const wpm = Math.round(correct / 5 / (durationMs / 60000))
    const rawWpm = Math.round(chars.length / 5 / (durationMs / 60000))
    const accuracy = chars.length ? Math.round(correct / chars.length * 100) : 0
    const record: TypingRecord = { id: `${Date.now()}`, date: today(), mode: typingMode, seconds: Math.max(1, Math.round(durationMs / 1000)), wpm, rawWpm, accuracy, correct, incorrect, total: chars.length, errors: incorrect, challenge: testKind === 'time' && typingMode === 'custom' && activeDuration === 60 && typingPromptRef.current === ieltsPractice }
    setStore(current => ({ ...current, typingRecords: [record, ...current.typingRecords].slice(0, 100) }))
    setTypingRunning(false)
    setTypingFinished(true)
    setSecondsLeft(Math.max(0, Math.ceil((typingStartedAt + activeDuration * 1000 - Date.now()) / 1000)))
  }

  const startTyping = () => {
    const seconds = testKind === 'words' ? 3600 : duration === 0 ? Math.max(5, Math.min(600, customSeconds)) : duration
    const prompt = testKind === 'words' ? Array.from({ length: typingCount }, () => wordPool[Math.floor(Math.random() * wordPool.length)]).join(' ') : makePrompt(typingMode, customText, 120)
    setActiveDuration(seconds)
    setTypingPrompt(prompt)
    typingPromptRef.current = prompt
    setTypingText('')
    typingTextRef.current = ''
    setTypingStartedAt(Date.now())
    setSecondsLeft(seconds)
    setTypingFinished(false)
    typingFinishedRef.current = false
    setTypingRunning(true)
  }
  const resetTyping = () => {
    setTypingRunning(false)
    setTypingFinished(false)
    typingFinishedRef.current = false
    setTypingStartedAt(null)
    setTypingText('')
    const nextPrompt = makePrompt(typingMode, customText)
    setTypingPrompt(nextPrompt)
    typingPromptRef.current = nextPrompt
    typingTextRef.current = ''
    setSecondsLeft(testKind === 'words' ? 0 : duration || customSeconds)
  }
  const handleTyping = (value: string) => {
    const next = Array.from(value).slice(0, promptChars.length).join('')
    typingTextRef.current = next
    setTypingText(next)
    if (Array.from(next).length >= promptChars.length && typingRunning) finishTyping(next)
  }

  function makeBattleQuestion() {
    const pool = vocabulary.filter(word => battleLevel === 'all' || word.level === battleLevel)
    if (pool.length < 4) {
      onToast(lang === 'en' ? 'Not enough words are available for this level.' : 'Энэ түвшинд үгийн сонголт хүрэлцэхгүй байна.')
      return
    }
    const question = pool[Math.floor(Math.random() * pool.length)]
    const options = [question, ...pool.filter(word => word.id !== question.id).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5)
    setBattleQuestion(question)
    setBattleOptions(options)
    setBattleSelected(null)
  }
  function startVocabularyBattle() {
    battleFinishedRef.current = false
    battleScoreRef.current = 0
    battleCorrectRef.current = 0
    battleAnsweredRef.current = 0
    setBattleScore(0)
    setBattleCorrect(0)
    setBattleAnswered(0)
    setBattleSecondsLeft(30)
    makeBattleQuestion()
    setBattleEndsAt(Date.now() + 30000)
    setBattleRunning(true)
  }
  function finishVocabularyBattle() {
    if (battleFinishedRef.current || !battleRunning) return
    battleFinishedRef.current = true
    setBattleRunning(false)
    setStore(current => ({ ...current, vocabularyBattleRecords: [{ id: `${Date.now()}`, date: today(), score: battleScoreRef.current, correct: battleCorrectRef.current, answered: battleAnsweredRef.current }, ...current.vocabularyBattleRecords].slice(0, 100) }))
  }
  function chooseBattleAnswer(id: string) {
    if (!battleRunning || battleSelected || !battleQuestion) return
    battleAnsweredRef.current += 1
    setBattleAnswered(battleAnsweredRef.current)
    setBattleSelected(id)
    if (id === battleQuestion.id) {
      battleCorrectRef.current += 1
      battleScoreRef.current += 10
      setBattleCorrect(battleCorrectRef.current)
      setBattleScore(battleScoreRef.current)
    }
  }
  const nextBattleQuestion = () => {
    if (!battleRunning || !battleSelected) return
    makeBattleQuestion()
  }

  function finishChess(result: string) {
    if (chessFinishedRef.current) return
    chessFinishedRef.current = true
    setChessRunning(false)
    setChessResult(result)
    const record: ChessRecord = { id: `${Date.now()}`, date: today(), result, moves: chessGame.current.history().length }
    setStore(current => ({ ...current, chessRecords: [record, ...current.chessRecords].slice(0, 50) }))
  }
  chessResultRef.current = finishChess
  const chessStatus = () => {
    const game = chessGame.current
    if (game.isCheckmate()) finishChess(`${game.turn() === 'w' ? 'Black' : 'White'} wins by checkmate`)
    else if (game.isStalemate()) finishChess('Draw by stalemate')
    else if (game.isDraw()) finishChess('Draw')
  }
  const resetChess = () => {
    chessGame.current = new Chess()
    chessFinishedRef.current = false
    setChessFen(chessGame.current.fen())
    setChessSelected(null)
    setChessLastMove(null)
    setChessHint(null)
    setChessRunning(false)
    setChessResult('')
    chessClockRef.current = { w: 600, b: 600 }
    setChessClocks({ w: 600, b: 600 })
    setChessMoveRevision(value => value + 1)
  }
  const requestChessHint = () => {
    const legalMoves = chessGame.current.moves({ verbose: true })
    if (!legalMoves.length || chessResult) return
    const pieceValues: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 20 }
    const candidates = legalMoves.map(move => {
      const piece = chessGame.current.get(move.from)
      const next = new Chess(chessGame.current.fen())
      next.move({ from: move.from, to: move.to, promotion: move.promotion || chessPromotion })
      const canBeCaptured = next.moves({ verbose: true }).some(reply => reply.to === move.to && Boolean(reply.captured))
      const file = move.to.charCodeAt(0) - 97
      const rank = Number(move.to[1]) - 1
      const center = 7 - Math.abs(3.5 - file) - Math.abs(3.5 - rank)
      const capturedValue = move.captured ? pieceValues[move.captured] || 0 : 0
      let score = 0
      if (chessHintLevel !== 'basic') {
        score += capturedValue * (chessHintLevel === 'advanced' ? 3 : 2)
        score += move.san.includes('#') ? 100 : move.san.includes('+') ? 4 : 0
        score += center * (chessHintLevel === 'advanced' ? 0.7 : 0.45)
        score += move.san.startsWith('O-O') ? 2 : 0
        if (piece && (piece.type === 'n' || piece.type === 'b') && (move.from[1] === '1' || move.from[1] === '8')) score += 1.5
        if (move.promotion) score += (pieceValues[move.promotion] || 0) * 2
      }
      if (canBeCaptured) score -= (pieceValues[piece?.type || 'p'] || 1) * (chessHintLevel === 'advanced' ? 2 : 0.4)
      return { move, piece, score, canBeCaptured, center }
    })
    const safeCandidates = candidates.filter(candidate => !candidate.canBeCaptured)
    const pool = safeCandidates.length ? safeCandidates : candidates
    const chosen = chessHintLevel === 'basic'
      ? pool[Math.floor(Math.random() * pool.length)]
      : pool.reduce((best, candidate) => candidate.score > best.score ? candidate : best, pool[0])
    let reason: Copy
    if (chosen.move.san.includes('#')) reason = { en: 'This is checkmate: the opposing king has no legal escape.', mn: 'Энэ нүүдэл мат: эсрэг талын ноёнд хууль ёсны гарах нүүдэл үлдэхгүй.' }
    else if (chosen.move.captured) reason = { en: `This move captures a piece and ${chosen.move.san.includes('+') ? 'also gives check.' : 'can improve your material.'}`, mn: `Энэ нүүдэл дүрс авна${chosen.move.san.includes('+') ? ' мөн шах өгнө.' : ' материалын давуу тал өгч болно.'}` }
    else if (chosen.move.san.startsWith('O-O')) reason = { en: 'Castling moves your king toward safety and brings a rook into play.', mn: 'Сэлгээ ноёныг аюулгүй байрлалд оруулж, тэрэгний нүүдлийг нээнэ.' }
    else if (chosen.move.san.includes('+')) reason = { en: 'This legal move gives check, so your opponent must answer the king threat.', mn: 'Энэ хууль ёсны нүүдэл шах өгч, эсрэг тал ноёны аюулд хариулах шаардлагатай.' }
    else if (chosen.center > 4) reason = { en: 'This move helps contest the center, where pieces can influence more squares.', mn: 'Энэ нүүдэл төвийн нүдийг эзлэхэд тусалж, дүрсүүд олон нүдэд нөлөөлөх боломжтой.' }
    else reason = { en: chosen.canBeCaptured ? 'This is a legal option, but the moved piece may be capturable next turn.' : 'This is a legal, currently safe move. Keep developing and protect your pieces.', mn: chosen.canBeCaptured ? 'Энэ хууль ёсны нүүдэл боловч хөдөлгөсөн дүрс дараагийн ээлжид идэгдэх эрсдэлтэй.' : 'Энэ бол одоогоор аюулгүй хууль ёсны нүүдэл. Дүрсүүдээ хөгжүүлж, хамгаалаарай.' }
    setChessHint({ from: chosen.move.from, to: chosen.move.to, reason })
    setChessSelected(chosen.move.from)
  }
  const recordPlayroomGame = (record: PlayroomRecord) => setStore(current => ({ ...current, playroomRecords: [record, ...current.playroomRecords].slice(0, 100) }))
  const startMovingGame = () => {
    movingRoundId.current = `${Date.now()}`
    setMovingGame(createMovingGame(movingGame.maxMoves))
    setMovingSnapshots([])
  }
  const recordMovingOutcome = (game: MovingGame) => {
    if (!game.outcome) return
    const outcome = game.outcome === 'draw'
      ? game.drawReason === 'repetition' ? 'Draw · repeated position' : 'Draw · move limit'
      : `${game.outcome} wins`
    recordPlayroomGame({ id: movingRoundId.current, date: today(), game: 'moving', outcome, moves: game.moves })
  }
  const commitMovingAction = (action: MovingAction) => {
    if (movingGame.outcome || movingMode === 'ai' && movingGame.turn === 'O') return
    let next = applyMovingAction(movingGame, action)
    if (next === movingGame) return
    setMovingSnapshots(current => [...current, movingGame])
    if (movingMode === 'ai' && next.turn === 'O' && !next.outcome) {
      const aiAction = chooseMovingAiAction(next, movingDifficulty)
      if (aiAction) {
        setMovingSnapshots(current => [...current, next])
        next = applyMovingAction(next, aiAction)
      }
    }
    setMovingGame(next)
    recordMovingOutcome(next)
  }
  const undoMovingTurn = () => {
    const steps = movingMode === 'ai' && movingGame.turn === 'X' ? 2 : 1
    if (movingSnapshots.length < steps) return
    const index = movingSnapshots.length - steps
    const previous = movingSnapshots[index]
    if (!previous) return
    setMovingGame(previous)
    setMovingSnapshots(current => current.slice(0, index))
    movingRoundId.current = `${Date.now()}`
  }
  const clickMovingCell = (index: number) => {
    if (movingGame.outcome || movingMode === 'ai' && movingGame.turn === 'O') return
    if (movingGame.phase === 'placement') {
      commitMovingAction({ type: 'place', index })
      return
    }
    const cell = movingGame.board[index]
    if (movingGame.selected === null) {
      setMovingGame(current => selectMovingPiece(current, index))
      return
    }
    if (cell === movingGame.turn) {
      setMovingGame(current => selectMovingPiece(current, index))
      return
    }
    if (cell === null) commitMovingAction({ type: 'move', from: movingGame.selected, to: index })
  }
  const undoClassicMove = () => {
    const previous = classicHistory[classicHistory.length - 1]
    if (!previous) return
    setClassicBoard(previous.board)
    setClassicTurn(previous.turn)
    setClassicResult(previous.result)
    setClassicHistory(current => current.slice(0, -1))
    classicRoundId.current = `${Date.now()}`
  }
  const resetClassicGame = () => {
    classicRoundId.current = `${Date.now()}`
    setClassicBoard(Array(9).fill(null))
    setClassicTurn('X')
    setClassicResult(null)
    setClassicHistory([])
  }
  const clickClassicCell = (index: number) => {
    if (classicResult || classicBoard[index]) return
    const board = [...classicBoard]
    board[index] = classicTurn
    const winner = movingWinner(board)
    const result = winner || (board.every(Boolean) ? 'draw' : null)
    setClassicHistory(current => [...current, { board: classicBoard, turn: classicTurn, result: classicResult }])
    setClassicBoard(board)
    setClassicResult(result)
    if (result) recordPlayroomGame({ id: classicRoundId.current, date: today(), game: 'classic', outcome: result === 'draw' ? 'Draw' : `${result} wins`, moves: board.filter(Boolean).length })
    else setClassicTurn(classicTurn === 'X' ? 'O' : 'X')
  }
  const beginSecretGame = () => {
    secretRoundId.current = `${Date.now()}`
    setSecretStage('guess')
    setSecretPlayerIndex(0)
    setSecretBombs(Array.from({ length: secretSize * secretSize }, (_, index) => index).sort(() => Math.random() - 0.5).slice(0, secretBombCount))
    setSecretRevealed([])
    setSecretPlayers(Array.from({ length: secretPlayerCount }, (_, index) => ({
      name: secretNames[index].trim() || (lang === 'en' ? `Player ${index + 1}` : `${index + 1}-р тоглогч`),
      color: ['#51e7f2', '#b48cff', '#ffca70', '#ff7fa7', '#72e6a1', '#83a9ff'][index],
      score: 0,
      lives: secretMistakes,
      active: true,
    })))
    setSecretOutcome(null)
  }
  const toggleSecretTile = (index: number) => {
    if (secretStage !== 'guess' || secretRevealed.includes(index) || !secretPlayers.length) return
    const revealed = [...secretRevealed, index]
    const isHazard = secretBombs.includes(index)
    if (secretSound) {
      try {
        const audio = new window.AudioContext()
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = isHazard ? 190 : 620
        gain.gain.setValueAtTime(0.04, audio.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12)
        oscillator.connect(gain); gain.connect(audio.destination)
        oscillator.start(); oscillator.stop(audio.currentTime + 0.12)
        oscillator.onended = () => { void audio.close() }
      } catch { /* Optional audio must not block a turn. */ }
    }
    const nextPlayers = secretPlayers.map((player, playerIndex) => {
      if (playerIndex !== secretPlayerIndex) return player
      return isHazard
        ? { ...player, score: Math.max(0, player.score - 1), lives: secretMode === 'points' ? player.lives : player.lives - 1, active: secretMode === 'points' || player.lives > 1 }
        : { ...player, score: player.score + 1 }
    })
    const activePlayers = nextPlayers.filter(player => player.active)
    const roundOver = revealed.length === secretSize * secretSize || (secretMode !== 'points' && activePlayers.length <= 1)
    setSecretPlayers(nextPlayers)
    setSecretRevealed(roundOver ? Array.from({ length: secretSize * secretSize }, (_, cell) => cell) : revealed)
    if (roundOver) {
      const rankedPlayers = [...(activePlayers.length ? activePlayers : nextPlayers)].sort((a, b) => b.score - a.score)
      const outcome = rankedPlayers.length > 1 && rankedPlayers[0].score === rankedPlayers[1].score
        ? (lang === 'en' ? 'Draw' : 'Тэнцлээ')
        : `${rankedPlayers[0].name} ${lang === 'en' ? 'wins' : 'яллаа'}`
      setSecretOutcome(outcome)
      setSecretStage('finished')
      recordPlayroomGame({ id: secretRoundId.current, date: today(), game: 'secret', outcome, moves: revealed.length, score: rankedPlayers[0].score })
      return
    }
    for (let offset = 1; offset <= nextPlayers.length; offset += 1) {
      const nextIndex = (secretPlayerIndex + offset) % nextPlayers.length
      if (nextPlayers[nextIndex].active) {
        setSecretPlayerIndex(nextIndex)
        break
      }
    }
  }
  const makeChessMove = (from: string, to: string) => {
    try {
      const move = chessGame.current.move({ from, to, promotion: chessPromotion })
      if (!move) return false
      setChessFen(chessGame.current.fen())
      setChessLastMove({ from, to })
      setChessSelected(null)
      setChessHint(null)
      setChessRunning(true)
      setChessMoveRevision(value => value + 1)
      chessStatus()
      return true
    } catch { return false }
  }
  const selectChessSquare = (square: string) => {
    const typedSquare = square as Parameters<Chess['get']>[0]
    if (chessSelected) {
      if (makeChessMove(chessSelected, square)) return
    }
    const piece = chessGame.current.get(typedSquare)
    if (piece?.color === chessGame.current.turn() && !chessResult) setChessSelected(square)
    else setChessSelected(null)
  }
  const chessLegalMoves = chessSelected
    ? chessGame.current.moves({ square: chessSelected as Parameters<Chess['get']>[0], verbose: true }).map(move => move.to)
    : []
  const chessGameStatus = chessResult || (chessGame.current.isCheck() ? (lang === 'en' ? 'Check' : 'Шах') : (chessGame.current.turn() === 'w' ? (lang === 'en' ? 'White to move' : 'Цагаан нүүнэ') : (lang === 'en' ? 'Black to move' : 'Хар нүүнэ')))

  const toggleBookmark = (id: string) => setStore(current => ({
    ...current,
    discoveryBookmarks: current.discoveryBookmarks.includes(id) ? current.discoveryBookmarks.filter(item => item !== id) : [...current.discoveryBookmarks, id],
  }))
  const beginChessUndo = () => {
    if (!chessGame.current.undo()) return
    chessFinishedRef.current = false
    setChessResult('')
    setChessHint(null)
    setChessFen(chessGame.current.fen())
    setChessLastMove(chessGame.current.history({ verbose: true }).slice(-1).map(move => ({ from: move.from, to: move.to }))[0] || null)
    setChessRunning(chessGame.current.history().length > 0)
    setChessMoveRevision(value => value + 1)
  }
  const beginPuzzle = (daily = false) => {
    puzzleRoundId.current = `${Date.now()}`
    const next = defaultPuzzle()
    next.daily = daily
    if (daily) {
      const offset = new Date().getDate() % shapes.length
      next.pieces = [shapes[offset], shapes[(offset + 2) % shapes.length], shapes[(offset + 4) % shapes.length]]
    }
    setStore(current => ({ ...current, puzzle: { ...next, best: current.puzzle.best, history: current.puzzle.history } }))
    setSelectedPiece(null)
  }
  const fitsShape = (board: number[][], shape: number[][], row: number, col: number) => shape.every(([x, y]) => row + y < 8 && col + x < 8 && board[row + y][col + x] === 0)
  const placePuzzlePiece = (pieceIndex: number, row: number, col: number) => {
    const puzzle = store.puzzle
    const shape = puzzle.pieces[pieceIndex]
    if (!shape || puzzle.paused || puzzle.over || !fitsShape(puzzle.board, shape, row, col)) return
    const board = puzzle.board.map(line => [...line])
    shape.forEach(([x, y]) => { board[row + y][col + x] = 1 })
    const fullRows = board.map((line, index) => line.every(Boolean) ? index : -1).filter(index => index >= 0)
    const fullCols = Array.from({ length: 8 }, (_, colIndex) => colIndex).filter(colIndex => board.every(line => line[colIndex] > 0))
    fullRows.forEach(rowIndex => board[rowIndex].fill(0))
    fullCols.forEach(colIndex => board.forEach(line => { line[colIndex] = 0 }))
    const cleared = fullRows.length + fullCols.length
    const score = puzzle.score + shape.length + cleared * 10
    const moves = puzzle.moves + 1
    const pieces = puzzle.pieces.map((item, index) => index === pieceIndex ? null : item)
    const nextPieces = pieces.every(piece => piece === null) ? randomPieces() : pieces
    const over = nextPieces.filter((piece): piece is number[][] => Boolean(piece)).every(piece => !board.some((line, rowIndex) => line.some((_, colIndex) => fitsShape(board, piece, rowIndex, colIndex))))
    const history = over ? [score, ...puzzle.history].slice(0, 20) : puzzle.history
    setStore(current => ({ ...current, puzzle: { ...puzzle, board, pieces: nextPieces, score, moves, best: Math.max(puzzle.best, score), history, over } }))
    if (over) recordPlayroomGame({ id: puzzleRoundId.current, date: today(), game: 'puzzle', outcome: `Score ${score}`, moves, score })
    setSelectedPiece(null)
  }
  const handlePuzzleDrop = (event: DragEvent<HTMLButtonElement>, row: number, col: number) => {
    event.preventDefault()
    const index = Number(event.dataTransfer.getData('text/plain'))
    if (Number.isInteger(index)) placePuzzlePiece(index, row, col)
  }
  const todayReflection = (key: keyof typeof reflection, value: string) => {
    const next = { ...reflection, [key]: value }
    setReflection(next)
    setStore(current => ({ ...current, reflections: { ...current.reflections, [today()]: next } }))
  }
  const selectedArticleTitle = activeArticle ? tx(activeArticle.title, lang) : ''

  const heading = (eyebrow: string, title: string, description: string, icon: ReactNode) => (
    <header className="workspace-intro nexus-intro">
      <span className="eyebrow">{icon}{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
      {mascotsEnabled && <MascotPair lang={lang} message={page === 'poetry' ? (lang === 'en' ? 'LUX saved you a quiet place to read.' : 'LUX танд нам гүмхэн унших орон зай бэлдлээ.') : page === 'typingArena' ? (lang === 'en' ? 'NEX is ready to cheer for your next personal best.' : 'NEX дараагийн хувийн амжилтыг чинь дэмжихэд бэлэн.') : page === 'playroom' ? (lang === 'en' ? 'Pick a game; we’ll be right here.' : 'Тоглоомоо сонгоорой, бид энд байна.') : (lang === 'en' ? 'A little curiosity can open a big door.' : 'Бяцхан сониуч зан том хаалга нээж чадна.')} context={page === 'poetry' ? 'Poetry discussions' : page === 'typingArena' || page === 'discipline' ? 'Study motivation' : page === 'playroom' ? 'Quiz reactions' : 'Interesting facts'} mood={page === 'poetry' ? 'reading' : page === 'typingArena' ? 'typing' : page === 'discover' ? 'thinking' : 'idle'} accessories={page === 'poetry' ? ['book', 'book'] : page === 'typingArena' ? ['laptop', 'star'] : page === 'discover' ? ['star', 'formula'] : ['star', 'book']}/>}
    </header>
  )

  const renderDiscover = () => <main className="page workspace-page nexus-expansion-page discover-page">
    {heading(lang === 'en' ? 'NEXUS UNIVERSE' : 'NEXUS ЕРТӨНЦ', lang === 'en' ? 'Discover something wonderful.' : 'Сонирхолтой ертөнцийг нээ.', lang === 'en' ? 'Explore 25 carefully sourced topics, save what sparks your curiosity, and follow a question wherever it leads.' : 'Найдвартай эх сурвалжтай 25 сэдвийг судалж, сонирхсон зүйлээ хадгалан, асуултаа дагаарай.', <Globe2 size={17}/>)}
    <section className="discover-daily">
      <div className="discover-cover discover-cover-large" style={{ '--cover-a': '#b9ddf8', '--cover-b': '#c4b5fd' } as React.CSSProperties}><span>{dailyArticle.icon}</span><small>{lang === 'en' ? 'TODAY’S DISCOVERY' : 'ӨНӨӨДРИЙН НЭЭЛТ'}</small></div>
      <div className="discover-daily-copy"><span className="eyebrow"><Sparkles size={14}/>{lang === 'en' ? 'Did You Know?' : 'Та мэдэх үү?'}</span><h2>{tx(dailyArticle.title, lang)}</h2><p>{tx(dailyArticle.fact, lang)}</p><button className="button button-small" onClick={() => { setSelectedArticle(dailyArticle.id); setArticleAnswer(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{lang === 'en' ? 'Explore the story' : 'Дэлгэрүүлж унших'}<ArrowRight size={14}/></button>
        <button className="text-button" onClick={() => { const next = discoveryArticles[Math.floor(Math.random() * discoveryArticles.length)]; setSelectedArticle(next.id); setArticleAnswer(null) }}>{lang === 'en' ? 'Surprise me with another' : 'Өөр сонирхолтой зүйл сонго'}<Sparkles size={14}/></button></div>
    </section>
    <div className="nexus-library-toolbar">
      <label className="workspace-search"><Search size={16}/><input aria-label={lang === 'en' ? 'Search discoveries' : 'Нээлт хайх'} value={query} onChange={event => setQuery(event.target.value)} placeholder={lang === 'en' ? 'Search all 25 categories…' : '25 ангиллаас хайх…'}/></label>
      <button className={`button button-small ${showBookmarksOnly ? '' : 'button-ghost'}`} aria-pressed={showBookmarksOnly} onClick={() => setShowBookmarksOnly(value => !value)}><Bookmark size={14}/>{lang === 'en' ? 'Saved' : 'Хадгалсан'}</button>
    </div>
    <div className="nexus-category-pills"><button className={selectedCategory < 0 ? 'active' : ''} onClick={() => setSelectedCategory(-1)}>{lang === 'en' ? 'All topics' : 'Бүх сэдэв'}</button>{discoveryCategories.map((category, index) => <button key={category.id} className={selectedCategory === index ? 'active' : ''} onClick={() => setSelectedCategory(index)}>{tx(category.label, lang)}</button>)}</div>
    {activeArticle && <article className="discover-article">
      <button className="back-link" onClick={() => setSelectedArticle(null)}><X size={15}/>{lang === 'en' ? 'Close article' : 'Нийтлэл хаах'}</button>
      <div className="discover-cover" style={{ '--cover-a': '#ffd3b6', '--cover-b': '#a7e8d0' } as React.CSSProperties}><span>{activeArticle.icon}</span><small>{tx(discoveryCategories[activeArticle.category].label, lang)}</small></div>
      <div className="discover-article-copy"><span className="eyebrow">{lang === 'en' ? '3 minute read' : '3 минут уншина'}</span><h2>{selectedArticleTitle}</h2><p>{tx(activeArticle.summary, lang)}</p><div className="discover-article-callout"><Lightbulb size={18}/><div><b>{lang === 'en' ? 'A surprising detail' : 'Сонирхолтой баримт'}</b><p>{tx(activeArticle.fact, lang)}</p></div></div><h3>{lang === 'en' ? 'An example' : 'Жишээ'}</h3><p>{tx(activeArticle.example, lang)}</p>
        <section className="discover-mini-quiz"><b>{lang === 'en' ? 'Quick check' : 'Богино шалгалт'}</b><p>{lang === 'en' ? 'Is the fact above supported by the cited source?' : 'Дээрх баримтыг эш татсан эх сурвалж дэмжиж байна уу?'}</p><div><button className="button button-small button-ghost" onClick={() => setArticleAnswer(false)}>{lang === 'en' ? 'Not sure' : 'Эргэлзэж байна'}</button><button className="button button-small" onClick={() => setArticleAnswer(true)}>{lang === 'en' ? 'Yes — check the reference' : 'Тийм — эх сурвалжийг шалгах'}</button></div>{articleAnswer !== null && <small>{articleAnswer ? (lang === 'en' ? 'Good habit: open the reference and verify the details.' : 'Сайн дадал: эх сурвалжийг нээж дэлгэрэнгүйг нягтлаарай.') : (lang === 'en' ? 'That is okay. The reference is available below for you to check.' : 'Зүгээр ээ. Доорх эх сурвалжийг нээж шалгаарай.')}</small>}</section>
        <div className="discover-related"><b>{lang === 'en' ? 'Related topics' : 'Холбоотой сэдэв'}</b>{activeArticle.related.map(index => <button key={index} onClick={() => { setSelectedCategory(index); setSelectedArticle(null) }}>{tx(discoveryCategories[index].label, lang)}</button>)}</div>
        <a className="discover-source" href={activeArticle.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={15}/>{activeArticle.sourceLabel}<span>{lang === 'en' ? 'Open source' : 'Эх сурвалж нээх'}</span></a>
      </div>
    </article>}
    <div className="discovery-grid">{filteredDiscoveries.map(article => <article className="discovery-card" key={article.id}>
      <button className="discover-cover" style={{ '--cover-a': ['#b9ddf8','#c4b5fd','#ffd3b6','#a7e8d0'][article.category % 4], '--cover-b': ['#c4b5fd','#ffd3b6','#a7e8d0','#b9ddf8'][article.category % 4] } as React.CSSProperties} onClick={() => { setSelectedArticle(article.id); setArticleAnswer(null) }} aria-label={`${lang === 'en' ? 'Open' : 'Нээх'} ${tx(article.title, lang)}`}><span>{article.icon}</span><small>{tx(discoveryCategories[article.category].label, lang)}</small></button>
      <div className="discovery-card-body"><h2><button onClick={() => { setSelectedArticle(article.id); setArticleAnswer(null) }}>{tx(article.title, lang)}</button></h2><p>{tx(article.summary, lang)}</p><div><a href={article.sourceUrl} target="_blank" rel="noreferrer">{article.sourceLabel}<ExternalLink size={12}/></a><button aria-label={store.discoveryBookmarks.includes(article.id) ? (lang === 'en' ? 'Remove bookmark' : 'Хадгалснаас хасах') : (lang === 'en' ? 'Bookmark article' : 'Нийтлэл хадгалах')} aria-pressed={store.discoveryBookmarks.includes(article.id)} onClick={() => toggleBookmark(article.id)}><Bookmark size={16} fill={store.discoveryBookmarks.includes(article.id) ? 'currentColor' : 'none'}/></button></div></div>
    </article>)}</div>
    {!filteredDiscoveries.length && <div className="empty-state"><Search size={24}/><h3>{lang === 'en' ? 'No discoveries match that search.' : 'Хайлтад тохирох нээлт олдсонгүй.'}</h3></div>}
  </main>

  const renderTyping = () => {
    const modeNames: Record<TypingMode, Copy> = {
      words: copy('Random Words', 'Санамсаргүй үгс'), sentences: copy('Sentences', 'Өгүүлбэр'),
      paragraphs: copy('Paragraphs', 'Эх бичвэр'), ielts: copy('IELTS Academic', 'IELTS академик'),
      quotes: copy('Quotes', 'Эшлэл'), english: copy('English', 'Англи'), mongolian: copy('Mongolian', 'Монгол'), custom: copy('Custom text', 'Өөрийн эх'),
    }
    const modeLabels: TypingMode[] = ['words', 'sentences', 'paragraphs', 'quotes', 'ielts', 'english', 'mongolian', 'custom']
    const average = store.typingRecords.length ? Math.round(store.typingRecords.reduce((sum, item) => sum + item.accuracy, 0) / store.typingRecords.length) : 0
    const best = personalBest
    const previousBest = Math.max(0, ...store.typingRecords.slice(1).map(item => item.wpm))
    const improvement = previousBest ? Math.round((best - previousBest) / previousBest * 100) : 0
    const tokens = typingPrompt.match(/\s+|[^\s]+/g) || []
    let charOffset = 0
    const dailyRecord = store.typingRecords.filter(record => record.date === today() && record.challenge).sort((a, b) => b.wpm - a.wpm)[0]
    const totalTimeMinutes = Math.round(store.typingRecords.reduce((sum, record) => sum + record.seconds, 0) / 60)
    const todayRecords = store.typingRecords.filter(record => record.date === today())
    const averageFor = (records: TypingRecord[]) => records.length ? Math.round(records.reduce((sum, record) => sum + record.wpm, 0) / records.length) : 0
    const dailyTargetWpm = 25
    const dailyTargetAccuracy = 90
    const challengeDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const score = store.typingRecords.filter(record => record.date === key && record.challenge).sort((a, b) => b.wpm - a.wpm)[0]
      return { key, label: localDate(key, lang), complete: Boolean(score && score.wpm >= dailyTargetWpm && score.accuracy >= dailyTargetAccuracy) }
    })
    const dailyWord = questWords[dailyIndex(questWords)]
    const questRecord = store.wordQuestRecords.find(record => record.date === today()) || { date: today(), guesses: [], solved: false, points: 0 }
    const quote = dailyQuotes[dailyIndex(dailyQuotes)]
    const journalSubmit = (event: FormEvent) => {
      event.preventDefault()
      if (!journalBody.trim()) return
      setStore(current => ({ ...current, journalEntries: [{ id: `${Date.now()}`, date: today(), title: journalTitle.trim() || (lang === 'en' ? 'A note to myself' : 'Өөртөө бичсэн тэмдэглэл'), body: journalBody.trim() }, ...current.journalEntries].slice(0, 100) }))
      setJournalTitle('')
      setJournalBody('')
      onToast(lang === 'en' ? 'Journal entry saved privately on this device.' : 'Тэмдэглэлийг энэ төхөөрөмжид хувиар хадгаллаа.')
    }
    const submitQuestGuess = (event: FormEvent) => {
      event.preventDefault()
      const guess = wordGuess.trim().toUpperCase()
      if (!/^[A-Z]{5}$/.test(guess)) { onToast(lang === 'en' ? 'Enter a five-letter English word.' : 'Англи хэлний таван үсэгтэй үг оруулна уу.'); return }
      if (questRecord.solved || questRecord.guesses.length >= 6) return
      const guesses = [...questRecord.guesses, guess]
      const solved = guess === dailyWord.word
      const points = solved ? Math.max(10, 100 - (guesses.length - 1) * 15) : questRecord.points
      const next = { date: today(), guesses, solved, points }
      setStore(current => ({ ...current, wordQuestRecords: [next, ...current.wordQuestRecords.filter(record => record.date !== today())].slice(0, 90) }))
      setWordGuess('')
    }
    const focusMinutes = (() => {
      try {
        const workspace = JSON.parse(localStorage.getItem('nexus-workspace-v2') || '{}') as { focusRecords?: { minutes?: number }[] }
        return Array.isArray(workspace.focusRecords) ? Math.round(workspace.focusRecords.reduce((sum, record) => sum + (typeof record.minutes === 'number' ? record.minutes : 0), 0)) : 0
      } catch { return 0 }
    })()
    const challengeCount = store.wordQuestRecords.filter(record => record.solved).length
      + store.typingRecords.filter(record => record.challenge && record.wpm >= dailyTargetWpm && record.accuracy >= dailyTargetAccuracy).length
      + store.readingChallengeDays.length + store.studyChallengeDays.length
    const progress = Math.min(100, Math.round(typingChars.length / Math.max(1, promptChars.length) * 100))
    const keyboardRows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
    return <main className="page workspace-page nexus-expansion-page typing-page">
      {heading('NEXUS TYPING ARENA', lang === 'en' ? 'Let your fingers find a rhythm.' : 'Хуруундаа хэмнэл олоорой.', lang === 'en' ? 'Read. Type. Create. Grow. Your practice and settings stay private on this device.' : 'Унш. Шив. Бүтээ. Өс. Дадлага, тохиргоо зөвхөн энэ төхөөрөмжид хадгалагдана.', <Type size={17}/>)}
      <section className="typing-challenge"><div><span className="eyebrow">{lang === 'en' ? 'DAILY CHALLENGE' : 'ӨДРИЙН СОРИЛ'}</span><b>{lang === 'en' ? 'One short paragraph · 60 seconds · 25 WPM · 90% accuracy' : 'Нэг богино эх · 60 секунд · 25 WPM · 90% нарийвчлал'}</b><p>{ieltsPractice}</p><button className="button button-small button-ghost" onClick={() => { setTestKind('time');setDuration(60);setSecondsLeft(60);setTypingMode('custom');setCustomText(ieltsPractice);setTypingPrompt(ieltsPractice);typingPromptRef.current = ieltsPractice;setTypingRunning(false);setTypingFinished(false);typingFinishedRef.current = false;setTypingText('');typingTextRef.current = '' }}>{lang === 'en' ? 'Use today’s paragraph' : 'Өнөөдрийн эхийг сонгох'}</button></div><div className="typing-challenge-score"><strong>{dailyRecord?.wpm ?? 0}</strong><span>WPM</span><strong>{dailyRecord?.accuracy ?? 0}%</strong><small>{dailyRecord && dailyRecord.wpm >= dailyTargetWpm && dailyRecord.accuracy >= dailyTargetAccuracy ? (lang === 'en' ? 'Challenge complete' : 'Сорил биелсэн') : (lang === 'en' ? 'Not yet completed today' : 'Өнөөдрийн сорил хараахан биелээгүй')}</small></div></section>
      <div className="challenge-week" aria-label={lang === 'en' ? 'Past seven daily challenge results' : 'Сүүлийн долоо хоногийн сорил'}>{challengeDays.map(day => <span key={day.key} className={day.complete ? 'complete' : ''} title={day.complete ? (lang === 'en' ? 'Challenge complete' : 'Сорил биелсэн') : (lang === 'en' ? 'Not completed' : 'Биелээгүй')}>{day.label.slice(0, 3)}</span>)}</div>
      <div className="typing-extras-grid">
        <section className="typing-extra-card word-quest-card"><span className="eyebrow">{lang === 'en' ? 'NEXUS WORD QUEST · DAILY' : 'NEXUS ҮГЭН АЯЛАЛ · ӨДӨР ТУТМЫН'}</span><h2>{lang === 'en' ? 'Find today’s five-letter word' : 'Өнөөдрийн таван үсэгтэй үгийг олоорой'}</h2><p>{lang === 'en' ? `Hint: ${tx(dailyWord.clue, lang)} First letter: ${dailyWord.word[0]}.` : `Сэжүүр: ${tx(dailyWord.clue, lang)} Эхний үсэг: ${dailyWord.word[0]}.`}</p><div className="quest-guesses">{questRecord.guesses.map((guess, row) => <div key={`${questRecord.date}-${row}`}>{Array.from(guess).map((letter, index) => <span key={`${row}-${index}`} className={letter === dailyWord.word[index] ? 'correct' : dailyWord.word.includes(letter) ? 'present' : 'absent'}>{letter}</span>)}</div>)}</div>{questRecord.solved || questRecord.guesses.length >= 6 ? <p className="quest-result">{questRecord.solved ? (lang === 'en' ? `Solved! ${dailyWord.word} means “${dailyWord.meaning}”. +${questRecord.points} points.` : `Оллоо! ${dailyWord.word} — “${dailyWord.meaning}”. +${questRecord.points} оноо.`) : (lang === 'en' ? `Today's word was ${dailyWord.word} (${dailyWord.meaning}). Try again tomorrow.` : `Өнөөдрийн үг ${dailyWord.word} (${dailyWord.meaning}) байлаа. Маргааш дахин оролдоорой.`)}</p> : <form className="inline-add" onSubmit={submitQuestGuess}><input value={wordGuess} onChange={event => setWordGuess(event.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5))} aria-label={lang === 'en' ? 'Five-letter guess' : 'Таван үсэгтэй таамаг'} placeholder="ABCDE" maxLength={5} autoComplete="off"/><button className="button button-small" disabled={wordGuess.length !== 5}>{lang === 'en' ? 'Guess' : 'Таах'}</button></form>}<small>{questRecord.guesses.length}/6 {lang === 'en' ? 'attempts' : 'оролдлого'} · {lang === 'en' ? 'Daily score' : 'Өдрийн оноо'}: {questRecord.points}</small></section>
        <section className="typing-extra-card daily-quote-card"><span className="eyebrow">{lang === 'en' ? 'DAILY QUOTE' : 'ӨДРИЙН ИШЛЭЛ'}</span><blockquote>“{tx(quote.text, lang)}”</blockquote><b>{quote.author}</b><p>{tx(quote.note, lang)}</p></section>
      </div>
      <section className="typing-setup">
        <div><span className="eyebrow">{lang === 'en' ? 'TEST TYPE' : 'ТЕСТИЙН ТӨРӨЛ'}</span><div className="nexus-choice-row"><button className={testKind === 'time' ? 'active' : ''} onClick={() => { setTestKind('time'); setSecondsLeft(duration || customSeconds); resetTyping() }}>{lang === 'en' ? 'Time' : 'Хугацаа'}</button><button className={testKind === 'words' ? 'active' : ''} onClick={() => { setTestKind('words'); setSecondsLeft(0); resetTyping() }}>{lang === 'en' ? 'Words' : 'Үг'}</button></div></div>
        {testKind === 'time' ? <div><span className="eyebrow">{lang === 'en' ? 'TIME LIMIT' : 'ХУГАЦАА'}</span><div className="nexus-choice-row">{[15, 30, 60, 120].map(value => <button key={value} className={duration === value ? 'active' : ''} onClick={() => { setDuration(value); setSecondsLeft(value); resetTyping() }}>{value}s</button>)}<button className={duration === 0 ? 'active' : ''} onClick={() => { setDuration(0); setSecondsLeft(customSeconds); resetTyping() }}>{lang === 'en' ? 'Custom' : 'Тусгай'}</button></div>{duration === 0 && <label className="typing-custom-time">{lang === 'en' ? 'Seconds' : 'Секунд'}<input type="number" min="5" max="600" value={customSeconds} onChange={event => setCustomSeconds(Math.max(5, Math.min(600, Number(event.target.value) || 5)))}/></label>}</div> : <div><span className="eyebrow">{lang === 'en' ? 'WORD COUNT' : 'ҮГИЙН ТОО'}</span><div className="nexus-choice-row">{[10, 25, 50, 100].map(value => <button key={value} className={typingCount === value ? 'active' : ''} onClick={() => { setTypingCount(value); resetTyping() }}>{value}</button>)}</div></div>}
        <div><span className="eyebrow">{lang === 'en' ? 'TEXT MODE' : 'ЭХИЙН ТӨРӨЛ'}</span><div className="nexus-choice-row nexus-mode-row">{modeLabels.map(mode => <button key={mode} disabled={typingRunning} className={typingMode === mode ? 'active' : ''} onClick={() => { const prompt = makePrompt(mode, customText);setTypingMode(mode);setTypingPrompt(prompt);typingPromptRef.current = prompt;setTypingText('');typingTextRef.current = '';setTypingFinished(false);setTypingRunning(false);typingFinishedRef.current = false }}>{tx(modeNames[mode], lang)}</button>)}</div></div>
        {typingMode === 'custom' && <label className="typing-custom-text">{lang === 'en' ? 'Paste or write your own text' : 'Өөрийн бичвэрийг оруулах'}<textarea disabled={typingRunning} value={customText} onChange={event => { setCustomText(event.target.value);const prompt = makePrompt('custom', event.target.value);setTypingPrompt(prompt);typingPromptRef.current = prompt }} placeholder={lang === 'en' ? 'Your text stays in this browser.' : 'Таны бичвэр энэ хөтөчид хадгалагдана.'}/></label>}
        <div className="typing-options"><label><input type="checkbox" checked={virtualKeyboard} onChange={event => setVirtualKeyboard(event.target.checked)}/>{lang === 'en' ? 'Show keyboard' : 'Гар харуулах'}</label><label>{lang === 'en' ? 'Theme' : 'Загвар'}<select value={typingTheme} onChange={event => setTypingTheme(event.target.value as typeof typingTheme)}><option value="pastel">Pastel</option><option value="cream">Cream</option><option value="midnight">Midnight</option></select></label><label>{lang === 'en' ? 'Font' : 'Фонт'}<select value={typingFont} onChange={event => setTypingFont(event.target.value as typeof typingFont)}><option value="sans">Sans</option><option value="serif">Serif</option><option value="mono">Mono</option></select></label><label>{lang === 'en' ? 'Caret' : 'Заагч'}<select value={caretStyle} onChange={event => setCaretStyle(event.target.value as typeof caretStyle)}><option value="line">Line</option><option value="block">Block</option><option value="underline">Underline</option></select></label></div>
      </section>
      <section className={`typing-workbench typing-theme-${typingTheme} typing-font-${typingFont}`}>
        <div className="typing-live-stats"><div><small>{testKind === 'words' ? (lang === 'en' ? 'ELAPSED' : 'ӨНГӨРСӨН') : (lang === 'en' ? 'TIME' : 'ХУГАЦАА')}</small><b>{testKind === 'words' ? formatClock(Math.floor(elapsed)) : formatClock(secondsLeft)}</b></div><div><small>{lang === 'en' ? 'WPM' : 'ҮГ/МИН'}</small><b>{typingRunning ? liveWpm : (store.typingRecords[0]?.wpm || 0)}</b></div><div><small>{lang === 'en' ? 'ACCURACY' : 'НАРИЙВЧЛАЛ'}</small><b>{typingRunning ? liveAccuracy : `${store.typingRecords[0]?.accuracy || 0}%`}</b></div></div>
        <div className="typing-progress"><span style={{ width: `${progress}%` }}/></div>
        <div className="typing-prompt" aria-label={lang === 'en' ? 'Text to type; click a word to look it up' : 'Шивэх бичвэр; үг дээр дарж толь бичгээ нээ'}>
          {tokens.map((token, tokenIndex) => {
            const start = charOffset
            charOffset += Array.from(token).length
            if (/^\s+$/.test(token)) return <span key={tokenIndex}>{token.replace(/ /g, '\u00a0')}</span>
            return <button type="button" className="typing-word" key={tokenIndex} onClick={() => setSelectedWord(token.replace(/[.,!?;:"“”()]/g, ''))}>{Array.from(token).map((char, index) => { const position = start + index; const typed = typingChars[position]; const className = typed === undefined ? (position === typingChars.length ? `current caret-${caretStyle}` : '') : typed === char ? 'typed-correct' : 'typed-error'; return <span className={className} key={`${position}-${char}`}>{char}</span> })}</button>
          })}
        </div>
        <label className="typing-input-label">{lang === 'en' ? 'Type the text above' : 'Дээрх бичвэрийг шивнэ үү'}<textarea autoComplete="off" spellCheck={false} aria-label={lang === 'en' ? 'Typing input' : 'Шивэх талбар'} disabled={!typingRunning || typingFinished} value={typingText} onKeyDown={event => { setPressedKey(event.key.toLowerCase()); if (event.key === 'Escape') resetTyping() }} onKeyUp={() => setPressedKey('')} onChange={event => handleTyping(event.target.value)} placeholder={typingRunning ? (lang === 'en' ? 'Start typing…' : 'Шивж эхлээрэй…') : (lang === 'en' ? 'Press Start when you are ready.' : 'Бэлэн болсон үед Эхлэх товчийг дарна уу.')}/></label>
        {virtualKeyboard && <div className="virtual-keyboard" aria-label={lang === 'en' ? 'Virtual keyboard' : 'Виртуал гар'}>{keyboardRows.map(row => <div key={row}>{Array.from(row).map(key => <span className={pressedKey === key ? 'pressed' : ''} key={key}>{key}</span>)}</div>)}</div>}
        <div className="typing-actions"><button className="button" onClick={typingRunning ? () => finishTyping() : startTyping} disabled={typingFinished}>{typingRunning ? (lang === 'en' ? 'Finish test' : 'Тест дуусгах') : <><Play size={15}/>{lang === 'en' ? 'Start test' : 'Тест эхлэх'}</>}</button><button className="button button-ghost" onClick={resetTyping}><RotateCcw size={15}/>{lang === 'en' ? 'New text' : 'Шинэ бичвэр'}</button><span>{typingMode === 'ielts' ? (lang === 'en' ? 'Original practice passage; not official IELTS material.' : 'Дадлагын эх нь NEXUS-ийн зохиосон, албан IELTS материал биш.') : ''}</span></div>
        {typingFinished && <div className="typing-result"><Trophy size={20}/><b>{store.typingRecords[0]?.wpm || 0} WPM</b><span>{lang === 'en' ? 'Raw' : 'Түүхий'} {store.typingRecords[0]?.rawWpm || 0} WPM</span><span>{store.typingRecords[0]?.accuracy || 0}% {lang === 'en' ? 'accuracy' : 'нарийвчлал'}</span><span>{store.typingRecords[0]?.correct || 0} {lang === 'en' ? 'correct' : 'зөв'}</span><span>{store.typingRecords[0]?.incorrect || 0} {lang === 'en' ? 'incorrect' : 'буруу'}</span><span>{store.typingRecords[0]?.total || 0} {lang === 'en' ? 'total chars' : 'нийт тэмдэгт'}</span><span>{store.typingRecords[0]?.seconds || 0}s</span><span>{lang === 'en' ? 'vs previous' : 'өмнөхөөс'} {store.typingRecords[1] ? `${store.typingRecords[0].wpm - store.typingRecords[1].wpm > 0 ? '+' : ''}${store.typingRecords[0].wpm - store.typingRecords[1].wpm} WPM` : (lang === 'en' ? 'first test' : 'эхний тест')}</span></div>}
      </section>
      {selectedWord && <div className="typing-dictionary-backdrop" role="presentation" onClick={() => setSelectedWord(null)}><section className="typing-dictionary" role="dialog" aria-modal="true" aria-label={lang === 'en' ? 'Word dictionary' : 'Үгийн толь'} onClick={event => event.stopPropagation()}><button className="icon-btn" onClick={() => setSelectedWord(null)} aria-label={lang === 'en' ? 'Close' : 'Хаах'}><X size={17}/></button><span className="eyebrow">{lang === 'en' ? 'WORD LOOKUP' : 'ҮГИЙН ТОЛЬ'}</span><h2>{selectedWord}</h2>{(() => { const entry = vocabulary.find(item => item.word.toLocaleLowerCase() === selectedWord.toLocaleLowerCase());return entry ? <><p><b>{entry.meaning}</b></p><p>{entry.example}</p><small>{entry.pronunciation} · {entry.level} · {entry.synonyms.join(', ')}</small><button className="button button-small" onClick={() => { onSaveVocabularyWord(entry.id);setStore(current => ({ ...current, typingSavedWords: current.typingSavedWords.includes(entry.id) ? current.typingSavedWords : [...current.typingSavedWords, entry.id] }));onToast(lang === 'en' ? 'Saved to your local vocabulary.' : 'Дотоод үгийн санд хадгаллаа.') }}><Bookmark size={14}/>{lang === 'en' ? 'Save to vocabulary' : 'Үгийн санд хадгалах'}</button></> : <><p>{lang === 'en' ? 'Open Cambridge Dictionary for a sourced definition, pronunciation, and examples.' : 'Найдвартай тодорхойлолт, дуудлага, жишээг Кембрижийн толь бичгээс үзнэ үү.'}</p><a className="button button-small" target="_blank" rel="noreferrer" href={`https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(selectedWord)}`}><ExternalLink size={14}/>Cambridge Dictionary</a></> })()}</section></div>}
      <section className="typing-history"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'YOUR PRACTICE' : 'ТАНЫ ДАДЛАГА'}</span><h2>{lang === 'en' ? 'Personal performance' : 'Хувийн үзүүлэлт'}</h2></div></div><div className="typing-history-stats"><article><small>{lang === 'en' ? 'Personal best' : 'Хувийн дээд'}</small><b>{best} WPM</b></article><article><small>{lang === 'en' ? 'Average WPM' : 'Дундаж WPM'}</small><b>{averageWpm}</b></article><article><small>{lang === 'en' ? 'Average accuracy' : 'Дундаж нарийвчлал'}</small><b>{average}%</b></article><article><small>{lang === 'en' ? 'Improvement' : 'Ахиц'}</small><b>{improvement > 0 ? '+' : ''}{improvement}%</b></article><article><small>{lang === 'en' ? 'Total tests' : 'Нийт тест'}</small><b>{store.typingRecords.length}</b></article><article><small>{lang === 'en' ? 'Typing time' : 'Шивсэн хугацаа'}</small><b>{totalTimeMinutes} {lang === 'en' ? 'min' : 'мин'}</b></article><article><small>{lang === 'en' ? 'Typing streak' : 'Шивэлтийн цуврал'}</small><b>{typingStreak(store.typingRecords)} {lang === 'en' ? 'days' : 'өдөр'}</b></article></div>
        <div className="typing-period-summary"><article><small>{lang === 'en' ? 'Today' : 'Өнөөдөр'}</small><b>{todayRecords.length} {lang === 'en' ? 'tests' : 'тест'} · {averageFor(todayRecords)} WPM</b></article><article><small>{lang === 'en' ? 'This week' : 'Энэ долоо хоног'}</small><b>{weekRecords.length} {lang === 'en' ? 'tests' : 'тест'} · {averageFor(weekRecords)} WPM</b></article><article><small>{lang === 'en' ? 'This month' : 'Энэ сар'}</small><b>{monthRecords.length} {lang === 'en' ? 'tests' : 'тест'} · {averageFor(monthRecords)} WPM</b></article></div>
        <h3 className="typing-chart-title">{lang === 'en' ? 'Words per minute' : 'Минут дахь үгийн тоо'}</h3><div className="typing-chart" aria-label={lang === 'en' ? 'Recent WPM scores' : 'Сүүлийн WPM оноо'}>{store.typingRecords.slice(0, 14).reverse().map(record => <div key={record.id} title={`${localDate(record.date, lang)} · ${record.wpm} WPM`}><span style={{ height: `${Math.max(3, record.wpm / Math.max(1, personalBest) * 100)}%` }}/><small>{record.wpm}</small></div>)}</div>
        <h3 className="typing-chart-title">{lang === 'en' ? 'Accuracy' : 'Нарийвчлал'}</h3><div className="typing-chart accuracy-chart" aria-label={lang === 'en' ? 'Recent typing accuracy' : 'Сүүлийн шивэлтийн нарийвчлал'}>{store.typingRecords.slice(0, 14).reverse().map(record => <div key={record.id} title={`${localDate(record.date, lang)} · ${record.accuracy}%`}><span style={{ height: `${Math.max(3, record.accuracy)}%` }}/><small>{record.accuracy}%</small></div>)}</div><div className="typing-history-foot"><span>{lang === 'en' ? `${weekRecords.length} sessions this week · ${monthRecords.length} this month` : `Энэ долоо хоногт ${weekRecords.length}, сард ${monthRecords.length} удаа`}</span><span>{lang === 'en' ? 'Saved locally' : 'Төхөөрөмжид хадгалсан'}</span></div>
        {store.typingRecords.length ? <div className="typing-record-list">{store.typingRecords.slice(0, 10).map(record => <article key={record.id}><span>{modeNames[record.mode][lang]}</span><b>{record.wpm} WPM</b><span>{record.accuracy}%</span><small>{localDate(record.date, lang)}</small></article>)}</div> : <div className="empty-state"><Type size={22}/><p>{lang === 'en' ? 'Your first completed test will appear here.' : 'Эхний тестээ дуусгахад энд харагдана.'}</p></div>}
      </section>
      <div className="typing-extras-grid">
        <section className="typing-extra-card battle-card"><span className="eyebrow">{lang === 'en' ? 'VOCABULARY BATTLE · 30 SECONDS' : 'ҮГИЙН ТУЛААН · 30 СЕКУНД'}</span><h2>{lang === 'en' ? 'Choose the matching meaning' : 'Тохирох утгыг сонгоорой'}</h2><div className="battle-toolbar"><label>{lang === 'en' ? 'Level' : 'Түвшин'}<select disabled={battleRunning} value={battleLevel} onChange={event => setBattleLevel(event.target.value as typeof battleLevel)}><option value="all">{lang === 'en' ? 'All levels' : 'Бүх түвшин'}</option>{['A1','A2','B1','B2','C1','C2'].map(level => <option key={level} value={level}>{level}</option>)}</select></label><b>{battleSecondsLeft}s · {battleScore} {lang === 'en' ? 'points' : 'оноо'}</b>{battleRunning ? <button className="button button-small button-ghost" onClick={finishVocabularyBattle}>{lang === 'en' ? 'Finish round' : 'Үе дуусгах'}</button> : <button className="button button-small" onClick={startVocabularyBattle}><Play size={14}/>{lang === 'en' ? 'Start battle' : 'Тулаан эхлэх'}</button>}</div>{battleRunning && <small>{lang === 'en' ? 'Correct answers' : 'Зөв хариулт'}: {battleCorrect}/{battleAnswered}</small>}{battleQuestion && <div className="battle-question"><b>{battleQuestion.word}</b><small>{battleQuestion.pronunciation} · {battleQuestion.partOfSpeech} · {battleQuestion.level}</small><div>{battleOptions.map(option => <button key={option.id} className={battleSelected ? option.id === battleQuestion.id ? 'battle-correct' : option.id === battleSelected ? 'battle-wrong' : '' : ''} disabled={!battleRunning || Boolean(battleSelected)} onClick={() => chooseBattleAnswer(option.id)}>{option.meaning}</button>)}</div>{battleSelected && <><p>{battleSelected === battleQuestion.id ? (lang === 'en' ? 'Correct — nice recall.' : 'Зөв — сайн саналаа.') : (lang === 'en' ? `Not quite. ${battleQuestion.word} means “${battleQuestion.meaning}”.` : `Биш байна. ${battleQuestion.word} гэдэг нь “${battleQuestion.meaning}” гэсэн утгатай.`)}</p>{battleRunning && <button className="text-button" onClick={nextBattleQuestion}>{lang === 'en' ? 'Next word' : 'Дараагийн үг'}<ArrowRight size={14}/></button>}</>}</div>}{store.vocabularyBattleRecords.length > 0 && <small>{lang === 'en' ? 'Best round' : 'Шилдэг үе'}: {Math.max(...store.vocabularyBattleRecords.map(record => record.score))} {lang === 'en' ? 'points' : 'оноо'} · {store.vocabularyBattleRecords.length} {lang === 'en' ? 'saved rounds' : 'хадгалсан үе'}</small>}</section>
        <section className="typing-extra-card growth-card"><span className="eyebrow">{lang === 'en' ? 'MY GROWTH' : 'МИНИЙ ӨСӨЛТ'}</span><h2>{lang === 'en' ? 'Your learning, at a glance' : 'Таны суралцах ахиц'}</h2><div className="growth-metrics"><article><b>{store.poemsRead.length}</b><small>{lang === 'en' ? 'poems read' : 'уншсан шүлэг'}</small></article><article><b>{store.typingSavedWords.length}</b><small>{lang === 'en' ? 'words saved' : 'хадгалсан үг'}</small></article><article><b>{best}</b><small>{lang === 'en' ? 'best WPM' : 'дээд WPM'}</small></article><article><b>{focusMinutes}</b><small>{lang === 'en' ? 'focus minutes' : 'төвлөрсөн минут'}</small></article><article><b>{challengeCount}</b><small>{lang === 'en' ? 'challenges completed' : 'биелүүлсэн сорил'}</small></article></div><p>{lang === 'en' ? 'Based on your saved reading, vocabulary, typing, Focus Studio sessions, and completed local challenges.' : 'Хадгалсан уншлага, үгс, шивэлт, Focus Studio хичээл, дотоод сорилд тулгуурлав.'}</p><div className="typing-race-note"><b>{lang === 'en' ? 'Typing Race' : 'Шивэлтийн уралдаан'}</b><span>{lang === 'en' ? 'Live races require a secure real-time service and verified accounts. Multiplayer is not enabled in this local demo.' : 'Шууд уралдаанд аюулгүй бодит цагийн үйлчилгээ, баталгаатай бүртгэл хэрэгтэй. Энэ дотоод туршилтад олон тоглогч асаагүй.'}</span></div></section>
      </div>
      <section className="typing-extra-card journal-card"><span className="eyebrow">{lang === 'en' ? 'MY JOURNAL · PRIVATE' : 'МИНИЙ ТЭМДЭГЛЭЛ · ХУВИЙН'}</span><h2>{lang === 'en' ? 'Leave yourself a note' : 'Өөртөө тэмдэглэл үлдээгээрэй'}</h2><form className="poem-form" onSubmit={journalSubmit}><input aria-label={lang === 'en' ? 'Journal title' : 'Тэмдэглэлийн нэр'} value={journalTitle} onChange={event => setJournalTitle(event.target.value)} placeholder={lang === 'en' ? 'Title (optional)' : 'Нэр (заавал биш)'}/><textarea aria-label={lang === 'en' ? 'Private journal entry' : 'Хувийн тэмдэглэл'} value={journalBody} onChange={event => setJournalBody(event.target.value)} placeholder={lang === 'en' ? 'A thought, a win, or something to remember…' : 'Бодол, амжилт эсвэл санах зүйлээ бичээрэй…'} required/><button className="button button-small" disabled={!journalBody.trim()}><Plus size={14}/>{lang === 'en' ? 'Save entry privately' : 'Хувиар хадгалах'}</button></form>{store.journalEntries.slice(0, 5).map(entry => <article className="journal-poem" key={entry.id}><div><b>{entry.title}</b><small>{localDate(entry.date, lang)} · {lang === 'en' ? 'Private on this device' : 'Энэ төхөөрөмжид хувийн'}</small><p>{entry.body}</p></div><button className="icon-btn" aria-label={lang === 'en' ? 'Delete journal entry' : 'Тэмдэглэл устгах'} onClick={() => setStore(current => ({ ...current, journalEntries: current.journalEntries.filter(item => item.id !== entry.id) }))}><Trash2 size={15}/></button></article>)}</section>
      <aside className="local-only-note"><Globe2 size={17}/><p>{lang === 'en' ? 'Global, weekly, and friends leaderboards need a verified shared service. NEXUS does not display fabricated ranks; this local demo shows your own records only.' : 'Дэлхийн, долоо хоногийн болон найзуудын жагсаалтад баталгаатай нэгдсэн үйлчилгээ хэрэгтэй. NEXUS зохиомол байр харуулахгүй; энэ туршилт зөвхөн таны мэдээллийг үзүүлнэ.'}</p></aside>
    </main>
  }

  const renderPoetry = () => {
    const dailyPoem = originalPoems[new Date().getDate() % originalPoems.length]
    const journalSubmit = (event: FormEvent) => {
      event.preventDefault()
      if (!poemTitle.trim() || !poemText.trim()) return
      const draft: PoemDraft = { id: poemEditing || `${Date.now()}`, title: poemTitle.trim(), category: draftCategory, body: poemText.trim(), createdAt: today(), collection: draftCollection.trim() || 'My Poems', isPublic: false }
      setStore(current => ({ ...current, poemJournal: poemEditing ? current.poemJournal.map(item => item.id === poemEditing ? draft : item) : [draft, ...current.poemJournal], poemCollections: current.poemCollections.includes(draft.collection) ? current.poemCollections : [...current.poemCollections, draft.collection] }))
      setPoemTitle(''); setPoemText(''); setDraftCollection(''); setPoemEditing(null)
      onToast(lang === 'en' ? 'Saved privately on this device. Cloud publishing is not configured.' : 'Энэ төхөөрөмжид хувиар хадгаллаа. Үүлэн нийтлэх тохиргоо хийгдээгүй.')
    }
    const poemIndex = originalPoems.findIndex(poem => poem.id === activePoem.id)
    const togglePoemId = (field: 'poemFavorites' | 'poemBookmarks') => setStore(current => ({ ...current, [field]: current[field].includes(activePoem.id) ? current[field].filter(id => id !== activePoem.id) : [...current[field], activePoem.id] }))
    const selectedText = () => window.getSelection()?.toString().trim() || poemBody(activePoem, lang).replace(/\|/g, '\n')
    const copyPoem = async () => {
      try { await navigator.clipboard.writeText(selectedText()); onToast(lang === 'en' ? 'Selected poem text copied.' : 'Сонгосон шүлгийн текстийг хууллаа.') }
      catch { onToast(lang === 'en' ? 'Clipboard access is unavailable in this browser.' : 'Энэ хөтөчид clipboard ашиглах боломжгүй.') }
    }
    const sharePoem = async () => {
      const payload = { title: activePoem.title[lang], text: `${activePoem.title[lang]}\n${poemBody(activePoem, lang).replace(/\|/g, '\n')}` }
      try {
        if (navigator.share) await navigator.share(payload)
        else { await navigator.clipboard.writeText(payload.text); onToast(lang === 'en' ? 'Poem copied so you can share it.' : 'Хуваалцах шүлгийг хууллаа.') }
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') onToast(lang === 'en' ? 'Sharing is unavailable here.' : 'Энд хуваалцах боломжгүй байна.')
      }
    }
    const toggleFullscreen = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen()
        setReaderFullscreen(value => !value)
      } catch { onToast(lang === 'en' ? 'Full-screen mode is unavailable in this browser.' : 'Энэ хөтөчид бүтэн дэлгэцийн горим боломжгүй.') }
    }
    const createCollection = (event: FormEvent) => {
      event.preventDefault()
      const name = collectionName.trim()
      if (!name) return
      if (store.poemCollections.some(item => item.toLowerCase() === name.toLowerCase())) {
        onToast(lang === 'en' ? 'That collection already exists.' : 'Ийм цуглуулга аль хэдийн байна.')
        return
      }
      setStore(current => ({ ...current, poemCollections: [...current.poemCollections, name] }))
      setCollectionName('')
    }
    const filteredDrafts = store.poemJournal.filter(poem => poemCollection === 'all' || poem.collection === poemCollection)
    const relatedPoems = originalPoems.filter(poem => poem.category === activePoem.category && poem.id !== activePoem.id).slice(0, 3)
    const activeCategory = findPoemCategory(activePoem.category)
    const searchTerm = query.trim().toLocaleLowerCase()
    const matchingPoets = poetProfiles.filter(poet => `${poet.name} ${poet.country.en} ${poet.country.mn} ${poet.biography.en} ${poet.biography.mn} ${poet.works.map(work => `${work.en} ${work.mn}`).join(' ')}`.toLocaleLowerCase().includes(searchTerm))
    const matchingQuotes = curatedQuotes.filter(quote => `${quote.text} ${quote.author.en} ${quote.author.mn} ${quote.explanation.en} ${quote.explanation.mn}`.toLocaleLowerCase().includes(searchTerm))
    return <main className="page workspace-page nexus-expansion-page poetry-page">
      {heading(lang === 'en' ? 'NEXUS POETRY · READ · CREATE · GROW' : 'NEXUS · ЯРУУ НАЙРАГ · УНШИХ · БҮТЭЭХ', lang === 'en' ? 'A quieter place for words.' : 'Үгсэд зориулсан нам гүм орон зай.', lang === 'en' ? `${originalPoems.length} original poems in ${poemCategories.length} themes. Favorites, reading progress, and private drafts stay on this device.` : `${originalPoems.length} эх шүлэг, ${poemCategories.length} сэдэв. Дуртай, уншсан тэмдэглэл, хувийн ноорог энэ төхөөрөмжид хадгалагдана.`, <BookOpen size={17}/>)}
      <section className="poetry-daily"><span className="eyebrow"><Sparkles size={14}/>{lang === 'en' ? 'POEM FOR TODAY' : 'ӨДРИЙН ШҮЛЭГ'}</span><h2>{tx(dailyPoem.title, lang)}</h2><p>{poemLines(dailyPoem, lang).slice(0, 2).join(' / ')}</p><span>{dailyPoem.author} · {poemTextLanguage(dailyPoem, lang) === 'en' ? 'English' : 'Mongolian'}</span><button className="text-button" onClick={() => setSelectedPoem(dailyPoem.id)}>{lang === 'en' ? 'Read this poem' : 'Шүлгийг унших'}<ArrowRight size={14}/></button></section>
      <section className="poetry-reference-library" aria-label={lang === 'en' ? 'International poets and quotations' : 'Олон улсын яруу найрагчид ба эшлэл'}>
        <details className="poetry-reference-section"><summary><span><b>{lang === 'en' ? 'International poets' : 'Олон улсын яруу найрагчид'}</b><small>{matchingPoets.length} {lang === 'en' ? 'profiles · biographies, styles, works, and context' : 'намтар · хэв маяг, бүтээл, түүхэн нөхцөл'}</small></span><ChevronDown size={18}/></summary><div className="poet-profile-grid">{matchingPoets.map(poet => <article className="poet-profile-card" key={poet.id}><span className="eyebrow">{localizedPoetry(poet.country, lang)} · {localizedPoetry(poet.tradition, lang)}</span><h3>{poet.name}</h3><p>{localizedPoetry(poet.biography, lang)}</p><b>{lang === 'en' ? 'Writing style' : 'Бичлэгийн хэв маяг'}</b><p>{localizedPoetry(poet.style, lang)}</p><b>{lang === 'en' ? 'Selected works' : 'Сонгосон бүтээл'}</b><ul>{poet.works.map(work => <li key={work.en}>{localizedPoetry(work, lang)}</li>)}</ul><p className="poet-context">{localizedPoetry(poet.context, lang)}</p><a href={poet.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={13}/>{poet.sourceLabel === 'Biography reference' && lang === 'mn' ? 'Намтрын лавлагаа' : poet.sourceLabel}</a></article>)}</div>{matchingPoets.length === 0 && <p className="empty-state">{lang === 'en' ? 'No poet profiles match your search.' : 'Хайлтад тохирох яруу найрагч олдсонгүй.'}</p>}</details>
        <details className="poetry-reference-section"><summary><span><b>{lang === 'en' ? 'Famous quotations' : 'Алдарт эшлэлүүд'}</b><small>{matchingQuotes.length} {lang === 'en' ? 'source-linked quotations' : 'эх сурвалжтай эшлэл'}</small></span><ChevronDown size={18}/></summary><div className="curated-quote-grid">{matchingQuotes.map(quote => <article className="curated-quote-card" key={quote.id}><span className="eyebrow">{lang === 'en' ? `ORIGINAL WORDING · ${localizedPoetry(quote.originLanguage, lang)}` : `ЭХ ХЭЛ · ${localizedPoetry(quote.originLanguage, lang)}`}</span><blockquote>{quote.text}</blockquote><b>{localizedPoetry(quote.author, lang)}</b><p className="quote-translation"><span>{lang === 'en' ? 'Mongolian translation' : 'Монгол орчуулга'}</span>{quote.mongolian}</p><p>{localizedPoetry(quote.explanation, lang)}</p><small>{localizedPoetry(quote.rightsNote, lang)}</small><div className="quote-actions"><a href={quote.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={13}/>{quote.sourceLabel.includes('primary text') && lang === 'mn' ? 'Project Gutenberg · анхдагч эх' : quote.sourceLabel.includes('rights note') && lang === 'mn' ? 'Poetry Foundation · шүлэг, эрхийн тэмдэглэл' : quote.sourceLabel}</a><button className="icon-btn" aria-pressed={store.quoteFavorites.includes(quote.id)} aria-label={store.quoteFavorites.includes(quote.id) ? (lang === 'en' ? 'Remove saved quote' : 'Хадгалсан эшлэлээс хасах') : (lang === 'en' ? 'Save quote' : 'Эшлэл хадгалах')} onClick={() => setStore(current => ({ ...current, quoteFavorites: current.quoteFavorites.includes(quote.id) ? current.quoteFavorites.filter(id => id !== quote.id) : [...current.quoteFavorites, quote.id] }))}><Heart size={15} fill={store.quoteFavorites.includes(quote.id) ? 'currentColor' : 'none'}/></button></div></article>)}</div>{matchingQuotes.length === 0 && <p className="empty-state">{lang === 'en' ? 'No quotations match your search.' : 'Хайлтад тохирох эшлэл олдсонгүй.'}</p>}</details>
      </section>
      <div className="nexus-library-toolbar"><label className="workspace-search"><Search size={16}/><input aria-label={lang === 'en' ? 'Search poems' : 'Шүлэг хайх'} value={query} onChange={event => setQuery(event.target.value)} placeholder={lang === 'en' ? 'Search title, text, or theme…' : 'Нэр, текст, сэдвээр хайх…'}/></label><select aria-label={lang === 'en' ? 'Sort poems' : 'Шүлэг эрэмбэлэх'} value={poemSort} onChange={event => setPoemSort(event.target.value as typeof poemSort)}><option value="featured">{lang === 'en' ? 'Featured order' : 'Онцлох дараалал'}</option><option value="title">{lang === 'en' ? 'Title A–Z' : 'Нэр А–Я'}</option><option value="shortest">{lang === 'en' ? 'Shortest first' : 'Богино эхэлж'}</option></select><button className={`button button-small ${poemFavoritesOnly ? '' : 'button-ghost'}`} aria-pressed={poemFavoritesOnly} onClick={() => setPoemFavoritesOnly(value => !value)}><Heart size={14} fill={poemFavoritesOnly ? 'currentColor' : 'none'}/>{lang === 'en' ? `Favorites ${store.poemFavorites.length}` : `Дуртай ${store.poemFavorites.length}`}</button><button className="button button-small button-ghost" onClick={() => { const poem = originalPoems[Math.floor(Math.random() * originalPoems.length)]; setSelectedPoem(poem.id) }}><Sparkles size={14}/>{lang === 'en' ? 'Surprise me' : 'Санамсаргүй'}</button></div>
      <div className="poetry-progress-strip"><span>{lang === 'en' ? 'Read' : 'Уншсан'} <b>{store.poemsRead.length}</b> / {originalPoems.length}</span><span>{lang === 'en' ? 'Bookmarked' : 'Хадгалсан'} <b>{store.poemBookmarks.length}</b></span></div>
      <div className="nexus-category-pills"><button className={poemCategory === 'all' ? 'active' : ''} onClick={() => setPoemCategory('all')}>{lang === 'en' ? 'All themes' : 'Бүх сэдэв'} · {originalPoems.length}</button>{poemCategories.map(category => <button key={category.id} className={poemCategory === category.id ? 'active' : ''} onClick={() => setPoemCategory(category.id)}>{tx(category.label, lang)} · {originalPoems.filter(poem => poem.category === category.id).length}</button>)}</div>
      <div className="poetry-layout"><section className="poem-collection"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'THE COLLECTION' : 'ШҮЛГИЙН ЦУГЛУУЛГА'}</span><h2>{filteredPoems.length} {lang === 'en' ? 'poems to explore' : 'шүлэгтэй танилцаарай'}</h2></div></div>{filteredPoems.map(poem => { const category = findPoemCategory(poem.category);return <article className={`poem-card ${selectedPoem === poem.id ? 'selected' : ''}`} key={poem.id}><button className="poem-cover" style={{ '--cover-a': category?.colors[0], '--cover-b': category?.colors[1] } as React.CSSProperties} aria-label={`${lang === 'en' ? 'Read' : 'Унших'} ${tx(poem.title, lang)}`} onClick={() => { setSelectedPoem(poem.id);setShowPoemAnalysis(false) }}><span>{category?.symbol}</span></button><button className="poem-select" onClick={() => { setSelectedPoem(poem.id);setShowPoemAnalysis(false) }}><span className="eyebrow">{tx(category?.label || copy(poem.category, poem.category), lang)} · {poem.language === 'en' ? 'EN' : 'MN'}</span><b>{tx(poem.title, lang)}</b><small>{poem.author} · {readingMinutes(poem)} {lang === 'en' ? 'min' : 'мин'}</small><small className="poem-description">{tx(poem.description, lang)}</small></button><button className="icon-btn" aria-label={store.poemFavorites.includes(poem.id) ? (lang === 'en' ? 'Remove favorite' : 'Дуртайгаас хасах') : (lang === 'en' ? 'Favorite poem' : 'Дуртай болгох')} aria-pressed={store.poemFavorites.includes(poem.id)} onClick={() => setStore(current => ({ ...current, poemFavorites: current.poemFavorites.includes(poem.id) ? current.poemFavorites.filter(id => id !== poem.id) : [...current.poemFavorites, poem.id] }))}><Heart size={16} fill={store.poemFavorites.includes(poem.id) ? 'currentColor' : 'none'}/></button></article>})}{filteredPoems.length === 0 && <p className="empty-state">{lang === 'en' ? 'No poems match this filter.' : 'Энэ шүүлтүүрт шүлэг алга.'}</p>}</section>
        <section className={`poem-reading ${readerDark ? 'reader-dark' : ''} ${readerFullscreen ? 'reading-fullscreen' : ''}`}><div className="poem-reader-toolbar"><span className="eyebrow">{activePoem.author} · {tx(activeCategory?.label || copy(activePoem.category, activePoem.category), lang)} · {poemTextLanguage(activePoem, lang) === 'en' ? (lang === 'en' ? 'English text' : 'Англи эх') : (lang === 'en' ? 'Mongolian text' : 'Монгол эх')}{activePoem.translation?.language === lang ? (lang === 'en' ? ' · translated edition' : ' · орчуулсан эх') : ''}</span><div className="poem-reader-actions"><button className="icon-btn" aria-label={lang === 'en' ? 'Bookmark poem' : 'Шүлэг хадгалах'} aria-pressed={store.poemBookmarks.includes(activePoem.id)} onClick={() => togglePoemId('poemBookmarks')}><Bookmark size={16} fill={store.poemBookmarks.includes(activePoem.id) ? 'currentColor' : 'none'}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Favorite poem' : 'Дуртай болгох'} aria-pressed={store.poemFavorites.includes(activePoem.id)} onClick={() => togglePoemId('poemFavorites')}><Heart size={16} fill={store.poemFavorites.includes(activePoem.id) ? 'currentColor' : 'none'}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Copy selected text or poem' : 'Сонгосон хэсэг эсвэл шүлгийг хуулах'} onClick={copyPoem}><Copy size={16}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Share poem' : 'Шүлэг хуваалцах'} onClick={() => void sharePoem()}><Share2 size={16}/></button><button className="icon-btn" aria-label={readerDark ? (lang === 'en' ? 'Light reading theme' : 'Гэрэлтэй загвар') : (lang === 'en' ? 'Dark reading theme' : 'Харанхуй загвар')} onClick={() => setReaderDark(value => !value)}>{readerDark ? '☼' : '☾'}</button><button className="icon-btn" aria-label={lang === 'en' ? 'Toggle full screen' : 'Бүтэн дэлгэц'} onClick={() => void toggleFullscreen()}>{readerFullscreen ? <X size={16}/> : <ArrowDown size={16}/>}</button></div></div>
          <div className="poem-reader-controls"><label>{lang === 'en' ? 'Text size' : 'Үсгийн хэмжээ'} <input type="range" min="14" max="30" value={readerSize} onChange={event => setReaderSize(Number(event.target.value))}/></label><label>{lang === 'en' ? 'Line spacing' : 'Мөр хооронд'} <input type="range" min="1.4" max="2.6" step="0.1" value={readerSpacing} onChange={event => setReaderSpacing(Number(event.target.value))}/></label></div>
          <h2>{tx(activePoem.title, lang)}</h2><p className="poem-reader-description">{tx(activePoem.description, lang)}</p><div className="poem-lines" style={{ '--reader-size': `${readerSize}px`, '--reader-spacing': readerSpacing } as React.CSSProperties}>{poemLines(activePoem, lang).map((line, index) => <p key={index}>{poemTextLanguage(activePoem, lang) === 'en' ? line.split(/(\s+)/).map((word, partIndex) => /^\s+$/.test(word) ? word : <button className="poem-word" key={`${index}-${partIndex}`} onClick={() => setSelectedWord(word.replace(/[.,!?;:"“”()—]/g, ''))}>{word}</button>) : line}</p>)}</div><button className="button button-small button-ghost" onClick={() => setShowPoemAnalysis(value => !value)}><Lightbulb size={14}/>{lang === 'en' ? 'Reflection' : 'Эргэцүүлэл'}</button>{showPoemAnalysis && <div className="poem-analysis"><b>{lang === 'en' ? 'A reading note' : 'Унших тэмдэглэл'}</b><p>{tx(activePoem.description, lang)}</p></div>}
          {activePoem.language !== lang && <p className="poem-translation-note">{lang === 'en' ? 'This poem is shown in its original language. No authorized translation is currently available.' : 'Энэ шүлгийг эх хэлээр нь харуулж байна. Зөвшөөрөгдсөн орчуулга одоогоор байхгүй.'}</p>}
          <div className="poem-author-bio"><b>{activePoem.author}</b><p>{tx(activePoem.authorBio, lang)}</p></div>
          {relatedPoems.length > 0 && <div className="poem-related"><b>{lang === 'en' ? 'Related poems' : 'Холбоотой шүлэг'}</b>{relatedPoems.map(poem => <button key={poem.id} onClick={() => setSelectedPoem(poem.id)}>{tx(poem.title, lang)}<ArrowRight size={13}/></button>)}</div>}
          <div className="poem-reader-pagination"><button className="button button-small button-ghost" onClick={() => setSelectedPoem(originalPoems[(poemIndex - 1 + originalPoems.length) % originalPoems.length].id)}><ArrowRight className="arrow-back" size={14}/>{lang === 'en' ? 'Previous' : 'Өмнөх'}</button><span>{poemIndex + 1} / {originalPoems.length}</span><button className="button button-small button-ghost" onClick={() => setSelectedPoem(originalPoems[(poemIndex + 1) % originalPoems.length].id)}>{lang === 'en' ? 'Next' : 'Дараах'}<ArrowRight size={14}/></button></div>
        </section></div>
      <section className="poetry-journal"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'PRIVATE POETRY STUDIO' : 'ХУВИЙН ШҮЛГИЙН СТУДИ'}</span><h2>{lang === 'en' ? 'Your words belong here' : 'Таны үгс энд багтана'}</h2><p>{lang === 'en' ? 'This project has local demo authentication only. Your drafts are private to this browser; public publishing and account sync require a secure backend.' : 'Энэ төсөлд зөвхөн дотоод туршилтын нэвтрэлт бий. Ноорог энэ хөтөчид хувийн; нийтлэх болон бүртгэлтэй синк хийхэд аюулгүй backend шаардлагатай.'}</p></div></div>
        <form onSubmit={createCollection} className="collection-create"><input aria-label={lang === 'en' ? 'New private collection' : 'Хувийн шинэ цуглуулга'} value={collectionName} onChange={event => setCollectionName(event.target.value)} placeholder={lang === 'en' ? 'Name a private collection…' : 'Хувийн цуглуулгын нэр…'} required/><button className="button button-small button-ghost"><Plus size={14}/>{lang === 'en' ? 'Create collection' : 'Цуглуулга үүсгэх'}</button></form>
        <form onSubmit={journalSubmit} className="poem-form"><input aria-label={lang === 'en' ? 'Poem title' : 'Шүлгийн нэр'} value={poemTitle} onChange={event => setPoemTitle(event.target.value)} placeholder={lang === 'en' ? 'Poem title' : 'Шүлгийн нэр'} required/><select aria-label={lang === 'en' ? 'Poem category' : 'Шүлгийн ангилал'} value={draftCategory} onChange={event => setDraftCategory(event.target.value)}>{poemCategories.map(category => <option key={category.id} value={category.id}>{tx(category.label, lang)}</option>)}</select><select aria-label={lang === 'en' ? 'Private collection' : 'Хувийн цуглуулга'} value={draftCollection || 'My Poems'} onChange={event => setDraftCollection(event.target.value)}>{store.poemCollections.map(collection => <option key={collection} value={collection}>{collection}</option>)}</select><textarea value={poemText} onChange={event => setPoemText(event.target.value)} placeholder={lang === 'en' ? 'Write your original poem…' : 'Өөрийн шүлгийг бичээрэй…'} required/><button className="button button-small"><Plus size={14}/>{poemEditing ? (lang === 'en' ? 'Update private poem' : 'Хувийн шүлэг шинэчлэх') : (lang === 'en' ? 'Save private poem' : 'Хувийн шүлэг хадгалах')}</button>{poemEditing && <button type="button" className="button button-small button-ghost" onClick={() => { setPoemEditing(null);setPoemTitle('');setPoemText('') }}>{lang === 'en' ? 'Cancel edit' : 'Засварыг болих'}</button>}</form>
        <div className="collection-filters"><button className={poemCollection === 'all' ? 'active' : ''} onClick={() => setPoemCollection('all')}>{lang === 'en' ? 'All private poems' : 'Бүх хувийн шүлэг'}</button>{store.poemCollections.map(collection => <button key={collection} className={poemCollection === collection ? 'active' : ''} onClick={() => setPoemCollection(collection)}>{collection}</button>)}</div>
        {filteredDrafts.map(poem => <article className="journal-poem" key={poem.id}><div><b>{poem.title}</b><small>{tx(findPoemCategory(poem.category)?.label || copy(poem.category, poem.category), lang)} · {poem.collection} · {localDate(poem.createdAt, lang)} · {lang === 'en' ? 'Private' : 'Хувийн'}</small><p>{poem.body}</p></div><button className="icon-btn" aria-label={lang === 'en' ? 'Edit private poem' : 'Хувийн шүлэг засах'} onClick={() => { setPoemEditing(poem.id);setPoemTitle(poem.title);setPoemText(poem.body);setDraftCategory(poem.category);setDraftCollection(poem.collection) }}><Lightbulb size={15}/></button><button className="icon-btn" aria-label={lang === 'en' ? 'Delete private poem' : 'Хувийн шүлэг устгах'} onClick={() => setStore(current => ({ ...current, poemJournal: current.poemJournal.filter(item => item.id !== poem.id) }))}><Trash2 size={15}/></button></article>)}
      </section>
    </main>
  }

  const renderDiscipline = () => {
    const addHabit = (event: FormEvent) => {
      event.preventDefault()
      if (!habitTitle.trim()) return
      setStore(current => ({ ...current, habits: [...current.habits, { id: `${Date.now()}`, title: habitTitle.trim(), category: 'personal', days: [] }] }))
      setHabitTitle('')
    }
    const addGoal = (event: FormEvent) => {
      event.preventDefault()
      if (!goalTitle.trim()) return
      setStore(current => ({ ...current, goals: [...current.goals, { id: `${Date.now()}`, title: goalTitle.trim(), period: goalPeriod, done: false }] }))
      setGoalTitle('')
    }
    const markChallenge = (key: 'readingChallengeDays' | 'studyChallengeDays') => setStore(current => current[key].includes(today()) ? current : { ...current, [key]: [...current[key], today()] })
    const prompts: { key: keyof typeof reflection; label: Copy }[] = [
      { key: 'learned', label: copy('What did I learn today?', 'Өнөөдөр би юу сурсан бэ?') },
      { key: 'wentWell', label: copy('What went well today?', 'Өнөөдөр юу сайн болсон бэ?') },
      { key: 'improve', label: copy('What could I improve?', 'Юуг сайжруулж болох вэ?') },
      { key: 'tomorrow', label: copy('What is one goal for tomorrow?', 'Маргаашийн нэг зорилго юу вэ?') },
    ]
    const readingDone = store.readingChallengeDays.includes(today())
    const studyDone = store.studyChallengeDays.includes(today())
    return <main className="page workspace-page nexus-expansion-page discipline-page">
      {heading('NEXUS DISCIPLINE', lang === 'en' ? 'Gentle progress, one day at a time.' : 'Өдөр бүрийн зөөлөн ахиц.', lang === 'en' ? 'Build habits that support the life you want. Missing a day is information, not a failure.' : 'Хүссэн амьдралаа дэмжих дадлыг бий болго. Нэг өдөр өнжих нь бүтэлгүйтэл биш, зүгээр л мэдээлэл юм.', <Target size={17}/>)}
      <div className="discipline-stats"><article><Flame size={18}/><b>{habitCompletions}/{store.habits.length}</b><small>{lang === 'en' ? 'habits today' : 'өнөөдрийн дадал'}</small></article><article><CheckCircle2 size={18}/><b>{store.goals.filter(goal => goal.done).length}/{store.goals.length}</b><small>{lang === 'en' ? 'goals completed' : 'биелсэн зорилго'}</small></article><article><BookOpen size={18}/><b>{Object.values(store.reflections).filter(entry => Object.values(entry).some(Boolean)).length}</b><small>{lang === 'en' ? 'reflection days' : 'эргэцүүлсэн өдөр'}</small></article></div>
      <section className="discipline-challenges"><article><span className="eyebrow">{lang === 'en' ? 'GENTLE READING CHALLENGE' : 'ЗӨӨЛӨН УНШЛАГЫН ДАДАЛ'}</span><b>{lang === 'en' ? 'Read or listen for 10 minutes' : '10 минут унших эсвэл сонсох'}</b><small>{store.readingChallengeDays.length} {lang === 'en' ? 'days completed · no streak required' : 'өдөр хийсэн · цуврал шаардахгүй'}</small><button className="button button-small button-ghost" aria-pressed={readingDone} disabled={readingDone} onClick={() => markChallenge('readingChallengeDays')}>{readingDone ? <Check size={14}/> : <BookOpen size={14}/>} {readingDone ? (lang === 'en' ? 'Done today' : 'Өнөөдөр хийсэн') : (lang === 'en' ? 'Mark today complete' : 'Өнөөдрийг тэмдэглэх')}</button></article><article><span className="eyebrow">{lang === 'en' ? 'GENTLE STUDY CHALLENGE' : 'ЗӨӨЛӨН СУРАЛЦАХ ДАДАЛ'}</span><b>{lang === 'en' ? 'Focus on one topic for 15 minutes' : 'Нэг сэдэвт 15 минут төвлөрөх'}</b><small>{store.studyChallengeDays.length} {lang === 'en' ? 'days completed · rest is allowed' : 'өдөр хийсэн · амрахад болно'}</small><button className="button button-small button-ghost" aria-pressed={studyDone} disabled={studyDone} onClick={() => markChallenge('studyChallengeDays')}>{studyDone ? <Check size={14}/> : <Target size={14}/>} {studyDone ? (lang === 'en' ? 'Done today' : 'Өнөөдөр хийсэн') : (lang === 'en' ? 'Mark today complete' : 'Өнөөдрийг тэмдэглэх')}</button></article></section>
      <div className="discipline-layout"><section className="discipline-card"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'DAILY HABITS' : 'ӨДӨР ТУТМЫН ДАДАЛ'}</span><h2>{lang === 'en' ? 'Small things worth repeating' : 'Давтахад үнэ цэнтэй жижиг алхам'}</h2></div></div><form className="inline-add" onSubmit={addHabit}><input value={habitTitle} onChange={event => setHabitTitle(event.target.value)} aria-label={lang === 'en' ? 'New habit' : 'Шинэ дадал'} placeholder={lang === 'en' ? 'Add a gentle habit…' : 'Дадал нэмэх…'} required/><button className="button button-small"><Plus size={14}/>{lang === 'en' ? 'Add' : 'Нэмэх'}</button></form>{store.habits.map(habit => { const complete = habit.days.includes(today());return <article className={`habit-row ${complete ? 'done' : ''}`} key={habit.id}><button className="habit-check" aria-pressed={complete} aria-label={complete ? (lang === 'en' ? 'Mark not done' : 'Биелээгүй болгох') : (lang === 'en' ? 'Mark done' : 'Биелсэн болгох')} onClick={() => setStore(current => ({ ...current, habits: current.habits.map(item => item.id === habit.id ? { ...item, days: complete ? item.days.filter(day => day !== today()) : [...item.days, today()] } : item) }))}>{complete && <Check size={15}/>}</button><div><b>{habit.title}</b><small>{habit.days.length} {lang === 'en' ? 'days practiced' : 'удаа дадсан'}</small></div><button className="icon-btn" aria-label={lang === 'en' ? 'Remove habit' : 'Дадал устгах'} onClick={() => setStore(current => ({ ...current, habits: current.habits.filter(item => item.id !== habit.id) }))}><Trash2 size={15}/></button></article>})}<div className="habit-calendar"><b>{lang === 'en' ? 'Recent days' : 'Сүүлийн өдрүүд'}</b><div>{Array.from({ length: 14 }, (_, index) => {const date = new Date();date.setDate(date.getDate() - (13 - index));const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;const count = store.habits.filter(habit => habit.days.includes(key)).length;return <span key={key} title={`${key}: ${count}`} className={count ? 'active' : ''}>{date.getDate()}</span>})}</div></div></section>
        <section className="discipline-card"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'GOALS & ROUTINE' : 'ЗОРИЛГО БА ХЭВШИЛ'}</span><h2>{lang === 'en' ? 'Choose a kind next step' : 'Дараагийн алхмаа сонго'}</h2></div></div><form className="inline-add goal-form" onSubmit={addGoal}><input value={goalTitle} onChange={event => setGoalTitle(event.target.value)} aria-label={lang === 'en' ? 'New goal' : 'Шинэ зорилго'} placeholder={lang === 'en' ? 'A goal that matters to you…' : 'Танд чухал зорилго…'} required/><select value={goalPeriod} onChange={event => setGoalPeriod(event.target.value as Goal['period'])}><option value="day">{lang === 'en' ? 'Daily' : 'Өдөр'}</option><option value="week">{lang === 'en' ? 'Weekly' : 'Долоо хоног'}</option><option value="month">{lang === 'en' ? 'Monthly' : 'Сар'}</option></select><button className="button button-small"><Plus size={14}/>{lang === 'en' ? 'Add' : 'Нэмэх'}</button></form>{store.goals.map(goal => <article className={`habit-row ${goal.done ? 'done' : ''}`} key={goal.id}><button className="habit-check" aria-pressed={goal.done} onClick={() => setStore(current => ({ ...current, goals: current.goals.map(item => item.id === goal.id ? { ...item, done: !item.done } : item) }))}>{goal.done && <Check size={15}/>}</button><div><b>{goal.title}</b><small>{goal.period}</small></div><button className="icon-btn" aria-label={lang === 'en' ? 'Remove goal' : 'Зорилго устгах'} onClick={() => setStore(current => ({ ...current, goals: current.goals.filter(item => item.id !== goal.id) }))}><Trash2 size={15}/></button></article>)}<div className="routine-cards"><article><span className="eyebrow">{lang === 'en' ? 'MORNING' : 'ӨГЛӨӨ'}</span><p>{lang === 'en' ? 'Drink water, open the curtains, choose one priority.' : 'Ус ууж, хөшгөө нээгээд, нэг чухал ажлаа сонго.'}</p></article><article><span className="eyebrow">{lang === 'en' ? 'EVENING' : 'ОРОЙ'}</span><p>{lang === 'en' ? 'Notice one win, prepare what you need, let the day rest.' : 'Нэг амжилтаа анзаарч, хэрэгтэй зүйлээ бэлдээд, өдрөө тайван өндөрлө.'}</p></article></div></section></div>
      <section className="discipline-card reflection-card"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'PRIVATE DAILY REFLECTION' : 'ХУВИЙН ӨДӨР ТУТМЫН ЭРГЭЦҮҮЛЭЛ'}</span><h2>{lang === 'en' ? 'Look back with kindness' : 'Өдөртөө энэрэнгүйгээр эргэн хар'}</h2><p>{lang === 'en' ? 'Saved privately in this browser; no streak penalties.' : 'Энэ хөтөчид хувиар хадгална; цуврал тасарлаа гэж шийтгэхгүй.'}</p></div></div><div className="reflection-grid">{prompts.map(prompt => <label key={prompt.key}>{tx(prompt.label, lang)}<textarea value={reflection[prompt.key]} onChange={event => todayReflection(prompt.key, event.target.value)} placeholder={lang === 'en' ? 'Write a few thoughts…' : 'Бодлоо товч бичээрэй…'}/></label>)}</div><p className="gentle-message">{lang === 'en' ? 'Progress is not a straight line. Rest and returning both count.' : 'Ахиц үргэлж шулуун байдаггүй. Амрах ч, буцаж эхлэх ч үнэ цэнтэй.'}</p></section>
    </main>
  }

  const renderPlayroom = () => {
    const puzzle = store.puzzle
    const chessPieces: Record<string, string> = { wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙', bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟' }
    const ranks = [8, 7, 6, 5, 4, 3, 2, 1]
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
    const records = store.playroomRecords
    const movingRecords = records.filter(record => record.game === 'moving')
    const wins = movingRecords.filter(record => record.outcome.startsWith('X wins')).length
    const losses = movingRecords.filter(record => record.outcome.startsWith('O wins')).length
    const draws = movingRecords.filter(record => record.outcome.startsWith('Draw')).length
    const allMatches = records.length + store.chessRecords.length
    const movingWinRate = wins + losses + draws ? Math.round(wins / (wins + losses + draws) * 100) : 0
    const recentMatches = [
      ...records.map(record => ({ id: record.id, date: record.date, game: record.game, title: ({ moving: 'Sliding Tic-Tac-Toe', classic: 'Classic Tic-Tac-Toe', puzzle: 'Block Puzzle', chess: 'Chess Arena', secret: 'Secret Bomb', checkers: 'Checkers', cosmic: 'Cosmic Defender', memory: 'Memory Match' } as Record<PlayroomGameId, string>)[record.game], outcome: record.outcome, moves: record.moves, unit: 'moves' as const })),
      ...store.chessRecords.map(record => ({ id: record.id, date: record.date, game: 'chess' as const, title: 'Chess Arena', outcome: record.result, moves: record.moves, unit: 'plies' as const })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
    const eligibleMovingPiece = movingGame.phase === 'movement' ? movingGame.pieceOrder[movingGame.turn][0] ?? null : null
    const selectedDestinations = movingGame.selected === null ? [] : legalMovingActions(movingGame).filter((action): action is Extract<MovingAction, { type: 'move' }> => action.type === 'move' && action.from === movingGame.selected).map(action => action.to)
    const gameCards: { id: PlayroomGameId; icon: string; title: string; mn: string; description: string; descriptionMn: string; players: string; playersMn: string; category: 'strategy' | 'multiplayer' | 'arcade' | 'puzzle'; difficulty: string; difficultyMn: string }[] = [
      { id: 'moving', icon: 'X O', title: 'Tic-Tac-Toe', mn: 'X-O тоглоом', description: 'Slide your oldest of three pieces to create a line.', descriptionMn: 'Гурван дүрсээсээ хамгийн эртнийхийг хөдөлгөн шугам үүсгээрэй.', players: '2 players or AI', playersMn: '2 тоглогч эсвэл хиймэл оюун', category: 'strategy', difficulty: 'Easy · Medium', difficultyMn: 'Хялбар · Дунд' },
      { id: 'chess', icon: '♞', title: 'Chess Arena', mn: 'Шатрын талбар', description: 'Legal chess with hints, history, promotion, and clocks.', descriptionMn: 'Хууль ёсны нүүдэл, сануулга, түүх, дэвшил, цагтай шатар.', players: '2 players · local', playersMn: '2 тоглогч · нэг төхөөрөмж', category: 'strategy', difficulty: 'All levels', difficultyMn: 'Бүх түвшин' },
      { id: 'secret', icon: '✦', title: 'Secret Bomb', mn: 'Нууц од', description: 'A pass-and-play hidden-tile party game for 2–6.', descriptionMn: '2–6 тоглогчтой, төхөөрөмж дамжуулдаг нууц нүдний тоглоом.', players: '2–6 players', playersMn: '2–6 тоглогч', category: 'multiplayer', difficulty: 'Easy', difficultyMn: 'Хялбар' },
      { id: 'checkers', icon: '◉', title: 'Checkers · Daam', mn: 'Даам', description: 'Plan captures, chain jumps, and crown your kings.', descriptionMn: 'Идэлтээ төлөвлөж, дараалан идэн, хүүгээ хаан болгоорой.', players: '2 players or AI', playersMn: '2 тоглогч эсвэл хиймэл оюун', category: 'strategy', difficulty: 'Easy · Hard', difficultyMn: 'Хялбар · Хэцүү' },
      { id: 'cosmic', icon: '✧', title: 'Cosmic Defender', mn: 'Сансрын хамгаалагч', description: 'Aim energy pulses, protect friendly stars, and score combos.', descriptionMn: 'Эрчмийн долгионоо онилж, нөхөрсөг оддыг хамгаалан комбо аваарай.', players: '1 player', playersMn: '1 тоглогч', category: 'arcade', difficulty: 'Rising', difficultyMn: 'Өсөх' },
      { id: 'memory', icon: '◎', title: 'Memory Match', mn: 'Ой тогтоолтын хос', description: 'Find every NEXUS-themed pair against the clock.', descriptionMn: 'Цагтай уралдан NEXUS-ийн бүх хосыг олоорой.', players: '1 player', playersMn: '1 тоглогч', category: 'puzzle', difficulty: 'Beginner · Advanced', difficultyMn: 'Эхлэл · Ахисан' },
      { id: 'puzzle', icon: '▦', title: 'Block Puzzle', mn: 'Блокон таавар', description: 'Fit shapes, clear rows, and beat your personal best.', descriptionMn: 'Дүрс тааруулж, мөр цэвэрлэн, хувийн дээд оноогоо ахиулаарай.', players: '1 player', playersMn: '1 тоглогч', category: 'puzzle', difficulty: 'Easy to learn', difficultyMn: 'Сурахад хялбар' },
    ]
    const categoryLabel = (category: typeof playroomCategory) => ({
      all: tx(copy('All games', 'Бүх тоглоом'), lang),
      strategy: tx(copy('Strategy', 'Стратеги'), lang),
      multiplayer: tx(copy('Multiplayer', 'Олон тоглогч'), lang),
      arcade: tx(copy('Arcade', 'Аркейд'), lang),
      puzzle: tx(copy('Puzzle', 'Таавар'), lang),
    }[category])
    const filteredGameCards = gameCards.filter(card => (playroomCategory === 'all' || card.category === playroomCategory)
      && `${card.title} ${card.mn} ${card.description} ${card.descriptionMn}`.toLocaleLowerCase().includes(playroomSearch.trim().toLocaleLowerCase()))
    const renderMoving = () => <section className="moving-game-layout">
      <div className="moving-main">
        <div className="moving-toolbar"><div><span className="eyebrow">{movingGame.phase === 'placement' ? (lang === 'en' ? 'PHASE 1 · PLACEMENT' : '1-Р ҮЕ · БАЙРЛУУЛАХ') : (lang === 'en' ? 'PHASE 2 · OLDEST-PIECE MOVEMENT' : '2-Р ҮЕ · ХАМГИЙН ЭРТНИЙ ДҮРСИЙН НҮҮДЭЛ')}</span><h2>{lang === 'en' ? (movingGame.phase === 'placement' ? 'Place three pieces each' : 'Move your oldest piece first') : (movingGame.phase === 'placement' ? 'Тус бүр гурван дүрс байрлуулна' : 'Хамгийн түрүүнд тавьсан дүрсээ эхэлж хөдөлгөнө')}</h2></div><div className="moving-settings"><label>{lang === 'en' ? 'Mode' : 'Горим'}<select value={movingMode} onChange={event => { setMovingMode(event.target.value as 'local' | 'ai');startMovingGame() }}><option value="local">{lang === 'en' ? 'Two players · same device' : 'Хоёр тоглогч · нэг төхөөрөмж'}</option><option value="ai">{lang === 'en' ? 'Play against AI (O)' : 'Хиймэл оюунтай тоглох (O)'}</option></select></label>{movingMode === 'ai' && <label>{lang === 'en' ? 'AI difficulty' : 'AI түвшин'}<select value={movingDifficulty} onChange={event => setMovingDifficulty(event.target.value as typeof movingDifficulty)}><option value="easy">{lang === 'en' ? 'Easy' : 'Хялбар'}</option><option value="medium">{lang === 'en' ? 'Medium' : 'Дунд'}</option><option value="hard">{lang === 'en' ? 'Hard' : 'Хэцүү'}</option></select></label>}<label>{lang === 'en' ? 'Move limit' : 'Нүүдлийн хязгаар'}<select value={movingGame.maxMoves} onChange={event => setMovingGame(current => ({ ...current, maxMoves: Number(event.target.value) }))}><option value={40}>40</option><option value={80}>80</option><option value={100}>100</option><option value={160}>160</option></select></label></div></div>
        <div className="moving-turn-strip"><span className={movingGame.turn === 'X' && !movingGame.outcome ? 'active' : ''}><b>X</b> {lang === 'en' ? 'Player 1' : '1-р тоглогч'} · {movingGame.placed.X}/3</span><span className={movingGame.turn === 'O' && !movingGame.outcome ? 'active' : ''}><b>O</b> {movingMode === 'ai' ? (lang === 'en' ? 'NEXUS AI' : 'NEXUS AI') : (lang === 'en' ? 'Player 2' : '2-р тоглогч')} · {movingGame.placed.O}/3</span><strong>{movingGame.outcome ? (movingGame.outcome === 'draw' ? (lang === 'en' ? 'Draw' : 'Тэнцлээ') : `${movingGame.outcome} ${lang === 'en' ? 'wins!' : 'яллаа!'}`) : `${movingGame.turn} ${lang === 'en' ? 'to play' : 'нүүнэ'}`}</strong></div>
        <div className="moving-board" role="grid" aria-label={lang === 'en' ? 'Moving tic-tac-toe board' : 'Хөдөлгөөнт X-O тоглоомын самбар'}>{movingGame.board.map((cell, index) => <button key={index} role="gridcell" disabled={Boolean(movingGame.outcome) || movingMode === 'ai' && movingGame.turn === 'O'} aria-label={`${lang === 'en' ? 'Square' : 'Нүд'} ${index + 1}${cell ? ` ${cell}` : ''}${eligibleMovingPiece === index ? (lang === 'en' ? ', oldest piece and only legal piece to move' : ', хамгийн эртний бөгөөд хөдөлгөж болох ганц дүрс') : ''}`} className={`moving-cell ${cell ? `piece-${cell.toLowerCase()}` : ''} ${movingGame.selected === index ? 'piece-selected' : ''} ${eligibleMovingPiece === index ? 'eligible-piece' : ''} ${selectedDestinations.includes(index) ? 'destination' : ''}`} onClick={() => clickMovingCell(index)}>{cell || (selectedDestinations.includes(index) ? <span className="destination-dot"/> : '')}</button>)}</div>
        <p className="moving-help">{movingGame.outcome ? movingGame.drawReason === 'repetition' ? (lang === 'en' ? 'Draw: the same board and turn appeared three times.' : 'Тэнцлээ: ижил байрлал, нүүх ээлж гурав давтагдлаа.') : movingGame.drawReason === 'move-limit' ? (lang === 'en' ? `Draw: the ${movingGame.maxMoves}-move limit was reached.` : `Тэнцлээ: ${movingGame.maxMoves} нүүдлийн хязгаарт хүрлээ.`) : (lang === 'en' ? 'Line completed. Start a rematch whenever you are ready.' : 'Шугам үүслээ. Бэлэн үедээ дахин тоглоорой.') : movingGame.phase === 'placement' ? (lang === 'en' ? `Select an empty square. ${movingGame.turn} has ${3 - movingGame.placed[movingGame.turn]} piece(s) left to place.` : `Хоосон нүд сонгоно. ${movingGame.turn} ${3 - movingGame.placed[movingGame.turn]} дүрс нэмж тавина.`) : movingGame.selected === null ? (lang === 'en' ? `The highlighted oldest piece is your only legal piece to move. Choose an empty highlighted square.` : `Гэрэлтсэн хамгийн эртний дүрс бол хөдөлгөж болох ганц дүрс. Дараа нь хоосон гэрэлтсэн нүдээ сонгоно уу.`) : (lang === 'en' ? 'Now select one highlighted destination.' : 'Одоо гэрэлтсэн очих нүдээ сонгоно уу.')}</p>
        <div className="moving-actions"><button className="button button-small button-ghost" onClick={undoMovingTurn} disabled={!movingSnapshots.length}><RotateCcw size={14}/>{lang === 'en' ? 'Undo turn' : 'Нүүдэл буцаах'}</button><button className="button button-small" onClick={startMovingGame}><Sparkles size={14}/>{lang === 'en' ? (movingGame.outcome ? 'Rematch' : 'Restart') : (movingGame.outcome ? 'Дахин тоглох' : 'Дахин эхлүүлэх')}</button></div>
        {mascotsEnabled && <MascotPair lang={lang} mood={movingGame.outcome === 'X' || movingGame.outcome === 'O' ? 'winner' : movingGame.outcome === 'draw' ? 'thinking' : 'idle'} message={movingGame.outcome === 'draw' ? (lang === 'en' ? 'A thoughtful draw! Try a new strategy.' : 'Сонирхолтой тэнцлээ! Шинэ арга туршаарай.') : movingGame.outcome ? (lang === 'en' ? 'Hooray! What a clever line.' : 'Баяр хүргэе! Ямар ухаалаг шугам бэ.') : (lang === 'en' ? 'Plan ahead, and remember you can move any of your pieces.' : 'Урьдчилан төлөвлөөд, аль ч дүрсээ хөдөлгөж болохыг санаарай.')} accessories={movingGame.outcome && movingGame.outcome !== 'draw' ? ['trophy','star'] : ['star','book']}/>}
      </div>
      <aside className="moving-side"><article className="moving-scoreboard"><span className="eyebrow">{lang === 'en' ? 'LOCAL MATCH STATS · PLAYER X' : 'ДОТООД ТОГЛОЛТ · X ТОГЛОГЧ'}</span><div><b>{wins}</b><small>{lang === 'en' ? 'Wins' : 'Хожил'}</small><b>{losses}</b><small>{lang === 'en' ? 'Losses' : 'Хожигдол'}</small><b>{draws}</b><small>{lang === 'en' ? 'Draws' : 'Тэнцээ'}</small></div><small>{movingRecords.length} {lang === 'en' ? 'completed matches saved on this device' : 'дууссан тоглолт энэ төхөөрөмжид хадгалсан'}</small></article><article><span className="eyebrow">{lang === 'en' ? 'MOVE HISTORY' : 'НҮҮДЛИЙН ТҮҮХ'}</span>{movingGame.history.length ? <ol className="moving-history">{movingGame.history.slice(-18).map((move, index) => <li key={`${index}-${move}`}>{move}</li>)}</ol> : <p>{lang === 'en' ? 'Your moves will appear here.' : 'Таны нүүдэл энд харагдана.'}</p>}<small>{movingGame.moves}/{movingGame.maxMoves} {lang === 'en' ? 'moves' : 'нүүдэл'}</small></article><button className="button button-small button-ghost" onClick={() => { setStore(current => ({ ...current, playroomRecords: current.playroomRecords.filter(record => record.game !== 'moving') }));setMovingGame(createMovingGame(movingGame.maxMoves));setMovingSnapshots([]) }} disabled={!movingRecords.length}><Trash2 size={14}/>{lang === 'en' ? 'Reset moving-game stats' : 'X-O статистик арилгах'}</button></aside>
    </section>
    const renderClassic = () => <section className="moving-game-layout classic-layout"><div className="moving-main"><div className="moving-toolbar"><div><span className="eyebrow">{lang === 'en' ? 'CLASSIC TIC-TAC-TOE' : 'СОНГОДОГ X-O'}</span><h2>{lang === 'en' ? 'The traditional 3 × 3 game' : 'Уламжлалт 3 × 3 тоглоом'}</h2></div><strong>{classicResult ? classicResult === 'draw' ? (lang === 'en' ? 'Draw' : 'Тэнцлээ') : `${classicResult} ${lang === 'en' ? 'wins!' : 'яллаа!'}` : `${classicTurn} ${lang === 'en' ? 'to play' : 'нүүнэ'}`}</strong></div><div className="moving-board" role="grid" aria-label={lang === 'en' ? 'Classic tic-tac-toe board' : 'Сонгодог X-O самбар'}>{classicBoard.map((cell, index) => <button key={index} role="gridcell" disabled={Boolean(classicResult || cell)} className={`moving-cell ${cell ? `piece-${cell.toLowerCase()}` : ''}`} onClick={() => clickClassicCell(index)} aria-label={`${lang === 'en' ? 'Square' : 'Нүд'} ${index + 1}${cell ? ` ${cell}` : ''}`}>{cell}</button>)}</div><div className="moving-actions"><button className="button button-small button-ghost" onClick={undoClassicMove} disabled={!classicHistory.length}><RotateCcw size={14}/>{lang === 'en' ? 'Undo' : 'Буцаах'}</button><button className="button button-small" onClick={resetClassicGame}><Sparkles size={14}/>{lang === 'en' ? 'Rematch' : 'Дахин тоглох'}</button></div></div><aside className="moving-side"><p>{lang === 'en' ? 'Take turns placing X and O. Three in a row wins. This classic mode is local two-player.' : 'X, O-г ээлжлэн байрлуулна. Гурван дүрс нэг мөр бол хожно. Сонгодог горим нь төхөөрөмж дээр хоёр тоглогчтой.'}</p>{mascotsEnabled && <MascotPair lang={lang} mood={classicResult && classicResult !== 'draw' ? 'winner' : 'idle'} accessories={classicResult && classicResult !== 'draw' ? ['trophy','star'] : ['star','book']}/>}</aside></section>
    const renderSecret = () => <section className="secret-game-layout">
      <div className="secret-main">
        <header className="moving-toolbar"><div><span className="eyebrow">{lang === 'en' ? 'SECRET STAR · PASS-AND-PLAY' : 'НУУЦ ОД · ТӨХӨӨРӨМЖ ДАМЖУУЛАХ'}</span><h2>{lang === 'en' ? 'Pick a hidden mystery tile' : 'Нууцлаг далд нүд сонгоорой'}</h2></div><div className="secret-header-actions">{secretStage === 'guess' && secretPlayers[secretPlayerIndex] && <strong style={{ color: secretPlayers[secretPlayerIndex].color }}>{secretPlayers[secretPlayerIndex].name} · {lang === 'en' ? 'choose a tile' : 'нүд сонгоно'}</strong>}<button className="button button-small button-ghost" aria-pressed={secretSound} onClick={() => setSecretSound(value => !value)}>{secretSound ? (lang === 'en' ? 'Sound on' : 'Дуу асаалттай') : (lang === 'en' ? 'Sound off' : 'Дуу хаалттай')}</button></div></header>
        {secretStage === 'setup' ? <div className="secret-setup">
          <label>{lang === 'en' ? 'Players' : 'Тоглогчид'}<select value={secretPlayerCount} onChange={event => setSecretPlayerCount(Number(event.target.value))}>{[2,3,4,5,6].map(count => <option key={count} value={count}>{count}</option>)}</select></label>
          <label>{lang === 'en' ? 'Game mode' : 'Тоглоомын горим'}<select value={secretMode} onChange={event => setSecretMode(event.target.value as typeof secretMode)}><option value="classic">{lang === 'en' ? 'Classic · lives and points' : 'Сонгодог · амь ба оноо'}</option><option value="survival">{lang === 'en' ? 'Survival · last player standing' : 'Тэсвэр · сүүлд үлдсэн тоглогч'}</option><option value="points">{lang === 'en' ? 'Points challenge · highest score' : 'Онооны сорил · хамгийн өндөр оноо'}</option><option value="custom">{lang === 'en' ? 'Custom game' : 'Тохируулгат тоглоом'}</option></select></label>
          <label>{lang === 'en' ? 'Board size' : 'Самбарын хэмжээ'}<select value={secretSize} onChange={event => { const size = Number(event.target.value);setSecretSize(size);setSecretBombCount(Math.min(secretBombCount, Math.floor(size * size / 2))) }}><option value={4}>4 × 4</option><option value={5}>5 × 5</option><option value={6}>6 × 6</option></select></label>
          <label>{lang === 'en' ? 'Hidden star tiles' : 'Нууц одтой нүд'}<input type="number" min={1} max={Math.floor(secretSize * secretSize / 2)} value={secretBombCount} onChange={event => setSecretBombCount(Math.max(1, Math.min(Math.floor(secretSize * secretSize / 2), Number(event.target.value) || 1)))}/></label>
          <label>{lang === 'en' ? 'Lives per player' : 'Тоглогч бүрийн амь'}<input type="number" min={1} max={5} value={secretMistakes} onChange={event => setSecretMistakes(Math.max(1, Math.min(5, Number(event.target.value) || 1)))}/></label>
          <div className="secret-name-grid">{secretNames.slice(0, secretPlayerCount).map((name, index) => <label key={index}><span style={{ color: ['#51e7f2', '#b48cff', '#ffca70', '#ff7fa7', '#72e6a1', '#83a9ff'][index] }}>{lang === 'en' ? `Player ${index + 1} name` : `${index + 1}-р тоглогчийн нэр`}</span><input value={name} maxLength={18} onChange={event => setSecretNames(current => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}/></label>)}</div>
          <p>{lang === 'en' ? 'Take turns revealing tiles. Safe discoveries earn points; hidden star tiles cost a life. Tile contents are randomly placed for each round.' : 'Ээлжээр нүд нээнэ. Аюулгүй нээлт оноо өгч, нууц одтой нүд амь хасна. Нүдний байрлалыг үе бүрт санамсаргүй сонгоно.'}</p>
          <button className="button button-small" onClick={beginSecretGame}><Play size={14}/>{lang === 'en' ? 'Start party game' : 'Тоглоом эхлүүлэх'}</button>
        </div> : <>
          <div className="secret-player-strip">{secretPlayers.map((player, index) => <article key={`${player.name}-${index}`} className={`${index === secretPlayerIndex && secretStage === 'guess' ? 'active' : ''} ${!player.active ? 'eliminated' : ''}`} style={{ '--player-color': player.color } as React.CSSProperties}><span>{player.name}</span><b>{player.score} {lang === 'en' ? 'pts' : 'оноо'}</b><small>{secretMode === 'points' ? (lang === 'en' ? 'Points mode' : 'Онооны горим') : `${'♥'.repeat(Math.max(0, player.lives))} · ${player.lives} ${lang === 'en' ? 'lives' : 'амь'}`}</small></article>)}</div>
          {secretStage === 'finished' ? <div className="secret-pass-screen secret-result"><span>{secretOutcome === 'Draw' || secretOutcome === 'Тэнцлээ' ? '🤝' : '🏆'}</span><h3>{secretOutcome === 'Draw' || secretOutcome === 'Тэнцлээ' ? (lang === 'en' ? 'It’s a draw!' : 'Тэнцлээ!') : `${secretOutcome} ${lang === 'en' ? '!' : ''}`}</h3><p>{lang === 'en' ? 'The revealed stars show where the mystery tiles were hidden.' : 'Нээгдсэн одод нууц нүднүүд хаана байсныг харуулна.'}</p><div className="secret-board secret-reveal-board" style={{ '--secret-size': secretSize } as React.CSSProperties}>{Array.from({ length: secretSize * secretSize }, (_, index) => <span key={index} className={`secret-tile ${secretBombs.includes(index) ? 'revealed-bomb' : 'revealed-safe'}`}>{secretBombs.includes(index) ? '✦' : ['🌼','🐾','✨','🍀'][index % 4]}</span>)}</div><button className="button button-small" onClick={beginSecretGame}><RotateCcw size={14}/>{lang === 'en' ? 'Rematch' : 'Дахин тоглох'}</button><button className="button button-small button-ghost" onClick={() => setSecretStage('setup')}>{lang === 'en' ? 'Change setup' : 'Тохиргоо өөрчлөх'}</button></div>
            : <><p className="secret-instructions">{lang === 'en' ? `${secretPlayers[secretPlayerIndex]?.name}, choose any unrevealed tile. A safe tile earns one point; a star costs one life.` : `${secretPlayers[secretPlayerIndex]?.name}, нээгдээгүй нүд сонгоно уу. Аюулгүй нүд нэг оноо, од нэг амь хасна.`}</p><div className="secret-board" style={{ '--secret-size': secretSize } as React.CSSProperties} role="grid" aria-label={`${secretSize} × ${secretSize} ${lang === 'en' ? 'mystery tiles' : 'нууц нүд'}`}>{Array.from({ length: secretSize * secretSize }, (_, index) => {const revealed = secretRevealed.includes(index);const hazard = secretBombs.includes(index);return <button key={index} role="gridcell" disabled={revealed || secretStage !== 'guess'} className={`secret-tile ${revealed ? hazard ? 'revealed-bomb' : 'revealed-safe' : ''}`} aria-label={revealed ? (hazard ? (lang === 'en' ? 'Star tile revealed' : 'Одтой нүд нээгдсэн') : (lang === 'en' ? 'Safe reward revealed' : 'Аюулгүй шагнал нээгдсэн')) : (lang === 'en' ? 'Hidden mystery tile' : 'Нууцлаг далд нүд')} onClick={() => toggleSecretTile(index)}>{revealed ? hazard ? '✦' : ['🌼','🐾','✨','🍀'][index % 4] : '?'}</button>})}</div><div className="moving-actions"><span>{secretRevealed.length}/{secretSize * secretSize} {lang === 'en' ? 'tiles revealed' : 'нүд нээсэн'}</span></div></>}
        </>}
        {mascotsEnabled && secretStage !== 'setup' && <MascotPair lang={lang} mood={secretStage === 'finished' ? 'winner' : 'thinking'} message={secretStage === 'finished' ? (lang === 'en' ? 'A starry little mystery, solved!' : 'Одтой нууцыг тайллаа!') : (lang === 'en' ? 'Choose wisely, explorer.' : 'Сонголтоо бодож хийгээрэй, судлаач аа.')} accessories={secretStage === 'finished' ? ['trophy','star'] : ['star','book']}/>}</div>
        <aside className="moving-side"><article><span className="eyebrow">{lang === 'en' ? 'LOCAL PARTY GAME' : 'ДОТООД ҮДШИЙН ТОГЛООМ'}</span><p>{lang === 'en' ? 'Designed for 2–6 friends sharing one device. Names and results stay in this browser; this is casual pass-and-play, not private from someone inspecting the device.' : 'Нэг төхөөрөмж хуваалцсан 2–6 найзад зориулав. Нэр, үр дүн энэ хөтөчид үлдэнэ; төхөөрөмж шалгах боломжтой хүнээс нууцлах хамгаалалт биш.'}</p></article><article><span className="eyebrow">{lang === 'en' ? 'MATCH RESULTS' : 'ТОГЛОЛТЫН ДҮН'}</span>{records.filter(record => record.game === 'secret').slice(0, 6).map(record => <p key={record.id}>{localDate(record.date, lang)} · {record.outcome} · {record.moves} {lang === 'en' ? 'tiles' : 'нүд'}</p>)}{!records.some(record => record.game === 'secret') && <small>{lang === 'en' ? 'No completed rounds yet.' : 'Дууссан үе одоогоор алга.'}</small>}</article><div className="local-only-note"><Globe2 size={16}/><p>{lang === 'en' ? 'Online rooms and synchronized play require a secure real-time backend. This is local multiplayer.' : 'Онлайн өрөө, синхрон тоглолтод аюулгүй бодит цагийн сервер шаардлагатай. Энэ нь дотоод олон тоглогчийн горим.'}</p></div></aside>
      </section>
    const renderChess = () => {
      const history = chessGame.current.history({ verbose: true })
      const checkedKing = chessGame.current.isCheck()
        ? chessGame.current.board().flatMap((row, rowIndex) => row.map((piece, colIndex) => piece?.color === chessGame.current.turn() && piece.type === 'k' ? `${files[colIndex]}${ranks[rowIndex]}` : null)).find(Boolean)
        : null
      const capturedByWhite = history.filter(move => move.color === 'w' && move.captured).map(move => chessPieces[`b${move.captured}`])
      const capturedByBlack = history.filter(move => move.color === 'b' && move.captured).map(move => chessPieces[`w${move.captured}`])
      return <section className="chess-layout">
        <div className="chess-panel">
          <div className="chess-toolbar"><span className="eyebrow">{lang === 'en' ? 'TWO PLAYERS · ONE DEVICE' : 'ХОЁР ТОГЛОГЧ · НЭГ ТӨХӨӨРӨМЖ'}</span><span className={`chess-status ${chessGame.current.isCheck() ? 'in-check' : ''}`}>{chessGameStatus}</span><div><span className={chessGame.current.turn() === 'w' ? 'active' : ''}>{lang === 'en' ? 'White' : 'Цагаан'} {chessTimerEnabled ? formatClock(chessClocks.w) : ''}</span><span className={chessGame.current.turn() === 'b' ? 'active' : ''}>{lang === 'en' ? 'Black' : 'Хар'} {chessTimerEnabled ? formatClock(chessClocks.b) : ''}</span></div></div>
          <div className="chess-board" data-fen={chessFen} role="grid" aria-label={lang === 'en' ? 'Chess board' : 'Шатрын хөлөг'}>{ranks.map((rank, rowIndex) => files.map((file, colIndex) => {const square = `${file}${rank}`;const typedSquare = square as Parameters<Chess['get']>[0];const piece = chessGame.current.get(typedSquare);const selected = chessSelected === square;const legal = chessLegalMoves.includes(typedSquare);const last = chessLastMove?.from === square || chessLastMove?.to === square;const hintedFrom = chessHint?.from === square;const hintedTo = chessHint?.to === square;const inCheck = checkedKing === square;const pieceKey = piece ? `${piece.color}${piece.type}` : '';return <button key={square} role="gridcell" aria-label={`${square}${piece ? ` ${piece.type}` : ''}${inCheck ? (lang === 'en' ? ', king in check' : ', ноён шаханд') : ''}`} className={`chess-square ${(rowIndex + colIndex) % 2 ? 'dark' : 'light'} ${selected ? 'selected' : ''} ${legal ? piece ? 'legal-capture' : 'legal' : ''} ${last ? 'last' : ''} ${inCheck ? 'in-check' : ''} ${hintedFrom ? 'hint-from' : ''} ${hintedTo ? 'hint-to' : ''}`} onClick={() => selectChessSquare(square)}><span className={piece?.color === 'b' ? 'black-piece' : 'white-piece'}>{chessPieces[pieceKey]}</span>{legal && !piece && <i/>}</button>}))}</div>
          <div className="chess-actions"><label>{lang === 'en' ? 'Promotion' : 'Хүү дэвшүүлэх'}<select value={chessPromotion} onChange={event => setChessPromotion(event.target.value as 'q' | 'r' | 'b' | 'n')}><option value="q">{lang === 'en' ? 'Queen' : 'Бэрс'}</option><option value="r">{lang === 'en' ? 'Rook' : 'Тэрэг'}</option><option value="b">{lang === 'en' ? 'Bishop' : 'Тэмээ'}</option><option value="n">{lang === 'en' ? 'Knight' : 'Морь'}</option></select></label><label className="chess-timer-toggle"><input type="checkbox" checked={chessTimerEnabled} onChange={event => setChessTimerEnabled(event.target.checked)}/>{lang === 'en' ? '10-minute timer' : '10 минутын цаг'}</label><button className="button button-small button-ghost" onClick={beginChessUndo} disabled={!chessGame.current.history().length}>{lang === 'en' ? 'Undo' : 'Буцаах'}</button><button className="button button-small" onClick={resetChess}><RotateCcw size={14}/>{lang === 'en' ? 'Restart' : 'Дахин эхлүүлэх'}</button></div>
          <div className="chess-hint-controls"><label>{lang === 'en' ? 'Hint level' : 'Сануулгын түвшин'}<select value={chessHintLevel} onChange={event => { setChessHintLevel(event.target.value as typeof chessHintLevel);setChessHint(null) }}><option value="basic">{lang === 'en' ? 'Basic · safe legal move' : 'Суурь · аюулгүй нүүдэл'}</option><option value="strategic">{lang === 'en' ? 'Strategic · improve position' : 'Стратеги · байрлалаа сайжруулах'}</option><option value="advanced">{lang === 'en' ? 'Advanced · tactical idea' : 'Ахисан · тактикийн санаа'}</option></select></label><button className="button button-small" onClick={requestChessHint} disabled={Boolean(chessResult)}><Sparkles size={14}/>{lang === 'en' ? 'Hint' : 'Сануулга'}</button>{chessHint && <p role="status">{chessHint.from} → {chessHint.to}. {tx(chessHint.reason, lang)}</p>}</div>
        </div>
        <aside className="chess-side"><article><span className="eyebrow">{lang === 'en' ? 'CAPTURED PIECES' : 'ИДСЭН ДҮРСҮҮД'}</span><p>{lang === 'en' ? 'White took:' : 'Цагаан авсан:'} {capturedByWhite.join(' ') || '—'}</p><p>{lang === 'en' ? 'Black took:' : 'Хар авсан:'} {capturedByBlack.join(' ') || '—'}</p></article><article><span className="eyebrow">{lang === 'en' ? 'MOVE HISTORY' : 'НҮҮДЛИЙН ТҮҮХ'}</span><ol>{chessGame.current.history().map((move, index) => <li key={`${move}-${index}`}>{move}</li>)}</ol>{chessGame.current.isCheck() && <p className="chess-check">{lang === 'en' ? 'Check — respond to the threat.' : 'Шах — аюулд хариу нүүнэ үү.'}</p>}{chessResult && <p className="chess-check">{chessResult}</p>}</article><article><span className="eyebrow">{lang === 'en' ? 'LOCAL GAME RECORDS' : 'ДОТООД ТОГЛОЛТЫН БҮРТГЭЛ'}</span>{store.chessRecords.length ? store.chessRecords.slice(0, 5).map(record => <p key={record.id}>{localDate(record.date, lang)} · {record.result} · {record.moves} {lang === 'en' ? 'plies' : 'хагас нүүдэл'}</p>) : <small>{lang === 'en' ? 'Completed games will be saved here.' : 'Дууссан тоглолтууд энд хадгалагдана.'}</small>}</article><div className="local-only-note"><Globe2 size={16}/><p>{lang === 'en' ? 'Legal moves and check detection are validated locally by chess.js. Hints are lightweight guidance, not an engine.' : 'Хууль ёсны нүүдэл, шахыг chess.js төхөөрөмж дээр шалгана. Сануулга нь хөнгөн зөвлөмж болохоос шатрын хөдөлгүүр биш.'}</p></div></aside>
      </section>
    }
    return <main className="page workspace-page nexus-expansion-page playroom-page">
      {heading('NEXUS PLAYROOM', lang === 'en' ? 'A little room to play.' : 'Тоглох бяцхан орон зай.', lang === 'en' ? 'Play, think, and take a friendly break. Match results stay on this device.' : 'Тоглож, бодож, тайван амраарай. Тоглолтын дүн энэ төхөөрөмжид хадгалагдана.', <Sparkles size={17}/>)}
      <section className="playroom-stat-strip"><article><small>{lang === 'en' ? 'COMPLETED GAMES' : 'ДУУСГАСАН ТОГЛООМ'}</small><b>{allMatches}</b></article><article><small>{lang === 'en' ? 'PLAYER X WIN RATE · MOVING' : 'X ТОГЛОГЧИЙН ХОЖЛЫН ХУВЬ · ХӨДӨЛГӨӨНТ'}</small><b>{movingWinRate}%</b></article><article><small>{lang === 'en' ? 'BLOCK PUZZLE BEST' : 'БЛОКОН ТААВРЫН ДЭЭД ОНОО'}</small><b>{puzzle.best}</b></article><article><small>{lang === 'en' ? 'CHESS MATCHES' : 'ШАТРЫН ТОГЛОЛТ'}</small><b>{store.chessRecords.length}</b></article><div className="playroom-badges"><span className="eyebrow">{lang === 'en' ? 'EARNED HERE' : 'ЭНД АВСАН АМЖИЛТ'}</span>{allMatches >= 1 && <b>✦ {lang === 'en' ? 'First match' : 'Эхний тоглолт'}</b>}{wins >= 1 && <b>🏆 {lang === 'en' ? 'First X victory' : 'X-ийн эхний хожил'}</b>}{allMatches >= 10 && <b>🌟 {lang === 'en' ? 'Ten local games' : 'Арван дотоод тоглолт'}</b>}{allMatches === 0 && <small>{lang === 'en' ? 'Complete a game to earn your first badge.' : 'Эхний тэмдгээ авахын тулд тоглоомоо дуусгаарай.'}</small>}</div></section>
      <div className="playroom-menu-tools"><label className="workspace-search"><Search size={16}/><input aria-label={lang === 'en' ? 'Search games' : 'Тоглоом хайх'} value={playroomSearch} onChange={event => setPlayroomSearch(event.target.value)} placeholder={lang === 'en' ? 'Search games…' : 'Тоглоом хайх…'}/></label><div className="playroom-category-filter" role="group" aria-label={lang === 'en' ? 'Filter games by category' : 'Тоглоом ангиллаар шүүх'}>{(['all','strategy','multiplayer','arcade','puzzle'] as const).map(category => <button key={category} className={playroomCategory === category ? 'active' : ''} aria-pressed={playroomCategory === category} onClick={() => setPlayroomCategory(category)}>{categoryLabel(category)}</button>)}</div></div>
      <section className="playroom-game-cards" aria-label={lang === 'en' ? 'Choose a game' : 'Тоглоом сонгох'}>{filteredGameCards.map(card => <article key={card.id} className={`playroom-game-card-shell ${gameTab === card.id ? 'selected' : ''}`}><button className={`playroom-game-card game-card-artifact game-art-${card.id}`} aria-pressed={gameTab === card.id} onClick={() => setGameTab(card.id)}><span className={`game-card-art game-art-${card.id}`}>{card.icon}</span><span className="eyebrow">{lang === 'en' ? card.players : card.playersMn} · {tx(copy(card.difficulty, card.difficultyMn), lang)}</span><b>{lang === 'en' ? card.title : card.mn}</b><small>{lang === 'en' ? card.description : card.descriptionMn}</small><span className="game-card-play">{lang === 'en' ? 'Play' : 'Тоглох'}<ArrowRight size={14}/></span></button><button className="playroom-favorite" aria-label={`${store.playroomFavorites.includes(card.id) ? (lang === 'en' ? 'Remove favorite' : 'Дуртайгаас хасах') : (lang === 'en' ? 'Add favorite' : 'Дуртайд нэмэх')} · ${lang === 'en' ? card.title : card.mn}`} aria-pressed={store.playroomFavorites.includes(card.id)} onClick={() => setStore(current => ({ ...current, playroomFavorites: current.playroomFavorites.includes(card.id) ? current.playroomFavorites.filter(id => id !== card.id) : [...current.playroomFavorites, card.id] }))}><Star size={15} fill={store.playroomFavorites.includes(card.id) ? 'currentColor' : 'none'}/></button></article>)}</section>
      {filteredGameCards.length === 0 && <p className="empty-state">{lang === 'en' ? 'No games match this search.' : 'Энэ хайлтад тохирох тоглоом олдсонгүй.'}</p>}
      <section className="playroom-recent"><span className="eyebrow">{lang === 'en' ? 'RECENT LOCAL MATCHES' : 'СҮҮЛИЙН ДОТООД ТОГЛОЛТ'}</span>{recentMatches.length ? recentMatches.map(record => <article key={record.id}><b>{lang === 'en' ? record.title : ({ moving: 'Хөдөлгөөнт X-O', classic: 'Сонгодог X-O', puzzle: 'Блокон таавар', chess: 'Шатар', secret: 'Нууц од', checkers: 'Даам', cosmic: 'Сансрын хамгаалагч', memory: 'Ой тогтоолтын хос' } as Record<PlayroomGameId, string>)[record.game]}</b><span>{record.outcome}</span><small>{localDate(record.date, lang)} · {record.moves} {record.unit === 'plies' ? (lang === 'en' ? 'plies' : 'хагас нүүдэл') : (lang === 'en' ? 'moves' : 'нүүдэл')}</small></article>) : <small>{lang === 'en' ? 'Completed match history will appear here. It stays on this device.' : 'Дууссан тоглолтын түүх энд харагдана. Энэ төхөөрөмжид хадгална.'}</small>}</section>
      <div className="game-tabs" aria-label={lang === 'en' ? 'Tic-Tac-Toe modes' : 'X-O тоглоомын горим'}><button className={gameTab === 'moving' ? 'active' : ''} onClick={() => setGameTab('moving')}>{lang === 'en' ? 'Sliding Tic-Tac-Toe' : 'Хөдөлгөөнт X-O'}</button><button className={gameTab === 'classic' ? 'active' : ''} onClick={() => setGameTab('classic')}>{lang === 'en' ? 'Classic Tic-Tac-Toe' : 'Сонгодог X-O'}</button></div>
      {gameTab === 'moving' ? renderMoving() : gameTab === 'classic' ? renderClassic() : gameTab === 'secret' ? renderSecret() : gameTab === 'checkers' ? <CheckersPanel lang={lang} onRecord={(outcome, moves) => recordPlayroomGame({ id: `${Date.now()}`, date: today(), game: 'checkers', outcome, moves })}/> : gameTab === 'cosmic' ? <CosmicDefenderPanel lang={lang} onRecord={(game, outcome, moves, score, seconds) => recordPlayroomGame({ id: `${Date.now()}`, date: today(), game, outcome, moves, score, seconds })}/> : gameTab === 'memory' ? <MemoryMatchPanel lang={lang} onRecord={(game, outcome, moves, score, seconds) => recordPlayroomGame({ id: `${Date.now()}`, date: today(), game, outcome, moves, score, seconds })}/> : gameTab === 'puzzle' ? <section className="puzzle-layout"><div className="puzzle-main"><div className="puzzle-head"><div><span className="eyebrow">{puzzle.daily ? (lang === 'en' ? 'DAILY CHALLENGE' : 'ӨДРИЙН СОРИЛ') : (lang === 'en' ? 'ORIGINAL NEXUS PUZZLE' : 'NEXUS-ИЙН ЭХ ТААВАР')}</span><h2>{lang === 'en' ? `Score ${puzzle.score}` : `Оноо ${puzzle.score}`}</h2></div><div><button className="icon-btn" aria-label={puzzle.paused ? (lang === 'en' ? 'Resume' : 'Үргэлжлүүлэх') : (lang === 'en' ? 'Pause' : 'Түр зогсоох')} onClick={() => setStore(current => ({ ...current, puzzle: { ...current.puzzle, paused: !current.puzzle.paused } }))}>{puzzle.paused ? <Play size={16}/> : <Pause size={16}/>}</button><button className="icon-btn" aria-label={lang === 'en' ? 'Restart puzzle' : 'Тааврыг дахин эхлүүлэх'} onClick={() => beginPuzzle()}><RotateCcw size={16}/></button></div></div><div className={`block-board ${puzzle.paused || puzzle.over ? 'disabled' : ''}`} role="grid" aria-label={lang === 'en' ? '8 by 8 block puzzle board' : '8-аар 8 блокон тааврын самбар'}>{puzzle.board.map((row, rowIndex) => row.map((cell, colIndex) => <button key={`${rowIndex}-${colIndex}`} role="gridcell" aria-label={`${rowIndex + 1}, ${colIndex + 1}`} className={`block-cell ${cell ? 'filled' : ''}`} onClick={() => selectedPiece !== null && placePuzzlePiece(selectedPiece, rowIndex, colIndex)} onDragOver={event => event.preventDefault()} onDrop={event => handlePuzzleDrop(event, rowIndex, colIndex)} />))}</div>{puzzle.over && <div className="puzzle-overlay"><Trophy size={25}/><b>{lang === 'en' ? 'Nice run!' : 'Сайхан тоглолоо!'}</b><span>{lang === 'en' ? `Final score: ${puzzle.score}` : `Эцсийн оноо: ${puzzle.score}`}</span><button className="button button-small" onClick={() => beginPuzzle()}>{lang === 'en' ? 'Play again' : 'Дахин тоглох'}</button></div>}{puzzle.paused && !puzzle.over && <div className="puzzle-overlay"><Pause size={24}/><b>{lang === 'en' ? 'Paused' : 'Түр зогсоосон'}</b><button className="button button-small" onClick={() => setStore(current => ({ ...current, puzzle: { ...current.puzzle, paused: false } }))}>{lang === 'en' ? 'Continue' : 'Үргэлжлүүлэх'}</button></div>}<div className="puzzle-piece-tray">{puzzle.pieces.map((shape, index) => <button key={index} className={`puzzle-piece ${selectedPiece === index ? 'selected' : ''}`} disabled={!shape || puzzle.over || puzzle.paused} draggable={Boolean(shape)} onClick={() => setSelectedPiece(index)} onDragStart={event => { event.dataTransfer.setData('text/plain', String(index));setSelectedPiece(index) }} aria-label={`${lang === 'en' ? 'Select shape' : 'Дүрс сонгох'} ${index + 1}`}>{shape?.map(([x, y], dotIndex) => <i key={dotIndex} style={{ gridColumn: x + 1, gridRow: y + 1 }}/>)}</button>)}</div><p className="puzzle-help">{lang === 'en' ? 'Choose a shape, then click a board cell or drag it to the board. Full rows and columns clear.' : 'Дүрс сонгоод нүд дээр дарж байрлуулах эсвэл самбар руу чирнэ. Дүүрсэн мөр, багана арилна.'}</p><div className="puzzle-actions"><button className="button button-small" onClick={() => beginPuzzle(true)}><Sparkles size={14}/>{lang === 'en' ? 'Daily challenge' : 'Өдрийн сорил'}</button><button className="button button-small button-ghost" onClick={() => beginPuzzle()}><RotateCcw size={14}/>{lang === 'en' ? 'New game' : 'Шинэ тоглоом'}</button></div></div><aside className="puzzle-side"><article><span className="eyebrow">{lang === 'en' ? 'PERSONAL BEST' : 'ХУВИЙН ДЭЭД ОНОО'}</span><b>{puzzle.best}</b><small>{lang === 'en' ? 'This device only' : 'Зөвхөн энэ төхөөрөмжид'}</small></article><article><span className="eyebrow">{lang === 'en' ? 'RECENT GAMES' : 'СҮҮЛИЙН ТОГЛОЛТ'}</span>{puzzle.history.length ? puzzle.history.slice(0, 8).map((score, index) => <p key={`${score}-${index}`}>#{index + 1}<b>{score}</b></p>) : <small>{lang === 'en' ? 'Your completed games appear here.' : 'Дуусгасан тоглолтууд энд харагдана.'}</small>}</article><p>{lang === 'en' ? 'Place shapes to complete rows or columns and make room for more.' : 'Илүү олон дүрс байрлуулах зай гаргахын тулд мөр эсвэл багана дүүргээрэй.'}</p></aside></section> : renderChess()}
    </main>

  }

  if (page === 'discover') return renderDiscover()
  if (page === 'typingArena') return renderTyping()
  if (page === 'poetry') return renderPoetry()
  if (page === 'discipline') return renderDiscipline()
  return renderPlayroom()
}
