import type { SnakeLadderState, SnakeLadderPlayer } from '@/lib/types/game'

export const SNAKES: Record<number, number> = {
  17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78
}

export const LADDERS: Record<number, number> = {
  4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91
}

const PLAYER_COLORS = ['#7C3AED', '#0D9488', '#F59E0B', '#ef4444']

export function getInitialState(playerNames: string[], aiCount = 0): SnakeLadderState {
  const players: SnakeLadderPlayer[] = []
  playerNames.forEach((name, i) => {
    players.push({ id: `p${i}`, name, isAI: false, position: 0, color: PLAYER_COLORS[i] })
  })
  for (let i = 0; i < aiCount; i++) {
    const idx = playerNames.length + i
    players.push({
      id: `ai${i}`,
      name: `AI Agent ${i + 1}`,
      isAI: true,
      position: 0,
      color: PLAYER_COLORS[idx] ?? '#818cf8',
    })
  }
  return {
    players,
    currentPlayerIndex: 0,
    lastRoll: null,
    phase: 'rolling',
    winner: null,
    lastEvent: null,
  }
}

export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1
}

export function applyMove(state: SnakeLadderState, roll: number): SnakeLadderState {
  const players = state.players.map(p => ({ ...p }))
  const current = players[state.currentPlayerIndex]

  let newPos = current.position + roll
  let event = null

  if (newPos > 100) {
    event = `${current.name} needs ${100 - current.position} to win! Stays at ${current.position}.`
    newPos = current.position
  } else if (newPos === 100) {
    current.position = 100
    return {
      ...state,
      players,
      lastRoll: roll,
      phase: 'done',
      winner: current.id,
      lastEvent: `🎉 ${current.name} wins!`,
    }
  } else {
    current.position = newPos

    if (SNAKES[newPos]) {
      const dest = SNAKES[newPos]
      event = `🐍 Snake at ${newPos}! ${current.name} slides down to ${dest}.`
      current.position = dest
    } else if (LADDERS[newPos]) {
      const dest = LADDERS[newPos]
      event = `🪜 Ladder at ${newPos}! ${current.name} climbs up to ${dest}.`
      current.position = dest
    } else {
      event = `${current.name} rolled ${roll} and moved to ${newPos}.`
    }
  }

  const nextIndex = (state.currentPlayerIndex + 1) % players.length

  return {
    ...state,
    players,
    currentPlayerIndex: nextIndex,
    lastRoll: roll,
    phase: 'rolling',
    lastEvent: event,
  }
}
