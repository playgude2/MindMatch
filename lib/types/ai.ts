import type { GameName, AIRole, Difficulty, AIResponse } from './game'
import type { SkillProfile } from './player'

export interface SystemPromptContext {
  gameName: GameName
  role: AIRole
  personality: string
  difficulty: Difficulty
  profile: Partial<SkillProfile>
  gameState: unknown
}

export interface AIRequest {
  sessionId?: string
  gameName: GameName
  aiConfig: {
    role: AIRole
    personality: string
    difficulty: Difficulty
  }
  gameState: unknown
  moveHistory?: unknown[]
}

export type { AIResponse }
