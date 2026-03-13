import type { TicTacToeState, TTTBoard } from '@/lib/types/game'

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],             // diagonals
]

export function getInitialState(): TicTacToeState {
  return {
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    winLine: null,
    moveCount: 0,
  }
}

export function applyMove(state: TicTacToeState, cellIndex: number): TicTacToeState {
  if (state.board[cellIndex] !== null || state.winner) return state

  const board = [...state.board] as TTTBoard
  board[cellIndex] = state.currentPlayer

  const { winner, winLine } = checkWinner(board)
  const isDraw = !winner && board.every(c => c !== null)

  return {
    board,
    currentPlayer: state.currentPlayer === 'X' ? 'O' : 'X',
    winner: isDraw ? 'draw' : winner,
    winLine,
    moveCount: state.moveCount + 1,
  }
}

export function checkWinner(board: TTTBoard): { winner: 'X' | 'O' | null; winLine: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as 'X' | 'O', winLine: line }
    }
  }
  return { winner: null, winLine: null }
}

export function getValidMoves(board: TTTBoard): number[] {
  return board.map((c, i) => c === null ? i : -1).filter(i => i !== -1)
}

// Minimax with alpha-beta pruning
export function getBestMove(board: TTTBoard, aiPlayer: 'X' | 'O', difficulty: string): number {
  const valid = getValidMoves(board)
  if (valid.length === 0) return -1

  if (difficulty === 'easy' && Math.random() < 0.4) {
    return valid[Math.floor(Math.random() * valid.length)]
  }

  if (difficulty === 'medium' && Math.random() < 0.2) {
    return valid[Math.floor(Math.random() * valid.length)]
  }

  let bestScore = -Infinity
  let bestMove = valid[0]

  for (const move of valid) {
    const newBoard = [...board] as TTTBoard
    newBoard[move] = aiPlayer
    const score = minimax(newBoard, 0, false, aiPlayer, -Infinity, Infinity)
    if (score > bestScore) {
      bestScore = score
      bestMove = move
    }
  }

  return bestMove
}

function minimax(
  board: TTTBoard,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: 'X' | 'O',
  alpha: number,
  beta: number
): number {
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X'
  const { winner } = checkWinner(board)

  if (winner === aiPlayer) return 10 - depth
  if (winner === humanPlayer) return depth - 10
  if (board.every(c => c !== null)) return 0

  const valid = getValidMoves(board)

  if (isMaximizing) {
    let best = -Infinity
    for (const move of valid) {
      const newBoard = [...board] as TTTBoard
      newBoard[move] = aiPlayer
      best = Math.max(best, minimax(newBoard, depth + 1, false, aiPlayer, alpha, beta))
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const move of valid) {
      const newBoard = [...board] as TTTBoard
      newBoard[move] = humanPlayer
      best = Math.min(best, minimax(newBoard, depth + 1, true, aiPlayer, alpha, beta))
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}
