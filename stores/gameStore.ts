import { create } from 'zustand'
import type { GameName, AIConfig, AIResponse, GamePhase, Difficulty } from '@/lib/types/game'

interface MoveHistoryEntry {
  moveNumber: number
  playerMove: string
  aiMove: string | null
  aiReaction: string | null
  timeTakenMs: number
}

interface GameStore {
  // Session
  sessionId: string | null
  gameName: GameName | null
  aiConfig: AIConfig | null
  gamePhase: GamePhase

  // State
  gameState: unknown
  moveHistory: MoveHistoryEntry[]
  lastAIResponse: AIResponse | null
  isAIThinking: boolean
  postGameAnalysis: string | null
  outcome: 'win' | 'loss' | 'draw' | null
  startTime: number | null

  // Skill delta from last game
  skillDelta: number | null

  // Actions
  startGame: (sessionId: string, gameName: GameName, aiConfig: AIConfig, initialState: unknown) => void
  setGameState: (state: unknown) => void
  setIsAIThinking: (thinking: boolean) => void
  addMove: (entry: MoveHistoryEntry) => void
  setAIResponse: (response: AIResponse) => void
  setPostGameAnalysis: (analysis: string) => void
  endGame: (outcome: 'win' | 'loss' | 'draw') => void
  setSkillDelta: (delta: number) => void
  resetGame: () => void
}

const initialState = {
  sessionId: null,
  gameName: null,
  aiConfig: null,
  gamePhase: 'setup' as GamePhase,
  gameState: null,
  moveHistory: [],
  lastAIResponse: null,
  isAIThinking: false,
  postGameAnalysis: null,
  outcome: null,
  startTime: null,
  skillDelta: null,
}

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  startGame: (sessionId, gameName, aiConfig, initialState) =>
    set({
      sessionId,
      gameName,
      aiConfig,
      gameState: initialState,
      gamePhase: 'playing',
      moveHistory: [],
      lastAIResponse: null,
      isAIThinking: false,
      postGameAnalysis: null,
      outcome: null,
      startTime: Date.now(),
      skillDelta: null,
    }),

  setGameState: (state) => set({ gameState: state }),

  setIsAIThinking: (thinking) => set({ isAIThinking: thinking }),

  addMove: (entry) =>
    set((s) => ({ moveHistory: [...s.moveHistory, entry] })),

  setAIResponse: (response) => set({ lastAIResponse: response }),

  setPostGameAnalysis: (analysis) => set({ postGameAnalysis: analysis }),

  endGame: (outcome) => set({ outcome, gamePhase: 'done' }),

  setSkillDelta: (delta) => set({ skillDelta: delta }),

  resetGame: () => set(initialState),
}))
