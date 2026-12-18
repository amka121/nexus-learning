export type CheckerColor = 'red' | 'dark'
export type CheckerPiece = { color: CheckerColor; king: boolean }
export type CheckersMove = { from: number; to: number; capture: number | null }
export type CheckersGame = {
  board: (CheckerPiece | null)[]
  turn: CheckerColor
  forcedFrom: number | null
  outcome: CheckerColor | null
  history: string[]
}

const other = (color: CheckerColor): CheckerColor => color === 'red' ? 'dark' : 'red'
const inBounds = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8
const directions = (piece: CheckerPiece): number[] => piece.king ? [-1, 1] : [piece.color === 'red' ? -1 : 1]

export const createCheckersGame = (): CheckersGame => {
  const board: (CheckerPiece | null)[] = Array(64).fill(null)
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 8; col += 1) if ((row + col) % 2 === 1) board[row * 8 + col] = { color: 'dark', king: false }
  }
  for (let row = 5; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) if ((row + col) % 2 === 1) board[row * 8 + col] = { color: 'red', king: false }
  }
  return { board, turn: 'red', forcedFrom: null, outcome: null, history: [] }
}

const capturesFrom = (board: CheckersGame['board'], from: number): CheckersMove[] => {
  const piece = board[from]
  if (!piece) return []
  const row = Math.floor(from / 8)
  const col = from % 8
  return directions(piece).flatMap(dr => [-1, 1].flatMap(dc => {
    const middleRow = row + dr
    const middleCol = col + dc
    const targetRow = row + dr * 2
    const targetCol = col + dc * 2
    if (!inBounds(targetRow, targetCol) || !inBounds(middleRow, middleCol)) return []
    const middle = board[middleRow * 8 + middleCol]
    const target = targetRow * 8 + targetCol
    return middle && middle.color !== piece.color && !board[target] ? [{ from, to: target, capture: middleRow * 8 + middleCol }] : []
  }))
}

const pieceMoves = (board: CheckersGame['board'], color: CheckerColor): CheckersMove[] =>
  board.flatMap((piece, from) => {
    if (!piece || piece.color !== color) return []
    const row = Math.floor(from / 8)
    const col = from % 8
    return directions(piece).flatMap(dr => [-1, 1].flatMap(dc => {
      const targetRow = row + dr
      const targetCol = col + dc
      return inBounds(targetRow, targetCol) && !board[targetRow * 8 + targetCol]
        ? [{ from, to: targetRow * 8 + targetCol, capture: null }]
        : []
    }))
  })

export const legalCheckersMoves = (game: CheckersGame): CheckersMove[] => {
  if (game.outcome) return []
  if (game.forcedFrom !== null) return capturesFrom(game.board, game.forcedFrom)
  const captures = game.board.flatMap((piece, from) => piece?.color === game.turn ? capturesFrom(game.board, from) : [])
  return captures.length ? captures : pieceMoves(game.board, game.turn)
}

const squareName = (index: number) => `${String.fromCharCode(97 + index % 8)}${8 - Math.floor(index / 8)}`

export const applyCheckersMove = (game: CheckersGame, move: CheckersMove): CheckersGame => {
  const legal = legalCheckersMoves(game).some(candidate => candidate.from === move.from && candidate.to === move.to && candidate.capture === move.capture)
  if (!legal) return game
  const board = [...game.board]
  const piece = board[move.from]
  if (!piece) return game
  board[move.from] = null
  board[move.to] = { ...piece }
  if (move.capture !== null) board[move.capture] = null
  const lastRow = piece.color === 'red' ? 0 : 7
  if (Math.floor(move.to / 8) === lastRow) board[move.to] = { ...piece, king: true }
  const upgraded = !piece.king && Boolean(board[move.to]?.king)
  const notation = `${squareName(move.from)}${move.capture === null ? '–' : '×'}${squareName(move.to)}${upgraded ? '♛' : ''}`
  const history = [...game.history, notation]
  const remaining = board.some(item => item?.color === other(piece.color))
  if (!remaining) return { ...game, board, forcedFrom: null, outcome: piece.color, history }
  const chainGame: CheckersGame = { ...game, board, history, forcedFrom: move.capture === null ? null : move.to }
  const continuation = move.capture === null || upgraded ? [] : capturesFrom(board, move.to)
  if (continuation.length) return chainGame
  const turn = other(game.turn)
  const next: CheckersGame = { ...chainGame, turn, forcedFrom: null }
  if (!board.some(item => item?.color === turn) || legalCheckersMoves(next).length === 0) return { ...next, outcome: game.turn }
  return next
}

const evaluate = (game: CheckersGame, player: CheckerColor): number => {
  if (game.outcome) return game.outcome === player ? 10000 : -10000
  return game.board.reduce((score, piece, index) => {
    if (!piece) return score
    const advancement = piece.color === 'red' ? 7 - Math.floor(index / 8) : Math.floor(index / 8)
    const value = (piece.king ? 4 : 1) + (piece.king ? 0 : advancement * 0.06)
    return score + (piece.color === player ? value : -value)
  }, 0)
}

export const chooseCheckersAiMove = (game: CheckersGame, difficulty: 'easy' | 'medium' | 'hard'): CheckersMove | null => {
  const moves = legalCheckersMoves(game)
  if (!moves.length) return null
  if (difficulty === 'easy') return moves[Math.floor(Math.random() * moves.length)]
  const player = game.turn
  const depth = difficulty === 'medium' ? 1 : 4
  const search = (position: CheckersGame, remaining: number, alpha: number, beta: number): number => {
    const actions = legalCheckersMoves(position)
    if (!remaining || position.outcome || !actions.length) return evaluate(position, player)
    const maximizing = position.turn === player
    let best = maximizing ? -Infinity : Infinity
    for (const action of actions) {
      const value = search(applyCheckersMove(position, action), remaining - 1, alpha, beta)
      best = maximizing ? Math.max(best, value) : Math.min(best, value)
      if (maximizing) alpha = Math.max(alpha, best)
      else beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
  let bestMove = moves[0]
  let bestScore = -Infinity
  for (const move of moves) {
    const score = search(applyCheckersMove(game, move), depth - 1, -Infinity, Infinity) + Math.random() * 0.01
    if (score > bestScore) { bestScore = score; bestMove = move }
  }
  return bestMove
}
