import { useCallback, useEffect, useMemo, useState } from 'react'
import { Atom, Beaker, Check, ChevronLeft, ChevronRight, RotateCcw, Sparkles, Timer, Trophy, Zap } from 'lucide-react'
import type { Lang } from './data'
import './chemistry.css'

type Flashcard = { category: string; front: string; back: string; detail: string }
type Question = { question: string; options: string[]; answer: number; fact: string }

const flashcards: Flashcard[] = [
  { category: 'Atoms', front: 'What are the three main subatomic particles?', back: 'Protons, neutrons, and electrons.', detail: 'Protons have a positive charge, electrons a negative charge, and neutrons no charge.' },
  { category: 'Atoms', front: 'What does an element’s atomic number tell you?', back: 'The number of protons in its nucleus.', detail: 'The proton count identifies the element. In a neutral atom, it also equals the number of electrons.' },
  { category: 'Atoms', front: 'What is an isotope?', back: 'Atoms of the same element with different numbers of neutrons.', detail: 'Isotopes share a proton count but have different mass numbers.' },
  { category: 'Atoms', front: 'Where are electrons most likely to be found?', back: 'In electron clouds, in energy levels around the nucleus.', detail: 'Electrons occupy regions of probability rather than fixed circular paths.' },
  { category: 'Bonds', front: 'What happens in an ionic bond?', back: 'Electrons transfer from one atom to another.', detail: 'The oppositely charged ions attract. Sodium chloride (NaCl) is a familiar example.' },
  { category: 'Bonds', front: 'What happens in a covalent bond?', back: 'Atoms share one or more pairs of electrons.', detail: 'Water (H₂O) and oxygen gas (O₂) contain covalent bonds.' },
  { category: 'Bonds', front: 'What is a molecule?', back: 'Two or more atoms joined by chemical bonds.', detail: 'A molecule can contain atoms of one element, like O₂, or different elements, like CO₂.' },
  { category: 'Reactions', front: 'What does a catalyst do?', back: 'Speeds up a reaction without being used up.', detail: 'A catalyst provides a pathway with lower activation energy.' },
  { category: 'Reactions', front: 'What does conservation of mass mean in a reaction?', back: 'Atoms are rearranged; none are created or destroyed.', detail: 'The total mass of reactants equals the total mass of products in a closed system.' },
  { category: 'Reactions', front: 'What is the pH of a neutral solution at room temperature?', back: 'About 7.', detail: 'Below 7 is acidic; above 7 is basic (alkaline).' },
  { category: 'Reactions', front: 'What is an exothermic reaction?', back: 'A reaction that releases energy to its surroundings.', detail: 'The surroundings warm up; combustion is a common example.' },
  { category: 'Reactions', front: 'What is the chemical formula for water?', back: 'H₂O.', detail: 'Each water molecule has two hydrogen atoms bonded to one oxygen atom.' },
]

const questions: Question[] = [
  { question: 'Which element has the symbol O?', options: ['Gold', 'Oxygen', 'Osmium', 'Iron'], answer: 1, fact: 'Oxygen makes up about 21% of Earth’s atmosphere.' },
  { question: 'What is the chemical symbol for sodium?', options: ['S', 'So', 'Na', 'N'], answer: 2, fact: 'Na comes from the Latin name natrium.' },
  { question: 'Which particle has a negative charge?', options: ['Proton', 'Neutron', 'Electron', 'Nucleus'], answer: 2, fact: 'Electrons carry a negative charge and occupy regions around the nucleus.' },
  { question: 'What is the pH of a neutral solution?', options: ['0', '7', '10', '14'], answer: 1, fact: 'Pure water is close to pH 7 at room temperature.' },
  { question: 'Which gas do plants take in during photosynthesis?', options: ['Oxygen', 'Helium', 'Carbon dioxide', 'Nitrogen'], answer: 2, fact: 'Plants use carbon dioxide and water to make sugars and release oxygen.' },
  { question: 'What is the symbol for iron?', options: ['Ir', 'I', 'Fe', 'In'], answer: 2, fact: 'Fe comes from ferrum, the Latin word for iron.' },
  { question: 'How many hydrogen atoms are in one water molecule?', options: ['One', 'Two', 'Three', 'Four'], answer: 1, fact: 'The ₂ in H₂O means two hydrogen atoms for every oxygen atom.' },
  { question: 'Which bond involves sharing electrons?', options: ['Ionic', 'Covalent', 'Magnetic', 'Metallic only'], answer: 1, fact: 'Covalent bonds form when atoms share pairs of electrons.' },
  { question: 'What is the center of an atom called?', options: ['Electron cloud', 'Isotope', 'Nucleus', 'Molecule'], answer: 2, fact: 'The nucleus contains protons and neutrons.' },
  { question: 'Which state of matter has a fixed volume but no fixed shape?', options: ['Solid', 'Liquid', 'Gas', 'Plasma'], answer: 1, fact: 'A liquid flows to fit its container but keeps nearly the same volume.' },
]

const bestScoreKey = 'edu-hub-chemistry-best'
const readBestScore = () => {
  try { return Math.max(0, Number(localStorage.getItem(bestScoreKey)) || 0) } catch { return 0 }
}
const shuffledQuestions = () => [...questions].sort(() => Math.random() - 0.5)

export default function ChemistryLab({ lang }: { lang: Lang }) {
  const mn = lang === 'mn'
  const [mode, setMode] = useState<'cards' | 'game'>('cards')
  const [category, setCategory] = useState('All')
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [deck, setDeck] = useState(flashcards)
  const [round, setRound] = useState(shuffledQuestions)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [seconds, setSeconds] = useState(60)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameFinished, setGameFinished] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const [best, setBest] = useState(readBestScore)

  const categories = ['All', 'Atoms', 'Bonds', 'Reactions']
  const visibleCards = useMemo(() => category === 'All' ? deck : deck.filter(card => card.category === category), [category, deck])
  const card = visibleCards[cardIndex]
  const currentQuestion = round[questionIndex]
  const isCorrect = selected === currentQuestion?.answer

  const finishGame = useCallback(() => {
    setGameFinished(true)
    const achievedBest = score > best
    setNewBest(achievedBest)
    if (achievedBest) {
      setBest(score)
      try { localStorage.setItem(bestScoreKey, String(score)) } catch { /* The round remains playable without saved progress. */ }
    }
  }, [best, score])

  useEffect(() => {
    if (!gameStarted || gameFinished || seconds <= 0) return
    const timer = window.setTimeout(() => setSeconds(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [gameStarted, gameFinished, seconds])

  useEffect(() => {
    if (gameStarted && seconds === 0 && !gameFinished) finishGame()
  }, [gameStarted, gameFinished, seconds, finishGame])

  const changeCategory = (next: string) => {
    setCategory(next)
    setCardIndex(0)
    setFlipped(false)
  }
  const changeCard = (direction: number) => {
    setCardIndex(index => (index + direction + visibleCards.length) % visibleCards.length)
    setFlipped(false)
  }
  const shuffleCards = () => {
    setDeck(current => [...current].sort(() => Math.random() - 0.5))
    setCardIndex(0)
    setFlipped(false)
  }
  const startGame = () => {
    setRound(shuffledQuestions())
    setQuestionIndex(0)
    setSelected(null)
    setScore(0)
    setStreak(0)
    setSeconds(60)
    setGameFinished(false)
    setNewBest(false)
    setGameStarted(true)
  }
  const chooseAnswer = (answer: number) => {
    if (selected !== null || gameFinished) return
    setSelected(answer)
    if (answer === currentQuestion.answer) {
      setScore(value => value + 100 + streak * 20)
      setStreak(value => value + 1)
    } else {
      setStreak(0)
    }
  }
  const nextQuestion = () => {
    if (questionIndex + 1 >= round.length) {
      finishGame()
      return
    }
    setQuestionIndex(value => value + 1)
    setSelected(null)
  }

  return <main className="page chemistry-page">
    <section className="chemistry-hero">
      <div className="chemistry-orbit orbit-one"/><div className="chemistry-orbit orbit-two"/>
      <div className="chemistry-hero-copy">
        <span className="chemistry-kicker"><span className="chemistry-live-dot"/>{mn ? 'СОНИУЧ ЗАНГ · ТУРШИЛТ · НЭЭЛТ' : 'CURIOSITY · EXPERIMENTS · DISCOVERY'}</span>
        <h1>{mn ? <>Химийн <span>лаборатори</span></> : <>Chemistry <span>Lab</span></>}</h1>
        <p>{mn ? 'Флаш картаар химиэ давтаж, элементийн сорилд мэдлэгээ шалгаарай.' : 'Explore the tiny building blocks of everything. Review your chemistry, then see how fast you can think.'}</p>
        <div className="chemistry-hero-tags"><span><Atom size={14}/>{mn ? 'Атом ба холбоо' : 'Atoms & bonds'}</span><span><Beaker size={14}/>{mn ? 'Урвал ба бодис' : 'Reactions & matter'}</span></div>
      </div>
      <div className="chemistry-atom-art" aria-hidden="true"><div className="atom-core">C</div><div className="atom-ring atom-ring-a"><i/></div><div className="atom-ring atom-ring-b"><i/></div><span className="atom-spark spark-a">✦</span><span className="atom-spark spark-b">·</span><span className="atom-spark spark-c">✧</span></div>
      <div className="chemistry-hero-note"><Sparkles size={14}/>{mn ? 'Өдөр бүр нэг шинэ санаа' : 'One new idea at a time'}</div>
    </section>

    <div className="chemistry-workbench">
      <aside className="chemistry-side">
        <span className="chemistry-label">{mn ? 'СУРАЛЦАХ АРГАА СОНГО' : 'CHOOSE YOUR WORKBENCH'}</span>
        <button className={`chemistry-mode ${mode === 'cards' ? 'active' : ''}`} onClick={() => setMode('cards')}><span className="chemistry-mode-icon card-icon"><Beaker size={18}/></span><span><b>{mn ? 'Флаш карт' : 'Flashcards'}</b><small>{mn ? 'Гол ойлголтуудыг давтах' : 'Review the key concepts'}</small></span><ChevronRight size={16}/></button>
        <button className={`chemistry-mode ${mode === 'game' ? 'active' : ''}`} onClick={() => setMode('game')}><span className="chemistry-mode-icon game-icon"><Zap size={18}/></span><span><b>{mn ? 'Элементийн сорил' : 'Element sprint'}</b><small>{mn ? '60 секунд · оноо цуглуул' : '60 seconds · chase a high score'}</small></span><ChevronRight size={16}/></button>
        <div className="chemistry-side-card"><span className="chemistry-side-illustration">H<sub>2</sub>O</span><b>{mn ? 'Жижиг алхмаар сур.' : 'Learn by doing.'}</b><p>{mn ? 'Карт эргүүлж, сорил хийж ахицаа хар.' : 'Flip a card, test yourself, and build your confidence.'}</p><div className="chemistry-side-progress"><span style={{ width: mode === 'cards' ? `${((cardIndex + 1) / Math.max(1, visibleCards.length)) * 100}%` : `${Math.max(0, 100 - seconds / 60 * 100)}%` }}/></div><small>{mode === 'cards' ? `${cardIndex + 1} ${mn ? '/' : 'of'} ${visibleCards.length} ${mn ? 'карт' : 'cards'}` : `${score} ${mn ? 'оноо' : 'points'}`}</small></div>
        <div className="chemistry-side-foot"><span>✦</span>{mn ? 'Асуулт асуух нь шинжлэх ухааны эхлэл.' : 'Every great discovery starts with a question.'}</div>
      </aside>

      <section className="chemistry-main-panel">
        {mode === 'cards' ? <>
          <div className="chemistry-panel-heading"><div><span className="chemistry-label">{mn ? 'САНАХ ОЙН ДАДЛАГА' : 'ACTIVE RECALL'}</span><h2>{mn ? 'Химийн флаш карт' : 'Chemistry flashcards'}</h2><p>{mn ? 'Хариултыг бодоод картаа эргүүлээрэй.' : 'Think of the answer, then flip the card to check.'}</p></div><button className="chemistry-shuffle" onClick={shuffleCards}><RotateCcw size={14}/>{mn ? 'Холих' : 'Shuffle'}</button></div>
          <div className="chemistry-category-tabs" role="group" aria-label={mn ? 'Картын ангилал' : 'Flashcard categories'}>{categories.map((item, index) => <button key={item} className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => changeCategory(item)}>{mn ? ['Бүгд', 'Атом', 'Холбоо', 'Урвал'][index] : item}</button>)}</div>
          <div className={`chemistry-flashcard ${flipped ? 'is-flipped' : ''}`}>
            <button className="chemistry-card-face" onClick={() => setFlipped(value => !value)} aria-label={flipped ? (mn ? 'Картын асуултыг харуулах' : 'Show question') : (mn ? 'Хариултыг харахын тулд карт эргүүлэх' : 'Flip card to reveal answer')}>
              <span className="chemistry-card-top"><span className="chemistry-card-category">{card.category}</span><span>{String(cardIndex + 1).padStart(2, '0')} <i>/</i> {String(visibleCards.length).padStart(2, '0')}</span></span>
              <span className="chemistry-card-content">{flipped ? <><b>{card.back}</b><small>{card.detail}</small></> : <><small>{mn ? 'БОДООД ҮЗЭЭРЭЙ' : 'PAUSE & RECALL'}</small><b>{card.front}</b></>}</span>
              <span className="chemistry-flip-hint"><RotateCcw size={14}/>{flipped ? (mn ? 'Асуулт' : 'See question') : (mn ? 'Эргүүлж хариуг харах' : 'Click to reveal answer')}</span>
            </button>
          </div>
          <div className="chemistry-card-controls"><button onClick={() => changeCard(-1)}><ChevronLeft size={17}/>{mn ? 'Өмнөх' : 'Previous'}</button><div className="chemistry-card-dots">{visibleCards.map((_, index) => <button key={index} aria-label={`${mn ? 'Карт' : 'Card'} ${index + 1}`} aria-current={index === cardIndex ? 'step' : undefined} onClick={() => { setCardIndex(index);setFlipped(false) }}/>)}</div><button className="chemistry-next" onClick={() => changeCard(1)}>{mn ? 'Дараах' : 'Next'}<ChevronRight size={17}/></button></div>
        </> : <>
          <div className="chemistry-panel-heading"><div><span className="chemistry-label">{mn ? '60 СЕКУНДЫН СОРИЛ' : '60-SECOND CHALLENGE'}</span><h2>{mn ? 'Элементийн спринт' : 'Element sprint'}</h2><p>{mn ? 'Цаг дуусахаас өмнө аль болох олон зөв хариул.' : 'Answer as many chemistry questions as you can before time runs out.'}</p></div><button className="chemistry-shuffle" onClick={startGame}><RotateCcw size={14}/>{mn ? 'Дахин эхлүүлэх' : 'Restart'}</button></div>
          <div className="chemistry-game-stats"><div><Timer size={15}/><span>{mn ? 'Хугацаа' : 'TIME'}</span><b className={seconds <= 10 ? 'time-warning' : ''}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></div><div><Trophy size={15}/><span>{mn ? 'ОНОО' : 'SCORE'}</span><b>{score}</b></div><div><Sparkles size={15}/><span>{mn ? 'ДАРААЛАЛ' : 'STREAK'}</span><b>{streak} <small>×</small></b></div><div><Atom size={15}/><span>{mn ? 'ХАМГИЙН САЙН' : 'BEST'}</span><b>{best}</b></div></div>
          <div className="chemistry-game-progress"><span style={{ width: `${gameFinished ? 100 : Math.min(100, (questionIndex / round.length) * 100)}%` }}/></div>
          {gameFinished ? <div className="chemistry-game-finish"><span className="chemistry-finish-icon">{newBest ? '✦' : '⚗'}</span><span className="chemistry-label">{mn ? 'СОРИЛ ДУУСЛАА' : 'SPRINT COMPLETE'}</span><h3>{newBest ? (mn ? 'Шинэ дээд оноо!' : 'New personal best!') : (mn ? 'Сайн оролдлого!' : 'Nice work!')}</h3><p>{mn ? 'Дараагийн оролдлогоор оноогоо ахиулаарай.' : 'Ready for another round? Build a streak and beat your best.'}</p><div><button className="chemistry-start-button" onClick={startGame}><Zap size={16}/>{mn ? 'Дахин тоглох' : 'Play again'}</button><button className="chemistry-quiet-button" onClick={() => setMode('cards')}>{mn ? 'Карт үзэх' : 'Study flashcards'}</button></div></div>
            : !gameStarted ? <div className="chemistry-game-intro"><span className="chemistry-game-emoji">⚛</span><span className="chemistry-label">{mn ? 'БЭЛЭН ҮҮ?' : 'READY, CHEMIST?'}</span><h3>{mn ? 'Мэдлэгээ хурдан шалга.' : 'Think fast. Trust your chemistry.'}</h3><p>{mn ? 'Зөв хариулт бүр 100 оноо. Зөв дараалал бүр нэмэлт оноо өгнө.' : 'Every correct answer earns 100 points. Keep a streak going for a bonus!'}</p><button className="chemistry-start-button" onClick={startGame}><Zap size={16}/>{mn ? 'Сорил эхлүүлэх' : 'Start sprint'}</button></div>
            : currentQuestion && <div className="chemistry-question-area"><span className="chemistry-question-count">{mn ? 'АСУУЛТ' : 'QUESTION'} {questionIndex + 1}<i>/</i>{round.length}</span><h3>{currentQuestion.question}</h3><div className="chemistry-answer-grid">{currentQuestion.options.map((option, index) => <button key={option} disabled={selected !== null} onClick={() => chooseAnswer(index)} className={selected !== null && index === currentQuestion.answer ? 'correct' : selected === index ? 'incorrect' : ''}><span>{String.fromCharCode(65 + index)}</span>{option}{selected !== null && index === currentQuestion.answer && <Check size={17}/>}</button>)}</div>{selected !== null && <div className={`chemistry-feedback ${isCorrect ? 'correct' : 'incorrect'}`}><b>{isCorrect ? (mn ? 'Яг зөв!' : 'That’s right!') : (mn ? 'Зөв хариулт харагдаж байна.' : 'Not quite — the answer is highlighted.')}</b><span>{currentQuestion.fact}</span><button onClick={nextQuestion}>{questionIndex + 1 === round.length ? (mn ? 'Дуусгах' : 'Finish round') : (mn ? 'Дараах асуулт' : 'Next question')}<ChevronRight size={15}/></button></div>}</div>}
        </>}
        <div className="chemistry-panel-footer"><span><span className="chemistry-live-dot"/>{mn ? 'Таны ахиц энэ төхөөрөмжид хадгалагдана' : 'Progress stays saved on this device'}</span><span>{mn ? 'Дунд ангийн хими' : 'Chemistry · student edition'}</span></div>
      </section>
    </div>
  </main>
}
