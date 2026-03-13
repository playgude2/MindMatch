import type { MafiaState, MafiaPlayer, MafiaRole } from '@/lib/types/game'

const AI_NAMES = ['Alex', 'Sam', 'Jordan', 'Riley', 'Morgan', 'Casey']
const AI_PERSONALITIES = ['suspicious', 'friendly', 'aggressive', 'quiet', 'analytical', 'dramatic']

export function getInitialState(aiCount: number = 4): MafiaState {
  const players: MafiaPlayer[] = [
    { id: 'user', name: 'You', role: 'villager', isAlive: true, isAI: false, personality: 'player', isRevealed: false },
    ...Array.from({ length: aiCount }, (_, i) => ({
      id: `ai${i}`,
      name: AI_NAMES[i] ?? `Agent ${i + 1}`,
      role: 'villager' as MafiaRole,
      isAlive: true,
      isAI: true,
      personality: AI_PERSONALITIES[i] ?? 'neutral',
      isRevealed: false,
    })),
  ]

  // Assign roles
  const roles = assignRoles(players.length)
  players.forEach((p, i) => { p.role = roles[i] })

  return {
    players,
    phase: 'day',
    day: 1,
    eliminatedLog: [],
    dialogue: [],
    winner: null,
    nomination: null,
    votes: {},
  }
}

export function assignRoles(count: number): MafiaRole[] {
  const roles: MafiaRole[] = Array(count).fill('villager')
  const mafiaCount = Math.max(1, Math.floor(count / 4))

  // Assign mafia
  const indices = [...Array(count).keys()].sort(() => Math.random() - 0.5)
  for (let i = 0; i < mafiaCount; i++) roles[indices[i]] = 'mafia'
  if (count > 3) roles[indices[mafiaCount]] = 'detective'
  if (count > 4) roles[indices[mafiaCount + 1]] = 'doctor'

  return roles
}

export function eliminatePlayer(state: MafiaState, playerId: string): MafiaState {
  const players = state.players.map(p =>
    p.id === playerId ? { ...p, isAlive: false, isRevealed: true } : p
  )
  const eliminated = players.find(p => p.id === playerId)!
  const eliminatedLog = [...state.eliminatedLog, {
    name: eliminated.name,
    role: eliminated.role,
    day: state.day,
    phase: state.phase,
  }]

  const winner = checkWinner(players)
  const nextPhase = state.phase === 'night' ? 'day' : 'night'

  return {
    ...state,
    players,
    eliminatedLog,
    phase: winner ? 'done' : nextPhase,
    day: nextPhase === 'day' ? state.day + 1 : state.day,
    winner,
    nomination: null,
    votes: {},
  }
}

export function checkWinner(players: MafiaPlayer[]): 'villagers' | 'mafia' | null {
  const alive = players.filter(p => p.isAlive)
  const aliveMafia = alive.filter(p => p.role === 'mafia')
  const aliveVillagers = alive.filter(p => p.role !== 'mafia')

  if (aliveMafia.length === 0) return 'villagers'
  if (aliveMafia.length >= aliveVillagers.length) return 'mafia'
  return null
}

export function addDialogue(state: MafiaState, player: string, text: string): MafiaState {
  return {
    ...state,
    dialogue: [...state.dialogue.slice(-20), { player, text }],
  }
}
