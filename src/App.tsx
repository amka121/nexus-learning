import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Atom, BookOpen, Bookmark, Brain, Calculator, Check, CheckCircle2,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Compass, Flame, Globe2, GraduationCap,
  Lightbulb, Menu, Moon, Music2, Palette, Pause, Play, RotateCcw, Search, Sparkles, Sun, Target, Trophy, Type,
  X, Zap,
} from 'lucide-react'
import { facts, factCategories, quizzes, studyMethods, subjects, translations, type Copy, type Fact, type Lang, type Subject, type QuestionDifficulty } from './data'
import { formulas } from './advancedData'
import { grammarCurriculum as grammarTopics } from './grammarCurriculum'
import { vocabulary } from './vocabularyCurriculum'
import { discoveryArticles, originalPoems } from './nexusContent'
import Workspace, { readWorkspaceMascots, readWorkspaceOverview, readWorkspaceSearchItems, type StudentProfile, type WorkspacePage } from './Workspace'
import { w } from './workspaceText'
import { MascotPair } from './Mascots'
import HomeVisualEffects from './HomeVisualEffects'
import NexusNewFeatures, { type NewFeaturePage } from './NexusNewFeatures'
import { useAuth } from './auth/AuthProvider'
import { supabase } from './lib/supabase'
import { generalKnowledgeCategories, generalKnowledgeQuestions } from './generalKnowledge'
import ChemistryLab from './ChemistryLab'

type Page = 'home' | 'explore' | 'quizzes' | 'knowledge' | 'study' | 'challenge' | 'dashboard' | 'about' | 'chemistry' | WorkspacePage
type QuizRecord = { id: string; topic: string; score: number; total: number; date: string; correct: number; wrong: number }
type Persisted = {
  theme?: 'dark' | 'light'; lang?: Lang; saved?: string[]; history?: QuizRecord[];
  challenges?: string[]; points?: number; tasks?: { id: string; text: string; done: boolean }[]; checks?: boolean[]; goal?: number;
  studyMinutes?: Record<string, number>; challengeCorrect?: number; challengeAward?: number;
  profile?: StudentProfile | null; signedIn?: boolean; activityDates?: string[]; lessons?: number; completedLessons?: string[];
  challengeFactDays?: string[]; challengeWordDays?: string[]; challengeTaskDays?: string[]; incorrectQuizIds?: string[];
}

const storageKey = 'edu-hub-learning-v1'
const todayKey = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const localizedDate = (date: Date, lang: Lang) => lang === 'en'
  ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  : `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
const challengeDate = (date: Date, lang: Lang) => lang === 'en'
  ? date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  : `${date.getMonth() + 1}-р сарын ${date.getDate()}, ${['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'][date.getDay()]}`
const localRead = (): Persisted => {
  try { return JSON.parse(localStorage.getItem(storageKey) || '{}') as Persisted } catch { return {} }
}
const copy = (value: Copy, lang: Lang) => value[lang]
const idForFact = (fact: Fact) => `fact-${facts.indexOf(fact)}`
const icons = [BookOpen, Brain, Globe2, Sparkles, Zap, Compass, GraduationCap]
const knownPages: Page[] = ['home', 'explore', 'quizzes', 'knowledge', 'study', 'challenge', 'dashboard', 'about', 'math', 'englishHub', 'vocabulary', 'notes', 'tasks', 'focus', 'planner', 'achievements', 'settings', 'profile', 'login', 'signup', 'forgot', 'typingArena', 'discover', 'poetry', 'discipline', 'playroom', 'guitar', 'artStudio', 'calculator', 'clock', 'chemistry']
const initialPage = (): Page => {
  const hash = window.location.hash.slice(1)
  return knownPages.includes(hash as Page) ? hash as Page : 'home'
}

function App() {
  const auth = useAuth()
  const [persisted, setPersisted] = useState<Persisted>(localRead)
  const [mascotsEnabled, setMascotsEnabled] = useState(readWorkspaceMascots)
  const [page, setPage] = useState<Page>(initialPage)
  const [subjectId, setSubjectId] = useState<string | null>(null)
  const [lang, setLang] = useState<Lang>(persisted.lang || 'en')
  const [theme, setTheme] = useState<'dark' | 'light'>(persisted.theme || 'light')
  const [saved, setSaved] = useState<string[]>(persisted.saved || [])
  const [history, setHistory] = useState<QuizRecord[]>(persisted.history || [])
  const [challenges, setChallenges] = useState<string[]>(persisted.challenges || [])
  const [points, setPoints] = useState<number>(persisted.points || 0)
  const [studyMinutes, setStudyMinutes] = useState<Record<string, number>>(persisted.studyMinutes || {})
  const [lastChallengeCorrect, setLastChallengeCorrect] = useState<number>(persisted.challengeCorrect || 0)
  const [lastChallengeAward, setLastChallengeAward] = useState<number>(persisted.challengeAward || 0)
  const [challengeFactDays, setChallengeFactDays] = useState<string[]>(persisted.challengeFactDays || [])
  const [challengeWordDays, setChallengeWordDays] = useState<string[]>(persisted.challengeWordDays || [])
  const [challengeTaskDays, setChallengeTaskDays] = useState<string[]>(persisted.challengeTaskDays || [])
  const [profile, setProfile] = useState<StudentProfile | null>(persisted.profile || null)
  const [signedIn, setSignedIn] = useState<boolean>(persisted.signedIn || false)
  const [activityDates, setActivityDates] = useState<string[]>(persisted.activityDates || [])
  const [lessonsCompleted, setLessonsCompleted] = useState<number>(persisted.lessons || 0)
  const [completedLessons, setCompletedLessons] = useState<string[]>(persisted.completedLessons || [])
  const [tasks, setTasks] = useState<{ id: string; text: string; done: boolean }[]>(persisted.tasks || [])
  const [checks, setChecks] = useState<boolean[]>(persisted.checks || [false, false, false, false])
  const [goal, setGoal] = useState<number>(persisted.goal || 120)
  const [weeklyGoal, setWeeklyGoal] = useState<number>(persisted.goal || 120)
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [learnOpen, setLearnOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [playOpen, setPlayOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFilter, setSearchFilter] = useState('all')
  const [workspaceSearchQuery, setWorkspaceSearchQuery] = useState('')
  const [workspaceSearchRevision, setWorkspaceSearchRevision] = useState(0)
  const [factIndex, setFactIndex] = useState(0)
  const [factFilter, setFactFilter] = useState<number>(-1)
  const [quizTopic, setQuizTopic] = useState('math')
  const [quizLevel, setQuizLevel] = useState<'easy' | 'medium' | 'hard' | 'expert'>('medium')
  const [quizLength, setQuizLength] = useState<10 | 20 | 50 | 200 | 1000>(10)
  const [generalCategory, setGeneralCategory] = useState('all')
  const [quizSeed, setQuizSeed] = useState(0)
  const [dailyQuizSeed, setDailyQuizSeed] = useState<number | null>(null)
  const [incorrectQuizIds, setIncorrectQuizIds] = useState<string[]>(persisted.incorrectQuizIds || [])
  const [retryIncorrect, setRetryIncorrect] = useState(false)
  const [randomMode, setRandomMode] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)
  const [quizFinished, setQuizFinished] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<{ selected: number; correct: number }[]>([])
  const [seconds, setSeconds] = useState(30)
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [challengeSelected, setChallengeSelected] = useState<number | null>(null)
  const [challengeChecked, setChallengeChecked] = useState(false)
  const [challengeCorrect, setChallengeCorrect] = useState(0)
  const [challengeStarted, setChallengeStarted] = useState(false)
  const [taskInput, setTaskInput] = useState('')
  const [timerSeconds, setTimerSeconds] = useState(25 * 60)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerMode, setTimerMode] = useState<'focus' | 'break' | 'long'>('focus')
  const [quizStartedAt, setQuizStartedAt] = useState(0)

  useEffect(() => {
    if (auth.loading) return
    if (auth.configured && auth.profile) {
      setSignedIn(true)
      setProfile({
        username: auth.profile.username,
        email: auth.profile.email,
        grade: auth.profile.grade,
        createdAt: auth.profile.created_at,
      })
    } else if (auth.configured && !auth.user) {
      setSignedIn(false)
      setProfile(null)
    }
  }, [auth.loading, auth.configured, auth.user?.id, auth.profile])

  const t = translations[lang]
  const saveAll = (next: Persisted) => {
    setPersisted(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { showToast(t.notificationError) }
  }
  const updatePersisted = (patch: Persisted) => saveAll({
    ...persisted, theme, lang, saved, history, challenges, points, tasks, checks, goal, studyMinutes,
    challengeCorrect: lastChallengeCorrect, challengeAward: lastChallengeAward, profile, signedIn, activityDates, lessons: lessonsCompleted, completedLessons, challengeFactDays, challengeWordDays, challengeTaskDays, incorrectQuizIds, ...patch,
  })
  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }
  useEffect(() => { updatePersisted({ theme, lang, saved, history, challenges, points, tasks, checks, goal, studyMinutes, challengeCorrect: lastChallengeCorrect, challengeAward: lastChallengeAward, profile, signedIn, activityDates, lessons: lessonsCompleted, completedLessons, challengeFactDays, challengeWordDays, challengeTaskDays, incorrectQuizIds }) }, [theme, lang, saved, history, challenges, points, tasks, checks, goal, studyMinutes, lastChallengeCorrect, lastChallengeAward, profile, signedIn, activityDates, lessonsCompleted, completedLessons, challengeFactDays, challengeWordDays, challengeTaskDays, incorrectQuizIds])
  useEffect(() => {
    if (!auth.user) return
    const timeout = window.setTimeout(() => {
      void auth.syncProgress({
        xp: points,
        activity_dates: activityDates,
        completed_lessons: completedLessons,
        study_minutes: studyMinutes,
        saved_items: saved,
        settings: { language: lang, theme, goal, weeklyGoal, challenges, challengeFactDays, challengeWordDays, challengeTaskDays, incorrectQuizIds },
      })
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [auth.user?.id, points, activityDates, completedLessons, studyMinutes, saved, lang, theme, goal, weeklyGoal, challenges, challengeFactDays, challengeWordDays, challengeTaskDays, incorrectQuizIds])
  useEffect(() => {
    if (!supabase || !auth.user) return
    let active = true
    void Promise.all([
      supabase.from('learning_progress').select('*').eq('user_id', auth.user.id).maybeSingle(),
      supabase.from('quiz_results').select('*').eq('user_id', auth.user.id).order('completed_at', { ascending: false }).limit(40),
    ]).then(([progressResult, quizResult]) => {
      if (!active) return
      const progress = progressResult.data
      if (progress) {
        if (typeof progress.xp === 'number') setPoints(progress.xp)
        if (Array.isArray(progress.activity_dates)) setActivityDates(progress.activity_dates)
        if (Array.isArray(progress.completed_lessons)) {
          setCompletedLessons(progress.completed_lessons)
          setLessonsCompleted(progress.completed_lessons.length)
        }
        if (progress.study_minutes && typeof progress.study_minutes === 'object') setStudyMinutes(progress.study_minutes)
        if (Array.isArray(progress.saved_items)) setSaved(progress.saved_items)
        if (progress.settings && typeof progress.settings === 'object') {
          const settings = progress.settings as Record<string, unknown>
          if (settings.language === 'en' || settings.language === 'mn') setLang(settings.language)
          if (settings.theme === 'dark' || settings.theme === 'light') setTheme(settings.theme)
          if (typeof settings.goal === 'number') setGoal(settings.goal)
        }
      }
      if (quizResult.data) {
        setHistory(quizResult.data.map(row => ({
          id: row.id,
          topic: row.topic,
          score: row.score,
          total: row.total_questions,
          date: row.completed_at.slice(0, 10),
          correct: row.correct_answers,
          wrong: row.wrong_answers,
        })).slice(0, 40))
      }
    })
    return () => { active = false }
  }, [auth.user?.id])
  useEffect(() => {
    if (!timerRunning) return
    const timer = window.setInterval(() => setTimerSeconds(value => {
      if (value <= 1) {
        setTimerRunning(false)
        if (timerMode === 'focus') setStudyMinutes(current => ({ ...current, [todayKey()]: (current[todayKey()] || 0) + 25 }))
        showToast(lang === 'en' ? 'Session complete. Take a mindful break!' : 'Хугацаа дууслаа. Тайван амраарай!')
        return 0
      }
      return value - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [timerRunning, lang])
  useEffect(() => {
    if (!quizStarted || checked || quizFinished || seconds <= 0) return
    const timeout = window.setTimeout(() => setSeconds(value => value - 1), 1000)
    return () => window.clearTimeout(timeout)
  }, [quizStarted, checked, quizFinished, seconds])
  useEffect(() => {
    if (quizStarted && seconds === 0 && !checked && !quizFinished) setChecked(true)
  }, [seconds, quizStarted, checked, quizFinished])

  const getSubject = (id: string) => subjects.find(subject => subject.id === id) || subjects[0]
  const activeSubject = subjectId ? getSubject(subjectId) : null
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.slice(1)
      setPage(knownPages.includes(hash as Page) ? hash as Page : 'home')
      setSubjectId(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])
  const navItems: { id: Page; label: string; icon: typeof BookOpen }[] = [
    { id: 'home', label: t.navHome, icon: Compass }, { id: 'dashboard', label: t.navDashboard, icon: Target },
    { id: 'focus', label: w('navFocus', lang), icon: Brain },
    { id: 'explore', label: t.navExplore, icon: BookOpen }, { id: 'math', label: w('navMath', lang), icon: GraduationCap },
    { id: 'englishHub', label: w('navEnglish', lang), icon: BookOpen }, { id: 'vocabulary', label: w('navVocabulary', lang), icon: BookOpen },
    { id: 'chemistry', label: lang === 'en' ? 'Chemistry Lab' : 'Химийн лаборатори', icon: Atom },
    { id: 'quizzes', label: t.navQuizzes, icon: CircleHelp }, { id: 'typingArena', label: w('navTyping', lang), icon: Type },
    { id: 'knowledge', label: t.navKnowledge, icon: Lightbulb }, { id: 'discover', label: w('navDiscover', lang), icon: Globe2 },
    { id: 'poetry', label: w('navPoetry', lang), icon: Sparkles }, { id: 'discipline', label: w('navDiscipline', lang), icon: Target },
    { id: 'playroom', label: w('navPlayroom', lang), icon: Zap },
    { id: 'guitar', label: lang === 'en' ? 'Guitar Academy' : 'Гитарын академи', icon: Music2 },
    { id: 'artStudio', label: lang === 'en' ? 'Art Studio' : 'Урлагийн студи', icon: Palette },
    { id: 'calculator', label: lang === 'en' ? 'Calculator' : 'Тооцоолуур', icon: Calculator },
    { id: 'clock', label: lang === 'en' ? 'Clock' : 'Цаг', icon: Clock3 },
    { id: 'challenge', label: t.navChallenge, icon: Flame },
    { id: 'notes', label: w('navNotes', lang), icon: Bookmark }, { id: 'tasks', label: w('navTasks', lang), icon: CheckCircle2 },
    { id: 'planner', label: w('navPlanner', lang), icon: Clock3 }, { id: 'achievements', label: w('navAchievements', lang), icon: Trophy },
    { id: 'profile', label: w('navProfile', lang), icon: GraduationCap },
    { id: 'settings', label: w('navSettings', lang), icon: Target }, { id: 'about', label: t.navAbout, icon: GraduationCap },
  ]
  const go = (next: Page, initialSearch?: string) => {
    if (auth.configured && !auth.user && ['dashboard', 'profile', 'settings'].includes(next)) {
      next = 'login'
    }
    next = next === 'study' ? 'focus' : next
    if (next !== page) window.history.pushState({ nexusPage: next }, '', `#${next}`)
    setPage(next); setSubjectId(null); setMobileMenu(false); setMoreOpen(false); setLearnOpen(false); setCreateOpen(false); setToolsOpen(false); setPlayOpen(false); setSearchOpen(false); setSearchQuery(''); setWorkspaceSearchQuery(initialSearch || '')
    setWorkspaceSearchRevision(value => value + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const markActivity = () => setActivityDates(current => current.includes(todayKey()) ? current : [...current, todayKey()])
  const openSubject = (subject: Subject) => {
    setSubjectId(subject.id); setPage('explore'); window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const completeLesson = (id: string) => {
    if (completedLessons.includes(id)) return
    setCompletedLessons(current => [...current, id])
    setLessonsCompleted(current => current + 1)
    setPoints(current => current + 5)
    markActivity()
    showToast(lang === 'en' ? 'Lesson marked complete · +5 XP' : 'Хичээл дуусгалаа · +5 XP')
  }
  const toggleSaved = (id: string) => {
    const exists = saved.includes(id)
    setSaved(current => exists ? current.filter(item => item !== id) : [...current, id])
    showToast(exists ? t.removedSuccess : t.savedSuccess)
  }
  const startQuiz = (
    topic = quizTopic,
    random = randomMode,
    options: { length?: 10 | 20 | 50 | 200 | 1000; category?: string; dailySeed?: number } = {},
  ) => {
    setQuizTopic(topic)
    setRandomMode(random)
    if (topic === 'general') setQuizLevel('easy')
    setQuizSeed(Math.floor(Math.random() * 2147483647))
    setDailyQuizSeed(options.dailySeed ?? null)
    if (options.length) setQuizLength(options.length)
    if (topic === 'general' && (options.length ?? quizLength) === 1000) setGeneralCategory('all')
    else if (options.category) setGeneralCategory(options.category)
    setQuestionIndex(0); setQuizAnswers([]); setSelected(null)
    setChecked(false); setQuizFinished(false)
    setSeconds(quizLevel === 'easy' ? 45 : quizLevel === 'hard' ? 20 : quizLevel === 'expert' ? 15 : 30)
    setQuizStartedAt(Date.now()); setQuizStarted(true); window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const quizQuestions = useMemo(() => {
    const source = randomMode
      ? subjects.flatMap(subject => quizzes[subject.id] || [])
      : quizTopic === 'general'
        ? generalKnowledgeQuestions
        : (quizzes[quizTopic] || quizzes.general || [])
    const difficultyMap: Record<typeof quizLevel, QuestionDifficulty[]> = {
      easy: ['beginner'],
      medium: ['beginner', 'intermediate'],
      hard: ['intermediate', 'advanced'],
      expert: ['advanced', 'expert'],
    }
    const categoryFiltered = quizTopic === 'general' && generalCategory !== 'all'
      ? source.filter(question => question.topic.en === generalCategory)
      : source
    const filtered = quizLength === 200 || quizLength === 1000
      ? categoryFiltered
      : categoryFiltered.filter(question => difficultyMap[quizLevel].includes(question.difficulty))
    const pool = retryIncorrect && quizTopic !== 'general'
      ? filtered.filter(question => incorrectQuizIds.includes(question.id))
      : filtered
    let randomState = dailyQuizSeed ?? quizSeed
    const random = () => {
      randomState = (randomState * 48271) % 2147483647
      return randomState / 2147483647
    }
    const shuffled = [...pool]
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1))
      ;[shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]]
    }
    return shuffled.slice(0, quizLength).map(question => {
      const order = question.options.map((_, index) => index)
      for (let index = order.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(random() * (index + 1))
        ;[order[index], order[swap]] = [order[swap], order[index]]
      }
      return { ...question, options: order.map(index => question.options[index]), answer: order.indexOf(question.answer) }
    })
  }, [quizTopic, randomMode, quizLevel, quizLength, retryIncorrect, generalCategory, quizSeed, dailyQuizSeed])
  const currentQuestion = quizQuestions[questionIndex]
  const finalizeQuiz = (answers: { selected: number; correct: number }[]) => {
    const correct = answers.filter(item => item.selected === item.correct).length
    let consecutiveCorrect = 0
    let streakBonus = 0
    answers.forEach(answer => {
      if (answer.selected === answer.correct) {
        consecutiveCorrect += 1
        if (consecutiveCorrect % 3 === 0) streakBonus += 5
      } else {
        consecutiveCorrect = 0
      }
    })
    const topic = randomMode ? 'general' : quizTopic
    const record = { id: `${Date.now()}`, topic, score: Math.round(correct / answers.length * 100), total: answers.length, date: todayKey(), correct, wrong: answers.length - correct }
    const wrongIds = answers
      .map((answer, index) => ({ answer, question: quizQuestions[index] }))
      .filter(({ answer }) => answer.selected !== answer.correct)
      .map(({ question }) => question.id)
      .filter((id, index, ids) => ids.indexOf(id) === index)
    setIncorrectQuizIds(current => [...new Set([...current, ...wrongIds])])
    setHistory(current => [record, ...current].slice(0, 40))
    setPoints(current => current + correct * 10 + (topic === 'general' ? streakBonus : 0))
    setActivityDates(current => current.includes(todayKey()) ? current : [...current, todayKey()])
    const elapsedMinutes = Math.max(1, Math.ceil((Date.now() - quizStartedAt) / 60000))
    setStudyMinutes(current => ({ ...current, [todayKey()]: (current[todayKey()] || 0) + elapsedMinutes }))
    if (auth.configured && auth.user) {
      void auth.saveQuizResult({
        subject: topic,
        topic,
        difficulty: quizLevel,
        score: record.score,
        total: record.total,
        correct: record.correct,
        wrong: record.wrong,
        answers,
      })
    }
    setQuizFinished(true)
  }
  const submitQuizAnswer = () => {
    if (!checked && selected === null) { showToast(t.selectAnswer); return }
    setChecked(true)
    if (seconds === 0 && selected === null) setSelected(-1)
  }
  const nextQuizQuestion = () => {
    const answer = { selected: selected ?? -1, correct: currentQuestion.answer }
    const answers = [...quizAnswers, answer]
    setQuizAnswers(answers)
    if (questionIndex >= quizQuestions.length - 1) { finalizeQuiz(answers); return }
    setQuestionIndex(index => index + 1); setSelected(null); setChecked(false)
    setSeconds(quizLevel === 'easy' ? 45 : quizLevel === 'hard' ? 20 : quizLevel === 'expert' ? 15 : 30)
  }
  const resetQuiz = () => { setQuizStarted(false); setQuizFinished(false); setChecked(false); setSelected(null) }
  const filteredFacts = useMemo(() => factFilter < 0 ? facts : facts.filter(fact => fact.category === factFilter), [factFilter])
  const currentFact = filteredFacts[((factIndex % filteredFacts.length) + filteredFacts.length) % filteredFacts.length] || facts[0]
  const moveFact = (amount: number) => setFactIndex(value => (value + amount + filteredFacts.length) % filteredFacts.length)
  const randomFact = () => { setFactIndex(Math.floor(Math.random() * filteredFacts.length)); go('knowledge') }
  const challengeQuestions = [generalKnowledgeQuestions[0], quizzes.math[0], quizzes.science[0], quizzes.english[0], quizzes['computer-science'][0]]
  const challengeDone = challenges.includes(todayKey())
  const claimChallengeActivity = (kind: 'fact' | 'word' | 'task') => {
    const earned = kind === 'fact' ? challengeFactDays : kind === 'word' ? challengeWordDays : challengeTaskDays
    if (earned.includes(todayKey())) return
    const update = kind === 'fact' ? setChallengeFactDays : kind === 'word' ? setChallengeWordDays : setChallengeTaskDays
    update(current => [...current, todayKey()])
    const award = kind === 'task' ? 10 : 5
    setPoints(current => current + award); markActivity()
    showToast(`${w(kind === 'fact' ? 'claimFact' : kind === 'word' ? 'claimWord' : 'completeTinyChallenge',lang)} · +${award} XP`)
  }
  const answerChallenge = () => {
    if (challengeSelected === null) { showToast(t.selectAnswer); return }
    if (!challengeChecked) { setChallengeChecked(true); return }
    const nextCorrect = challengeCorrect + (challengeSelected === challengeQuestions[challengeIndex].answer ? 1 : 0)
    setChallengeCorrect(nextCorrect); setChallengeSelected(null)
    setChallengeChecked(false)
    if (challengeIndex === 4) {
      setChallengeStarted(false)
      setChallenges(current => current.includes(todayKey()) ? current : [...current, todayKey()])
      const award = 50 + nextCorrect * 10
      setLastChallengeCorrect(nextCorrect); setLastChallengeAward(award)
      setPoints(current => current + award)
      showToast(t.challengeFinished)
    } else setChallengeIndex(value => value + 1)
  }
  const resetChallenge = () => { setChallengeStarted(true); setChallengeIndex(0); setChallengeCorrect(0); setChallengeSelected(null); setChallengeChecked(false) }
  const addTask = () => {
    if (!taskInput.trim()) { showToast(t.taskRequired); return }
    setTasks(current => [...current, { id: String(Date.now()), text: taskInput.trim(), done: false }])
    setTaskInput(''); showToast(t.addedTask)
  }
  const toggleTask = (id: string) => setTasks(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task))
  const minutesToday = studyMinutes[todayKey()] || 0
  const minutesElapsed = Object.entries(studyMinutes).filter(([date]) => date >= new Date(Date.now() - 6 * 86400000).toLocaleDateString('en-CA')).reduce((total, [, minutes]) => total + minutes, 0)
  const average = history.length ? Math.round(history.reduce((total, item) => total + item.score, 0) / history.length) : 0
  const totalAnswers = history.reduce((total, item) => total + item.total, 0)
  const rightAnswers = history.reduce((total, item) => total + item.correct, 0)
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    if (!query) return []
    const result: { id: string; title: string; detail: string; type: string; action: () => void }[] = []
    subjects.forEach(subject => {
      const title = copy(subject.title, lang); const intro = copy(subject.intro, lang)
      const terms = [title, intro, ...subject.topics.map(item => copy(item, lang)), copy(subject.definition, lang)]
      if (terms.some(term => term.toLocaleLowerCase().includes(query))) result.push({ id: subject.id, title, detail: t.subjects, type: 'subject', action: () => { openSubject(subject); setSearchOpen(false) } })
    })
    studyMethods.forEach(method => {
      if ([copy(method.title, lang), copy(method.desc, lang), copy(method.detail, lang), copy(method.tips, lang)].some(term => term.toLocaleLowerCase().includes(query))) result.push({ id: method.id, title: copy(method.title, lang), detail: w('navFocus', lang), type: 'study', action: () => { go('focus'); setSearchOpen(false) } })
    })
    facts.forEach((fact, index) => {
      if ([copy(fact.text, lang), copy(fact.explanation, lang), copy(factCategories[fact.category], lang)].some(term => term.toLocaleLowerCase().includes(query))) result.push({ id: `fact-${index}`, title: copy(fact.text, lang), detail: t.navKnowledge, type: 'fact', action: () => { setFactIndex(index); go('knowledge') } })
    })
    Object.entries(quizzes).forEach(([id, questions]) => {
      if (questions.some(item => copy(item.question, lang).toLocaleLowerCase().includes(query))) {
        const subject = subjects.find(item => item.id === id)
        result.push({ id: `quiz-${id}`, title: subject ? copy(subject.title, lang) : (lang === 'en' ? 'General knowledge' : 'Ерөнхий мэдлэг'), detail: t.navQuizzes, type: 'quiz', action: () => { setQuizTopic(id); go('quizzes') } })
      }
    })
    discoveryArticles.forEach(article => {
      if ([article.title[lang], article.summary[lang], article.fact[lang], article.example[lang]].some(term => term.toLocaleLowerCase().includes(query))) {
        result.push({ id: `discover-${article.id}`, title: article.title[lang], detail: w('navDiscover', lang), type: 'discover', action: () => go('discover', searchQuery) })
      }
    })
    originalPoems.forEach(poem => {
      if ([poem.title[lang], poem.category, poem.text, poem.description[lang]].some(term => term.toLocaleLowerCase().includes(query))) {
        result.push({ id: `poem-${poem.id}`, title: poem.title[lang], detail: w('navPoetry', lang), type: 'poetry', action: () => go('poetry', searchQuery) })
      }
    })
    formulas.forEach(formula => {
      if ([formula.name[lang], formula.expression, formula.explanation[lang], formula.category[lang]].some(term => term.toLocaleLowerCase().includes(query))) {
        result.push({ id: `formula-${formula.id}`, title: formula.name[lang], detail: `${w('navMath', lang)} · ${formula.expression}`, type: 'math', action: () => go('math', formula.name[lang]) })
      }
    })
    grammarTopics.forEach(topic => {
      if ([topic.title[lang], topic.definition[lang], topic.use[lang], topic.structure[lang], topic.signals[lang], topic.comparison[lang], ...topic.examples.map(example => example[lang]), topic.answer[lang]].some(term => term.toLocaleLowerCase().includes(query))) {
        result.push({ id: `grammar-${topic.id}`, title: topic.title[lang], detail: w('navEnglish', lang), type: 'english', action: () => go('englishHub', topic.title[lang]) })
      }
    })
    vocabulary.forEach(word => {
      if ([word.word, word.meaning, word.example, word.partOfSpeech, word.level, ...word.synonyms, ...word.collocations].some(term => term.toLocaleLowerCase().includes(query))) {
        result.push({ id: `vocab-${word.id}`, title: word.word, detail: `${w('navEnglish', lang)} · ${word.meaning}`, type: 'english', action: () => go('englishHub', word.word) })
      }
    })
    readWorkspaceSearchItems().forEach(item => {
      if (item.search.toLocaleLowerCase().includes(query)) result.push({ id: `${item.page}-${item.id}`, title: item.title, detail: item.page === 'notes' ? w('navNotes', lang) : w('navTasks', lang), type: item.page, action: () => go(item.page, searchQuery) })
    })
    const filtered = searchFilter === 'all' ? result : result.filter(item => item.type === searchFilter)
    return filtered.slice(0, 10)
  }, [searchQuery, searchFilter, lang, t])
  const savedEntries = saved.map(id => {
    const subject = subjects.find(item => item.id === id)
    if (subject) return { id, title: copy(subject.title, lang), type: t.subjects, action: () => openSubject(subject) }
    const fact = facts[Number(id.replace('fact-', ''))]
    return fact ? { id, title: copy(fact.text, lang), type: t.navKnowledge, action: () => { setFactIndex(facts.indexOf(fact)); go('knowledge') } } : null
  }).filter((item): item is NonNullable<typeof item> => item !== null)
  const primaryNav = navItems.filter(item => ['home', 'dashboard', 'focus'].includes(item.id))
  const learnNav = navItems.filter(item => ['explore', 'math', 'englishHub', 'vocabulary', 'chemistry', 'quizzes', 'knowledge', 'discipline'].includes(item.id))
  const createNav = navItems.filter(item => ['poetry', 'guitar', 'artStudio'].includes(item.id))
  const toolsNav = navItems.filter(item => ['focus', 'typingArena', 'calculator', 'clock', 'planner'].includes(item.id))
  const playNav = navItems.filter(item => ['playroom', 'discover', 'challenge'].includes(item.id))
  const moreNav = navItems.filter(item => !primaryNav.includes(item) && !learnNav.includes(item) && !createNav.includes(item) && !toolsNav.includes(item) && !playNav.includes(item))
  const navLink = (item: (typeof navItems)[number]) => <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => go(item.id)}>{item.label}</button>

  const topBar = (
    <header className="topbar">
      <a className="brand" href="#" onClick={event => { event.preventDefault(); go('home') }} aria-label="NEXUS home">
        <img className="brand-logo" src="/nexus-logo.jpeg" alt="NEXUS" />
      </a>
      <nav className={`main-nav ${mobileMenu ? 'nav-open' : ''}`} aria-label={t.menu}>
        {mobileMenu ? <>{navItems.map(navLink)}<button className="nav-link" onClick={() => go(profile && signedIn ? 'profile' : 'login')}>{profile && signedIn ? w('account', lang) : w('signIn', lang)}</button></> : <>{primaryNav.map(navLink)}
          {[{ name: lang === 'en' ? 'Learn' : 'Сурах', items: learnNav, open: learnOpen, toggle: setLearnOpen }, { name: lang === 'en' ? 'Create' : 'Бүтээх', items: createNav, open: createOpen, toggle: setCreateOpen }, { name: lang === 'en' ? 'Tools' : 'Хэрэгсэл', items: toolsNav, open: toolsOpen, toggle: setToolsOpen }, { name: lang === 'en' ? 'Play' : 'Тоглох', items: playNav, open: playOpen, toggle: setPlayOpen }, { name: w('more', lang), items: moreNav, open: moreOpen, toggle: setMoreOpen }].map(menu => <div className="nav-more-wrap" key={menu.name}><button className={`nav-link nav-more-button ${(menu.open || menu.items.some(item => item.id === page)) ? 'active' : ''}`} aria-expanded={menu.open} aria-haspopup="true" onClick={() => { const next = !menu.open;setLearnOpen(false);setCreateOpen(false);setToolsOpen(false);setPlayOpen(false);setMoreOpen(false);menu.toggle(next) }}>{menu.name}<ChevronDown size={13}/></button>{menu.open && <div className="nav-more-menu">{menu.items.map(navLink)}{menu.name === w('more', lang) && <button className="nav-link" onClick={() => go(profile && signedIn ? 'profile' : 'login')}>{profile && signedIn ? w('account', lang) : w('signIn', lang)}</button>}</div>}</div>)}</>}
      </nav>
      <div className="top-actions">
        <button className="icon-btn search-trigger" aria-label={t.search} onClick={() => { setSearchOpen(value => !value); setTimeout(() => document.getElementById('global-search')?.focus(), 30) }}><Search size={18}/></button>
        <div className="language-control">
          <Globe2 size={16}/><select aria-label={t.language} value={lang} onChange={event => setLang(event.target.value as Lang)}><option value="en">EN</option><option value="mn">MN</option></select>
        </div>
        <button className="icon-btn theme-toggle" aria-label={theme === 'dark' ? t.light : t.dark} onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
        <button className="button button-small header-cta" onClick={() => go(profile && signedIn ? 'profile' : 'login')}>{profile && signedIn ? profile.username : w('signIn', lang)}<ArrowRight size={15}/></button>
        <button className="button button-small dashboard-cta" onClick={() => go('dashboard')}>{t.navDashboard}<ArrowRight size={15}/></button>
        <button className="icon-btn menu-toggle" aria-label={t.menuOpen} onClick={() => setMobileMenu(value => !value)}>{mobileMenu ? <X size={20}/> : <Menu size={20}/>}</button>
      </div>
      {searchOpen && <div className="search-panel">
        <div className="search-input-wrap"><Search size={18}/><input id="global-search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder={t.searchPlaceholder} onKeyDown={event => { if (event.key === 'Escape') setSearchOpen(false) }}/><button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label={t.close}><X size={17}/></button></div>
        {!searchQuery && <><p className="search-hint">{t.searchHint}</p><div className="search-suggestions"><span>{w('searchSuggestions',lang)}</span>{(lang === 'en' ? ['Mathematics','Present Simple','Space','Pomodoro'] : ['Математик','Одоо энгийн цаг','Сансар','Помодоро']).map(suggestion => <button key={suggestion} onClick={() => setSearchQuery(suggestion)}>{suggestion}</button>)}</div></>}
        {searchQuery && <div className="search-results">
          <div className="search-filters" aria-label={lang === 'en' ? 'Search categories' : 'Хайлтын ангилал'}>{[['all',lang === 'en' ? 'All' : 'Бүгд'],['subject',t.subjects],['quiz',t.navQuizzes],['study',t.navStudy],['fact',t.navKnowledge],['math',w('navMath',lang)],['english',w('navEnglish',lang)],['discover',w('navDiscover',lang)],['poetry',w('navPoetry',lang)],['notes',w('navNotes',lang)],['tasks',w('navTasks',lang)]].map(([value,label]) => <button className={searchFilter === value ? 'active' : ''} key={value} onClick={() => setSearchFilter(value)}>{label}</button>)}</div>
          <span className="eyebrow">{t.searchResults}</span>
          {searchResults.length ? searchResults.map(result => <button className="search-result" key={`${result.type}-${result.id}`} onClick={result.action}><span><b>{result.title}</b><small>{result.detail}</small></span><ArrowUp size={15}/></button>) : <div className="empty-search">{t.noResults}</div>}
        </div>}
      </div>}
    </header>
  )

  const SubjectCard = ({ subject, compact = false }: { subject: Subject; compact?: boolean }) => {
    const Icon = icons[subjects.indexOf(subject)] || BookOpen
    return <article className={`subject-card ${subject.color} ${compact ? 'compact' : ''}`}>
      <button className="bookmark-btn" aria-label={saved.includes(subject.id) ? t.saved : t.save} onClick={event => { event.stopPropagation(); toggleSaved(subject.id) }}>{saved.includes(subject.id) ? <Bookmark size={17} fill="currentColor"/> : <Bookmark size={17}/>}</button>
      <button className="subject-card-main" onClick={() => openSubject(subject)}>
        <span className="subject-icon">{subject.icon.length > 2 ? <Icon size={21}/> : subject.icon}</span>
        <span className="subject-title">{copy(subject.title, lang)}</span>
        {!compact && <span className="subject-description">{copy(subject.intro, lang)}</span>}
        <span className="subject-bottom"><span>{copy(subject.topics[0], lang)}</span><ArrowUpRightIcon/></span>
      </button>
    </article>
  }
  const factPanel = (className = '') => <article className={`fact-card ${className}`}>
    <div className="fact-top"><span className="tag"><Sparkles size={13}/>{copy(factCategories[currentFact.category], lang)}</span><button className="bookmark-btn" aria-label={saved.includes(idForFact(currentFact)) ? t.saved : t.save} onClick={() => toggleSaved(idForFact(currentFact))}>{saved.includes(idForFact(currentFact)) ? <Bookmark size={17} fill="currentColor"/> : <Bookmark size={17}/>}</button></div>
    <h3>{copy(currentFact.text, lang)}</h3><p>{copy(currentFact.explanation, lang)}</p>
    <div className="fact-footer"><span>{currentFact.source}</span><button className="text-button" onClick={randomFact}>{t.anotherFact}<ArrowRight size={15}/></button></div>
  </article>
  const sectionHeading = (eyebrow: string, title: string, subtitle?: string, action?: { label: string; onClick: () => void }) =>
    <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="text-button heading-action" onClick={action.onClick}>{action.label}<ArrowRight size={16}/></button>}</div>
  const exploreCards = [
    { page: 'math' as Page, icon: GraduationCap, en: 'Mathematics', mn: 'Математик', enDesc: 'Build confidence with clear lessons and practice.', mnDesc: 'Ойлгомжтой хичээл, дасгалаар мэдлэгээ бататга.' },
    { page: 'englishHub' as Page, icon: BookOpen, en: 'English Grammar', mn: 'Англи хэлний дүрэм', enDesc: 'Grammar lessons, vocabulary, and guided exercises.', mnDesc: 'Дүрмийн хичээл, үгийн сан, чиглүүлсэн дасгал.' },
    { page: 'vocabulary' as Page, icon: Type, en: 'Vocabulary', mn: 'Үгийн сан', enDesc: 'Learn, review, and practice useful words.', mnDesc: 'Хэрэгтэй үг сурч, давтаж, дадлага хий.' },
    { page: 'knowledge' as Page, icon: Globe2, en: 'General Knowledge', mn: 'Ерөнхий мэдлэг', enDesc: 'Explore facts, science, culture, and the world.', mnDesc: 'Баримт, шинжлэх ухаан, соёл, дэлхийтэй танилц.' },
    { page: 'focus' as Page, icon: Brain, en: 'Focus Studio', mn: 'Төвлөрөх студи', enDesc: 'Build calm focus with a study timer and planner.', mnDesc: 'Хичээлийн цаг хэмжигч, төлөвлөгөөгөөр төвлөр.' },
    { page: 'typingArena' as Page, icon: Zap, en: 'Typing Arena', mn: 'Шивэлтийн талбар', enDesc: 'Practice accuracy and speed with real tests.', mnDesc: 'Бодит сорилоор хурд, нарийвчлалаа хөгжүүл.' },
    { page: 'poetry' as Page, icon: Sparkles, en: 'Poetry', mn: 'Яруу найраг', enDesc: 'Read original poems and write your own.', mnDesc: 'Эх шүлэг уншиж, өөрийн шүлгээ бич.' },
    { page: 'guitar' as Page, icon: Music2, en: 'Guitar Academy', mn: 'Гитарын академи', enDesc: 'Start from the basics, chords, and rhythm.', mnDesc: 'Үндэс, аккорд, хэмнэлээс эхэл.' },
    { page: 'artStudio' as Page, icon: Palette, en: 'Art Studio', mn: 'Урлагийн студи', enDesc: 'Draw, experiment, save, and revisit sketches.', mnDesc: 'Зурж туршаад, хадгалж, дахин нээ.' },
    { page: 'calculator' as Page, icon: Calculator, en: 'Calculator', mn: 'Тооцоолуур', enDesc: 'Solve everyday and scientific expressions.', mnDesc: 'Энгийн болон шинжлэх ухааны илэрхийлэл бод.' },
    { page: 'clock' as Page, icon: Clock3, en: 'Clock', mn: 'Цаг', enDesc: 'Track local time, timers, and global time zones.', mnDesc: 'Орон нутгийн цаг, тоолол, дэлхийн цагийг хар.' },
    { page: 'playroom' as Page, icon: Zap, en: 'Playroom', mn: 'Тоглоомын өрөө', enDesc: 'Take a thoughtful break with NEXUS games.', mnDesc: 'NEXUS тоглоомоор тайван амар.' },
    { page: 'discover' as Page, icon: Compass, en: 'Discover', mn: 'Нээж судлах', enDesc: 'Follow your curiosity into new subjects.', mnDesc: 'Сонирхлоо дагаж шинэ сэдэв судал.' },
  ]
  const renderHome = () => <main className="page home-page nexus-space-home">
    <section className="hero">
      <div className="hero-copy"><span className="hero-eyebrow"><span className="live-dot"/>{t.heroEyebrow}</span>
        <h1>{t.heroTitle.split(' ').slice(0, -2).join(' ')} <span>{t.heroTitle.split(' ').slice(-2).join(' ')}</span></h1>
        <p>{t.heroText}</p><div className="hero-buttons"><button className="button" onClick={() => go('explore')}>{t.exploreSubjects}<ArrowRight size={17}/></button><button className="button button-ghost" onClick={() => go('quizzes')}><Play size={15} fill="currentColor"/>{t.tryQuiz}</button></div>
        {mascotsEnabled && <MascotPair lang={lang} message={lang === 'en' ? 'Hi, curious learner! Let’s explore something new.' : 'Сайн уу, сониуч суралцагч аа! Шинэ зүйл нээцгээе.'} context="Greetings" accessories={['star','book']}/>}
        <div className="hero-proof"><span><Sparkles size={14}/>{lang === 'en' ? 'Learn in English & Mongolian' : 'Англи, монгол хэлээр суралцаарай'}</span><span className="proof-divider"/><span>{t.freeAlways}</span></div>
      </div>
      <div className="hero-art" aria-label="Illustration of books and a glowing light bulb">
        <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
        <div className="art-glow"/>        <div className="floating-note note-a"><Sparkles size={15}/><span>{lang === 'en' ? '+1 idea' : '+1 санаа'}</span></div><div className="floating-note note-b"><span className="mini-chart">↗</span><span>{lang === 'en' ? 'Keep growing' : 'Өсөж хөгжөөрэй'}</span></div>
        <div className="book book-back"><span/></div><div className="book book-mid"><span/></div><div className="book book-front"><span className="book-spark">✦</span><span className="book-lines"/></div>
        <div className="bulb"><Lightbulb size={66} strokeWidth={1.2}/><span className="bulb-core"/></div>
        <div className="hero-art-label"><span className="label-dot"/>NEXUS · Learn. Explore. Create. Play.</div>
      </div>
      <div className="hero-bottom"><span>01 — 07</span><span className="hero-line"/><span>{t.startLearning}<ArrowDown size={14}/></span></div>
    </section>
    <div className="stats-strip">
      <div><strong>{subjects.length}</strong><span>{t.topics}</span></div><div><strong>{Object.values(quizzes).reduce((sum, bank) => sum + bank.length, 0)}</strong><span>{t.questions}</span></div><div><strong>2</strong><span>{lang === 'en' ? 'languages' : 'хэл'}</span></div><div className="stats-right"><span className="live-dot"/>{t.todayMinutes}: <b>{minutesToday}</b></div>
    </div>
    <section className="explore-nexus-section"><div className="section-heading"><div><span className="eyebrow">{lang === 'en' ? 'EXPLORE NEXUS' : 'NEXUS-ИЙГ НЭЭЖ СУДАЛ'}</span><h2>{lang === 'en' ? 'One small universe. Many ways to grow.' : 'Нэг ертөнц. Өсөж хөгжих олон зам.'}</h2><p>{lang === 'en' ? 'Choose a place to learn, create, or play.' : 'Сурах, бүтээх, тоглох орон зайгаа сонгоорой.'}</p></div></div><div className="explore-nexus-grid">{exploreCards.map(item => { const Icon = item.icon; return <button className="explore-nexus-card" key={item.page} onClick={() => go(item.page)}><span><Icon size={18}/></span><b>{lang === 'en' ? item.en : item.mn}</b><small>{lang === 'en' ? item.enDesc : item.mnDesc}</small><ArrowRight size={15}/></button> })}</div></section>
    <section className="section subjects-section">
      {sectionHeading(t.subjects, t.featured, t.featuredSub, { label: t.viewAll, onClick: () => go('explore') })}
      <div className="subject-grid">{subjects.slice(0, 4).map(subject => <SubjectCard key={subject.id} subject={subject}/>)}</div>
    </section>
    <section className="home-feature-grid">
      <article className="quiz-promo"><div className="promo-orb"><Brain size={25}/></div><span className="eyebrow">{t.dailyQuizLabel}</span><h3>{copy(quizzes.general[0].question, lang)}</h3><p>{t.quizIntro}</p><button className="button button-light" onClick={() => { setQuizTopic('general'); go('quizzes') }}>{t.takeQuiz}<ArrowRight size={16}/></button><div className="promo-decoration">?</div></article>
      {factPanel('home-fact')}
    </section>
    <section className="section recent-section">
      {sectionHeading(t.resources, t.recent, undefined, { label: t.navKnowledge, onClick: () => go('knowledge') })}
      <div className="resource-grid">
        <button className="resource-card" onClick={() => go('focus')}><span className="resource-icon purple"><Brain size={20}/></span><span><small>{w('navFocus',lang)} · 6 {t.minutes}</small><b>{copy(studyMethods[2].title, lang)}</b><em>{copy(studyMethods[2].desc, lang)}</em></span><ArrowUpRightIcon/></button>
        <button className="resource-card" onClick={() => openSubject(subjects[1])}><span className="resource-icon green"><Sparkles size={20}/></span><span><small>{t.navExplore} · 4 {t.minutes}</small><b>{copy(subjects[1].title, lang)}: {copy(subjects[1].topics[0], lang)}</b><em>{copy(subjects[1].intro, lang)}</em></span><ArrowUpRightIcon/></button>
        <button className="resource-card" onClick={() => go('challenge')}><span className="resource-icon orange"><Flame size={20}/></span><span><small>{t.navChallenge} · 3 {t.minutes}</small><b>{t.challengeTitle}</b><em>{t.challengeIntro}</em></span><ArrowUpRightIcon/></button>
      </div>
    </section>
    <section className="why-section">{sectionHeading(t.aboutTitle, t.why, t.whySub)}<div className="why-grid">{t.whyItems.map((item, index) => {const Icon = [Lightbulb, Target, Bookmark][index]; return <article key={item[0]}><span className={`why-icon why-${index}`}><Icon size={20}/></span><h3>{item[0]}</h3><p>{item[1]}</p></article>})}</div></section>
  </main>

  const renderExplore = () => activeSubject ? <main className="page detail-page">
    <button className="back-link" onClick={() => setSubjectId(null)}><ArrowLeft size={16}/>{t.backSubjects}</button>
    <section className={`subject-detail-hero ${activeSubject.color}`}><div><span className="hero-eyebrow"><span className="live-dot"/>{t.lessons}</span><h1>{copy(activeSubject.title, lang)}</h1><p>{copy(activeSubject.intro, lang)}</p><button className="button" onClick={() => { setQuizTopic(activeSubject.id); go('quizzes') }}>{t.startSubjectQuiz}<ArrowRight size={16}/></button></div><div className="detail-emblem">{activeSubject.icon}</div></section>
    <div className="detail-content-grid"><section className="detail-main">
    <article className="lesson-card"><span className="eyebrow">{t.definition}</span><h2>{copy(activeSubject.definition, lang)}</h2><div className="example-box"><span><Lightbulb size={17}/>{t.example}</span><p>{copy(activeSubject.example, lang)}</p></div><div className="visual-box"><span>{t.visual}</span><div>{copy(activeSubject.visual, lang)}</div></div><button className="button button-small lesson-complete-button" disabled={completedLessons.includes(activeSubject.id)} onClick={() => completeLesson(activeSubject.id)}>{completedLessons.includes(activeSubject.id) ? <CheckCircle2 size={15}/> : <Check size={15}/>} {completedLessons.includes(activeSubject.id) ? w('lessonComplete',lang) : w('markLessonComplete',lang)}</button></article>
      <article className="practice-card"><span className="eyebrow">{t.practice}</span><h3>{copy(activeSubject.question, lang)}</h3><button className="button button-small" onClick={() => { setQuizTopic(activeSubject.id); go('quizzes') }}>{t.startSubjectQuiz}<ArrowRight size={15}/></button></article>
    </section><aside className="detail-side"><article className="topic-list"><span className="eyebrow">{t.topicsLabel}</span>{activeSubject.topics.map((topic, index) => <div key={index}><span className="topic-number">0{index + 1}</span><b>{copy(topic, lang)}</b><ChevronRight size={16}/></div>)}</article><button className="save-detail" onClick={() => toggleSaved(activeSubject.id)}><Bookmark size={17} fill={saved.includes(activeSubject.id) ? 'currentColor' : 'none'}/>{saved.includes(activeSubject.id) ? t.saved : t.save}</button></aside></div>
  </main> : <main className="page explore-page">
    <section className="page-intro"><span className="eyebrow">{t.navExplore}</span><h1>{t.featured}</h1><p>{t.featuredSub}</p><div className="intro-stats"><span><BookOpen size={16}/> {subjects.length} {t.subjects}</span><span><Sparkles size={16}/> {t.questions}</span></div></section>
    <div className="all-subject-grid">{subjects.map(subject => <SubjectCard key={subject.id} subject={subject}/>)}</div>
    <section className="browse-note"><span className="note-icon"><Sparkles size={20}/></span><div><h3>{t.slogan}</h3><p>{lang === 'en' ? 'Pick a path, follow a question, and make the learning yours.' : 'Чиглэлээ сонгож, асуултаа дагаад, суралцахаа өөрийн болгоорой.'}</p></div><button className="button button-small" onClick={() => go('quizzes')}>{t.tryQuiz}<ArrowRight size={15}/></button></section>
  </main>

  const renderQuiz = () => {
    if (quizStarted && quizFinished) {
      const score = quizAnswers.filter(item => item.selected === item.correct).length
      const wrong = quizAnswers.map((item, index) => ({ item, question: quizQuestions[index] })).filter(entry => entry.item.selected !== entry.item.correct)
      return <main className="page quiz-page">
        <section className="results-card"><span className="result-spark"><Trophy size={28}/></span><span className="eyebrow">{t.quizFinished}</span><h1>{score >= quizQuestions.length * 0.8 ? (lang === 'en' ? 'Brilliant work.' : 'Гайхалтай байлаа.') : (lang === 'en' ? 'Every answer helps you grow.' : 'Хариулт бүр чамайг хөгжүүлнэ.')}</h1>
          <div className="score-ring" style={{ '--score': `${score / quizQuestions.length * 100}%` } as React.CSSProperties}><span><b>{Math.round(score / quizQuestions.length * 100)}%</b><small>{t.score}</small></span></div>
          <div className="result-stats"><div><CheckCircle2 size={17}/><b>{score}</b><span>{t.correctAnswers}</span></div><div><CircleHelp size={17}/><b>{quizQuestions.length - score}</b><span>{t.wrongAnswers}</span></div><div><Clock3 size={17}/><b>{quizLevel === 'easy' ? '45' : quizLevel === 'hard' ? '20' : quizLevel === 'expert' ? '15' : '30'}s</b><span>{t.seconds}</span></div></div>
          <div className="result-actions"><button className="button" onClick={() => startQuiz()}>{t.playAgain}<RotateCcw size={15}/></button><button className="button button-ghost" onClick={resetQuiz}>{t.backToQuizzes}</button></div>
        </section>
        <section className="wrong-review"><div className="section-heading"><div><span className="eyebrow">{t.reviewWrong}</span><h2>{t.wrongAnswers}</h2></div></div>{wrong.length ? wrong.map(({ item, question }, index) => <article className="review-item" key={index}><h3>{copy(question.question, lang)}</h3><p className="wrong-answer"><X size={15}/>{item.selected >= 0 ? copy(question.options[item.selected], lang) : t.timeUp}</p><p className="right-answer"><Check size={15}/>{copy(question.options[question.answer], lang)}</p><p className="review-explanation">{copy(question.explanation, lang)}</p></article>) : <div className="empty-state"><CheckCircle2 size={28}/><h3>{lang === 'en' ? 'A perfect round!' : 'Бүх хариулт зөв байлаа!'}</h3></div>}</section>
      </main>
    }
    if (quizStarted && currentQuestion) return <main className="page active-quiz-page">
      <button className="back-link" onClick={resetQuiz}><ArrowLeft size={16}/>{t.backToQuizzes}</button>
      <section className="active-quiz-card"><div className="quiz-progress-top"><div><span className="eyebrow">{t.questionOf} {questionIndex + 1} / {quizQuestions.length}</span><h1>{copy(subjects.find(subject => subject.id === quizTopic)?.title || { en: 'General knowledge', mn: 'Ерөнхий мэдлэг' }, lang)}</h1></div><div className={`countdown ${seconds <= 7 ? 'urgent' : ''}`}><Clock3 size={16}/>{seconds}<small>{t.seconds}</small></div></div><div className="progress-track"><span style={{ width: `${(questionIndex + (checked ? 1 : 0)) / quizQuestions.length * 100}%` }}/></div>
        <div className="quiz-question"><span className="question-count">{String(questionIndex + 1).padStart(2, '0')}</span><div>{quizTopic === 'general' && <span className="eyebrow">{copy(currentQuestion.topic, lang)}</span>}<h2>{copy(currentQuestion.question, lang)}</h2></div></div>
        <div className="answer-options">{currentQuestion.options.map((option, index) => {const isCorrect = index === currentQuestion.answer;const isSelected = selected === index;return <button key={index} disabled={checked} aria-pressed={isSelected} className={`answer-option ${checked && isCorrect ? 'answer-correct' : ''} ${checked && isSelected && !isCorrect ? 'answer-wrong' : ''} ${isSelected && !checked ? 'answer-selected' : ''}`} onClick={() => setSelected(index)}><span className="answer-letter" aria-hidden="true">{isSelected && <Check size={14}/>}</span>{copy(option, lang)}{checked && isCorrect && <CheckCircle2 size={18}/>}</button>})}</div>
        {checked && <div className={`answer-feedback ${selected === currentQuestion.answer ? 'feedback-correct' : 'feedback-wrong'}`}>
          <b>{selected === currentQuestion.answer ? t.correct : t.incorrect}</b>
          <p><strong>{lang === 'en' ? 'Correct answer:' : 'Зөв хариулт:'}</strong> {copy(currentQuestion.options[currentQuestion.answer], lang)}</p>
          <p>{copy(currentQuestion.explanation, lang)}</p>
        </div>}
        <div className="quiz-footer"><span><span className="live-dot"/>{t.chooseLevel}: {quizLevel.charAt(0).toUpperCase() + quizLevel.slice(1)}</span>{checked ? <button className="button" onClick={nextQuizQuestion}>{questionIndex === quizQuestions.length - 1 ? t.score : t.nextQuestion}<ArrowRight size={16}/></button> : <button className="button" onClick={submitQuizAnswer}>{t.submitAnswer}<ArrowRight size={16}/></button>}</div>
      </section>
    </main>
    return <main className="page quiz-page"><section className="page-intro"><span className="eyebrow">{t.quizArena}</span><h1>{t.quizArena}<span className="title-dot">.</span></h1><p>{t.quizIntro}</p></section>
      <div className="quiz-setup"><div className="quiz-setup-main"><div className="setup-header"><span className="setup-icon"><Brain size={22}/></span><div><span className="eyebrow">{t.chooseTopic}</span><h2>{lang === 'en' ? 'What would you like to explore?' : 'Юуг судалж үзмээр байна?'}</h2></div></div><div className="quiz-topic-grid">{[...subjects, { ...subjects[0], id: 'general', title: { en: 'General knowledge', mn: 'Ерөнхий мэдлэг' }, icon: '✦', color: 'yellow', intro: { en: 'A mix of curious questions from everywhere.', mn: 'Олон сэдвийн сонирхолтой асуултууд.' } }].map(subject => <button key={subject.id} className={`quiz-topic ${quizTopic === subject.id ? 'selected-topic' : ''}`} onClick={() => setQuizTopic(subject.id)}><span className={`quiz-topic-icon ${subject.color}`}>{subject.icon.length > 2 ? <BookOpen size={17}/> : subject.icon}</span><b>{copy(subject.title, lang)}</b>{quizTopic === subject.id && <CheckCircle2 size={16}/>}</button>)}</div>
        {quizTopic !== 'general' && <div className="level-picker"><span className="eyebrow">{t.chooseLevel}</span><div>{(['easy', 'medium', 'hard', 'expert'] as const).map(level => <button key={level} className={`level-button ${quizLevel === level ? 'level-active' : ''}`} onClick={() => setQuizLevel(level)}><span className={`level-dot ${level}`}/>{level.charAt(0).toUpperCase() + level.slice(1)}<small>{level === 'easy' ? '45s' : level === 'hard' ? '20s' : level === 'expert' ? '15s' : '30s'}</small></button>)}</div></div>}
        {quizTopic === 'general' && <div className="level-picker general-category-picker"><span className="eyebrow">{lang === 'en' ? 'Choose a category' : 'Ангилал сонгох'}</span><select value={generalCategory} onChange={event => setGeneralCategory(event.target.value)} aria-label={lang === 'en' ? 'General knowledge category' : 'Ерөнхий мэдлэгийн ангилал'}><option value="all">{lang === 'en' ? 'All categories' : 'Бүх ангилал'}</option>{generalKnowledgeCategories.map(category => <option key={category.en} value={category.en}>{copy(category, lang)}</option>)}</select></div>}
        <div className="level-picker"><span className="eyebrow">{lang === 'en' ? 'Session size' : 'Асуултын тоо'}</span><div>{(quizTopic === 'general' ? [10, 20, 50, 1000] as const : [10, 20, 50, 200] as const).map(length => <button key={length} className={`level-button ${quizLength === length ? 'level-active' : ''}`} onClick={() => { setQuizLength(length); if (length === 1000) setGeneralCategory('all') }}><span className="level-dot medium"/>{length === 200 || length === 1000 ? (lang === 'en' ? 'Complete bank' : 'Бүх банк') : length}{length !== 200 && length !== 1000 && <small>{lang === 'en' ? 'questions' : 'асуулт'}</small>}</button>)}</div></div>
        {quizTopic === 'general' && <div className="general-quiz-modes"><button className="button button-ghost" onClick={() => startQuiz('general', false, { length: 10 })}><Zap size={15}/>{lang === 'en' ? 'Quick Quiz · 10' : 'Шуурхай сорил · 10'}</button><button className="button button-ghost" onClick={() => startQuiz('general', false, { length: 10, dailySeed: Number(todayKey().replace(/-/g, '')) })}><Flame size={15}/>{lang === 'en' ? 'Daily Quiz · 10' : 'Өдрийн сорил · 10'}</button><button className="button button-ghost" onClick={() => startQuiz('general', false, { length: 20 })}><Trophy size={15}/>{lang === 'en' ? 'Challenge · 20' : 'Сорилт · 20'}</button><button className="button button-ghost" onClick={() => startQuiz('general', false, { length: 50 })}><Sparkles size={15}/>{lang === 'en' ? 'Marathon · 50' : 'Марафон · 50'}</button></div>}
        <div className="quiz-launch-row">{quizTopic !== 'general' && <button className={`button button-ghost ${retryIncorrect ? 'level-active' : ''}`} disabled={incorrectQuizIds.length === 0} onClick={() => setRetryIncorrect(value => !value)}><RotateCcw size={15}/>{lang === 'en' ? 'Retry incorrect' : 'Буруу хариултуудыг дахин өгөх'} ({incorrectQuizIds.length})</button>}<button className="button" onClick={() => startQuiz()}>{t.startQuiz}<ArrowRight size={16}/></button></div>
      </div><aside className="quiz-aside"><div className="aside-glow"><Sparkles size={21}/></div><span className="eyebrow">{t.randomQuiz}</span><h3>{lang === 'en' ? 'Let curiosity choose.' : 'Сониуч зангаараа сонго.'}</h3><p>{lang === 'en' ? 'A fresh mix of questions from across the learning universe.' : 'Суралцах ертөнцийн олон төрлийн асуултын шинэ багц.'}</p><button className="button button-ghost" onClick={() => { setQuizTopic('general'); startQuiz('general', true) }}>{t.randomQuiz}<Zap size={16}/></button><div className="aside-stat"><span>{Object.keys(quizzes).length}</span><small>{t.subjects}</small><span>{Object.values(quizzes).reduce((sum, bank) => sum + bank.length, 0) + generalKnowledgeQuestions.length - (quizzes.general?.length || 0)}</span><small>{t.questions}</small></div></aside></div>
    </main>
  }

  const renderKnowledge = () => <main className="page knowledge-page"><section className="page-intro"><span className="eyebrow">{t.navKnowledge}</span><h1>{t.knowledgeTitle}<span className="title-dot">.</span></h1><p>{t.knowledgeIntro}</p></section>
    <div className="category-pills"><button className={factFilter < 0 ? 'pill-active' : ''} onClick={() => { setFactFilter(-1); setFactIndex(0) }}>{t.allCategories}</button>{factCategories.map((category, index) => <button key={index} className={factFilter === index ? 'pill-active' : ''} onClick={() => { setFactFilter(index); setFactIndex(0) }}>{copy(category, lang)}</button>)}</div>
    <section className="knowledge-feature"><div className="knowledge-illustration"><div className="planet planet-large"/><div className="planet planet-small"/><div className="star-field">✦　 ·　 ✧<br/>　·　 ✦　 ·<br/>✧　 ·　 ✦</div><div className="orbit-label">{copy(factCategories[currentFact.category], lang)}</div></div>
      <article className="knowledge-content"><div className="fact-top"><span className="tag"><Sparkles size={13}/>{copy(factCategories[currentFact.category], lang)}</span><button className="bookmark-btn" onClick={() => toggleSaved(idForFact(currentFact))}>{saved.includes(idForFact(currentFact)) ? <Bookmark size={17} fill="currentColor"/> : <Bookmark size={17}/>}</button></div><span className="eyebrow">{t.factDay} · {t.factIndex} {factIndex + 1} / {filteredFacts.length}</span><h2>{copy(currentFact.text, lang)}</h2><p>{copy(currentFact.explanation, lang)}</p><a className="source-link" href={`https://www.google.com/search?q=${encodeURIComponent(currentFact.source)}`} target="_blank" rel="noreferrer"><Globe2 size={15}/>{t.source}: {currentFact.source}<ArrowUpRightIcon/></a><div className="fact-controls"><button className="icon-btn" aria-label={t.previous} onClick={() => moveFact(-1)}><ChevronLeft size={19}/></button><button className="text-button" onClick={() => setFactIndex(Math.floor(Math.random() * filteredFacts.length))}>{t.random}<Sparkles size={15}/></button><button className="icon-btn" aria-label={t.next} onClick={() => moveFact(1)}><ChevronRight size={19}/></button></div></article></section>
    <section className="section facts-library">{sectionHeading(t.resources, lang === 'en' ? 'More to wonder about' : 'Шинээр гайхшруулах зүйлс', undefined)}<div className="fact-grid">{filteredFacts.map((fact, index) => <button className="fact-mini-card" key={`${fact.source}-${index}`} onClick={() => setFactIndex(index)}><span className="tag">{copy(factCategories[fact.category], lang)}</span><b>{copy(fact.text, lang)}</b><span>{fact.source}<ArrowUpRightIcon/></span></button>)}</div></section>
  </main>

  const renderStudy = () => <main className="page study-page"><section className="page-intro study-intro"><span className="eyebrow">{t.navStudy}</span><h1>{t.studyTitle}<span className="title-dot">.</span></h1><p>{t.studyIntro}</p></section>
    <section className="pomodoro-layout"><article className="timer-card"><div className="timer-orbit"><div className="timer-progress" style={{ '--timer-progress': `${timerSeconds / (timerMode === 'focus' ? 1500 : timerMode === 'break' ? 300 : 900) * 100}%` } as React.CSSProperties}><div><span className="eyebrow">{t.pomodoroTitle}</span><strong>{String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:{String(timerSeconds % 60).padStart(2, '0')}</strong><small>{t[timerMode === 'focus' ? 'focusSession' : timerMode === 'break' ? 'breakSession' : 'longBreak']}</small></div></div></div><div className="timer-modes">{(['focus', 'break', 'long'] as const).map(mode => <button key={mode} className={timerMode === mode ? 'timer-mode-active' : ''} onClick={() => { setTimerRunning(false); setTimerMode(mode); setTimerSeconds(mode === 'focus' ? 1500 : mode === 'break' ? 300 : 900) }}>{t[mode === 'focus' ? 'focusSession' : mode === 'break' ? 'breakSession' : 'longBreak']}</button>)}</div><div className="timer-actions"><button className="button" onClick={() => setTimerRunning(value => !value)}>{timerRunning ? <Pause size={16}/> : <Play size={16} fill="currentColor"/>}{timerRunning ? t.pauseTimer : t.startTimer}</button><button className="icon-btn" aria-label={t.resetTimer} onClick={() => { setTimerRunning(false); setTimerSeconds(timerMode === 'focus' ? 1500 : timerMode === 'break' ? 300 : 900) }}><RotateCcw size={17}/></button></div></article>
      <article className="planner-card"><span className="eyebrow">{t.planner}</span><h2>{t.plannerHint}</h2><div className="add-task"><input value={taskInput} onChange={event => setTaskInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') addTask() }} placeholder={t.taskPlaceholder}/><button className="button button-small" onClick={addTask} aria-label={t.addTask}>+</button></div><div className="task-list">{tasks.length ? tasks.map(task => <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}><button className="check-button" aria-label={task.done ? t.remove : t.open} onClick={() => toggleTask(task.id)}>{task.done && <Check size={13}/>}</button><span>{task.text}</span><button className="task-remove" aria-label={t.removeTask} onClick={() => setTasks(current => current.filter(item => item.id !== task.id))}><X size={15}/></button></div>) : <div className="planner-empty"><Target size={19}/>{t.empty}</div>}</div><div className="planner-progress"><span>{tasks.filter(task => task.done).length} / {tasks.length} {t.completed}</span><div className="progress-track"><span style={{ width: tasks.length ? `${tasks.filter(task => task.done).length / tasks.length * 100}%` : '0%' }}/></div></div></article>
    </section>
    <section className="checklist-panel"><div className="checklist-heading"><span className="checklist-symbol"><CheckCircle2 size={21}/></span><div><span className="eyebrow">{t.checklist}</span><p>{lang === 'en' ? 'A kind nudge for a good study session.' : 'Үр дүнтэй суралцахад туслах жижиг сануулга.'}</p></div></div><div className="checklist-grid">{t.checklistItems.map((item, index) => <button className={`checklist-item ${checks[index] ? 'checked-item' : ''}`} key={item} onClick={() => setChecks(current => current.map((value, i) => i === index ? !value : value))}><span>{checks[index] ? <Check size={14}/> : index + 1}</span>{item}</button>)}</div></section>
    <section className="section method-section">{sectionHeading(t.resources, lang === 'en' ? 'Eight habits to make learning stick' : 'Мэдлэг тогтооход туслах найман дадал', t.studyIntro)}<div className="method-grid">{studyMethods.map((method, index) => <article className="method-card" key={method.id}><div className="method-card-top"><span className={`method-icon ${method.iconColor}`}>{method.icon}</span><span className="method-index">0{index + 1}</span></div><h3>{copy(method.title, lang)}</h3><p>{copy(method.desc, lang)}</p><details><summary>{t.tryIt}<ChevronDown size={15}/></summary><p>{copy(method.detail, lang)}</p><div className="tip-box"><Lightbulb size={15}/><span>{copy(method.tips, lang)}</span></div></details></article>)}</div></section>
  </main>

  const renderChallenge = () => {
    const current = challengeQuestions[challengeIndex]
    const word = lang === 'en' ? { word: 'Resilient', type: 'adjective', meaning: 'Able to recover and keep going after a challenge.', example: 'A resilient learner treats a mistake as a clue for what to practice next.' } : { word: 'Тууштай', type: 'тэмдэг нэр', meaning: 'Бэрхшээлийн дараа сэргэж, үргэлжлүүлэн хичээх чадвартай.', example: 'Тууштай сурагч алдаагаа дараагийн дасгалын чиглэл гэж хардаг.' }
    const rewardButton = (kind: 'fact' | 'word' | 'task') => {
      const claimed = (kind === 'fact' ? challengeFactDays : kind === 'word' ? challengeWordDays : challengeTaskDays).includes(todayKey())
      const label = kind === 'fact' ? 'claimFact' : kind === 'word' ? 'claimWord' : 'completeTinyChallenge'
      return <button className="button button-small button-ghost daily-reward-button" disabled={claimed} onClick={() => claimChallengeActivity(kind)}>{claimed ? <CheckCircle2 size={14}/> : <Sparkles size={14}/>} {claimed ? w('bonusEarned',lang) : w(label,lang)}</button>
    }
    return <main className="page challenge-page"><section className="challenge-hero"><div><span className="hero-eyebrow"><span className="live-dot"/>{t.today} · {challengeDate(new Date(), lang)}</span><h1>{t.challengeTitle}<span className="title-dot">.</span></h1><p>{t.challengeIntro}</p><div className="challenge-points"><Trophy size={16}/><b>{points}</b> {t.points}<span/> <Flame size={16}/><b>{challenges.length}</b> {t.completedChallenges}</div></div><div className="challenge-art"><div className="challenge-sun"/><span>✦<br/>　✧　·<br/>·　✦</span></div></section>
      {challengeDone ? <section className="challenge-complete"><span className="result-spark"><CheckCircle2 size={29}/></span><span className="eyebrow">{t.completed}</span><h2>{t.alreadyDone}</h2><div className="challenge-rewards"><span><Trophy size={17}/>{t.challengePoints}: +{lastChallengeAward}</span><span><CheckCircle2 size={17}/>{lastChallengeCorrect}/5 {t.correctAnswers}</span></div><button className="button button-ghost" onClick={() => go('dashboard')}>{t.navDashboard}<ArrowRight size={15}/></button></section> : challengeStarted ? <section className="challenge-question-card"><div className="quiz-progress-top"><div><span className="eyebrow">{t.question} {challengeIndex + 1} / 5</span><div className="progress-track"><span style={{ width: `${(challengeIndex + (challengeChecked ? 1 : 0)) / 5 * 100}%` }}/></div></div><span className="challenge-question-icon"><Zap size={20}/></span></div><h2>{copy(current.question, lang)}</h2><div className="answer-options">{current.options.map((option, index) => {const isCorrect = index === current.answer;const isSelected = challengeSelected === index;return <button key={index} disabled={challengeChecked} aria-pressed={isSelected} className={`answer-option ${challengeChecked && isCorrect ? 'answer-correct' : ''} ${challengeChecked && isSelected && !isCorrect ? 'answer-wrong' : ''} ${isSelected && !challengeChecked ? 'answer-selected' : ''}`} onClick={() => setChallengeSelected(index)}><span className="answer-letter" aria-hidden="true">{isSelected && <Check size={14}/>}</span>{copy(option, lang)}{challengeChecked && isCorrect && <CheckCircle2 size={18}/>}</button>})}</div>{challengeChecked && <div className={`answer-feedback ${challengeSelected === current.answer ? 'feedback-correct' : 'feedback-wrong'}`}><b>{challengeSelected === current.answer ? t.correct : t.incorrect}</b><p><strong>{lang === 'en' ? 'Correct answer:' : 'Зөв хариулт:'}</strong> {copy(current.options[current.answer], lang)}</p><p>{copy(current.explanation, lang)}</p></div>}<div className="quiz-footer"><span>{t.points}: <b>{challengeCorrect * 10}</b></span><button className="button" onClick={answerChallenge}>{challengeChecked ? (challengeIndex === 4 ? t.markDone : t.nextQuestion) : t.submitAnswer}<ArrowRight size={16}/></button></div></section> : <section className="challenge-start-grid"><article className="daily-steps"><span className="eyebrow">{lang === 'en' ? 'The plan' : 'Өнөөдрийн төлөвлөгөө'}</span><h2>{lang === 'en' ? 'A little learning, a lot of momentum.' : 'Багахан суралц, их эрч хүч хуримтлуул.'}</h2><div><span>01</span><b>5 {t.questions}</b><CheckCircle2 size={17}/></div><div><span>02</span><b>{t.challengeFact}</b><Lightbulb size={17}/></div><div><span>03</span><b>{t.wordOfDay}</b><BookOpen size={17}/></div><div><span>04</span><b>{t.challengeTask}</b><Target size={17}/></div><button className="button" onClick={resetChallenge}>{t.startChallenge}<ArrowRight size={16}/></button></article>
        <div className="challenge-side"><article className="challenge-fact"><span className="eyebrow"><Sparkles size={13}/>{t.challengeFact}</span><b>{copy(facts[(new Date().getDate() - 1) % facts.length].text, lang)}</b><p>{copy(facts[(new Date().getDate() - 1) % facts.length].explanation, lang)}</p>{rewardButton('fact')}</article><article className="word-card"><span className="eyebrow">{t.wordOfDay}</span><h3>{word.word}</h3><span className="word-type">{word.type}</span><p>{word.meaning}</p><em>“{word.example}”</em>{rewardButton('word')}</article><article className="tiny-challenge"><span className="eyebrow">{t.challengeTask}</span><p>{lang === 'en' ? 'Teach someone one idea you learned this week, in your own words.' : 'Энэ долоо хоногт сурсан нэг санаагаа өөрийн үгээр хэн нэгэнд тайлбарла.'}</p><span><Clock3 size={14}/> 5 {t.minutes}</span>{rewardButton('task')}</article></div></section>}
      {challengeDone && <section className="daily-bonus-section"><div><span className="eyebrow">{t.challengeTask}</span><h2>{lang === 'en' ? 'Claim any learning activities you have not completed yet.' : 'Дуусгаагүй суралцах үйл ажиллагаагаа гүйцээгээрэй.'}</h2></div><div>{rewardButton('fact')}{rewardButton('word')}{rewardButton('task')}</div></section>}
    </main>
  }

  const renderDashboard = () => {
    const workspace = readWorkspaceOverview()
    return <main className="page dashboard-page"><section className="page-intro"><span className="eyebrow">{t.navDashboard}</span><h1>{t.dashboardTitle}<span className="title-dot">.</span></h1><p>{t.dashboardIntro}</p></section>
    <div className="demo-banner"><ShieldIcon/>{profile ? <span><b>{w('demoTitle',lang)} · {profile.username}</b> {w('demoShort',lang)}</span> : <span><b>{w('demoTitle',lang)}</b> {w('demoNotice',lang)}</span>}<button className="text-button" onClick={() => go(profile ? 'profile' : 'signup')}>{profile ? w('editProfile',lang) : w('signUp',lang)}<ArrowRight size={14}/></button></div>
    <div className="dashboard-stats"><article><span className="dash-icon blue"><CircleHelp size={18}/></span><small>{t.totalQuizzes}</small><b>{history.length}</b><em>{lang === 'en' ? 'Keep the curiosity going' : 'Сониуч зангаа үргэлжлүүлээрэй'}</em></article><article><span className="dash-icon purple"><Trophy size={18}/></span><small>{t.averageScore}</small><b>{average}%</b><em>{history.length ? (lang === 'en' ? 'Across your quizzes' : 'Бүх сорилын дундаж') : t.empty}</em></article><article><span className="dash-icon green"><CheckCircle2 size={18}/></span><small>{t.accuracy}</small><b>{totalAnswers ? Math.round(rightAnswers / totalAnswers * 100) : 0}%</b><em>{rightAnswers} / {totalAnswers} {t.correctAnswers}</em></article><article><span className="dash-icon orange"><Flame size={18}/></span><small>{t.completedChallenges}</small><b>{challenges.length}</b><em>{points} {t.points}</em></article></div>
    <div className="dashboard-columns"><section className="dashboard-panel history-panel"><div className="panel-title"><div><span className="eyebrow">{t.progress}</span><h2>{t.recentHistory}</h2></div><button className="text-button" onClick={() => go('quizzes')}>{t.tryQuiz}<ArrowRight size={15}/></button></div>{history.length ? <div className="history-list">{history.slice(0, 6).map(record => {const subject = subjects.find(item => item.id === record.topic);return <div className="history-row" key={record.id}><span className={`history-icon ${subject?.color || 'yellow'}`}>{subject?.icon || '✦'}</span><span className="history-name"><b>{subject ? copy(subject.title, lang) : (lang === 'en' ? 'Random quiz' : 'Санамсаргүй сорил')}</b><small>{localizedDate(new Date(record.date), lang)}</small></span><span className="history-result">{record.correct}/{record.total}</span><div className="history-bar"><span style={{ width: `${record.score}%` }}/></div><b className="history-score">{record.score}%</b></div>})}</div> : <div className="empty-state"><CircleHelp size={25}/><h3>{t.noHistory}</h3><button className="button button-small" onClick={() => go('quizzes')}>{t.startFirst}<ArrowRight size={15}/></button></div>}</section>
      <aside className="dashboard-panel goal-panel"><div className="panel-title"><div><span className="eyebrow">{t.goal}</span><h2>{t.goalLabel}</h2></div><Target size={20}/></div><div className="goal-amount"><strong>{minutesElapsed}</strong><span> / {goal} {t.minutes}</span></div><div className="progress-track"><span style={{ width: `${Math.min(100, minutesElapsed / Math.max(1, goal) * 100)}%` }}/></div><p>{lang === 'en' ? 'Small moments of focus add up.' : 'Төвлөрсөн жижиг мөчүүд нийлж ахиц болдог.'}</p><label className="goal-input-label">{t.goal} <span>{weeklyGoal} {t.minutes}</span></label><div className="goal-input"><input aria-label={t.goal} type="range" min="30" max="600" step="30" value={weeklyGoal} onChange={event => setWeeklyGoal(Number(event.target.value))}/><button className="text-button" onClick={() => { setGoal(weeklyGoal); showToast(t.goalUpdated) }}>{t.saveGoal}</button></div><div className="goal-foot"><span><span className="live-dot"/>{t.privacy}</span></div></aside></div>
    <section className="dashboard-panel saved-panel"><div className="panel-title"><div><span className="eyebrow">{t.savedMaterials}</span><h2>{t.savedMaterials}</h2></div><Bookmark size={20}/></div>{savedEntries.length ? <div className="saved-grid">{savedEntries.map(item => <article className="saved-entry" key={item.id}><span className="saved-type">{item.type}</span><button className="saved-open" onClick={item.action}><b>{item.title}</b><ArrowUpRightIcon/></button><button className="remove-saved" onClick={() => toggleSaved(item.id)}>{t.remove}</button></article>)}</div> : <div className="saved-empty"><Bookmark size={20}/><span>{t.noSaved}</span><button className="text-button" onClick={() => go('explore')}>{t.navExplore}<ArrowRight size={15}/></button></div>}</section>
    <section className="dashboard-tools-panel"><div className="panel-title"><div><span className="eyebrow">{w('quickActions',lang)}</span><h2>{lang === 'en' ? 'Your learning workspace' : 'Суралцах ажлын орчин'}</h2></div><button className="text-button" onClick={() => go('achievements')}>{w('navAchievements',lang)}<ArrowRight size={15}/></button></div><div className="dashboard-tool-stats"><article><BookOpen size={19}/><b>{workspace.noteCount}</b><span>{w('navNotes',lang)}</span></article><article><CheckCircle2 size={19}/><b>{workspace.taskCount}</b><span>{w('navTasks',lang)}</span></article><article><Clock3 size={19}/><b>{workspace.focusMinutes}</b><span>{w('focusMinutes',lang)}</span></article><article><BookOpen size={19}/><b>{workspace.learnedWords}</b><span>{w('learnedWords',lang)}</span></article></div><div className="dashboard-tool-links"><button onClick={() => go('math')}><GraduationCap size={17}/>{w('navMath',lang)}<ArrowRight size={14}/></button><button onClick={() => go('englishHub')}><BookOpen size={17}/>{w('navEnglish',lang)}<ArrowRight size={14}/></button><button onClick={() => go('focus')}><Brain size={17}/>{w('navFocus',lang)}<ArrowRight size={14}/></button><button onClick={() => go('notes')}><Bookmark size={17}/>{w('navNotes',lang)}<ArrowRight size={14}/></button><button onClick={() => go('tasks')}><CheckCircle2 size={17}/>{w('navTasks',lang)}<ArrowRight size={14}/></button><button onClick={() => go('planner')}><Clock3 size={17}/>{w('navPlanner',lang)}<ArrowRight size={14}/></button></div></section>
  </main>
  }

  const renderAbout = () => <main className="page about-page"><section className="about-hero"><div><span className="eyebrow">{t.navAbout}</span><h1>{t.aboutTitle}</h1><p>{t.aboutText}</p><button className="button" onClick={() => go('explore')}>{t.startLearning}<ArrowRight size={16}/></button></div><div className="about-emblem"><div className="about-orbit"/><span>✦</span><div className="about-emblem-inner"><GraduationCap size={45}/></div></div></section>
    <section className="about-values">{t.aboutValues.map((value, index) => {const Icon = [Sparkles, BookOpen, ShieldIcon][index];return <article key={value[0]}><span className={`why-icon why-${index}`}><Icon size={21}/></span><span className="eyebrow">0{index + 1} / {lang === 'en' ? 'OUR VALUES' : 'БИДНИЙ ҮНЭТ ЗҮЙЛ'}</span><h2>{value[0]}</h2><p>{value[1]}</p></article>})}</section>
    <section className="privacy-banner"><span><Bookmark size={19}/></span><div><h3>{lang === 'en' ? 'Your learning belongs to you.' : 'Суралцах туршлага чинь чинийх.'}</h3><p>{t.privacy}</p></div><button className="button button-ghost" onClick={() => go('dashboard')}>{t.navDashboard}<ArrowRight size={15}/></button></section>
  </main>

  const renderPage = () => {
    if (page === 'chemistry') return <ChemistryLab lang={lang}/>
    if (['guitar', 'artStudio', 'calculator', 'clock'].includes(page)) return <NexusNewFeatures page={page as NewFeaturePage} lang={lang} onToast={showToast} mascotsEnabled={mascotsEnabled}/>
    const workspacePages: WorkspacePage[] = ['math','englishHub','vocabulary','notes','tasks','focus','planner','achievements','settings','profile','login','signup','forgot','typingArena','discover','poetry','discipline','playroom']
    if (workspacePages.includes(page as WorkspacePage)) return <Workspace
      page={page as WorkspacePage} lang={lang} theme={theme} onTheme={setTheme} onLang={setLang}
      profile={profile} signedIn={signedIn} onProfileChange={setProfile} onSignedIn={setSignedIn}
      onNavigate={go} onToast={showToast} onAwardXP={amount => setPoints(current => current + amount)}
      onActivity={markActivity}
      onMascotsEnabled={setMascotsEnabled}
      summary={{ quizzes: history, challenges: challenges.length, points, activityDates, lessons: lessonsCompleted, saved: saved.length, weeklyMinutes: minutesElapsed }}
      initialSearch={workspaceSearchQuery} searchRevision={workspaceSearchRevision}
    />
    if (page === 'home') return renderHome()
    if (page === 'explore') return renderExplore()
    if (page === 'quizzes') return renderQuiz()
    if (page === 'knowledge') return renderKnowledge()
    if (page === 'study') return renderStudy()
    if (page === 'challenge') return renderChallenge()
    if (page === 'dashboard') return renderDashboard()
    return renderAbout()
  }

  const pageLabel = subjectId ? copy(getSubject(subjectId).title, lang) : (navItems.find(item => item.id === page)?.label || t.navAbout)
  return <div className={`app-shell theme-${theme}`}>
    {topBar}
    {page !== 'home' && <nav className="page-breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'Хуудасны зам'}><button onClick={() => go('home')}>{t.navHome}</button><ChevronRight size={14}/>{subjectId && <><button onClick={() => { setSubjectId(null);window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{t.navExplore}</button><ChevronRight size={14}/></>}<span aria-current="page">{pageLabel}</span></nav>}
    {renderPage()}
    <HomeVisualEffects homeEnabled={page === 'home'}/>
    <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#" onClick={event => { event.preventDefault(); go('home') }} aria-label="NEXUS home"><img className="brand-logo brand-logo-footer" src="/nexus-logo.jpeg" alt="NEXUS" /></a><p>{t.footerTagline}</p><small>{t.footerNote}</small></div><div className="footer-links"><div><b>{t.explore}</b><button onClick={() => go('explore')}>{t.navExplore}</button><button onClick={() => go('quizzes')}>{t.navQuizzes}</button><button onClick={() => go('knowledge')}>{t.navKnowledge}</button><button onClick={() => go('math')}>{w('navMath',lang)}</button><button onClick={() => go('englishHub')}>{w('navEnglish',lang)}</button></div><div><b>{t.resources}</b><button onClick={() => go('focus')}>{w('navFocus',lang)}</button><button onClick={() => go('challenge')}>{t.navChallenge}</button><button onClick={() => go('planner')}>{w('navPlanner',lang)}</button></div><div><b>{t.quickLinks}</b><button onClick={() => go('notes')}>{w('navNotes',lang)}</button><button onClick={() => go('tasks')}>{w('navTasks',lang)}</button><button onClick={() => go('dashboard')}>{t.navDashboard}</button><button onClick={() => go('achievements')}>{w('navAchievements',lang)}</button><button onClick={() => go('settings')}>{w('navSettings',lang)}</button><button onClick={() => go('about')}>{t.navAbout}</button></div><div className="footer-motto-column"><span className="footer-motto">{t.slogan}</span><button onClick={() => go(profile ? 'profile' : 'login')}>{profile ? w('account',lang) : w('signIn',lang)}</button></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} NEXUS · {lang === 'en' ? 'Made for curious minds.' : 'Сониуч хүмүүст зориулав.'}</span><span><span className="live-dot"/>{t.privacy}</span></div></footer>
    <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t.backTop}><ArrowUp size={17}/></button>
    <div className={`toast ${toast ? 'toast-visible' : ''}`} role="status" aria-live="polite"><CheckCircle2 size={17}/>{toast}</div>
  </div>
}

function ArrowUpRightIcon() { return <ArrowUp className="arrow-diagonal" size={16}/> }
function ShieldIcon() { return <CheckCircle2 size={21}/> }

export default App
