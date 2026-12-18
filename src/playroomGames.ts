export type PlayerMark = 'X' | 'O'
export type MovingAction = { type: 'place'; index: number } | { type: 'move'; from: number; to: number }
export type MovingGame = {
  board: (PlayerMark | null)[]
  turn: PlayerMark
  phase: 'placement' | 'movement'
  placed: Record<PlayerMark, number>
  pieceOrder: Record<PlayerMark, number[]>
  selected: number | null
  moves: number
  maxMoves: number
  outcome: PlayerMark | 'draw' | null
  drawReason: 'repetition' | 'move-limit' | null
  repetitions: Record<string, number>
  history: string[]
}

const other = (mark: PlayerMark): PlayerMark => mark === 'X' ? 'O' : 'X'
const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6],
  [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6],
]

export const movingWinner = (board: MovingGame['board']): PlayerMark | null => {
  const winningLine = lines.find(([a, b, c]) => Boolean(board[a]) && board[a] === board[b] && board[b] === board[c])
  return winningLine ? board[winningLine[0]] as PlayerMark : null
}

const positionKey = (game: Pick<MovingGame, 'board' | 'turn' | 'phase'>) =>
  `${game.board.map(cell => cell || '-').join('')}:${game.turn}:${game.phase}`

export const createMovingGame = (maxMoves = 100): MovingGame => {
  const game: MovingGame = {
    board: Array(9).fill(null), turn: 'X', phase: 'placement', placed: { X: 0, O: 0 }, pieceOrder: { X: [], O: [] },
    selected: null, moves: 0, maxMoves, outcome: null, drawReason: null, repetitions: {}, history: [],
  }
  game.repetitions[positionKey(game)] = 1
  return game
}

const finishTurn = (game: MovingGame): MovingGame => {
  const next = { ...game, turn: other(game.turn), selected: null }
  const winner = movingWinner(next.board)
  if (winner) return { ...next, outcome: winner }
  if (next.phase === 'movement') {
    const key = positionKey(next)
    const repetitions = { ...next.repetitions, [key]: (next.repetitions[key] || 0) + 1 }
    if (repetitions[key] >= 3) return { ...next, repetitions, outcome: 'draw', drawReason: 'repetition' }
    next.repetitions = repetitions
  }
  if (next.moves >= next.maxMoves) return { ...next, outcome: 'draw', drawReason: 'move-limit' }
  return next
}

export const legalMovingActions = (game: MovingGame): MovingAction[] => {
  if (game.outcome) return []
  if (game.phase === 'placement') {
    return game.placed[game.turn] < 3
      ? game.board.flatMap((cell, index) => cell === null ? [{ type: 'place' as const, index }] : [])
      : []
  }
  const destinations = game.board.flatMap((cell, index) => cell === null ? [index] : [])
  const oldest = game.pieceOrder[game.turn][0]
  return oldest === undefined ? [] : destinations.map(to => ({ type: 'move' as const, from: oldest, to }))
}

export const applyMovingAction = (game: MovingGame, action: MovingAction): MovingGame => {
  if (!legalMovingActions(game).some(candidate => candidate.type === action.type
    && (candidate.type === 'place' && action.type === 'place' && candidate.index === action.index
      || candidate.type === 'move' && action.type === 'move' && candidate.from === action.from && candidate.to === action.to))) return game

  const board = [...game.board]
  let phase = game.phase
  let placed = game.placed
  let pieceOrder = game.pieceOrder
  if (action.type === 'place') {
    board[action.index] = game.turn
    placed = { ...placed, [game.turn]: placed[game.turn] + 1 }
    pieceOrder = { ...pieceOrder, [game.turn]: [...pieceOrder[game.turn], action.index] }
    if (placed.X === 3 && placed.O === 3) phase = 'movement'
  } else {
    board[action.to] = game.turn
    board[action.from] = null
    pieceOrder = { ...pieceOrder, [game.turn]: [...pieceOrder[game.turn].filter(index => index !== action.from), action.to] }
  }
  const next = finishTurn({ ...game, board, phase, placed, pieceOrder, moves: game.moves + 1, history: [...game.history, action.type === 'place' ? `${game.turn}→${action.index + 1}` : `${game.turn} ${action.from + 1}→${action.to + 1}`] })
  return next
}

export const selectMovingPiece = (game: MovingGame, index: number): MovingGame =>
  !game.outcome && game.phase === 'movement' && game.board[index] === game.turn && game.pieceOrder[game.turn][0] === index
    ? { ...game, selected: game.selected === index ? null : index }
    : game

const scorePosition = (game: MovingGame, player: PlayerMark): number => {
  if (game.outcome === player) return 1000 - game.moves
  if (game.outcome === other(player)) return -1000 + game.moves
  if (game.outcome === 'draw') return 0
  let score = 0
  for (const line of lines) {
    const own = line.filter(index => game.board[index] === player).length
    const rival = line.filter(index => game.board[index] === other(player)).length
    if (!rival) score += own === 2 ? 18 : own === 1 ? 3 : 0
    if (!own) score -= rival === 2 ? 20 : rival === 1 ? 3 : 0
  }
  if (game.board[4] === player) score += 2
  return score
}

export const chooseMovingAiAction = (game: MovingGame, difficulty: 'easy' | 'medium' | 'hard'): MovingAction | null => {
  const actions = legalMovingActions(game)
  if (!actions.length) return null
  if (difficulty === 'easy') {
    const immediateWin = actions.find(action => applyMovingAction(game, action).outcome === game.turn)
    if (immediateWin) return immediateWin
    const safe = actions.filter(action => {
      const after = applyMovingAction(game, action)
      return !legalMovingActions(after).some(reply => applyMovingAction(after, reply).outcome === other(game.turn))
    })
    const choices = safe.length ? safe : actions
    return choices[Math.floor(Math.random() * choices.length)]
  }
  const depth = difficulty === 'medium' ? 2 : 4
  const aiMark = game.turn
  const cache = new Map<string, number>()

  const search = (position: MovingGame, remaining: number, alpha: number, beta: number): number => {
    if (!remaining || position.outcome) return scorePosition(position, aiMark)
    const cacheKey = `${positionKey(position)}:${position.placed.X}${position.placed.O}:${position.moves}:${remaining}:${JSON.stringify(position.repetitions)}`
    const cached = cache.get(cacheKey)
    if (cached !== undefined) return cached
    const maximizing = position.turn === aiMark
    let best = maximizing ? -Infinity : Infinity
    for (const candidate of legalMovingActions(position)) {
      const value = search(applyMovingAction(position, candidate), remaining - 1, alpha, beta)
      if (maximizing) {
        best = Math.max(best, value)
        alpha = Math.max(alpha, best)
      } else {
        best = Math.min(best, value)
        beta = Math.min(beta, best)
      }
      if (beta <= alpha) break
    }
    cache.set(cacheKey, best)
    return best
  }

  let chosen = actions[0]
  let best = -Infinity
  for (const action of actions) {
    const value = search(applyMovingAction(game, action), depth - 1, -Infinity, Infinity)
    if (value > best) { best = value; chosen = action }
  }
  return chosen
}
