import type { GameName, PlaystyleTag, Outcome } from './game'

export type { PlaystyleTag }

export interface Player {
  id: string
  userId: string
  username: string
  avatarUrl: string | null
  createdAt: string
}

export interface SkillProfile {
  id: string
  playerId: string
  gameName: GameName
  gamesPlayed: number
  wins: number
  losses: number
  draws: number
  skillScore: number
  playstyleTag: PlaystyleTag | null
  lastPlayed: string | null
}

export interface GameSession {
  id: string
  playerId: string
  gameName: GameName
  aiRole: string
  difficulty: string
  outcome: Outcome
  moveCount: number
  durationSeconds: number
  aiAnalysis: string | null
  createdAt: string
}

export interface Move {
  id: string
  sessionId: string
  moveNumber: number
  playerMove: string
  aiMove: string | null
  aiReaction: string | null
  timeTakenMs: number
}

export interface GameResult {
  outcome: Outcome
  moveCount: number
  durationSeconds: number
  moves: { playerMove: string; aiMove: string | null; timeTakenMs: number }[]
}
