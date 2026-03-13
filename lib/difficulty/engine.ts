import type { SkillProfile } from '@/lib/types/player'
import type { GameResult, PlaystyleTag } from '@/lib/types/player'
import type { Difficulty } from '@/lib/types/game'

export function recalculateSkillScore(
  profile: Partial<SkillProfile>,
  result: GameResult
): Partial<SkillProfile> {
  const gamesPlayed = (profile.gamesPlayed ?? 0) + 1
  const wins = (profile.wins ?? 0) + (result.outcome === 'win' ? 1 : 0)
  const losses = (profile.losses ?? 0) + (result.outcome === 'loss' ? 1 : 0)
  const draws = (profile.draws ?? 0) + (result.outcome === 'draw' ? 1 : 0)

  const winRate = wins / gamesPlayed
  const consistencyBonus = calcConsistencyBonus(result)
  const speedBonus = calcSpeedBonus(result)

  const skillScore = Math.min(
    100,
    Math.max(0, Math.round(winRate * 60 + consistencyBonus * 20 + speedBonus * 20))
  )

  const playstyleTag = inferPlaystyleTag(result)

  return {
    gamesPlayed,
    wins,
    losses,
    draws,
    skillScore,
    playstyleTag,
    lastPlayed: new Date().toISOString(),
  }
}

function calcConsistencyBonus(result: GameResult): number {
  if (result.moves.length === 0) return 0.5
  const times = result.moves.map(m => m.timeTakenMs)
  const avg = times.reduce((a, b) => a + b, 0) / times.length
  const variance = times.reduce((a, t) => a + Math.pow(t - avg, 2), 0) / times.length
  const stdDev = Math.sqrt(variance)
  // Lower std deviation = more consistent = higher bonus
  if (stdDev < 1000) return 1.0
  if (stdDev < 3000) return 0.7
  if (stdDev < 7000) return 0.5
  return 0.3
}

function calcSpeedBonus(result: GameResult): number {
  if (result.moves.length === 0) return 0.5
  const avgMs = result.moves.reduce((a, m) => a + m.timeTakenMs, 0) / result.moves.length
  // Faster average move time = higher bonus
  if (avgMs < 2000) return 1.0
  if (avgMs < 5000) return 0.7
  if (avgMs < 10000) return 0.5
  if (avgMs < 20000) return 0.3
  return 0.1
}

function inferPlaystyleTag(result: GameResult): PlaystyleTag {
  if (result.moves.length === 0) return 'calculated'
  const avgMs = result.moves.reduce((a, m) => a + m.timeTakenMs, 0) / result.moves.length
  if (avgMs < 3000) return 'aggressive'
  if (avgMs > 15000) return 'defensive'
  // Look for patterns in move strings to detect random/calculated
  return 'calculated'
}

export function getAdaptedDifficulty(skillScore: number): Difficulty {
  if (skillScore < 30) return 'easy'
  if (skillScore < 60) return 'medium'
  return 'hard'
}

export function getSkillLabel(skillScore: number): string {
  if (skillScore < 30) return 'Beginner'
  if (skillScore < 60) return 'Intermediate'
  return 'Expert'
}
