import type { ConnectFourState, CFCell } from '@/lib/types/game'

const ROWS = 6
const COLS = 7

export function getInitialState(): ConnectFourState {
  return {
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    currentPlayer: 1,
    winner: null,
    winCells: null,
    moveCount: 0,
  }
}

export function dropPiece(state: ConnectFourState, col: number): ConnectFourState {
  if (state.winner || col < 0 || col >= COLS) return state

  const board = state.board.map(row => [...row]) as CFCell[][]
  let row = -1
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === null) { row = r; break }
  }
  if (row === -1) return state // column full

  board[row][col] = state.currentPlayer
  const result = checkWinner(board)
  const isDraw = !result.winner && board.every(r => r.every(c => c !== null))

  return {
    board,
    currentPlayer: state.currentPlayer === 1 ? 2 : 1,
    winner: isDraw ? 'draw' : result.winner,
    winCells: result.winCells,
    moveCount: state.moveCount + 1,
  }
}

export function getValidCols(board: CFCell[][]): number[] {
  return Array.from({ length: COLS }, (_, c) => c).filter(c => board[0][c] === null)
}

export function checkWinner(board: CFCell[][]): {
  winner: 1 | 2 | null
  winCells: [number, number][] | null
} {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const val = board[r][c]
      if (val && board[r][c+1] === val && board[r][c+2] === val && board[r][c+3] === val) {
        return { winner: val, winCells: [[r,c],[r,c+1],[r,c+2],[r,c+3]] }
      }
    }
  }
  // Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const val = board[r][c]
      if (val && board[r+1][c] === val && board[r+2][c] === val && board[r+3][c] === val) {
        return { winner: val, winCells: [[r,c],[r+1,c],[r+2,c],[r+3,c]] }
      }
    }
  }
  // Diagonal \
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const val = board[r][c]
      if (val && board[r+1][c+1] === val && board[r+2][c+2] === val && board[r+3][c+3] === val) {
        return { winner: val, winCells: [[r,c],[r+1,c+1],[r+2,c+2],[r+3,c+3]] }
      }
    }
  }
  // Diagonal /
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const val = board[r][c]
      if (val && board[r-1][c+1] === val && board[r-2][c+2] === val && board[r-3][c+3] === val) {
        return { winner: val, winCells: [[r,c],[r-1,c+1],[r-2,c+2],[r-3,c+3]] }
      }
    }
  }
  return { winner: null, winCells: null }
}

export function getBestCol(board: CFCell[][], aiPlayer: 1 | 2, difficulty: string): number {
  const valid = getValidCols(board)
  if (valid.length === 0) return -1

  if (difficulty === 'easy' && Math.random() < 0.5) return valid[Math.floor(Math.random() * valid.length)]
  if (difficulty === 'medium' && Math.random() < 0.25) return valid[Math.floor(Math.random() * valid.length)]

  const depth = difficulty === 'hard' ? 5 : difficulty === 'medium' ? 3 : 1
  let bestScore = -Infinity
  let bestCol = valid[0]

  for (const col of valid) {
    const newBoard = board.map(r => [...r]) as CFCell[][]
    if (applyCol(newBoard, col, aiPlayer)) {
      const score = alphaBeta(newBoard, depth - 1, -Infinity, Infinity, false, aiPlayer)
      if (score > bestScore) { bestScore = score; bestCol = col }
    }
  }
  return bestCol
}

function applyCol(board: CFCell[][], col: number, player: 1 | 2): boolean {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === null) { board[r][col] = player; return true }
  }
  return false
}

function scoreBoard(board: CFCell[][], player: 1 | 2): number {
  const opp = player === 1 ? 2 : 1
  const { winner } = checkWinner(board)
  if (winner === player) return 1000
  if (winner === opp) return -1000
  return 0
}

function alphaBeta(
  board: CFCell[][],
  depth: number,
  alpha: number,
  beta: number,
  isMax: boolean,
  aiPlayer: 1 | 2
): number {
  const { winner } = checkWinner(board)
  const humanPlayer = aiPlayer === 1 ? 2 : 1
  if (winner === aiPlayer) return 1000 + depth
  if (winner === humanPlayer) return -1000 - depth
  const valid = getValidCols(board)
  if (depth === 0 || valid.length === 0) return scoreBoard(board, aiPlayer)

  if (isMax) {
    let best = -Infinity
    for (const col of valid) {
      const nb = board.map(r => [...r]) as CFCell[][]
      applyCol(nb, col, aiPlayer)
      best = Math.max(best, alphaBeta(nb, depth - 1, alpha, beta, false, aiPlayer))
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const col of valid) {
      const nb = board.map(r => [...r]) as CFCell[][]
      applyCol(nb, col, humanPlayer)
      best = Math.min(best, alphaBeta(nb, depth - 1, alpha, beta, true, aiPlayer))
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}
