import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  AlarmClock, ArrowDown, ArrowRight, BookOpen, Bookmark, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Copy, Crown, FileText, Flame,
  Focus, GraduationCap, Lightbulb, ListChecks, LockKeyhole, LogOut, Mail, Moon, NotebookPen, Pause,
  Play, Plus, RotateCcw, Search, Settings, ShieldCheck, Sparkles, Sun, Target, Trash2, Trophy,
  UserRound, Volume2, VolumeX, WandSparkles, X, Zap,
} from 'lucide-react'
import { formulas, formulaCategories, type Formula } from './advancedData'
import { grammarCurriculum as grammarTopics } from './grammarCurriculum'
import { cefrLevels, vocabulary, vocabularyCategories } from './vocabularyCurriculum'
import { subjects, studyMethods, type Lang } from './data'
import NexusExpansion from './NexusExpansion'
import { Mascot, MascotPair } from './Mascots'
import { w } from './workspaceText'
import { useAuth } from './auth/AuthProvider'
import { supabase } from './lib/supabase'

export type WorkspacePage = 'dashboard' | 'math' | 'englishHub' | 'vocabulary' | 'notes' | 'tasks' | 'focus' | 'planner' | 'achievements' | 'settings' | 'profile' | 'login' | 'signup' | 'forgot' | 'typingArena' | 'discover' | 'poetry' | 'discipline' | 'playroom' | 'guitar' | 'artStudio' | 'calculator' | 'clock'
export type StudentProfile = { username: string; email: string; grade: string; createdAt: string }
type Note = { id: string; title: string; body: string; subject: string; tags: string[]; pinned: boolean; color: string; createdAt: string; updatedAt: string }
type Assignment = { id: string; title: string; description: string; subject: string; dueDate: string; priority: 'low' | 'medium' | 'high'; status: 'todo' | 'inProgress' | 'completed' }
type StudySession = { id: string; title: string; subject: string; date: string; duration: number; completed: boolean; taskId?: string }
type FocusRecord = { id: string; date: string; minutes: number; task: string; subject?: string; notes?: string }
type StudyAdvisorInput = { subject: string; availableMinutes: number; difficulty: 'easy' | 'moderate' | 'hard'; goal: string; deadline: string }
type StudyRecommendation = { firstTopic: string; sessionMinutes: number; breakMinutes: number; schedule: string; nextTask: string }
type TimerMode = 'focus' | 'short' | 'long'
type FocusTimer = { mode: TimerMode; remaining: number; endAt: number | null; duration: number; focusMinutes: number; shortMinutes: number; longMinutes: number; focusSeconds: number; shortSeconds: number; longSeconds: number; dailyGoal: number; sound: boolean; notification: boolean; taskId: string; subject: string; sessionNotes: string }
type VocabularyQuiz = { questions: { word: (typeof vocabulary)[number]; options: (typeof vocabulary)[number][]; answer: number }[]; index: number; correct: number }
type WorkspaceStore = {
  notes: Note[]
  assignments: Assignment[]
  sessions: StudySession[]
  favorites: string[]
  learnedWords: string[]
  difficultWords: string[]
  favoriteWords: string[]
  focusRecords: FocusRecord[]
  focusTimer: FocusTimer
  weeklyGoal: number
  reminders: boolean
  studyPreference: string
  advisorInput: StudyAdvisorInput
  advisorRecommendation: StudyRecommendation
  mascotsEnabled: boolean
}
type QuizSummary = { id: string; topic: string; score: number; total: number; date: string; correct: number; wrong: number }
type WorkspaceSummary = { quizzes: QuizSummary[]; challenges: number; points: number; activityDates: string[]; lessons: number; saved: number; weeklyMinutes: number }
type PlayroomProfileStats = { gamesPlayed: number; gamesWon: number; bestScore: number; fastestMemory: number | null; favorites: string[] }
type Props = {
  page: WorkspacePage
  lang: Lang
  theme: 'dark' | 'light'
  onTheme: (theme: 'dark' | 'light') => void
  onLang: (lang: Lang) => void
  profile: StudentProfile | null
  signedIn: boolean
  onProfileChange: (profile: StudentProfile | null) => void
  onSignedIn: (value: boolean) => void
  onNavigate: (page: WorkspacePage | 'home' | 'explore' | 'quizzes' | 'knowledge' | 'study' | 'challenge' | 'about') => void
  onToast: (message: string) => void
  onAwardXP: (amount: number) => void
  onActivity: () => void
  onMascotsEnabled: (enabled: boolean) => void
  summary: WorkspaceSummary
  initialSearch?: string
  searchRevision: number
}

const storageKey = 'nexus-workspace-v2'
const today = () => dateKey(new Date())
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const defaultTimer = (): FocusTimer => ({ mode: 'focus', remaining: 25 * 60, endAt: null, duration: 25, focusMinutes: 25, shortMinutes: 5, longMinutes: 15, focusSeconds: 0, shortSeconds: 0, longSeconds: 0, dailyGoal: 60, sound: false, notification: false, taskId: '', subject: 'math', sessionNotes: '' })
const defaultStore = (): WorkspaceStore => ({
  notes: [], assignments: [], sessions: [], favorites: [], learnedWords: [], difficultWords: [], favoriteWords: [], focusRecords: [],
  focusTimer: defaultTimer(), weeklyGoal: 180, reminders: false, studyPreference: 'pomodoro', mascotsEnabled: true,
  advisorInput: { subject: 'math', availableMinutes: 60, difficulty: 'moderate', goal: '', deadline: '' },
  advisorRecommendation: { firstTopic: '', sessionMinutes: 25, breakMinutes: 5, schedule: '', nextTask: '' },
})
const readStore = (): WorkspaceStore => {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<WorkspaceStore>
    const base = defaultStore()
    const timer = { ...base.focusTimer, ...(stored.focusTimer || {}) }
    if (timer.endAt) timer.remaining = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000))
    return {
      ...base, ...stored, focusTimer: timer,
      notes: Array.isArray(stored.notes) ? stored.notes : [],
      assignments: Array.isArray(stored.assignments) ? stored.assignments : [],
      sessions: Array.isArray(stored.sessions) ? stored.sessions : [],
      favorites: Array.isArray(stored.favorites) ? stored.favorites : [],
      learnedWords: Array.isArray(stored.learnedWords) ? stored.learnedWords : [],
      difficultWords: Array.isArray(stored.difficultWords) ? stored.difficultWords : [],
      favoriteWords: Array.isArray(stored.favoriteWords) ? stored.favoriteWords : [],
      focusRecords: Array.isArray(stored.focusRecords) ? stored.focusRecords : [],
      mascotsEnabled: typeof stored.mascotsEnabled === 'boolean' ? stored.mascotsEnabled : true,
      advisorInput: { ...base.advisorInput, ...(stored.advisorInput || {}) },
      advisorRecommendation: { ...base.advisorRecommendation, ...(stored.advisorRecommendation || {}) },
    }
  } catch { return defaultStore() }
}

export const readWorkspaceSearchItems = (): { id: string; title: string; detail: string; page: 'notes' | 'tasks'; search: string }[] => {
  const data = readStore()
  return [
    ...data.notes.map(note => ({ id: note.id, title: note.title || note.body.slice(0, 60), detail: note.body, page: 'notes' as const, search: `${note.title} ${note.body} ${note.tags.join(' ')}` })),
    ...data.assignments.map(task => ({ id: task.id, title: task.title, detail: task.description, page: 'tasks' as const, search: `${task.title} ${task.description} ${task.subject}` })),
  ]
}
export const readWorkspaceOverview = () => {
  const data = readStore()
  return {
    noteCount: data.notes.length,
    taskCount: data.assignments.filter(task => task.status !== 'completed').length,
    completedTaskCount: data.assignments.filter(task => task.status === 'completed').length,
    focusMinutes: data.focusRecords.reduce((sum, record) => sum + record.minutes, 0),
    todayFocusMinutes: data.focusRecords.filter(record => record.date === today()).reduce((sum, record) => sum + record.minutes, 0),
    learnedWords: data.learnedWords.length,
    sessionCount: data.sessions.length,
  }
}
export const readWorkspaceMascots = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<WorkspaceStore>
    return stored.mascotsEnabled !== false
  } catch { return true }
}

const subjectName = (id: string, lang: Lang) => subjects.find(subject => subject.id === id)?.title[lang] || (lang === 'en' ? 'General' : 'Ерөнхий')
const localDate = (date: Date, lang: Lang, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) => date.toLocaleDateString(lang === 'en' ? 'en-US' : 'mn-MN', options)
const mondayOf = (date: Date) => { const result = new Date(date.getFullYear(), date.getMonth(), date.getDate()); result.setDate(result.getDate() - ((result.getDay() + 6) % 7)); return result }
const dateOffset = (date: Date, days: number) => { const result = new Date(date); result.setDate(result.getDate() + days); return result }
const formatDuration = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const subjectIds = ['math', 'science', 'english', 'history', 'geography', 'technology', 'computer-science']
const noteSubjectName = (id: string, lang: Lang) => id === 'personal' || id === 'other' ? w(id, lang) : subjectName(id, lang)

export default function Workspace(props: Props) {
  const { page, lang, theme, onTheme, onLang, profile, signedIn, onProfileChange, onSignedIn, onNavigate, onToast, onAwardXP, onActivity, onMascotsEnabled, summary, initialSearch = '', searchRevision } = props
  const auth = useAuth()
  const [store, setStore] = useState<WorkspaceStore>(readStore)
  const t = (key: Parameters<typeof w>[0]) => w(key, lang)
  const [query, setQuery] = useState(initialSearch)
  const [category, setCategory] = useState(-1)
  const [grade, setGrade] = useState(-1)
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [selectedFormula, setSelectedFormula] = useState(formulas[0].id)
  const [revealed, setRevealed] = useState(false)
  const [englishTab, setEnglishTab] = useState<'grammar' | 'vocabulary' | 'favorites' | 'flashcards' | 'quiz'>('grammar')
  const [selectedGrammar, setSelectedGrammar] = useState(grammarTopics[0].id)
  const [grammarCategory, setGrammarCategory] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState(-1)
  const [selectedLevel, setSelectedLevel] = useState('all')
  const [ieltsOnly, setIeltsOnly] = useState(false)
  const [sortOrder, setSortOrder] = useState<'az' | 'za'>('az')
  const [dictionaryQuery, setDictionaryQuery] = useState('')
  const [cardIndex, setCardIndex] = useState(0)
  const [translationShown, setTranslationShown] = useState(false)
  const [exerciseAnswer, setExerciseAnswer] = useState('')
  const [exerciseChecked, setExerciseChecked] = useState(false)
  const [vocabQuiz, setVocabQuiz] = useState<VocabularyQuiz | null>(null)
  const [vocabAnswer, setVocabAnswer] = useState<number | null>(null)
  const [vocabChecked, setVocabChecked] = useState(false)
  const [noteQuery, setNoteQuery] = useState('')
  const [noteFilter, setNoteFilter] = useState('all')
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState<Note | null>(null)
  const [tagInput, setTagInput] = useState('')
  const [taskQuery, setTaskQuery] = useState('')
  const [taskFilter, setTaskFilter] = useState('all')
  const [taskView, setTaskView] = useState<'list' | 'calendar'>('list')
  const [calendarMonth, setCalendarMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [taskForm, setTaskForm] = useState<Assignment | null>(null)
  const [taskFormOpen, setTaskFormOpen] = useState(false)
  const [planForm, setPlanForm] = useState({ title: '', subject: 'math', date: today(), duration: 30, taskId: '' })
  const [planFormOpen, setPlanFormOpen] = useState(false)
  const [planWeekOffset, setPlanWeekOffset] = useState(0)
  const [focusCompletedMode, setFocusCompletedMode] = useState<TimerMode | null>(null)
  const [profileDraft, setProfileDraft] = useState<StudentProfile | null>(profile)
  const [playroomStats, setPlayroomStats] = useState<PlayroomProfileStats>({ gamesPlayed: 0, gamesWon: 0, bestScore: 0, fastestMemory: null, favorites: [] })
  const [authMessage, setAuthMessage] = useState('')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authConfirm, setAuthConfirm] = useState('')
  const [authGrade, setAuthGrade] = useState('')
  const [authFullName, setAuthFullName] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [ambientSound, setAmbientSound] = useState(false)
  const finishedTimer = useRef<number | null>(null)
  const ambientContext = useRef<AudioContext | null>(null)
  const ambientSource = useRef<AudioBufferSourceNode | null>(null)

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(store)) }
    catch { onToast(lang === 'en' ? 'Could not save your local workspace. Check available browser storage.' : 'Дотоод ажлын орчныг хадгалж чадсангүй. Хөтчийн хадгалах зайг шалгана уу.') }
  }, [store, lang, onToast])
  useEffect(() => {
    if (!auth.user) return
    const timeout = window.setTimeout(() => {
      void auth.syncProgress({ workspace_data: store })
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [auth.user?.id, store])
  useEffect(() => {
    setQuery(initialSearch); setNoteQuery(initialSearch); setTaskQuery(initialSearch)
    if (!initialSearch) return
    const word = vocabulary.find(item => item.word.toLocaleLowerCase() === initialSearch.toLocaleLowerCase())
    const grammar = grammarTopics.find(item => item.title[lang].toLocaleLowerCase() === initialSearch.toLocaleLowerCase())
    if (word) {
      setEnglishTab('vocabulary'); setSelectedCategory(word.category); setSelectedLevel('all'); setIeltsOnly(false)
      setCardIndex(vocabulary.filter(item => item.category === word.category).sort((a, b) => a.word.localeCompare(b.word)).findIndex(item => item.id === word.id))
    } else if (grammar) { setEnglishTab('grammar'); setGrammarCategory('all'); setSelectedLevel('all'); setSelectedGrammar(grammar.id) }
  }, [initialSearch, lang, searchRevision])
  useEffect(() => { setProfileDraft(profile) }, [profile])
  useEffect(() => {
    if (page !== 'profile') return
    let active = true
    const loadPlayroomStats = async () => {
      let raw: unknown = null
      if (auth.user && supabase) {
        const { data, error } = await supabase.from('learning_progress').select('settings').eq('user_id', auth.user.id).maybeSingle()
        if (error) onToast(lang === 'en' ? 'Could not load Playroom profile statistics.' : 'Тоглоомын статистикийг бүртгэлээс уншиж чадсангүй.')
        else if (data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) {
          raw = (data.settings as Record<string, unknown>).nexusPlayroom
        }
      } else {
        try {
          const local = JSON.parse(localStorage.getItem('nexus-3-local-features') || '{}') as Record<string, unknown>
          raw = { records: local.playroomRecords, chessRecords: local.chessRecords, favorites: local.playroomFavorites, puzzleBest: (local.puzzle as { best?: number } | undefined)?.best }
        } catch { raw = null }
      }
      const data = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
      const records = Array.isArray(data.records) ? data.records.filter((record): record is Record<string, unknown> => Boolean(record) && typeof record === 'object' && !Array.isArray(record)) : []
      const chessRecords = Array.isArray(data.chessRecords) ? data.chessRecords.filter((record): record is Record<string, unknown> => Boolean(record) && typeof record === 'object' && !Array.isArray(record)) : []
      const allRecords = [...records, ...chessRecords]
      const gamesWon = allRecords.filter(record => typeof record.outcome === 'string'
        ? /wins|яллаа|completed|survived/i.test(record.outcome)
        : typeof record.result === 'string' && /wins|яллаа/i.test(record.result)).length
      const scores = records.map(record => typeof record.score === 'number' ? record.score : 0)
      const puzzleBest = typeof data.puzzleBest === 'number' ? data.puzzleBest : 0
      const memoryTimes = records.filter(record => record.game === 'memory' && typeof record.seconds === 'number' && record.seconds > 0).map(record => record.seconds as number)
      const gameIds = ['moving', 'classic', 'puzzle', 'chess', 'secret', 'checkers', 'cosmic', 'memory']
      const favorites = Array.isArray(data.favorites) ? data.favorites.filter((item): item is string => typeof item === 'string' && gameIds.includes(item)) : []
      if (active) setPlayroomStats({ gamesPlayed: allRecords.length, gamesWon, bestScore: Math.max(puzzleBest, ...scores), fastestMemory: memoryTimes.length ? Math.min(...memoryTimes) : null, favorites })
    }
    void loadPlayroomStats()
    return () => { active = false }
  }, [page, auth.user?.id, lang, onToast])
  useEffect(() => {
    if (page === 'vocabulary') setEnglishTab('vocabulary')
  }, [page])
  useEffect(() => {
    const endAt = store.focusTimer.endAt
    if (!endAt) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setStore(current => current.focusTimer.endAt !== endAt || current.focusTimer.remaining === remaining ? current : { ...current, focusTimer: { ...current.focusTimer, remaining } })
      if (remaining === 0) completeTimer(endAt)
    }
    tick()
    const interval = window.setInterval(tick, 500)
    return () => window.clearInterval(interval)
  }, [store.focusTimer.endAt])
  useEffect(() => {
    const listener = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', listener)
    return () => document.removeEventListener('fullscreenchange', listener)
  }, [])
  useEffect(() => {
    if (page === 'focus' || !ambientSound) return
    ambientSource.current?.stop()
    ambientSource.current = null
    const context = ambientContext.current
    ambientContext.current = null
    if (context) void context.close()
    setAmbientSound(false)
  }, [ambientSound, page])
  useEffect(() => () => {
    ambientSource.current?.stop()
    ambientSource.current = null
    if (ambientContext.current) void ambientContext.current.close()
    ambientContext.current = null
  }, [])
  useEffect(() => {
    if (!store.reminders || !('Notification' in window) || Notification.permission !== 'granted') return
    let timeout = 0
    const schedule = () => {
      const now = new Date()
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0)
      if (next <= now) next.setDate(next.getDate() + 1)
      timeout = window.setTimeout(() => {
        try { new Notification(lang === 'en' ? 'A small NEXUS learning moment?' : 'NEXUS-ээр багахан суралцах уу?', { body: lang === 'en' ? 'Choose one small thing to learn today.' : 'Өнөөдөр сурах нэг жижиг зүйл сонгоорой.' }) }
        catch { onToast(lang === 'en' ? 'Could not show the learning reminder.' : 'Суралцах сануулгыг харуулж чадсангүй.') }
        schedule()
      }, next.getTime() - now.getTime())
    }
    schedule()
    return () => window.clearTimeout(timeout)
  }, [store.reminders, lang])

  const filteredFormulas = useMemo(() => formulas.filter(item => {
    const matchesCategory = category < 0 || item.category[lang] === formulaCategories[category]?.[lang]
    const matchesGrade = grade < 0 || item.grades.includes(grade)
    const matchesFavorite = !favoriteOnly || store.favorites.includes(item.id)
    const text = `${item.name.en} ${item.name.mn} ${item.expression} ${item.explanation.en} ${item.explanation.mn} ${item.question.en} ${item.question.mn} ${item.steps.map(step => `${step.en} ${step.mn}`).join(' ')}`.toLocaleLowerCase()
    return matchesCategory && matchesGrade && matchesFavorite && text.includes(query.toLocaleLowerCase())
  }), [category, favoriteOnly, grade, lang, query, store.favorites])
  const activeFormula = formulas.find(item => item.id === selectedFormula) || formulas[0]
  const currentGrammar = grammarTopics.find(item => item.id === selectedGrammar) || grammarTopics[0]
  const grammarCategories = ['all', ...Array.from(new Set(grammarTopics.map(item => item.category.en)))]
  const filteredGrammar = useMemo(() => grammarTopics.filter(topic => {
    const categoryMatches = grammarCategory === 'all' || topic.category.en === grammarCategory
    const levelMatches = selectedLevel === 'all' || topic.level === selectedLevel
    const text = `${topic.title[lang]} ${topic.definition[lang]} ${topic.structure[lang]} ${topic.use[lang]} ${topic.positive[lang]} ${topic.negative[lang]} ${topic.question[lang]} ${topic.signals[lang]} ${topic.comparison[lang]} ${topic.mistakes[lang]} ${topic.summary[lang]} ${topic.examples.map(example => example[lang]).join(' ')} ${topic.answer[lang]}`.toLocaleLowerCase()
    return categoryMatches && levelMatches && text.includes(query.toLocaleLowerCase())
  }), [grammarCategory, lang, query, selectedLevel])
  const filteredWords = useMemo(() => vocabulary.filter(word => {
    const categoryMatches = selectedCategory < 0 || word.category === selectedCategory
    const levelMatches = selectedLevel === 'all' || word.level === selectedLevel
    const ieltsMatches = !ieltsOnly || word.ielts
    const favoriteMatches = englishTab !== 'favorites' || store.favoriteWords.includes(word.id)
    const searchMatches = `${word.word} ${word.meaning} ${word.example} ${word.partOfSpeech} ${word.level} ${word.synonyms.join(' ')} ${word.wordFamily.join(' ')} ${word.collocations.join(' ')}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())
    const isReviewing = englishTab === 'flashcards'
    const reviewMatches = !isReviewing || (!store.learnedWords.includes(word.id) || store.difficultWords.includes(word.id))
    return categoryMatches && levelMatches && ieltsMatches && favoriteMatches && searchMatches && reviewMatches
  }).sort((a, b) => sortOrder === 'az' ? a.word.localeCompare(b.word) : b.word.localeCompare(a.word)), [englishTab, ieltsOnly, lang, query, selectedCategory, selectedLevel, sortOrder, store.difficultWords, store.favoriteWords, store.learnedWords])
  const currentWord = filteredWords.length ? filteredWords[((cardIndex % filteredWords.length) + filteredWords.length) % filteredWords.length] : null
  const currentQuestion = vocabQuiz?.questions[vocabQuiz.index]
  const todayFocus = store.focusRecords.filter(record => record.date === today())
  const todayFocusMinutes = todayFocus.reduce((sum, record) => sum + record.minutes, 0)
  const focusLastWeek = Array.from({ length: 7 }, (_, index) => {
    const date = dateKey(dateOffset(new Date(), index - 6))
    return { date, label: localDate(new Date(`${date}T12:00:00`), lang, { weekday: 'short' }), minutes: store.focusRecords.filter(record => record.date === date).reduce((sum, record) => sum + record.minutes, 0) }
  })
  const activityStreak = (() => {
    const days = new Set(summary.activityDates)
    let count = 0
    const cursor = new Date()
    if (!days.has(today())) cursor.setDate(cursor.getDate() - 1)
    while (days.has(dateKey(cursor))) { count++; cursor.setDate(cursor.getDate() - 1) }
    return count
  })()
  const focusStreak = (() => {
    const days = new Set(store.focusRecords.map(record => record.date))
    let count = 0
    const cursor = new Date()
    if (!days.has(today())) cursor.setDate(cursor.getDate() - 1)
    while (days.has(dateKey(cursor))) { count++; cursor.setDate(cursor.getDate() - 1) }
    return count
  })()
  const weekStart = dateOffset(mondayOf(new Date()), planWeekOffset * 7)
  const plannerDays = Array.from({ length: 7 }, (_, index) => dateOffset(weekStart, index))
  const weekSessions = store.sessions.filter(session => {
    const start = dateKey(weekStart), end = dateKey(dateOffset(weekStart, 6))
    return session.date >= start && session.date <= end
  }).sort((a, b) => a.date.localeCompare(b.date))
  useEffect(() => {
    if (filteredFormulas.length && !filteredFormulas.some(item => item.id === selectedFormula)) setSelectedFormula(filteredFormulas[0].id)
  }, [filteredFormulas, selectedFormula])
  useEffect(() => {
    if (filteredGrammar.length && !filteredGrammar.some(item => item.id === selectedGrammar)) {
      setSelectedGrammar(filteredGrammar[0].id)
      setExerciseAnswer('')
      setExerciseChecked(false)
    }
  }, [filteredGrammar, selectedGrammar])

  const setTimer = (updates: Partial<FocusTimer>) => setStore(current => ({ ...current, focusTimer: { ...current.focusTimer, ...updates } }))
  const setAdvisorInput = (updates: Partial<StudyAdvisorInput>) => setStore(current => ({ ...current, advisorInput: { ...current.advisorInput, ...updates } }))
  const setAdvisorRecommendation = (updates: Partial<StudyRecommendation>) => setStore(current => ({ ...current, advisorRecommendation: { ...current.advisorRecommendation, ...updates } }))
  const generateStudyRecommendation = () => {
    const input = store.advisorInput
    const available = Math.max(5, Math.min(720, Number(input.availableMinutes) || 5))
    const preferred = input.difficulty === 'hard' ? 20 : input.difficulty === 'easy' ? 30 : 25
    const focusMinutes = Math.min(available, preferred)
    const breakMinutes = input.difficulty === 'hard' ? 8 : 5
    const task = store.assignments
      .filter(item => item.status !== 'completed' && item.subject === input.subject)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
    const firstTopic = task?.title || input.goal.trim() || (lang === 'en' ? `Review one ${subjectName(input.subject, lang)} topic you find challenging` : `${subjectName(input.subject, lang)}-ийн хүндрэлтэй нэг сэдвийг давтах`)
    const nextTask = task?.description || (input.goal.trim() ? input.goal.trim() : (lang === 'en' ? 'Write down one question to resolve in your next session.' : 'Дараагийн сешнд шийдэх нэг асуултаа тэмдэглэ.'))
    const cycles = Math.max(1, Math.floor(available / (focusMinutes + breakMinutes)))
    const remaining = Math.max(0, available - cycles * (focusMinutes + breakMinutes))
    const deadlineNote = input.deadline ? (lang === 'en' ? `Deadline: ${input.deadline}.` : `Дуусах хугацаа: ${input.deadline}.`) : ''
    const schedule = lang === 'en'
      ? `${cycles} focus block${cycles > 1 ? 's' : ''} of ${focusMinutes} min with ${breakMinutes} min breaks${remaining ? `, then ${remaining} min to review` : ''}. ${deadlineNote}`.trim()
      : `${focusMinutes} минутын ${cycles} төвлөрлийн үе, хооронд нь ${breakMinutes} минут амар${remaining ? `аад, эцэст нь ${remaining} минут давт` : ''}. ${deadlineNote}`.trim()
    setAdvisorRecommendation({ firstTopic, sessionMinutes: focusMinutes, breakMinutes, schedule, nextTask })
    onToast(lang === 'en' ? 'Study suggestions created. Edit any field before using them.' : 'Сурах санал гаргалаа. Ашиглахаасаа өмнө хүссэн хэсгээ засаж болно.')
  }
  const applyRecommendationToTimer = () => {
    const minutes = Math.max(1, Math.min(9999, Number(store.advisorRecommendation.sessionMinutes) || 1))
    const seconds = minutes * 60
    setTimer({ mode: 'focus', focusMinutes: minutes, focusSeconds: 0, duration: minutes, remaining: seconds, endAt: null, subject: store.advisorInput.subject })
    setFocusCompletedMode(null)
  }
  const useTimerMode = (mode: TimerMode) => {
    const minutes = mode === 'focus' ? store.focusTimer.focusMinutes : mode === 'short' ? store.focusTimer.shortMinutes : store.focusTimer.longMinutes
    const seconds = mode === 'focus' ? store.focusTimer.focusSeconds : mode === 'short' ? store.focusTimer.shortSeconds : store.focusTimer.longSeconds
    const durationSeconds = minutes * 60 + seconds
    setTimer({ mode, duration: durationSeconds / 60, remaining: durationSeconds, endAt: null })
    setFocusCompletedMode(null)
  }
  const startTimer = () => {
    const remaining = store.focusTimer.remaining || store.focusTimer.duration * 60
    if (remaining <= 0) { onToast(t('invalidDuration')); return }
    finishedTimer.current = null
    setTimer({ remaining, endAt: Date.now() + remaining * 1000 })
    setFocusCompletedMode(null)
  }
  const pauseTimer = () => {
    const remaining = Math.max(0, Math.ceil(((store.focusTimer.endAt || Date.now()) - Date.now()) / 1000))
    setTimer({ endAt: null, remaining })
  }
  const resetTimer = () => {
    setTimer({ endAt: null, remaining: store.focusTimer.duration * 60 })
    setFocusCompletedMode(null)
  }
  const playChime = () => {
    try {
      const AudioContextType = window.AudioContext
      if (!AudioContextType) return
      const context = new AudioContextType()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'; oscillator.frequency.value = 660
      gain.gain.setValueAtTime(0.12, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.6)
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.6)
      oscillator.onended = () => { void context.close() }
    } catch { onToast(lang === 'en' ? 'This browser could not play the completion sound.' : 'Энэ хөтөч дуусах дууг тоглуулж чадсангүй.') }
  }
  const setAmbientSoundEnabled = async (enabled: boolean) => {
    if (!enabled) {
      ambientSource.current?.stop()
      ambientSource.current = null
      const context = ambientContext.current
      ambientContext.current = null
      if (context) void context.close()
      setAmbientSound(false)
      return
    }
    let context: AudioContext | null = null
    let source: AudioBufferSourceNode | null = null
    try {
      context = new window.AudioContext()
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let index = 0; index < samples.length; index++) samples[index] = (Math.random() * 2 - 1) * 0.12
      source = context.createBufferSource()
      const filter = context.createBiquadFilter()
      const gain = context.createGain()
      source.buffer = buffer
      source.loop = true
      filter.type = 'lowpass'
      filter.frequency.value = 520
      gain.gain.value = 0.025
      source.connect(filter)
      filter.connect(gain)
      gain.connect(context.destination)
      await context.resume()
      source.start()
      ambientContext.current = context
      ambientSource.current = source
      setAmbientSound(true)
    } catch {
      if (context) void context.close()
      setAmbientSound(false)
      onToast(lang === 'en' ? 'Ambient sound could not be started in this browser.' : 'Энэ хөтөчид орчны дууг эхлүүлэх боломжгүй байна.')
    }
  }
  function completeTimer(endAt: number) {
    if (finishedTimer.current === endAt) return
    finishedTimer.current = endAt
    const timer = store.focusTimer
    setStore(current => {
      if (current.focusTimer.endAt !== endAt) return current
      const records = timer.mode === 'focus' ? [...current.focusRecords, { id: newId(), date: today(), minutes: timer.duration, task: current.assignments.find(item => item.id === timer.taskId)?.title || '', subject: timer.subject, notes: timer.sessionNotes.trim() }] : current.focusRecords
      const assignments = timer.mode === 'focus' && timer.taskId ? current.assignments.map(item => item.id === timer.taskId ? { ...item, status: 'inProgress' as const } : item) : current.assignments
      return { ...current, assignments, focusRecords: records, focusTimer: { ...current.focusTimer, endAt: null, remaining: 0 } }
    })
    if (timer.mode === 'focus') {
      onAwardXP(Math.max(5, Math.floor(timer.duration * 2))); onActivity()
      setFocusCompletedMode('focus')
      onToast(t('focusComplete'))
    } else {
      setFocusCompletedMode(timer.mode)
      onToast(t('breakComplete'))
    }
    if (timer.sound) playChime()
    if (timer.notification && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(timer.mode === 'focus' ? t('focusComplete') : t('breakComplete')) }
      catch { onToast(t('notificationsDenied')) }
    }
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { onToast(lang === 'en' ? 'Fullscreen is not available in this browser.' : 'Энэ хөтөчид дэлгэц дүүргэх боломжгүй.') }
  }
  const toggleFormulaFavorite = (item: Formula) => {
    setStore(current => ({ ...current, favorites: current.favorites.includes(item.id) ? current.favorites.filter(id => id !== item.id) : [...current.favorites, item.id] }))
  }
  const copyFormula = async () => {
    try { await navigator.clipboard.writeText(activeFormula.expression); onToast(t('formulaCopied')) }
    catch { onToast(t('copyFailed')) }
  }
  const newNote = () => {
    const note: Note = { id: newId(), title: '', body: '', subject: 'math', tags: [], pinned: false, color: 'blue', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    setNoteDraft(note); setSelectedNoteId(note.id)
  }
  const updateNoteDraft = (patch: Partial<Note>) => {
    if (!noteDraft) return
    const updated = { ...noteDraft, ...patch, updatedAt: new Date().toISOString() }
    setNoteDraft(updated)
    if (updated.title.trim() || updated.body.trim()) setStore(current => {
      const exists = current.notes.some(note => note.id === updated.id)
      return { ...current, notes: exists ? current.notes.map(note => note.id === updated.id ? updated : note) : [updated, ...current.notes] }
    })
  }
  const selectedNote = noteDraft?.id === selectedNoteId ? noteDraft : store.notes.find(note => note.id === selectedNoteId) || noteDraft
  const visibleNotes = store.notes.filter(note => {
    const matchesQuery = `${note.title} ${note.body} ${note.subject} ${note.tags.join(' ')}`.toLocaleLowerCase().includes(noteQuery.toLocaleLowerCase())
    const matchesFilter = noteFilter === 'all' || (noteFilter === 'pinned' ? note.pinned : note.subject === noteFilter)
    return matchesQuery && matchesFilter
  }).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))
  const addTag = () => {
    const tag = tagInput.trim()
    if (tag && noteDraft && !noteDraft.tags.includes(tag)) updateNoteDraft({ tags: [...noteDraft.tags, tag] })
    setTagInput('')
  }
  const deleteNote = (note: Note) => {
    if (window.confirm(t('noteDeleteConfirm'))) {
      setStore(current => ({ ...current, notes: current.notes.filter(item => item.id !== note.id) }))
      if (selectedNoteId === note.id) { setSelectedNoteId(null); setNoteDraft(null) }
    }
  }
  const filteredAssignments = store.assignments.filter(task => {
    const matchesQuery = `${task.title} ${task.description} ${subjectName(task.subject, lang)}`.toLocaleLowerCase().includes(taskQuery.toLocaleLowerCase())
    const overdue = task.dueDate && task.dueDate < today() && task.status !== 'completed'
    const matchesFilter = taskFilter === 'all' || (taskFilter === 'today' ? task.dueDate === today() && task.status !== 'completed' : taskFilter === 'upcoming' ? task.dueDate >= today() && task.status !== 'completed' : taskFilter === 'overdue' ? overdue : taskFilter === 'completed' ? task.status === 'completed' : true)
    return matchesQuery && matchesFilter
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || (a.priority === 'high' ? -1 : 1))
  const saveAssignment = (event: FormEvent) => {
    event.preventDefault()
    if (!taskForm?.title.trim()) { onToast(t('taskRequired')); return }
    setStore(current => {
      const exists = current.assignments.some(item => item.id === taskForm.id)
      return { ...current, assignments: exists ? current.assignments.map(item => item.id === taskForm.id ? taskForm : item) : [taskForm, ...current.assignments] }
    })
    setTaskFormOpen(false); setTaskForm(null)
  }
  const createAssignment = () => {
    setTaskForm({ id: newId(), title: '', description: '', subject: 'math', dueDate: today(), priority: 'medium', status: 'todo' })
    setTaskFormOpen(true)
  }
  const scheduleTask = (task: Assignment) => {
    setPlanForm({ title: task.title, subject: task.subject, date: task.dueDate || today(), duration: 30, taskId: task.id })
    setPlanFormOpen(true); onNavigate('planner')
  }
  const savePlan = (event: FormEvent) => {
    event.preventDefault()
    if (!planForm.title.trim()) { onToast(t('taskRequired')); return }
    const session: StudySession = { ...planForm, id: newId(), completed: false }
    setStore(current => ({ ...current, sessions: [...current.sessions, session] }))
    setPlanFormOpen(false); setPlanForm({ title: '', subject: 'math', date: today(), duration: 30, taskId: '' })
  }
  const togglePlan = (session: StudySession) => {
    setStore(current => ({
      ...current,
      sessions: current.sessions.map(item => item.id === session.id ? { ...item, completed: !item.completed } : item),
      assignments: session.taskId && !session.completed ? current.assignments.map(task => task.id === session.taskId ? { ...task, status: 'completed' as const } : task) : current.assignments,
    }))
  }
  const startPlanFocus = (session: StudySession) => {
    const minutes = Math.min(90, Math.max(5, session.duration))
    setTimer({ mode: 'focus', duration: minutes, focusMinutes: minutes, focusSeconds: 0, remaining: minutes * 60, endAt: null, taskId: session.taskId || '', subject: session.subject })
    setFocusCompletedMode(null); onNavigate('focus')
  }
  const startVocabularyQuiz = () => {
    const pool = filteredWords.length >= 4 ? filteredWords : vocabulary
    const questions = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(10, pool.length)).map(word => {
      const distractors = pool.filter(item => item.id !== word.id).sort(() => Math.random() - 0.5).slice(0, 3)
      const options = [...distractors, word].sort(() => Math.random() - 0.5)
      return { word, options, answer: options.findIndex(item => item.id === word.id) }
    })
    setVocabQuiz({ questions, index: 0, correct: 0 }); setVocabAnswer(null); setVocabChecked(false); setEnglishTab('quiz')
  }
  const answerVocabulary = () => {
    if (!vocabQuiz || !currentQuestion) return
    if (vocabAnswer === null) { onToast(lang === 'en' ? 'Choose an answer first.' : 'Эхлээд хариултаа сонгоно уу.'); return }
    if (!vocabChecked) {
      setVocabChecked(true)
      if (vocabQuiz.index === vocabQuiz.questions.length - 1) {
        const finalScore = vocabQuiz.correct + (vocabAnswer === currentQuestion.answer ? 1 : 0)
        setVocabQuiz({ ...vocabQuiz, correct: finalScore }); onAwardXP(finalScore * 2); onActivity()
      }
      return
    }
    const correct = vocabQuiz.correct + (vocabAnswer === currentQuestion.answer ? 1 : 0)
    if (vocabQuiz.index >= vocabQuiz.questions.length - 1) {
      setVocabQuiz({ ...vocabQuiz, correct }); onAwardXP(correct * 2); onActivity()
      return
    }
    setVocabQuiz({ ...vocabQuiz, correct, index: vocabQuiz.index + 1 }); setVocabAnswer(null); setVocabChecked(false)
  }
  const toggleLearned = (wordId: string) => {
    if (store.learnedWords.includes(wordId)) return
    setStore(current => ({ ...current, learnedWords: [...current.learnedWords, wordId], difficultWords: current.difficultWords.filter(id => id !== wordId) }))
    onAwardXP(2); onActivity()
  }
  const toggleDifficult = (wordId: string) => setStore(current => ({ ...current, difficultWords: current.difficultWords.includes(wordId) ? current.difficultWords.filter(id => id !== wordId) : [...current.difficultWords, wordId] }))
  const toggleWordFavorite = (wordId: string) => setStore(current => ({ ...current, favoriteWords: current.favoriteWords.includes(wordId) ? current.favoriteWords.filter(id => id !== wordId) : [...current.favoriteWords, wordId] }))
  const setDailyReminder = async (enabled: boolean) => {
    if (!enabled) { setStore(current => ({ ...current, reminders: false })); return }
    if (!('Notification' in window)) { onToast(t('notificationsUnavailable')); return }
    const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
    if (permission !== 'granted') { onToast(t('notificationsDenied')); return }
    setStore(current => ({ ...current, reminders: true }))
  }

  const Heading = ({ title, subtitle, icon: Icon = Sparkles }: { title: string; subtitle: string; icon?: typeof Sparkles }) => <section className="page-intro workspace-intro"><span className="eyebrow"><Icon size={14}/>{profile?.username || 'NEXUS'} · {t('localData')}</span><h1>{title}<span className="title-dot">.</span></h1><p>{subtitle}</p>{store.mascotsEnabled && <MascotPair lang={lang} message={page === 'math' ? (lang === 'en' ? 'LUX brought a formula card. Take it one step at a time.' : 'LUX томьёоны самбар авчирлаа. Алхам алхмаар бодоорой.') : page === 'focus' ? (lang === 'en' ? 'A calm place to begin; small sessions count.' : 'Тайван эхлээд, богино хичээлээ чухалчлаарай.') : (lang === 'en' ? 'One curious step is a good start.' : 'Сониуч нэг алхам сайн эхлэл болно.')} accessories={page === 'math' ? ['formula','star'] : ['star','book']}/>}</section>
  const SubjectSelect = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => <select value={value} onChange={event => onChange(event.target.value)} aria-label={t('subject')}>{subjectIds.map(id => <option key={id} value={id}>{subjectName(id, lang)}</option>)}</select>
  const DemoCard = () => <aside className="demo-notice-card"><ShieldCheck size={20}/><div><b>{t('demoTitle')}</b><p>{t('demoNotice')}</p></div></aside>

  const renderMath = () => <main className="page workspace-page math-library-page">
    <Heading title={t('mathTitle')} subtitle={t('mathIntro')} icon={GraduationCap}/>
    <div className="library-toolbar"><label className="workspace-search"><Search size={17}/><input aria-label={t('formulaSearch')} value={query} onChange={event => setQuery(event.target.value)} placeholder={t('formulaSearch')}/></label><select aria-label={lang === 'en' ? 'Grade' : 'Анги'} value={grade} onChange={event => setGrade(Number(event.target.value))}><option value={-1}>{lang === 'en' ? 'Grades 6–12' : '6–12-р анги'}</option>{Array.from({ length: 7 }, (_, index) => index + 6).map(value => <option key={value} value={value}>{lang === 'en' ? `Grade ${value}` : `${value}-р анги`}</option>)}</select><select aria-label={t('allCategories')} value={category} onChange={event => setCategory(Number(event.target.value))}><option value={-1}>{t('allCategories')}</option>{formulaCategories.map((item, index) => <option key={item.en} value={index}>{item[lang]}</option>)}</select><button className={`button button-small ${favoriteOnly ? '' : 'button-ghost'}`} aria-pressed={favoriteOnly} onClick={() => setFavoriteOnly(value => !value)}><Bookmark size={15}/>{t('favoritesOnly')} · {store.favorites.length}</button></div>
    {filteredFormulas.length ? <div className="math-library-layout"><aside className="formula-list" aria-label={t('mathTitle')}>{filteredFormulas.map(item => <div key={item.id} className={`formula-list-item ${item.id === activeFormula.id ? 'selected' : ''}`}><button className="formula-list-main" onClick={() => { setSelectedFormula(item.id); setRevealed(false) }}><small>{item.category[lang]} · {lang === 'en' ? 'Grades' : 'Анги'} {item.grades.join(', ')}</small><b>{item.name[lang]}</b><span>{item.expression}</span></button><button className="formula-save-small" aria-label={store.favorites.includes(item.id) ? t('unfavorite') : t('favorite')} onClick={() => toggleFormulaFavorite(item)}><Bookmark size={15} fill={store.favorites.includes(item.id) ? 'currentColor' : 'none'}/></button></div>)}</aside>
      <article className="formula-detail"><div className="formula-detail-top"><span className="tag">{activeFormula.category[lang]}</span><div><button className="icon-btn" onClick={copyFormula} aria-label={t('copyFormula')}><Copy size={17}/></button><button className="icon-btn" onClick={() => toggleFormulaFavorite(activeFormula)} aria-label={t(store.favorites.includes(activeFormula.id) ? 'unfavorite' : 'favorite')}><Bookmark size={17} fill={store.favorites.includes(activeFormula.id) ? 'currentColor' : 'none'}/></button></div></div><h2>{activeFormula.name[lang]}</h2><div className="formula-expression">{activeFormula.expression}</div><span className="eyebrow">{t('explanation')}</span><p>{activeFormula.explanation[lang]}</p><span className="eyebrow">{t('workedExample')}</span><ol className="formula-steps">{activeFormula.steps.map((step, index) => <li key={index}><span>{index + 1}</span><code>{step[lang]}</code></li>)}</ol><div className="practice-box"><span className="eyebrow">{t('practiceQuestion')}</span><h3>{activeFormula.question[lang]}</h3><button className="text-button" onClick={() => setRevealed(value => !value)}>{t(revealed ? 'hideAnswer' : 'revealAnswer')}<ArrowDown size={15}/></button>{revealed && <p className="practice-answer"><CheckCircle2 size={16}/>{activeFormula.answer[lang]}</p>}</div>{activeFormula.related.length > 0 && <div className="related-formulas"><span className="eyebrow">{t('relatedFormulas')}</span>{activeFormula.related.map(id => {const related = formulas.find(item => item.id === id);return related && <button key={id} className="tag related-tag" onClick={() => { setSelectedFormula(id); setRevealed(false) }}>{related.name[lang]}<ArrowRight size={13}/></button>})}</div>}</article></div> : <div className="empty-state"><Search size={25}/><h3>{t('noFormulas')}</h3></div>}
    {filteredFormulas.length > 0 && <aside className="math-reference-note"><BookOpen size={18}/><div><b>{lang === 'en' ? 'Further learning and source checks' : 'Нэмэлт суралцах ба эх сурвалж'}</b><p>{lang === 'en' ? 'Use these established curricula to cross-check notation and build context. Formula cards currently provide a concise explanation and worked example; detailed symbol-by-symbol notes and common-mistake analysis are still being expanded.' : 'Тэмдэглэгээг нягталж, ойлголтоо тэлэхэд эдгээр сургалтын эх сурвалжийг ашиглаарай. Томьёоны карт богино тайлбар, бодолтын жишээтэй; тэмдэг бүрийн дэлгэрэнгүй тайлбар болон түгээмэл алдааны хэсгийг цаашид өргөжүүлнэ.'}</p><div><a href="https://www.khanacademy.org/math" target="_blank" rel="noreferrer">Khan Academy Mathematics <ArrowRight size={13}/></a><a href="https://openstax.org/new-subjects/math-books" target="_blank" rel="noreferrer">OpenStax Math <ArrowRight size={13}/></a></div></div></aside>}
    <div className="workspace-footnote"><ShieldCheck size={15}/>{t('noDataDisclaimer')}</div>
  </main>

  const renderEnglish = () => {
    const dailyWord = vocabulary[(new Date().getDate() - 1) % vocabulary.length]
    const grammarLevels = ['all', ...Array.from(new Set(grammarTopics.map(topic => topic.level)))]
    return <main className="page workspace-page english-hub-page">
      <Heading title={t('englishTitle')} subtitle={t('englishIntro')} icon={BookOpen}/>
      <div className="english-daily-word"><div><span className="eyebrow"><Sparkles size={14}/>{t('dailyWord')} · {dailyWord.level}</span><h2>{dailyWord.word}</h2><p>{dailyWord.meaning} · UK {dailyWord.pronunciation}</p><small>{dailyWord.example}</small></div><span className="daily-word-letter">{dailyWord.word[0]}</span></div>
      <div className="english-tabs" role="tablist" aria-label={t('englishTitle')}>{(['grammar', 'vocabulary', 'favorites', 'flashcards', 'quiz'] as const).map(tab => <button role="tab" aria-selected={englishTab === tab} className={englishTab === tab ? 'active' : ''} key={tab} onClick={() => { setEnglishTab(tab); setQuery(''); setTranslationShown(false); setVocabQuiz(null) }}><span>{tab === 'favorites' ? (lang === 'en' ? 'Favorites' : 'Дуртай үгс') : t(tab)}</span>{tab === 'vocabulary' && <small>{vocabulary.length}</small>}{tab === 'favorites' && <small>{store.favoriteWords.length}</small>}</button>)}</div>
      {englishTab === 'grammar' && <div className="library-toolbar grammar-toolbar"><label className="workspace-search"><Search size={17}/><input aria-label={t('searchWords')} value={query} onChange={event => setQuery(event.target.value)} placeholder={lang === 'en' ? 'Search grammar topics, structures, examples…' : 'Дүрмийн сэдэв, бүтэц, жишээ хайх…'}/></label><select aria-label={lang === 'en' ? 'Grammar category' : 'Дүрмийн ангилал'} value={grammarCategory} onChange={event => setGrammarCategory(event.target.value)}><option value="all">{lang === 'en' ? 'All grammar' : 'Бүх дүрэм'}</option>{grammarCategories.slice(1).map(item => <option key={item} value={item}>{lang === 'en' ? item : grammarTopics.find(topic => topic.category.en === item)?.category.mn || item}</option>)}</select><select aria-label={lang === 'en' ? 'CEFR level' : 'CEFR түвшин'} value={selectedLevel} onChange={event => setSelectedLevel(event.target.value)}><option value="all">{lang === 'en' ? 'All levels' : 'Бүх түвшин'}</option>{grammarLevels.slice(1).map(level => <option key={level} value={level}>{level}</option>)}</select></div>}
      {englishTab === 'grammar' && <section className="grammar-layout"><aside className="grammar-list"><span className="eyebrow">{t('grammarTopics')} · {filteredGrammar.length}</span>{filteredGrammar.length ? filteredGrammar.map(topic => <button key={topic.id} className={selectedGrammar === topic.id ? 'selected' : ''} onClick={() => { setSelectedGrammar(topic.id); setExerciseAnswer(''); setExerciseChecked(false) }}><span>{topic.title[lang]}<small>{topic.category[lang]} · {topic.level}</small></span><ChevronRight size={15}/></button>) : <p className="grammar-empty">{lang === 'en' ? 'No topics match these filters.' : 'Эдгээр шүүлтүүрт тохирох сэдэв алга.'}</p>}</aside><article className="grammar-detail"><span className="tag">{currentGrammar.category[lang]} · {currentGrammar.level}</span><h2>{currentGrammar.title[lang]}</h2><p>{currentGrammar.definition[lang]}</p><div className="grammar-info-grid"><section><small>{t('structure')}</small><code>{currentGrammar.structure[lang]}</code></section><section><small>{t('whenToUse')}</small><p>{currentGrammar.use[lang]}</p></section>{currentGrammar.examples.map((example, index) => <section key={index}><small>{[t('positiveExample'), t('negativeExample'), t('questionExample')][index] || t('exampleSentence')}</small><p>{example[lang]}</p></section>)}<section><small>{lang === 'en' ? 'Signal words' : 'Түлхүүр үгс'}</small><p>{currentGrammar.signals[lang]}</p></section><section><small>{lang === 'en' ? 'Compare & remember' : 'Харьцуулж тогтоох'}</small><p>{currentGrammar.comparison[lang]}</p></section><section className="grammar-mistake"><small>{t('commonMistakes')}</small><p>{currentGrammar.mistakes[lang]}</p></section><section className="grammar-summary"><small>{lang === 'en' ? 'Key takeaway' : 'Гол санаа'}</small><p>{currentGrammar.summary[lang]}</p></section></div>{currentGrammar.tokens && <div className="grammar-token-legend"><span className="eyebrow">{lang === 'en' ? 'Sentence roles' : 'Өгүүлбэрийн гишүүд'}</span><p className="grammar-token-sentence">{currentGrammar.tokens.map(token => <span key={token.role} style={{ color: token.color }}>{token.text} </span>)}</p><div>{currentGrammar.tokens.map(token => <span key={token.role} style={{ color: token.color }}>{token.role}</span>)}</div></div>}<form className="grammar-exercise" onSubmit={event => { event.preventDefault(); setExerciseChecked(true) }}><label htmlFor="grammar-answer"><b>{t('exercise')}</b><span>{currentGrammar.exercise[lang]}</span></label><div><input id="grammar-answer" value={exerciseAnswer} onChange={event => { setExerciseAnswer(event.target.value); setExerciseChecked(false) }} placeholder={lang === 'en' ? 'Type your answer…' : 'Хариултаа бичнэ үү…'}/><button className="button button-small">{t('checkExercise')}</button></div>{exerciseChecked && <p className={`exercise-result ${exerciseAnswer.trim().toLocaleLowerCase() === currentGrammar.answer[lang].toLocaleLowerCase() ? 'correct' : 'incorrect'}`}><CheckCircle2 size={16}/>{exerciseAnswer.trim().toLocaleLowerCase() === currentGrammar.answer[lang].toLocaleLowerCase() ? (lang === 'en' ? 'Correct!' : 'Зөв байна!') : (lang === 'en' ? 'Review the suggested answer:' : 'Зөв хариултыг хараарай:')} {currentGrammar.answer[lang]}</p>}</form></article></section>}
      {(englishTab === 'vocabulary' || englishTab === 'favorites' || englishTab === 'flashcards') && <div className="library-toolbar vocabulary-toolbar"><label className="workspace-search"><Search size={17}/><input aria-label={t('searchWords')} value={query} onChange={event => { setQuery(event.target.value); setCardIndex(0) }} placeholder={t('searchWords')}/></label><select aria-label={t('wordCategory')} value={selectedCategory} onChange={event => { setSelectedCategory(Number(event.target.value)); setCardIndex(0) }}><option value={-1}>{t('allCategories')}</option>{vocabularyCategories.map((item, index) => <option key={item.en} value={index}>{item[lang]}</option>)}</select><select aria-label={lang === 'en' ? 'CEFR level' : 'CEFR түвшин'} value={selectedLevel} onChange={event => { setSelectedLevel(event.target.value); setCardIndex(0) }}>{cefrLevels.map(item => <option key={item.value} value={item.value}>{lang === 'en' ? item.en : item.mn}</option>)}</select><select aria-label={lang === 'en' ? 'Alphabetical order' : 'Цагаан толгойн дараалал'} value={sortOrder} onChange={event => { setSortOrder(event.target.value as 'az' | 'za'); setCardIndex(0) }}><option value="az">{lang === 'en' ? 'A–Z' : 'А–Я'}</option><option value="za">{lang === 'en' ? 'Z–A' : 'Я–А'}</option></select><button className={`button button-small ${ieltsOnly ? '' : 'button-ghost'}`} aria-pressed={ieltsOnly} onClick={() => setIeltsOnly(value => !value)}>{ieltsOnly ? 'IELTS ✓' : 'IELTS'}</button><label className="workspace-search dictionary-search"><Search size={15}/><input aria-label={lang === 'en' ? 'Search Cambridge Dictionary' : 'Cambridge толиос хайх'} value={dictionaryQuery} onChange={event => setDictionaryQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') window.open(`https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(dictionaryQuery.trim())}`, '_blank', 'noopener,noreferrer') }} placeholder={lang === 'en' ? 'Cambridge Dictionary word…' : 'Cambridge толиос үг хайх…'}/></label><a className="button button-small button-ghost dictionary-search-link" href={dictionaryQuery.trim() ? `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(dictionaryQuery.trim())}` : 'https://dictionary.cambridge.org/'} target="_blank" rel="noopener noreferrer">{lang === 'en' ? 'Open Cambridge' : 'Cambridge нээх'}<ArrowRight size={14}/></a></div>}
      {(englishTab === 'vocabulary' || englishTab === 'favorites' || englishTab === 'flashcards') && <section className="vocabulary-layout"><div className="vocabulary-actions"><span className="tag">{store.learnedWords.length} {t('learnedWords')}</span><span className="tag">{store.difficultWords.length} {t('difficultWords')}</span><button className="button button-small button-ghost" onClick={startVocabularyQuiz}><CircleHelp size={15}/>{t('startVocabQuiz')}</button></div>{currentWord ? <article className="flashcard"><div className="flashcard-top"><span className="eyebrow">{vocabularyCategories[currentWord.category][lang]} · {currentWord.level} · {currentWord.partOfSpeech}</span><button className="icon-btn" aria-label={store.favoriteWords.includes(currentWord.id) ? (lang === 'en' ? 'Remove favorite word' : 'Дуртайгаас хасах') : (lang === 'en' ? 'Save favorite word' : 'Дуртайд хадгалах')} aria-pressed={store.favoriteWords.includes(currentWord.id)} onClick={() => toggleWordFavorite(currentWord.id)}><Bookmark size={17} fill={store.favoriteWords.includes(currentWord.id) ? 'currentColor' : 'none'}/></button></div><h2>{currentWord.word}</h2><span className="word-pronunciation">UK {currentWord.pronunciation}{currentWord.americanPronunciation && ` · US ${currentWord.americanPronunciation}`}</span><button className="word-meaning-toggle" onClick={() => setTranslationShown(value => !value)}>{translationShown ? t('hideTranslation') : t('revealTranslation')}</button>{translationShown && <div className="word-meaning"><b>{currentWord.meaning}</b><span>{t('exampleSentence')}</span><p>{currentWord.example}</p><dl className="word-details"><div><dt>{lang === 'en' ? 'Synonyms' : 'Ижил утгатай'}</dt><dd>{currentWord.synonyms.join(', ') || '—'}</dd></div><div><dt>{lang === 'en' ? 'Antonyms' : 'Эсрэг утгатай'}</dt><dd>{currentWord.antonyms.join(', ') || '—'}</dd></div><div><dt>{lang === 'en' ? 'Word family' : 'Нэг язгуурт үгс'}</dt><dd>{currentWord.wordFamily.join(', ') || '—'}</dd></div><div><dt>{lang === 'en' ? 'Collocations' : 'Хоршоо үгс'}</dt><dd>{currentWord.collocations.join('; ') || '—'}</dd></div></dl><a className="text-button dictionary-link" href={`https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(currentWord.word)}`} target="_blank" rel="noopener noreferrer">{lang === 'en' ? 'Open Cambridge Dictionary' : 'Cambridge толь нээх'}<ArrowRight size={14}/></a></div>}<div className="flashcard-actions"><button className="button button-ghost button-small" onClick={() => toggleDifficult(currentWord.id)}>{store.difficultWords.includes(currentWord.id) ? <Check size={15}/> : <RotateCcw size={15}/>} {store.difficultWords.includes(currentWord.id) ? t('difficult') : t('markDifficult')}</button><button className="button button-small" onClick={() => toggleLearned(currentWord.id)}>{store.learnedWords.includes(currentWord.id) ? <CheckCircle2 size={15}/> : <Bookmark size={15}/>} {store.learnedWords.includes(currentWord.id) ? t('learned') : t('markLearned')}</button></div><div className="flashcard-navigation"><button className="icon-btn" aria-label={t('previousCard')} onClick={() => { setCardIndex(value => (value - 1 + filteredWords.length) % filteredWords.length); setTranslationShown(false) }}><ChevronLeft size={18}/></button><button className="text-button" onClick={() => { setCardIndex(Math.floor(Math.random() * Math.max(1, filteredWords.length))); setTranslationShown(false) }}><WandSparkles size={14}/>{t('randomCard')}</button><button className="icon-btn" aria-label={t('nextCard')} onClick={() => { setCardIndex(value => (value + 1) % filteredWords.length); setTranslationShown(false) }}><ChevronRight size={18}/></button></div></article> : <div className="empty-state"><BookOpen size={24}/><h3>{t('noVocabulary')}</h3></div>}</section>}
      {englishTab === 'quiz' && <section className="vocab-quiz-card">{!vocabQuiz ? <div className="empty-state"><CircleHelp size={28}/><h2>{t('vocabQuiz')}</h2><p>{lang === 'en' ? 'Check how well you recognize English words from this collection.' : 'Энэ цуглуулгын англи үгсийг хэр таньж байгаагаа шалгаарай.'}</p><button className="button" onClick={startVocabularyQuiz}>{t('startVocabQuiz')}<ArrowRight size={15}/></button></div> : vocabQuiz.index >= vocabQuiz.questions.length - 1 && vocabChecked ? <div className="empty-state"><Trophy size={30}/><span className="eyebrow">{t('vocabQuizComplete')}</span><h2>{vocabQuiz.correct} / {vocabQuiz.questions.length} {t('score')}</h2><button className="button" onClick={() => setVocabQuiz(null)}>{t('tryAgain')}<RotateCcw size={15}/></button></div> : currentQuestion ? <><div className="quiz-progress-top"><span className="eyebrow">{t('question')} {vocabQuiz.index + 1} / {vocabQuiz.questions.length}</span><span className="tag">{vocabQuiz.correct} {t('score')}</span></div><h2>{lang === 'en' ? `What does “${currentQuestion.word.word}” mean?` : `“${currentQuestion.word}” үг ямар утгатай вэ?`}</h2><div className="vocab-options">{currentQuestion.options.map((option, index) => <button key={option.id} className={`${vocabAnswer === index ? 'answer-selected' : ''} ${vocabChecked && index === currentQuestion.answer ? 'answer-correct' : ''} ${vocabChecked && vocabAnswer === index && index !== currentQuestion.answer ? 'answer-wrong' : ''}`} disabled={vocabChecked} onClick={() => setVocabAnswer(index)}>{option.meaning}</button>)}</div>{vocabChecked && <p className="practice-answer">{currentQuestion.word.example}</p>}<button className="button" onClick={answerVocabulary}>{vocabChecked ? t('nextVocabQuestion') : t('submitVocabQuiz')}<ArrowRight size={15}/></button></> : null}</section>}
      <div className="workspace-footnote"><ShieldCheck size={15}/>{t('noDataDisclaimer')}</div>
    </main>
  }

  const renderNotes = () => <main className="page workspace-page notes-page">
    <Heading title={t('notesTitle')} subtitle={t('notesIntro')} icon={NotebookPen}/>
    <div className="notes-toolbar"><label className="workspace-search"><Search size={17}/><input aria-label={t('searchNotes')} value={noteQuery} onChange={event => setNoteQuery(event.target.value)} placeholder={t('searchNotes')}/></label><select aria-label={t('allNotes')} value={noteFilter} onChange={event => setNoteFilter(event.target.value)}><option value="all">{t('allNotes')}</option><option value="pinned">{t('pinned')}</option>{subjectIds.map(id => <option key={id} value={id}>{subjectName(id, lang)}</option>)}<option value="personal">{t('personal')}</option><option value="other">{t('other')}</option></select><button className="button button-small" onClick={newNote}><Plus size={16}/>{t('newNote')}</button></div>
    <div className="notes-layout"><aside className="notes-list" aria-label={t('notesTitle')}>{visibleNotes.map(note => <button key={note.id} className={`note-list-card note-${note.color} ${selectedNoteId === note.id ? 'selected' : ''}`} onClick={() => { setSelectedNoteId(note.id); setNoteDraft(note) }}><span className="note-list-top"><small>{noteSubjectName(note.subject, lang)}</small>{note.pinned && <Bookmark size={14} fill="currentColor"/>}</span><b>{note.title || (lang === 'en' ? 'Untitled note' : 'Гарчиггүй тэмдэглэл')}</b><span>{note.body || '—'}</span><small>{t('lastEdited')} · {localDate(new Date(note.updatedAt), lang)}</small></button>)}{visibleNotes.length === 0 && <div className="notes-empty"><NotebookPen size={24}/><p>{t('noNotesMatch')}</p></div>}</aside>
      {selectedNote ? <article className={`note-editor note-${selectedNote.color}`}><div className="note-editor-top"><span className="tag">{noteSubjectName(selectedNote.subject, lang)}</span><div><span className="autosave-indicator"><CheckCircle2 size={14}/>{t('autoSaved')}</span><button className="icon-btn" aria-label={t(selectedNote.pinned ? 'unpinNote' : 'pinNote')} onClick={() => { const updated = { ...selectedNote, pinned: !selectedNote.pinned }; setNoteDraft(updated); setStore(current => ({ ...current, notes: current.notes.map(note => note.id === updated.id ? updated : note) })) }}><Bookmark size={16} fill={selectedNote.pinned ? 'currentColor' : 'none'}/></button><button className="icon-btn danger-icon" aria-label={t('deleteNote')} onClick={() => deleteNote(selectedNote)}><Trash2 size={16}/></button></div></div><input className="note-title-input" aria-label={t('noteTitle')} placeholder={t('noteTitle')} value={selectedNote.title} onChange={event => updateNoteDraft({ title: event.target.value })}/><div className="note-controls"><select aria-label={t('subject')} value={selectedNote.subject} onChange={event => updateNoteDraft({ subject: event.target.value })}>{subjectIds.map(id => <option key={id} value={id}>{subjectName(id, lang)}</option>)}<option value="personal">{t('personal')}</option><option value="other">{t('other')}</option></select><label className="note-color-label" aria-label={lang === 'en' ? 'Note color' : 'Тэмдэглэлийн өнгө'}><span>{lang === 'en' ? 'Color' : 'Өнгө'}</span><select value={selectedNote.color} onChange={event => updateNoteDraft({ color: event.target.value })}><option value="blue">{lang === 'en' ? 'Blue' : 'Цэнхэр'}</option><option value="purple">{lang === 'en' ? 'Purple' : 'Нил ягаан'}</option><option value="green">{lang === 'en' ? 'Green' : 'Ногоон'}</option><option value="orange">{lang === 'en' ? 'Orange' : 'Улбар шар'}</option></select></label></div><textarea className="note-body-input" aria-label={t('noteBody')} placeholder={t('noteBody')} value={selectedNote.body} onChange={event => updateNoteDraft({ body: event.target.value })}/><div className="note-tag-row"><span className="eyebrow">{t('tags')}</span>{selectedNote.tags.map(tag => <button className="tag" key={tag} onClick={() => updateNoteDraft({ tags: selectedNote.tags.filter(item => item !== tag) })}>{tag}<X size={12}/></button>)}<input value={tagInput} aria-label={t('addTag')} placeholder={t('addTag')} onChange={event => setTagInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTag() } }}/></div><div className="note-editor-footer"><span>{t('created')} · {localDate(new Date(selectedNote.createdAt), lang, { month: 'long', day: 'numeric', year: 'numeric' })} · {t('lastEdited')} · {localDate(new Date(selectedNote.updatedAt), lang, { month: 'long', day: 'numeric', year: 'numeric' })}</span><span>{t('autoSaved')}</span></div></article> : <div className="note-welcome"><NotebookPen size={32}/><h2>{lang === 'en' ? 'Give your ideas a home.' : 'Санаандаа орон зай гарга.'}</h2><p>{t('empty')}</p><button className="button button-small" onClick={newNote}><Plus size={15}/>{t('newNote')}</button></div>}
    </div><div className="workspace-footnote"><ShieldCheck size={15}/>{t('noDataDisclaimer')}</div>
  </main>

  const renderTaskCalendar = () => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1)
    const gridStart = mondayOf(first)
    const dates = Array.from({ length: 42 }, (_, index) => dateOffset(gridStart, index))
    return <div className="assignment-calendar"><div className="calendar-month-heading"><button className="icon-btn" aria-label={t('weekPrevious')} onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}><ChevronLeft size={17}/></button><b>{localDate(calendarMonth, lang, { month: 'long', year: 'numeric' })}</b><button className="icon-btn" aria-label={t('weekNext')} onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}><ChevronRight size={17}/></button></div><div className="calendar-grid">{Array.from({ length: 7 }, (_, index) => <span className="calendar-weekday" key={index}>{localDate(dateOffset(mondayOf(new Date()), index), lang, { weekday: 'short' })}</span>)}{dates.map(date => {const key = dateKey(date);const items = store.assignments.filter(task => task.dueDate === key);return <div key={key} className={`calendar-day ${date.getMonth() !== calendarMonth.getMonth() ? 'outside-month' : ''} ${key === today() ? 'today' : ''}`}><b>{date.getDate()}</b>{items.map(task => <button className={`calendar-task ${task.status === 'completed' ? 'done' : ''}`} key={task.id} title={task.title} onClick={() => { setTaskForm(task); setTaskFormOpen(true) }}>{task.title}</button>)}</div>})}</div></div>
  }
  const renderTasks = () => <main className="page workspace-page tasks-page">
    <Heading title={t('taskTitle')} subtitle={t('taskIntro')} icon={ListChecks}/>
    <div className="assignment-summary"><article><small>{t('taskAll')}</small><b>{store.assignments.filter(item => item.status !== 'completed').length}</b></article><article><small>{t('taskToday')}</small><b>{store.assignments.filter(item => item.dueDate === today() && item.status !== 'completed').length}</b></article><article><small>{t('taskOverdue')}</small><b>{store.assignments.filter(item => item.dueDate && item.dueDate < today() && item.status !== 'completed').length}</b></article><article><small>{t('taskDone')}</small><b>{store.assignments.filter(item => item.status === 'completed').length}</b></article></div>
    <div className="assignment-toolbar"><label className="workspace-search"><Search size={17}/><input aria-label={t('searchTasks')} value={taskQuery} onChange={event => setTaskQuery(event.target.value)} placeholder={t('searchTasks')}/></label><div className="view-toggle"><button className={taskView === 'list' ? 'active' : ''} onClick={() => setTaskView('list')}><ListChecks size={15}/>{t('listView')}</button><button className={taskView === 'calendar' ? 'active' : ''} onClick={() => setTaskView('calendar')}><CalendarDays size={15}/>{t('calendarView')}</button></div><button className="button button-small" onClick={createAssignment}><Plus size={16}/>{t('addTask')}</button></div>
    <div className="task-filter-tabs">{[['all','taskAll'],['today','taskToday'],['upcoming','taskUpcoming'],['overdue','taskOverdue'],['completed','taskDone']].map(([value,label]) => <button key={value} className={taskFilter === value ? 'active' : ''} onClick={() => setTaskFilter(value)}>{t(label as Parameters<typeof w>[0])}</button>)}</div>
    {taskView === 'calendar' ? renderTaskCalendar() : <section className="assignment-list">{filteredAssignments.length ? filteredAssignments.map(task => <article className={`assignment-card ${task.status === 'completed' ? 'assignment-done' : ''}`} key={task.id}><button className={`assignment-check ${task.status === 'completed' ? 'checked' : ''}`} aria-label={t(task.status === 'completed' ? 'todo' : 'completed')} onClick={() => setStore(current => ({ ...current, assignments: current.assignments.map(item => item.id === task.id ? { ...item, status: item.status === 'completed' ? 'todo' : 'completed' } : item) }))}>{task.status === 'completed' && <Check size={14}/>}</button><div className="assignment-content"><div className="assignment-title-row"><h3>{task.title}</h3><span className={`priority-badge priority-${task.priority}`}>{t(task.priority)}</span></div>{task.description && <p>{task.description}</p>}<div className="assignment-meta"><span><BookOpen size={13}/>{subjectName(task.subject, lang)}</span><span className={task.dueDate < today() && task.status !== 'completed' ? 'overdue-text' : ''}><CalendarDays size={13}/>{task.dueDate === today() ? t('dueToday') : localDate(new Date(`${task.dueDate}T12:00:00`), lang, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span>{t(task.status)}</span></div></div><div className="assignment-actions"><button className="icon-btn" aria-label={t('scheduleTask')} onClick={() => scheduleTask(task)}><CalendarDays size={16}/></button>    <button className="icon-btn" aria-label={t('startTaskFocus')} onClick={() => { const taskMinutes = store.focusTimer.focusMinutes;const taskSeconds = store.focusTimer.focusSeconds;setTimer({ taskId: task.id, subject: task.subject, mode: 'focus', duration: taskMinutes + taskSeconds / 60, remaining: taskMinutes * 60 + taskSeconds, endAt: null }); onNavigate('focus') }}><Focus size={16}/></button><button className="icon-btn" aria-label={t('editTask')} onClick={() => { setTaskForm(task); setTaskFormOpen(true) }}><Settings size={16}/></button><button className="icon-btn danger-icon" aria-label={t('deleteTask')} onClick={() => setStore(current => ({ ...current, assignments: current.assignments.filter(item => item.id !== task.id), sessions: current.sessions.map(session => session.taskId === task.id ? { ...session, taskId: undefined } : session) }))}><Trash2 size={16}/></button></div></article>) : <div className="empty-state"><ListChecks size={25}/><h3>{t('noTasks')}</h3><button className="button button-small" onClick={createAssignment}><Plus size={15}/>{t('addTask')}</button></div>}</section>}
    <div className="workspace-footnote"><ShieldCheck size={15}/>{t('noDataDisclaimer')}</div>
    {taskFormOpen && taskForm && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) { setTaskFormOpen(false); setTaskForm(null) } }}><form className="workspace-modal" onSubmit={saveAssignment}><div className="modal-title-row"><h2>{t(store.assignments.some(item => item.id === taskForm.id) ? 'editTask' : 'addTask')}</h2><button type="button" className="icon-btn" aria-label={t('cancel')} onClick={() => { setTaskFormOpen(false); setTaskForm(null) }}><X size={17}/></button></div><label>{t('taskName')}<input autoFocus required value={taskForm.title} onChange={event => setTaskForm({ ...taskForm, title: event.target.value })}/></label><label>{t('taskDetails')}<textarea value={taskForm.description} onChange={event => setTaskForm({ ...taskForm, description: event.target.value })}/></label><label>{t('subject')}<SubjectSelect value={taskForm.subject} onChange={subject => setTaskForm({ ...taskForm, subject })}/></label><label>{t('dueDate')}<input type="date" value={taskForm.dueDate} onChange={event => setTaskForm({ ...taskForm, dueDate: event.target.value })}/></label><div className="modal-two-columns"><label>{t('priority')}<select value={taskForm.priority} onChange={event => setTaskForm({ ...taskForm, priority: event.target.value as Assignment['priority'] })}><option value="low">{t('low')}</option><option value="medium">{t('medium')}</option><option value="high">{t('high')}</option></select></label><label>{t('status')}<select value={taskForm.status} onChange={event => setTaskForm({ ...taskForm, status: event.target.value as Assignment['status'] })}><option value="todo">{t('todo')}</option><option value="inProgress">{t('inProgress')}</option><option value="completed">{t('completed')}</option></select></label></div><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => { setTaskFormOpen(false); setTaskForm(null) }}>{t('cancel')}</button><button className="button">{t('saveTask')}<Check size={15}/></button></div></form></div>}
  </main>

  const renderFocus = () => {
    const timer = store.focusTimer
    const minuteField: Record<TimerMode, keyof FocusTimer> = { focus: 'focusMinutes', short: 'shortMinutes', long: 'longMinutes' }
    const secondField: Record<TimerMode, keyof FocusTimer> = { focus: 'focusSeconds', short: 'shortSeconds', long: 'longSeconds' }
    const minuteValue = timer[minuteField[timer.mode]] as number
    const secondValue = timer[secondField[timer.mode]] as number
    const methodsHeading = lang === 'en' ? 'Study skills for your next session' : 'Дараагийн хичээлд тань туслах сурах аргууд'
    return <main className={`page workspace-page focus-page ${fullscreen ? 'focus-fullscreen' : ''}`}>
      <Heading title={t('focusTitle')} subtitle={t('focusIntro')} icon={Focus}/>
      <div className="focus-room-layout"><article className="focus-timer-card">
        {store.mascotsEnabled && <div className="focus-mascot-row"><Mascot character="nex" mood={focusCompletedMode ? 'happy' : 'idle'} accessory="star"/><Mascot character="lux" mood="thinking" accessory="formula"/><span>{lang === 'en' ? 'NEX is cheering you on; LUX has a gentle study tip.' : 'NEX урам өгч, LUX сурах зөөлөн зөвлөгөө өгнө.'}</span></div>}
        <div className="focus-mode-tabs">{(['focus','short','long'] as TimerMode[]).map(mode => <button key={mode} className={timer.mode === mode ? 'active' : ''} disabled={Boolean(timer.endAt)} onClick={() => useTimerMode(mode)}>{t(mode === 'focus' ? 'focusMode' : mode === 'short' ? 'shortBreakMode' : 'longBreakMode')}</button>)}</div>
        <div className="focus-clock-ring" style={{ '--focus-progress': `${Math.max(0, Math.min(100, timer.remaining / Math.max(1, timer.duration * 60) * 100))}%` } as React.CSSProperties}><div><span className="eyebrow">{t(timer.mode === 'focus' ? 'focusMode' : timer.mode === 'short' ? 'shortBreakMode' : 'longBreakMode')}</span><strong aria-live="polite">{formatDuration(timer.remaining)}</strong><small>{t('timerRunningAfterRefresh')}</small></div></div>
        <div className="focus-timer-controls">{timer.endAt ? <button className="button" onClick={pauseTimer}><Pause size={16}/>{t('pause')}</button> : <button className="button" onClick={startTimer}><Play size={16} fill="currentColor"/>{timer.remaining === 0 || timer.remaining === Math.round(timer.duration * 60) ? t('start') : t('resume')}</button>}<button className="button button-ghost" onClick={resetTimer}><RotateCcw size={15}/>{t('reset')}</button><button className="button button-ghost" onClick={() => useTimerMode(timer.mode === 'focus' ? 'short' : 'focus')}>{t('skip')}</button><button className="icon-btn fullscreen-control" aria-label={t(fullscreen ? 'exitFullscreen' : 'fullscreen')} onClick={toggleFullscreen}>{fullscreen ? <X size={17}/> : <span>⛶</span>}</button></div>
        {focusCompletedMode && <div className="focus-complete-banner"><CheckCircle2 size={18}/><b>{t(focusCompletedMode === 'focus' ? 'focusComplete' : 'breakComplete')}</b></div>}
        <div className="focus-timer-settings"><label>{t('customDuration')}<span className="duration-input-pair"><input type="number" aria-label={lang === 'en' ? 'Minutes' : 'Минут'} min="0" max="9999" value={minuteValue} disabled={Boolean(timer.endAt)} onChange={event => { const minutes = Math.max(0, Math.min(9999, Number(event.target.value) || 0));const seconds = timer[secondField[timer.mode]] as number;const duration = minutes + seconds / 60;setTimer({ [minuteField[timer.mode]]: minutes, duration, remaining: minutes * 60 + seconds }) }}/><span>:</span><input type="number" aria-label={lang === 'en' ? 'Seconds' : 'Секунд'} min="0" max="59" value={String(secondValue).padStart(2, '0')} disabled={Boolean(timer.endAt)} onChange={event => { const seconds = Math.max(0, Math.min(59, Number(event.target.value) || 0));const minutes = timer[minuteField[timer.mode]] as number;setTimer({ [secondField[timer.mode]]: seconds, duration: minutes + seconds / 60, remaining: minutes * 60 + seconds }) }}/></span><small>{lang === 'en' ? 'Minutes : seconds · any duration' : 'Минут : секунд · хүссэн хугацаа'}</small></label><label>{t('focusGoal')}<input type="number" min={15} max={480} step={15} value={timer.dailyGoal} onChange={event => setTimer({ dailyGoal: Math.max(15, Math.min(480, Number(event.target.value) || 15)) })}/><small>{t('minutes')}</small></label></div>
        <label className="focus-task-select">{t('associateTask')}<select value={timer.taskId} disabled={Boolean(timer.endAt)} onChange={event => { const task = store.assignments.find(item => item.id === event.target.value);setTimer({ taskId: event.target.value, subject: task?.subject || timer.subject }) }}><option value="">{t('optionalTask')}</option>{store.assignments.filter(task => task.status !== 'completed').map(task => <option key={task.id} value={task.id}>{task.title}</option>)}</select></label>
        <label className="focus-task-select">{t('subject')}<SubjectSelect value={timer.subject} onChange={subject => setTimer({ subject })}/></label>
        <label className="focus-session-notes">{lang === 'en' ? 'Session intention or notes' : 'Хичээлийн зорилго эсвэл тэмдэглэл'}<textarea value={timer.sessionNotes} disabled={Boolean(timer.endAt)} onChange={event => setTimer({ sessionNotes: event.target.value })} placeholder={lang === 'en' ? 'What would you like to focus on?' : 'Юунд төвлөрөх вэ?'}/></label>
      </article>
        <aside className="focus-side-column"><article className="focus-goal-card"><div><span className="eyebrow">{t('sessionsToday')}</span><b>{todayFocus.length}</b><small>{todayFocusMinutes} / {timer.dailyGoal} {t('minutes')}</small><small>{focusStreak} {t('focusStreak')}</small></div><div className="progress-track"><span style={{ width: `${Math.min(100, todayFocusMinutes / Math.max(1, timer.dailyGoal) * 100)}%` }}/></div><p>{lang === 'en' ? 'Every focused minute counts. Adjust your daily goal anytime.' : 'Төвлөрсөн минут бүр үнэ цэнтэй. Өдрийн зорилгоо хүссэн үедээ өөрчил.'}</p></article><article className="focus-history-chart"><div className="panel-title"><span className="eyebrow">{t('focusHistory')}</span><Clock3 size={17}/></div><div className="focus-week-bars">{focusLastWeek.map(day => <div key={day.date} title={`${day.label}: ${day.minutes} min`}><div className="focus-bar-track"><span style={{ height: `${Math.max(2, day.minutes / Math.max(1, ...focusLastWeek.map(item => item.minutes)) * 100)}%` }}/></div><small>{day.label}</small></div>)}</div><div className="focus-total"><span>{t('totalFocusTime')}</span><b>{store.focusRecords.reduce((sum, item) => sum + item.minutes, 0)} {t('minutes')}</b></div></article></aside>
      </div>
      <section className="focus-advisor-card">
        <div className="panel-title"><div><span className="eyebrow">{t('studyAdvisorTitle')}</span><p>{t('studyAdvisorIntro')}</p></div><WandSparkles size={20}/></div>
        <div className="focus-advisor-inputs">
          <label>{t('subject')}<SubjectSelect value={store.advisorInput.subject} onChange={subject => setAdvisorInput({ subject })}/></label>
          <label>{t('availableTime')}<input type="number" min={5} max={720} step={5} value={store.advisorInput.availableMinutes} onChange={event => setAdvisorInput({ availableMinutes: Math.max(5, Math.min(720, Number(event.target.value) || 5)) })}/></label>
          <label>{t('difficulty')}<select value={store.advisorInput.difficulty} onChange={event => setAdvisorInput({ difficulty: event.target.value as StudyAdvisorInput['difficulty'] })}><option value="easy">{t('low')}</option><option value="moderate">{t('medium')}</option><option value="hard">{t('high')}</option></select></label>
          <label>{t('studyGoal')}<input value={store.advisorInput.goal} onChange={event => setAdvisorInput({ goal: event.target.value })} placeholder={lang === 'en' ? 'e.g. revise quadratic equations' : 'Жишээ: квадрат тэгшитгэлээ давтах'}/></label>
          <label>{t('deadline')}<input type="date" value={store.advisorInput.deadline} onChange={event => setAdvisorInput({ deadline: event.target.value })}/></label>
          <button className="button button-small" onClick={generateStudyRecommendation}><WandSparkles size={14}/>{t('generateRecommendations')}</button>
        </div>
        {store.advisorRecommendation.schedule && <div className="focus-advisor-output">
          <label>{t('firstStudy')}<input value={store.advisorRecommendation.firstTopic} onChange={event => setAdvisorRecommendation({ firstTopic: event.target.value })}/></label>
          <div className="focus-advisor-number-inputs"><label>{t('sessionLength')}<input type="number" min={1} max={720} value={store.advisorRecommendation.sessionMinutes} onChange={event => setAdvisorRecommendation({ sessionMinutes: Math.max(1, Math.min(720, Number(event.target.value) || 1)) })}/></label><label>{t('breakLength')}<input type="number" min={0} max={120} value={store.advisorRecommendation.breakMinutes} onChange={event => setAdvisorRecommendation({ breakMinutes: Math.max(0, Math.min(120, Number(event.target.value) || 0)) })}/></label></div>
          <label>{t('schedulePlan')}<textarea value={store.advisorRecommendation.schedule} onChange={event => setAdvisorRecommendation({ schedule: event.target.value })}/></label>
          <label>{t('nextTask')}<textarea value={store.advisorRecommendation.nextTask} onChange={event => setAdvisorRecommendation({ nextTask: event.target.value })}/></label>
          <button className="button button-small button-ghost" onClick={applyRecommendationToTimer}><Play size={14}/>{t('applyRecommendation')}</button>
        </div>}
      </section>
      <section className="focus-preferences"><div className="panel-title"><div><span className="eyebrow">{t('settingsTitle')}</span><h2>{t('studyPreferences')}</h2></div><Settings size={19}/></div><div className="focus-preference-controls"><label><input type="checkbox" checked={timer.sound} onChange={event => setTimer({ sound: event.target.checked })}/>{timer.sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}<span>{t('notificationSound')}</span></label><label><input type="checkbox" checked={ambientSound} onChange={event => void setAmbientSoundEnabled(event.target.checked)}/><Volume2 size={17}/><span>{t('ambientSound')}</span></label><label><input type="checkbox" checked={timer.notification} onChange={async event => { const enabled = event.target.checked;if (enabled && !('Notification' in window)) { onToast(t('notificationsUnavailable')); return }if (enabled && Notification.permission === 'default') await Notification.requestPermission();const granted = enabled && Notification.permission === 'granted';setTimer({ notification: granted });if (enabled && !granted) onToast(t('notificationsDenied')) }}/><AlarmClock size={17}/><span>{t('browserNotifications')}</span></label><span className="focus-settings-saved"><CheckCircle2 size={14}/>{t('focusSettingSaved')}</span></div></section>
      <section className="focus-history-list"><div className="panel-title"><div><span className="eyebrow">{t('focusHistory')}</span><h2>{store.focusRecords.length} {t('focusSessions')}</h2></div><Target size={19}/></div>{store.focusRecords.length ? store.focusRecords.slice().reverse().slice(0,8).map(record => <article key={record.id}><span className="focus-history-icon"><Focus size={16}/></span><div className="focus-record-info"><b>{record.task || (lang === 'en' ? 'Independent focus' : 'Бие даасан төвлөрөл')}</b><small>{subjectName(record.subject || 'math', lang)}{record.notes ? ` · ${record.notes}` : ''}</small></div><span>{Number(record.minutes.toFixed(2))} {t('minutes')}</span><small>{localDate(new Date(`${record.date}T12:00:00`), lang, { month: 'short', day: 'numeric' })}</small></article>) : <div className="empty-state"><Clock3 size={23}/><p>{t('noFocusHistory')}</p></div>}</section>
      <section className="section focus-methods"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'Smart study' : 'Ухаалгаар сурах'}</span><h2>{methodsHeading}</h2><p>{lang === 'en' ? 'Evidence-informed methods with practical steps you can try today.' : 'Өнөөдөр хэрэгжүүлж болох алхамтай, судалгаанд тулгуурласан аргууд.'}</p></div></div><div className="method-grid">{studyMethods.map((method, index) => <article className="method-card" key={method.id}><div className="method-card-top"><span className={`method-icon ${method.iconColor}`}>{method.icon}</span><span className="method-index">0{index + 1}</span></div><h3>{method.title[lang]}</h3><p>{method.desc[lang]}</p><details><summary>{lang === 'en' ? 'See how to try it' : 'Хэрэгжүүлэх аргыг үзэх'}<ChevronDown size={15}/></summary><p>{method.detail[lang]}</p><div className="tip-box"><Lightbulb size={15}/><span>{method.tips[lang]}</span></div></details></article>)}</div></section>
    </main>
  }

  const renderPlanner = () => <main className="page workspace-page planner-page">
    <Heading title={t('plannerTitle')} subtitle={t('plannerIntro')} icon={CalendarDays}/>
    <div className="planner-week-toolbar"><button className="icon-btn" aria-label={t('weekPrevious')} onClick={() => setPlanWeekOffset(value => value - 1)}><ChevronLeft size={17}/></button><button className="button button-small button-ghost" onClick={() => setPlanWeekOffset(0)}>{t('thisWeek')}</button><span>{localDate(weekStart, lang, { month: 'short', day: 'numeric' })} – {localDate(dateOffset(weekStart, 6), lang, { month: 'short', day: 'numeric', year: 'numeric' })}</span><button className="icon-btn" aria-label={t('weekNext')} onClick={() => setPlanWeekOffset(value => value + 1)}><ChevronRight size={17}/></button><button className="button button-small" onClick={() => { setPlanForm({ title: '', subject: 'math', date: dateKey(new Date()), duration: 30, taskId: '' }); setPlanFormOpen(true) }}><Plus size={15}/>{t('addSession')}</button></div>
    <div className="planner-goal-strip"><div><Target size={19}/><span><b>{t('goalMinutes')}</b><small>{t('plannerGoalSaved')}</small></span></div><label><input aria-label={t('goalMinutes')} type="range" min="60" max="1200" step="30" value={store.weeklyGoal} onChange={event => setStore(current => ({ ...current, weeklyGoal: Number(event.target.value) }))}/><b>{store.weeklyGoal} {t('minutes')}</b></label></div>
    <section className="planner-week-grid">{plannerDays.map(date => {const key = dateKey(date);const items = weekSessions.filter(item => item.date === key);return <article key={key} className={`planner-day-column ${key === today() ? 'is-today' : ''}`}><div className="planner-day-heading"><small>{localDate(date, lang, { weekday: 'short' })}</small><b>{date.getDate()}</b></div>{items.length ? items.map(session => <div className={`study-plan-card ${session.completed ? 'plan-complete' : ''}`} key={session.id}><span className="plan-subject">{subjectName(session.subject, lang)}</span><b>{session.title}</b><small><Clock3 size={12}/>{session.duration} {t('minutes')}</small>{session.taskId && <span className="linked-task-label"><ListChecks size={12}/>{t('linkedAssignment')}</span>}<div className="plan-card-actions"><button className="text-button" onClick={() => togglePlan(session)}>{session.completed ? <CheckCircle2 size={14}/> : <Check size={14}/>} {session.completed ? t('sessionCompleted') : t('markSessionDone')}</button><button className="icon-btn" aria-label={t('startTaskFocus')} onClick={() => startPlanFocus(session)}><Play size={14}/></button><button className="icon-btn danger-icon" aria-label={t('deleteTask')} onClick={() => setStore(current => ({ ...current, sessions: current.sessions.filter(item => item.id !== session.id) }))}><Trash2 size={14}/></button></div></div>) : <div className="planner-day-empty">—</div>}</article>})}</section>
    {weekSessions.length === 0 && <div className="planner-empty-state"><CalendarDays size={24}/><p>{t('noSessions')}</p><button className="button button-small" onClick={() => setPlanFormOpen(true)}><Plus size={15}/>{t('addSession')}</button></div>}
    <section className="planner-checklist-panel"><div className="panel-title"><div><span className="eyebrow">{t('upcomingTasks')}</span><h2>{t('checklist')}</h2></div><button className="text-button" onClick={() => onNavigate('tasks')}>{t('viewAll')}<ArrowRight size={15}/></button></div>{store.assignments.filter(task => task.status !== 'completed').sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0,4).map(task => <article key={task.id}><span className={`priority-dot priority-${task.priority}`}/><b>{task.title}</b><small>{task.dueDate ? localDate(new Date(`${task.dueDate}T12:00:00`), lang) : t('taskUpcoming')}</small><button className="text-button" onClick={() => scheduleTask(task)}>{t('scheduleTask')}<ArrowRight size={14}/></button></article>)}{store.assignments.filter(task => task.status !== 'completed').length === 0 && <p className="planner-empty-state">{t('noUpcoming')}</p>}</section>
    {planFormOpen && <div className="modal-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setPlanFormOpen(false) }}><form className="workspace-modal" onSubmit={savePlan}><div className="modal-title-row"><h2>{t('addSession')}</h2><button type="button" className="icon-btn" aria-label={t('cancel')} onClick={() => setPlanFormOpen(false)}><X size={17}/></button></div><label>{t('sessionTitle')}<input autoFocus required value={planForm.title} onChange={event => setPlanForm({ ...planForm, title: event.target.value })}/></label><label>{t('subject')}<SubjectSelect value={planForm.subject} onChange={subject => setPlanForm({ ...planForm, subject })}/></label><label>{t('sessionDate')}<input type="date" required value={planForm.date} onChange={event => setPlanForm({ ...planForm, date: event.target.value })}/></label><label>{t('duration')} ({t('minutes')})<input type="number" min="5" max="240" step="5" value={planForm.duration} onChange={event => setPlanForm({ ...planForm, duration: Number(event.target.value) })}/></label><label>{t('optionalTask')}<select value={planForm.taskId} onChange={event => setPlanForm({ ...planForm, taskId: event.target.value })}><option value="">{t('optionalTask')}</option>{store.assignments.filter(task => task.status !== 'completed').map(task => <option key={task.id} value={task.id}>{task.title}</option>)}</select></label><div className="modal-actions"><button type="button" className="button button-ghost" onClick={() => setPlanFormOpen(false)}>{t('cancel')}</button><button className="button">{t('addSession')}<Check size={15}/></button></div></form></div>}
  </main>

  const renderAchievements = () => {
    const completedFocus = store.focusRecords.length
    const totalFocusMinutes = store.focusRecords.reduce((sum, record) => sum + record.minutes, 0)
    const badges = [
      { id: 'quiz1', label: 'badgeFirstQuiz', icon: Sparkles, earned: summary.quizzes.length >= 1, progress: summary.quizzes.length, target: 1 },
      { id: 'quiz10', label: 'badgeQuizTen', icon: CircleHelp, earned: summary.quizzes.length >= 10, progress: summary.quizzes.length, target: 10 },
      { id: 'perfect', label: 'badgePerfect', icon: Crown, earned: summary.quizzes.some(item => item.score === 100), progress: summary.quizzes.some(item => item.score === 100) ? 1 : 0, target: 1 },
      { id: 'focus1', label: 'badgeFocus', icon: Focus, earned: completedFocus >= 1, progress: completedFocus, target: 1 },
      { id: 'focus10', label: 'badgeFocusTen', icon: AlarmClock, earned: completedFocus >= 10, progress: completedFocus, target: 10 },
      { id: 'hour', label: 'badgeHour', icon: Clock3, earned: totalFocusMinutes >= 60, progress: totalFocusMinutes, target: 60 },
      { id: 'notes', label: 'badgeNotes', icon: FileText, earned: store.notes.length >= 1, progress: store.notes.length, target: 1 },
      { id: 'words', label: 'badgeVocabulary', icon: BookOpen, earned: store.learnedWords.length >= 10, progress: store.learnedWords.length, target: 10 },
      { id: 'challenge', label: 'badgeChallenge', icon: Zap, earned: summary.challenges >= 1, progress: summary.challenges, target: 1 },
      { id: 'streak', label: 'badgeStreak', icon: Flame, earned: activityStreak >= 3, progress: activityStreak, target: 3 },
      { id: 'xp', label: 'badgeXP', icon: Trophy, earned: summary.points >= 500, progress: summary.points, target: 500 },
    ]
    return <main className="page workspace-page achievements-page"><Heading title={t('achievementsTitle')} subtitle={t('achievementsIntro')} icon={Trophy}/><div className="achievement-overview"><div><span className="eyebrow">{t('totalXP')}</span><b>{summary.points}</b><small>{t('milestones')}</small></div><div><span className="eyebrow">{t('currentStreak')}</span><b>{activityStreak}</b><small>{lang === 'en' ? 'Keep your pace kind and realistic.' : 'Өөрт тохирсон, тайван хурдаа хадгалаарай.'}</small></div><div><span className="eyebrow">{t('badges')}</span><b>{badges.filter(item => item.earned).length} / {badges.length}</b><small>{t('badgeEarned')}</small></div></div><section className="badge-grid">{badges.map(badge => {const Icon = badge.icon;return <article key={badge.id} className={`achievement-card ${badge.earned ? 'earned' : 'locked'}`}><span className="achievement-icon"><Icon size={22}/></span><div><b>{t(badge.label as Parameters<typeof w>[0])}</b><small>{badge.earned ? t('badgeEarned') : `${t('badgeLocked')} · ${Math.min(badge.progress, badge.target)}/${badge.target}`}</small>{!badge.earned && <div className="progress-track"><span style={{ width: `${Math.min(100, badge.progress / badge.target * 100)}%` }}/></div>}</div>{badge.earned && <CheckCircle2 size={17}/>}</article>})}</section><div className="workspace-footnote"><Sparkles size={15}/>{lang === 'en' ? 'Milestones celebrate effort, not comparison. Your learning pace is your own.' : 'Амжилт нь хичээл зүтгэлийг тэмдэглэдэг болохоос бусадтай харьцуулахгүй. Суралцах хэмнэл зөвхөн чинийх.'}</div></main>
  }

  const renderDashboard = () => {
    const averageScore = summary.quizzes.length ? Math.round(summary.quizzes.reduce((sum, item) => sum + item.score, 0) / summary.quizzes.length) : 0
    const totalAnswers = summary.quizzes.reduce((sum, item) => sum + item.total, 0)
    const correctAnswers = summary.quizzes.reduce((sum, item) => sum + item.correct, 0)
    const upcoming = store.assignments.filter(task => task.status !== 'completed' && (!task.dueDate || task.dueDate >= today())).sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0,4)
    const recentNotes = store.notes.slice().sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,3)
    const weeklyFocus = focusLastWeek.map(day => day.minutes)
    const maxFocus = Math.max(30, ...weeklyFocus)
    return <main className="page workspace-page dashboard-page"><div className="dashboard-welcome"><div><span className="eyebrow"><span className="live-dot"/>{t('welcome')} · {localDate(new Date(), lang, { weekday: 'long', month: 'long', day: 'numeric' })}</span><h1>{profile?.username || (lang === 'en' ? 'Curious learner' : 'Сониуч суралцагч')}<span className="title-dot">.</span></h1><p>{t('dashboardHello')}</p></div>{store.mascotsEnabled && <MascotPair lang={lang} message={lang === 'en' ? 'Ready for one small win today?' : 'Өнөөдөр нэг жижиг амжилтад бэлэн үү?'} accessories={['star','book']}/>}<button className="button button-ghost" onClick={() => onNavigate(profile ? 'profile' : 'login')}><UserRound size={16}/>{profile ? t('editProfile') : t('signIn')}</button></div><DemoCard/>
      <div className="workspace-stats-grid"><article><span className="dash-icon purple"><Zap size={18}/></span><small>{t('totalXP')}</small><b>{summary.points}</b><em>{t('milestones')}</em></article><article><span className="dash-icon orange"><Flame size={18}/></span><small>{t('currentStreak')}</small><b>{activityStreak}</b><em>{lang === 'en' ? 'days in a row' : 'өдөр дараалан'}</em></article><article><span className="dash-icon blue"><CircleHelp size={18}/></span><small>{t('totalQuizzes')}</small><b>{summary.quizzes.length}</b><em>{t('averageScore')}: {averageScore}%</em></article><article><span className="dash-icon green"><CheckCircle2 size={18}/></span><small>{t('accuracy')}</small><b>{totalAnswers ? Math.round(correctAnswers / totalAnswers * 100) : 0}%</b><em>{correctAnswers}/{totalAnswers} {t('correctAnswers')}</em></article><article><span className="dash-icon cyan"><Focus size={18}/></span><small>{t('focusMinutes')}</small><b>{store.focusRecords.reduce((sum, item) => sum + item.minutes, 0)}</b><em>{todayFocusMinutes} {t('dateToday')}</em></article><article><span className="dash-icon pink"><BookOpen size={18}/></span><small>{t('lessonsDone')}</small><b>{summary.lessons}</b><em>{store.learnedWords.length} {t('learnedWords')}</em></article></div>
      <section className="dashboard-shortcuts"><span className="eyebrow">{t('quickActions')}</span><div><button onClick={() => onNavigate('math')}><GraduationCap size={17}/>{t('navMath')}<ArrowRight size={14}/></button><button onClick={() => onNavigate('englishHub')}><BookOpen size={17}/>{t('navEnglish')}<ArrowRight size={14}/></button><button onClick={() => onNavigate('focus')}><Focus size={17}/>{t('navFocus')}<ArrowRight size={14}/></button><button onClick={() => onNavigate('notes')}><NotebookPen size={17}/>{t('navNotes')}<ArrowRight size={14}/></button><button onClick={() => onNavigate('tasks')}><ListChecks size={17}/>{t('navTasks')}<ArrowRight size={14}/></button><button onClick={() => onNavigate('planner')}><CalendarDays size={17}/>{t('navPlanner')}<ArrowRight size={14}/></button></div></section>
      <div className="dashboard-advanced-grid"><section className="workspace-panel weekly-chart-panel"><div className="panel-title"><div><span className="eyebrow">{t('progressChart')}</span><h2>{lang === 'en' ? 'Focused time' : 'Төвлөрсөн хугацаа'}</h2></div><button className="text-button" onClick={() => onNavigate('focus')}>{t('navFocus')}<ArrowRight size={14}/></button></div><div className="weekly-chart">{focusLastWeek.map(day => <div key={day.date} title={`${day.minutes} ${t('minutes')}`}><div className="weekly-chart-track"><span style={{ height: `${day.minutes ? Math.max(4, day.minutes / maxFocus * 100) : 2}%` }}/></div><small>{day.label}</small><b>{day.minutes}</b></div>)}</div></section><section className="workspace-panel dashboard-goal-panel"><div className="panel-title"><div><span className="eyebrow">{t('goal')}</span><h2>{t('goalMinutes')}</h2></div><Target size={19}/></div><b className="goal-large">{todayFocusMinutes}<small> / {store.focusTimer.dailyGoal} {t('minutes')}</small></b><div className="progress-track"><span style={{ width: `${Math.min(100, todayFocusMinutes / Math.max(1, store.focusTimer.dailyGoal) * 100)}%` }}/></div><p>{lang === 'en' ? 'Use Focus Studio to grow this goal one session at a time.' : 'Нэг удаагийн төвлөрлөөр зорилгодоо ойртохын тулд Төвлөрлийн студийг ашиглаарай.'}</p><button className="button button-small" onClick={() => onNavigate('focus')}><Play size={14}/>{t('navFocus')}</button></section></div>
      <div className="dashboard-advanced-grid"><section className="workspace-panel"><div className="panel-title"><div><span className="eyebrow">{t('upcomingTasks')}</span><h2>{t('checklist')}</h2></div><button className="text-button" onClick={() => onNavigate('tasks')}>{t('viewAll')}<ArrowRight size={14}/></button></div>{upcoming.length ? upcoming.map(task => <div className="dashboard-task-row" key={task.id}><span className={`priority-dot priority-${task.priority}`}/><b>{task.title}</b><small>{task.dueDate ? localDate(new Date(`${task.dueDate}T12:00:00`), lang) : t('taskUpcoming')}</small></div>) : <div className="empty-inline">{t('noUpcoming')} <button className="text-button" onClick={() => onNavigate('tasks')}>{t('addTask')}<Plus size={14}/></button></div>}</section><section className="workspace-panel"><div className="panel-title"><div><span className="eyebrow">{t('recentNotes')}</span><h2>{t('notesTitle')}</h2></div><button className="text-button" onClick={() => onNavigate('notes')}>{t('viewAll')}<ArrowRight size={14}/></button></div>{recentNotes.length ? recentNotes.map(note => <button className="dashboard-note-row" key={note.id} onClick={() => onNavigate('notes')}><FileText size={15}/><span><b>{note.title || (lang === 'en' ? 'Untitled note' : 'Гарчиггүй тэмдэглэл')}</b><small>{note.body.slice(0,60)}</small></span><ArrowRight size={14}/></button>) : <div className="empty-inline">{t('noNotes')} <button className="text-button" onClick={() => onNavigate('notes')}>{t('newNote')}<Plus size={14}/></button></div>}</section></div>
      <section className="workspace-panel quiz-history-panel"><div className="panel-title"><div><span className="eyebrow">{t('progress')}</span><h2>{t('recentHistory')}</h2></div><button className="text-button" onClick={() => onNavigate('quizzes')}>{t('tryQuiz')}<ArrowRight size={14}/></button></div>{summary.quizzes.length ? summary.quizzes.slice(0,6).map(record => <article key={record.id} className="workspace-history-row"><span className="history-icon blue"><CircleHelp size={16}/></span><span><b>{subjectName(record.topic, lang)}</b><small>{localDate(new Date(`${record.date}T12:00:00`), lang)}</small></span><div className="history-bar"><span style={{ width: `${record.score}%` }}/></div><strong>{record.score}%</strong></article>) : <div className="empty-state"><CircleHelp size={24}/><p>{t('noHistory')}</p><button className="button button-small" onClick={() => onNavigate('quizzes')}>{t('startFirst')}<ArrowRight size={14}/></button></div>}</section>
      <div className="workspace-footnote"><ShieldCheck size={15}/>{t('noDataDisclaimer')}</div>
    </main>
  }

  const renderAuth = () => {
    const submit = async (event: FormEvent) => {
      event.preventDefault()
      setAuthMessage('')
      if (!auth.configured) {
        setAuthMessage(lang === 'en'
          ? 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the app.'
          : 'Supabase тохиргоо дутуу байна. VITE_SUPABASE_URL болон VITE_SUPABASE_ANON_KEY-г нэмээд аппыг дахин ажиллуулна уу.')
        return
      }
      if (page === 'forgot') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail)) { setAuthMessage(t('emailInvalid')); return }
        const { error } = await auth.resetPassword(authEmail.trim().toLowerCase())
        setAuthMessage(error || (lang === 'en' ? 'Password reset email sent. Check your inbox.' : 'Нууц үг сэргээх имэйл илгээлээ. Имэйлээ шалгана уу.'))
        return
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail)) { setAuthMessage(t('emailInvalid')); return }
      if (page === 'signup') {
        if (authPassword.length < 8 || !/[A-Z]/.test(authPassword) || !/[a-z]/.test(authPassword) || !/[0-9]/.test(authPassword)) {
          setAuthMessage(lang === 'en' ? 'Use 8+ characters with uppercase, lowercase, and a number.' : '8+ тэмдэгт, том, жижиг үсэг болон тоо ашиглана уу.')
          return
        }
        if (authPassword !== authConfirm) { setAuthMessage(t('passwordMismatch')); return }
        if (!acceptedTerms) { setAuthMessage(lang === 'en' ? 'Accept the Terms and Privacy Policy to continue.' : 'Үргэлжлүүлэхийн тулд нөхцөл, нууцлалын бодлогыг зөвшөөрнө үү.'); return }
        const nextProfile = { username: authName.trim(), email: authEmail.trim().toLowerCase(), grade: authGrade, createdAt: new Date().toISOString() }
        if (!nextProfile.username || !nextProfile.grade) { setAuthMessage(lang === 'en' ? 'Add a username and choose your grade.' : 'Хэрэглэгчийн нэр, ангиа сонгоно уу.'); return }
        const { error } = await auth.signUp({
          email: nextProfile.email,
          password: authPassword,
          username: nextProfile.username,
          displayName: authFullName.trim() || nextProfile.username,
          grade: nextProfile.grade,
          language: lang,
        })
        if (error) { setAuthMessage(error); return }
        setAuthPassword('')
        setAuthConfirm('')
        setAuthMessage(lang === 'en'
          ? 'Account created. Check your email to verify it before signing in.'
          : 'Бүртгэл үүслээ. Нэвтрэхээс өмнө имэйлээ баталгаажуулна уу.')
        onToast(lang === 'en' ? 'Account created · Verify your email' : 'Бүртгэл үүслээ · Имэйлээ баталгаажуулна уу')
        return
      }
      if (!authPassword) { setAuthMessage(lang === 'en' ? 'Enter your password.' : 'Нууц үгээ оруулна уу.'); return }
      const { error } = await auth.signIn(authEmail.trim().toLowerCase(), authPassword, rememberMe)
      if (error) { setAuthMessage(error); return }
      setAuthPassword('')
      setAuthMessage(t('signedIn'))
      onToast(t('signedIn'))
      onNavigate('dashboard')
    }
    return <main className="page workspace-page auth-page"><section className="auth-card">{store.mascotsEnabled && <MascotPair lang={lang} message={lang === 'en' ? 'Welcome to our learning corner.' : 'Манай суралцах буланд тавтай морил.'} accessories={['star','book']}/>}<div className="auth-symbol"><LockKeyhole size={23}/></div><span className="eyebrow">{lang === 'en' ? 'NEXUS Account' : 'NEXUS Бүртгэл'}</span><h1>{t(page === 'signup' ? 'signUp' : page === 'forgot' ? 'forgotPassword' : 'signIn')}<span className="title-dot">.</span></h1><p>{page === 'signup' ? (lang === 'en' ? 'Create your secure account and save learning progress across devices.' : 'Нууцлалтай бүртгэл үүсгээд суралцах ахицдаа олон төхөөрөмжөөс хандаарай.') : page === 'forgot' ? (lang === 'en' ? 'Enter your email to receive a secure password reset link.' : 'Нууц үг сэргээх баталгаатай холбоос хүлээн авахын тулд имэйлээ оруулна уу.') : (lang === 'en' ? 'Sign in to continue your personal learning journey.' : 'Хувийн суралцах аяллаа үргэлжлүүлэхийн тулд нэвтэрнэ үү.')}</p>
      <form className="auth-form" onSubmit={submit}>{page === 'signup' && <><label>{t('username')}<input autoComplete="username" required value={authName} onChange={event => setAuthName(event.target.value)} placeholder={lang === 'en' ? 'Choose a username' : 'Хэрэглэгчийн нэрээ сонгоно уу'}/></label><label>{lang === 'en' ? 'Full name (optional)' : 'Бүтэн нэр (заавал биш)'}<input autoComplete="name" value={authFullName} onChange={event => setAuthFullName(event.target.value)} placeholder={lang === 'en' ? 'Your name' : 'Таны нэр'}/></label><label>{t('grade')}<select required value={authGrade} onChange={event => setAuthGrade(event.target.value)}><option value="">{t('chooseGrade')}</option>{Array.from({ length: 6 }, (_, index) => <option key={index} value={`${index + 7}`}>{lang === 'en' ? `Grade ${index + 7}` : `${index + 7}-р анги`}</option>)}</select></label></>}<label><span><Mail size={14}/>{t('email')}</span><input type="email" autoComplete="email" required value={authEmail} onChange={event => setAuthEmail(event.target.value)} placeholder="you@example.com"/></label>{page !== 'forgot' && <><label><span><LockKeyhole size={14}/>{t('password')}</span><input type={showPassword ? 'text' : 'password'} autoComplete={page === 'signup' ? 'new-password' : 'current-password'} required value={authPassword} onChange={event => setAuthPassword(event.target.value)} placeholder={page === 'signup' ? 'Uppercase, lowercase, number · 8+ characters' : '••••••••'}/><button type="button" className="text-button" onClick={() => setShowPassword(value => !value)}>{showPassword ? (lang === 'en' ? 'Hide' : 'Нуух') : (lang === 'en' ? 'Show' : 'Харуулах')}</button></label>{page === 'signup' && <><label><span><LockKeyhole size={14}/>{t('confirmPassword')}</span><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={authConfirm} onChange={event => setAuthConfirm(event.target.value)}/></label><label className="auth-checkbox"><input type="checkbox" checked={acceptedTerms} onChange={event => setAcceptedTerms(event.target.checked)}/><span>{lang === 'en' ? 'I agree to the Terms and Privacy Policy.' : 'Би Нөхцөл болон Нууцлалын бодлогыг зөвшөөрч байна.'}</span></label></>}<label className="auth-checkbox"><input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)}/><span>{lang === 'en' ? 'Remember me' : 'Намайг сана'}</span></label></>}<p className="auth-message" aria-live="polite">{authMessage}</p><button className="button auth-submit" type="submit">{t(page === 'signup' ? 'createProfile' : page === 'forgot' ? 'forgotPassword' : 'signIn')}<ArrowRight size={15}/></button></form>
      <div className="auth-links">{page === 'login' ? <><button onClick={() => onNavigate('signup')}>{t('signUp')}</button><button onClick={() => onNavigate('forgot')}>{t('forgotPassword')}</button></> : page === 'forgot' ? <button onClick={() => onNavigate('login')}>{t('signIn')}</button> : <button onClick={() => onNavigate('login')}>{t('signIn')}</button>}</div><div className="auth-security"><ShieldCheck size={15}/>{t('demoShort')}</div></section></main>
  }
  const renderProfile = () => <main className="page workspace-page profile-page">
    <Heading title={t('account')} subtitle={t('localData')} icon={UserRound}/>
    <div className="profile-layout">
      <section className="profile-card">
        <div className="profile-avatar">{profile?.username.charAt(0).toUpperCase() || <UserRound size={24}/>}</div>
        <span className="eyebrow">{t('editProfile')}</span><h2>{profile?.username || t('account')}</h2>
        <form onSubmit={async event => { event.preventDefault(); if (!profileDraft?.username.trim()) return; const { error } = await auth.updateProfile({ username: profileDraft.username.trim(), grade: profileDraft.grade, preferred_language: lang }); if (error) { onToast(error); return } onProfileChange(profileDraft); onToast(t('profileSaved')) }}>
          <label>{t('username')}<input required value={profileDraft?.username || ''} onChange={event => setProfileDraft(current => current ? { ...current, username: event.target.value } : current)}/></label>
          <label>{t('email')}<input required type="email" value={profileDraft?.email || ''} readOnly/></label>
          <label>{t('grade')}<select value={profileDraft?.grade || ''} onChange={event => setProfileDraft(current => current ? { ...current, grade: event.target.value } : current)}>{Array.from({ length: 6 }, (_, index) => <option key={index} value={`${index + 7}`}>{lang === 'en' ? `Grade ${index + 7}` : `${index + 7}-р анги`}</option>)}</select></label>
          <label>{t('language')}<select value={lang} onChange={event => onLang(event.target.value as Lang)}><option value="en">English</option><option value="mn">Монгол</option></select></label>
          <div className="profile-actions"><button className="button" type="submit">{t('profileSaved')}<Check size={15}/></button><button type="button" className="button button-ghost" onClick={async () => { const { error } = await auth.signOut(); if (!error) { onSignedIn(false); onToast(t('signedOut')); onNavigate('home') } else onToast(error) }}><LogOut size={15}/>{t('logout')}</button></div>
        </form>
        <p>{signedIn ? t('signedIn') : t('demoShort')}</p>
      </section>
      <section className="profile-playroom-stats">
        <span className="eyebrow">{lang === 'en' ? 'NEXUS PLAYROOM' : 'NEXUS ТОГЛООМЫН ӨРӨӨ'}</span>
        <h2>{lang === 'en' ? 'Your arcade progress' : 'Таны тоглоомын ахиц'}</h2>
        <p>{lang === 'en' ? 'Your account statistics are private to you. Guest play stays on this device.' : 'Тоглоомын статистик зөвхөн танд харагдана. Зочны тоглолт энэ төхөөрөмжид хадгалагдана.'}</p>
        <div className="profile-playroom-metrics"><article><small>{lang === 'en' ? 'GAMES PLAYED' : 'ТОГЛОСОН'}</small><b>{playroomStats.gamesPlayed}</b></article><article><small>{lang === 'en' ? 'GAMES WON' : 'ХОЖСОН'}</small><b>{playroomStats.gamesWon}</b></article><article><small>{lang === 'en' ? 'BEST SCORE' : 'ДЭЭД ОНОО'}</small><b>{playroomStats.bestScore}</b></article><article><small>{lang === 'en' ? 'FASTEST MEMORY' : 'ОЙН ХАМГИЙН ХУРДАН'}</small><b>{playroomStats.fastestMemory === null ? '—' : `${Math.floor(playroomStats.fastestMemory / 60)}:${String(playroomStats.fastestMemory % 60).padStart(2, '0')}`}</b></article></div>
        <div className="profile-playroom-favorites"><b>{lang === 'en' ? 'Favorite games' : 'Дуртай тоглоом'}</b>{playroomStats.favorites.length ? <div>{playroomStats.favorites.map(id => <span key={id}>{({ moving: ['Tic-Tac-Toe', 'X-O тоглоом'], classic: ['Classic Tic-Tac-Toe', 'Сонгодог X-O'], puzzle: ['Block Puzzle', 'Блокон таавар'], chess: ['Chess', 'Шатар'], secret: ['Secret Star', 'Нууц од'], checkers: ['Checkers', 'Даам'], cosmic: ['Cosmic Defender', 'Сансрын хамгаалагч'], memory: ['Memory Match', 'Ой тогтоолтын хос'] } as Record<string, [string, string]>)[id]?.[lang === 'en' ? 0 : 1] || id}</span>)}</div> : <small>{lang === 'en' ? 'Star games in Playroom to save favorites.' : 'Дуртай тоглоомоо хадгалахын тулд тоглоомын өрөөнд од дарна уу.'}</small>}</div>
      </section>
    </div>
  </main>
  const renderSettings = () => <main className="page workspace-page settings-page"><Heading title={t('settingsTitle')} subtitle={t('settingsIntro')} icon={Settings}/><div className="settings-layout">  <section className="settings-card"><div className="panel-title"><div><span className="eyebrow">{t('displaySettings')}</span><h2>{t('settingsTitle')}</h2></div><Sun size={18}/></div><label className="settings-row"><span><Globe2Icon/><b>{t('language')}</b></span><select value={lang} onChange={event => onLang(event.target.value as Lang)}><option value="en">English</option><option value="mn">Монгол</option></select></label><label className="settings-row"><span>{theme === 'dark' ? <Moon size={18}/> : <Sun size={18}/>}<b>{t('theme')}</b></span><select value={theme} onChange={event => onTheme(event.target.value as 'dark' | 'light')}><option value="dark">{t('darkTheme')}</option><option value="light">{t('lightTheme')}</option></select></label><div className="settings-row"><span><Sparkles size={18}/><b>{lang === 'en' ? 'NEX & LUX mascots' : 'NEX ба LUX сахиус'}</b></span><label className="switch-control"><input type="checkbox" checked={store.mascotsEnabled} onChange={event => { setStore(current => ({ ...current, mascotsEnabled: event.target.checked })); onMascotsEnabled(event.target.checked) }}/><span>{store.mascotsEnabled ? (lang === 'en' ? 'Shown' : 'Харагдана') : (lang === 'en' ? 'Hidden' : 'Нуугдсан')}</span></label></div><div className="settings-row"><span><ShieldCheck size={18}/><b>{t('accountSettings')}</b></span><button className="text-button" onClick={() => onNavigate(profile ? 'profile' : 'login')}>{profile ? t('editProfile') : t('signIn')}<ArrowRight size={14}/></button></div></section><section className="settings-card"><div className="panel-title"><div><span className="eyebrow">{t('studyPreferences')}</span><h2>{t('preferredStudy')}</h2></div><Focus size={18}/></div>{[['pomodoro','pomodoro'],['shortSessions','shortSessions'],['longSessions','longSessions']].map(([value,label]) => <label className="preference-option" key={value}><input type="radio" name="study-preference" value={value} checked={store.studyPreference === value} onChange={() => { setStore(current => ({ ...current, studyPreference: value })); const focus = value === 'pomodoro' ? 25 : value === 'shortSessions' ? 15 : 45; const short = value === 'longSessions' ? 10 : 5;const long = value === 'longSessions' ? 10 : 15;setTimer({ focusMinutes: focus, focusSeconds: 0, shortMinutes: short, shortSeconds: 0, longMinutes: long, longSeconds: 0, duration: store.focusTimer.endAt ? store.focusTimer.duration : focus, remaining: store.focusTimer.endAt ? store.focusTimer.remaining : focus * 60, mode: store.focusTimer.endAt ? store.focusTimer.mode : 'focus', endAt: store.focusTimer.endAt }) }}/><span>{t(label as Parameters<typeof w>[0])}</span></label>)}<div className="settings-row"><span><AlarmClock size={18}/><b>{t('notificationPreferences')}</b></span><label className="switch-control"><input type="checkbox" checked={store.reminders} onChange={event => void setDailyReminder(event.target.checked)}/><span>{t('dailyReminder')}</span></label></div><p className="settings-saved"><CheckCircle2 size={15}/>{t('settingsSaved')}</p></section></div><div className="settings-warning"><ShieldCheck size={18}/><p>{t('demoNotice')} {t('noDataDisclaimer')}</p></div></main>

  const renderPage = () => {
    if (page === 'math') return renderMath()
    if (page === 'englishHub' || page === 'vocabulary') return renderEnglish()
    if (page === 'notes') return renderNotes()
    if (page === 'tasks') return renderTasks()
    if (page === 'focus') return renderFocus()
    if (page === 'planner') return renderPlanner()
    if (page === 'achievements') return renderAchievements()
    if (page === 'settings') return renderSettings()
    if (page === 'profile') return renderProfile()
    if (page === 'login' || page === 'signup' || page === 'forgot') return renderAuth()
    if (['discover', 'typingArena', 'poetry', 'discipline', 'playroom'].includes(page)) return <NexusExpansion
      page={page as 'discover' | 'typingArena' | 'poetry' | 'discipline' | 'playroom'}
      lang={lang}
      mascotsEnabled={store.mascotsEnabled}
      initialSearch={initialSearch}
      searchRevision={searchRevision}
      onToast={onToast}
      onSaveVocabularyWord={wordId => setStore(current => current.favoriteWords.includes(wordId) ? current : { ...current, favoriteWords: [...current.favoriteWords, wordId] })}
    />
    return renderDashboard()
  }

  return <>{renderPage()}</>
}

function Globe2Icon() { return <Sparkles size={18}/> }
