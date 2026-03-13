export type GameName =
  | 'tic-tac-toe'
  | 'connect-four'
  | 'snake-ladder'
  | 'twenty-questions'
  | 'mastermind'
  | 'word-duel'
  | 'two-truths'
  | 'mafia'

export type GameCategory = 'strategy' | 'luck' | 'deduction' | 'social'

export type GameMode = 'single' | 'local-multi' | 'mixed'

export type AIRole = 'opponent' | 'game-master' | 'character'

export type Difficulty = 'easy' | 'medium' | 'hard' | 'auto'

export type GamePhase = 'setup' | 'playing' | 'done'

export type Outcome = 'win' | 'loss' | 'draw'

export type PlaystyleTag = 'aggressive' | 'defensive' | 'calculated' | 'random'

export interface AIConfig {
  gameName: GameName
  role: AIRole
  personality: string
  difficulty: Difficulty
}

export interface GameMetadata {
  id: GameName
  name: string
  description: string
  category: GameCategory
  icon: string
  emoji: string
  supportsMultiplayer: boolean
  minPlayers: number
  maxPlayers: number
  aiRoles: AIRole[]
  tags: string[]
}

export interface AIResponse {
  move: string | null
  reaction: string
  hint: string | null
  analysis: string | null
}

// Tic Tac Toe
export type TTTBoard = (null | 'X' | 'O')[]
export interface TicTacToeState {
  board: TTTBoard
  currentPlayer: 'X' | 'O'
  winner: 'X' | 'O' | 'draw' | null
  winLine: number[] | null
  moveCount: number
}

// Connect Four
export type CFCell = null | 1 | 2
export interface ConnectFourState {
  board: CFCell[][]
  currentPlayer: 1 | 2
  winner: 1 | 2 | 'draw' | null
  winCells: [number, number][] | null
  moveCount: number
}

// Snake & Ladder
export interface SnakeLadderPlayer {
  id: string
  name: string
  isAI: boolean
  position: number
  color: string
}
export interface SnakeLadderState {
  players: SnakeLadderPlayer[]
  currentPlayerIndex: number
  lastRoll: number | null
  phase: 'rolling' | 'moving' | 'done'
  winner: string | null
  lastEvent: string | null
}

// 20 Questions
export interface TwentyQuestionsQuestion {
  question: string
  answer: 'yes' | 'no' | 'sometimes' | string
}
export interface TwentyQuestionsState {
  questions: TwentyQuestionsQuestion[]
  remainingQuestions: number
  phase: 'guessing' | 'won' | 'lost'
  secret?: string
  isAIAsking: boolean
  userStatements?: string[]
}

// Mastermind
export type MMColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange'
export interface MMGuess {
  colors: MMColor[]
  blackPegs: number
  whitePegs: number
}
export interface MastermindState {
  secret: MMColor[]
  guesses: MMGuess[]
  currentGuess: MMColor[]
  attemptsLeft: number
  phase: 'playing' | 'won' | 'lost'
}

// Word Duel
export type LetterResult = 'correct' | 'present' | 'absent'
export interface WordGuess {
  word: string
  results: LetterResult[]
}
export interface WordDuelState {
  secret: string
  guesses: WordGuess[]
  currentGuess: string
  attemptsLeft: number
  phase: 'playing' | 'won' | 'lost'
  letterStates: Record<string, LetterResult>
}

// Two Truths & A Lie
export interface Statement {
  text: string
  isLie: boolean
}
export interface TwoTruthsState {
  statements: Statement[]
  lieIndex: number
  userPick: number | null
  phase: 'picking' | 'revealed'
  score: number
  streak: number
  round: number
  isUserGiving: boolean
  userStatements?: Statement[]
}

// Mafia
export type MafiaRole = 'villager' | 'mafia' | 'detective' | 'doctor'
export type MafiaPhase = 'night' | 'day' | 'voting' | 'done'
export interface MafiaPlayer {
  id: string
  name: string
  role: MafiaRole
  isAlive: boolean
  isAI: boolean
  personality: string
  isRevealed: boolean
}
export interface MafiaState {
  players: MafiaPlayer[]
  phase: MafiaPhase
  day: number
  eliminatedLog: { name: string; role: MafiaRole; day: number; phase: MafiaPhase }[]
  dialogue: { player: string; text: string }[]
  winner: 'villagers' | 'mafia' | null
  nomination: string | null
  votes: Record<string, string>
}
