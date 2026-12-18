import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { applyCheckersMove, chooseCheckersAiMove, createCheckersGame, legalCheckersMoves, type CheckersGame, type CheckerColor } from './checkers'
import type { Lang } from './data'

type Props = {
  lang: Lang
  onRecord: (outcome: string, moves: number) => void
}

const nameFor = (color: CheckerColor, lang: Lang) => color === 'red'
  ? lang === 'en' ? 'Cyan' : 'Цэнхэр'
  : lang === 'en' ? 'Violet' : 'Нил ягаан'

export default function CheckersPanel({ lang, onRecord }: Props) {
  const [game, setGame] = useState<CheckersGame>(createCheckersGame)
  const [past, setPast] = useState<CheckersGame[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [aiEnabled, setAiEnabled] = useState(false)
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [names, setNames] = useState({ red: 'Player 1', dark: 'Player 2' })
  const recorded = useRef(false)
  const legalMoves = legalCheckersMoves(game)
  const destinations = selected === null ? [] : legalMoves.filter(move => move.from === selected)

  const makeMove = (from: number, to: number) => {
    const move = legalMoves.find(candidate => candidate.from === from && candidate.to === to)
    if (!move) return
    setPast(current => [...current, game])
    setGame(applyCheckersMove(game, move))
    setSelected(null)
  }

  useEffect(() => {
    if (!aiEnabled || game.turn !== 'dark' || game.outcome) return
    const timeout = window.setTimeout(() => {
      const move = chooseCheckersAiMove(game, difficulty)
      if (move) makeMove(move.from, move.to)
    }, 420)
    return () => window.clearTimeout(timeout)
  }, [aiEnabled, game, difficulty])

  useEffect(() => {
    if (!game.outcome || recorded.current) return
    recorded.current = true
    onRecord(game.outcome === 'red' ? 'Cyan wins' : 'Violet wins', game.history.length)
  }, [game.outcome, game.history.length, onRecord])

  const selectSquare = (index: number) => {
    if (game.outcome || aiEnabled && game.turn === 'dark') return
    if (selected !== null && destinations.some(move => move.to === index)) {
      makeMove(selected, index)
      return
    }
    if (game.board[index]?.color === game.turn && legalMoves.some(move => move.from === index)) setSelected(index)
    else setSelected(null)
  }

  const restart = () => {
    recorded.current = false
    setGame(createCheckersGame())
    setPast([])
    setSelected(null)
  }

  const undo = () => {
    if (!past.length) return
    const stepCount = aiEnabled && game.turn === 'red' ? Math.min(2, past.length) : 1
    const nextIndex = past.length - stepCount
    setGame(past[nextIndex])
    setPast(current => current.slice(0, nextIndex))
    setSelected(null)
    recorded.current = false
  }

  return <section className="checkers-layout">
    <div className="checkers-main">
      <header className="checkers-toolbar">
        <div><span className="eyebrow">{lang === 'en' ? 'SHORT-KING CHECKERS · LOCAL' : 'БОГИНО АЛХАМТ ХАШЛАГА · ДОТООД'}</span><h2>{lang === 'en' ? 'Daam · 8 × 8' : 'Даам · 8 × 8'}</h2></div>
        <label className="checkers-ai-toggle"><input type="checkbox" checked={aiEnabled} onChange={event => { setAiEnabled(event.target.checked);restart() }}/>{lang === 'en' ? 'Play against AI' : 'Хиймэл оюунтай тоглох'}</label>
      </header>
      <div className="checkers-settings">
        <label>{lang === 'en' ? 'Cyan player' : 'Цэнхэр тоглогч'}<input value={names.red} maxLength={18} onChange={event => setNames(current => ({ ...current, red: event.target.value }))}/></label>
        {aiEnabled ? <label>{lang === 'en' ? 'AI difficulty' : 'Хиймэл оюуны түвшин'}<select value={difficulty} onChange={event => setDifficulty(event.target.value as typeof difficulty)}><option value="easy">{lang === 'en' ? 'Easy' : 'Хялбар'}</option><option value="medium">{lang === 'en' ? 'Medium' : 'Дунд'}</option><option value="hard">{lang === 'en' ? 'Hard' : 'Хэцүү'}</option></select></label> : <label>{lang === 'en' ? 'Violet player' : 'Нил ягаан тоглогч'}<input value={names.dark} maxLength={18} onChange={event => setNames(current => ({ ...current, dark: event.target.value }))}/></label>}
      </div>
      <div className="checkers-turn" aria-live="polite">
        {game.outcome
          ? `${names[game.outcome] || nameFor(game.outcome, lang)} ${lang === 'en' ? 'wins!' : 'яллаа!'}`
          : `${names[game.turn] || nameFor(game.turn, lang)} · ${lang === 'en' ? 'to move' : 'нүүнэ'}${game.forcedFrom !== null ? ` · ${lang === 'en' ? 'continue the capture' : 'идэлтээ үргэлжлүүлнэ'}` : ''}`}
      </div>
      <div className="checkers-board" role="grid" aria-label={lang === 'en' ? 'Checkers board, 8 by 8' : 'Даамын хөлөг, 8-аар 8'}>
        {game.board.map((piece, index) => {
          const row = Math.floor(index / 8)
          const col = index % 8
          const target = destinations.some(move => move.to === index)
          const canSelect = piece?.color === game.turn && legalMoves.some(move => move.from === index)
          const selectedSquare = selected === index
          const squareName = `${String.fromCharCode(97 + col)}${8 - row}`
          return <button key={index} role="gridcell" className={`checkers-square ${(row + col) % 2 ? 'dark' : 'light'} ${selectedSquare ? 'selected' : ''} ${target ? 'target' : ''} ${canSelect ? 'selectable' : ''}`}
            aria-label={`${squareName}${piece ? ` ${piece.color} ${piece.king ? 'king' : 'checker'}` : ''}${target ? ` ${lang === 'en' ? 'legal move' : 'хууль ёсны нүүдэл'}` : ''}`}
            disabled={Boolean(game.outcome) || aiEnabled && game.turn === 'dark'}
            onClick={() => selectSquare(index)}>
            {piece && <span className={`checker-piece ${piece.color} ${piece.king ? 'king' : ''}`} aria-hidden="true">{piece.king ? '♛' : ''}</span>}
            {target && <i aria-hidden="true"/>}
          </button>
        })}
      </div>
      <div className="checkers-actions">
        <button className="button button-small button-ghost" onClick={undo} disabled={!past.length}><Undo2 size={14}/>{lang === 'en' ? 'Undo' : 'Буцаах'}</button>
        <button className="button button-small" onClick={restart}><RotateCcw size={14}/>{lang === 'en' ? 'Restart' : 'Дахин эхлүүлэх'}</button>
      </div>
      <p className="checkers-help">{lang === 'en' ? 'Captures are mandatory. Keep jumping with the same piece while a capture remains. Kings move one square diagonally in either direction.' : 'Идэх боломж байвал заавал иднэ. Боломж үлдсэн үед нэг дүрсээрээ дараалан иднэ. Хаан хоёр чиглэлд ташуу нэг нүд нүүнэ.'}</p>
    </div>
    <aside className="checkers-side">
      {(['red', 'dark'] as const).map(color => <article className={`checkers-player-card ${game.turn === color && !game.outcome ? 'active' : ''}`} key={color}>
        <span className={`checker-piece ${color}`}/><div><b>{names[color] || nameFor(color, lang)}</b><small>{game.board.filter(piece => piece?.color === color).length} {lang === 'en' ? 'pieces' : 'дүрс'}</small></div>
        <strong>{game.board.filter(piece => piece?.color === color && piece.king).length}♛</strong>
      </article>)}
      <article><span className="eyebrow">{lang === 'en' ? 'MOVE HISTORY' : 'НҮҮДЛИЙН ТҮҮХ'}</span>
        {game.history.length ? <ol className="checkers-history">{game.history.slice(-24).map((move, index) => <li key={`${index}-${move}`}>{move}</li>)}</ol> : <small>{lang === 'en' ? 'Moves will appear here.' : 'Нүүдэл энд харагдана.'}</small>}
      </article>
    </aside>
  </section>
}
