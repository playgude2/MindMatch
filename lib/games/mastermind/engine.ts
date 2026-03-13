import type { MastermindState, MMColor, MMGuess } from '@/lib/types/game'

export const COLORS: MMColor[] = ['red', 'blue', 'green', 'yellow', 'purple', 'orange']

export function generateCode(): MMColor[] {
  return Array.from({ length: 4 }, () => COLORS[Math.floor(Math.random() * COLORS.length)])
}

export function getInitialState(): MastermindState {
  return {
    secret: generateCode(),
    guesses: [],
    currentGuess: [],
    attemptsLeft: 10,
    phase: 'playing',
  }
}

export function scoreGuess(secret: MMColor[], guess: MMColor[]): { blackPegs: number; whitePegs: number } {
  let blackPegs = 0
  let whitePegs = 0

  const secretCopy = [...secret]
  const guessCopy = [...guess]

  // Black pegs: correct color and position
  for (let i = 0; i < 4; i++) {
    if (guessCopy[i] === secretCopy[i]) {
      blackPegs++
      secretCopy[i] = null as unknown as MMColor
      guessCopy[i] = null as unknown as MMColor
    }
  }

  // White pegs: correct color, wrong position
  for (let i = 0; i < 4; i++) {
    if (guessCopy[i] === null) continue
    const idx = secretCopy.indexOf(guessCopy[i])
    if (idx !== -1) {
      whitePegs++
      secretCopy[idx] = null as unknown as MMColor
    }
  }

  return { blackPegs, whitePegs }
}

export function submitGuess(state: MastermindState, guess: MMColor[]): MastermindState {
  if (state.phase !== 'playing' || guess.length !== 4) return state

  const { blackPegs, whitePegs } = scoreGuess(state.secret, guess)
  const newGuess: MMGuess = { colors: guess, blackPegs, whitePegs }
  const guesses = [...state.guesses, newGuess]
  const attemptsLeft = state.attemptsLeft - 1

  let phase: MastermindState['phase'] = 'playing'
  if (blackPegs === 4) phase = 'won'
  else if (attemptsLeft === 0) phase = 'lost'

  return { ...state, guesses, currentGuess: [], attemptsLeft, phase }
}
