import type { WordDuelState, LetterResult, WordGuess } from '@/lib/types/game'

// Word lists by difficulty
const EASY_WORDS = ['crane', 'slate', 'trace', 'stare', 'arise', 'raise', 'tears', 'rates', 'crate', 'least', 'plate', 'plane', 'flame', 'blame', 'grace', 'brave', 'grove', 'stone', 'store', 'shore']
const MEDIUM_WORDS = ['fjord', 'nymph', 'glyph', 'tryst', 'crimp', 'plumb', 'grout', 'flunk', 'stomp', 'shire', 'blaze', 'craze', 'graze', 'drape', 'grape', 'snare', 'spare', 'flare', 'glare', 'shard']
const HARD_WORDS = ['psych', 'tryst', 'glyph', 'nymph', 'lymph', 'crypt', 'pygmy', 'lynch', 'gypsy', 'myrrh', 'wryly', 'synth', 'hyena', 'zesty', 'pixel', 'oxide', 'ivory', 'epoch', 'proxy', 'pixel']

export function getWordByDifficulty(difficulty: string): string {
  const lists: Record<string, string[]> = { easy: EASY_WORDS, medium: MEDIUM_WORDS, hard: HARD_WORDS }
  const list = lists[difficulty] ?? MEDIUM_WORDS
  return list[Math.floor(Math.random() * list.length)].toUpperCase()
}

export function getInitialState(difficulty: string = 'medium'): WordDuelState {
  return {
    secret: getWordByDifficulty(difficulty),
    guesses: [],
    currentGuess: '',
    attemptsLeft: 6,
    phase: 'playing',
    letterStates: {},
  }
}

export function scoreGuess(secret: string, guess: string): LetterResult[] {
  const results: LetterResult[] = Array(5).fill('absent')
  const secretArr = secret.split('')
  const guessArr = guess.split('')

  // Mark correct positions first
  const secretUsed = Array(5).fill(false)
  const guessUsed = Array(5).fill(false)

  for (let i = 0; i < 5; i++) {
    if (guessArr[i] === secretArr[i]) {
      results[i] = 'correct'
      secretUsed[i] = true
      guessUsed[i] = true
    }
  }

  // Mark present
  for (let i = 0; i < 5; i++) {
    if (guessUsed[i]) continue
    for (let j = 0; j < 5; j++) {
      if (!secretUsed[j] && guessArr[i] === secretArr[j]) {
        results[i] = 'present'
        secretUsed[j] = true
        break
      }
    }
  }

  return results
}

export function submitGuess(state: WordDuelState, guess: string): WordDuelState {
  if (state.phase !== 'playing' || guess.length !== 5) return state

  const upper = guess.toUpperCase()
  const results = scoreGuess(state.secret, upper)
  const wordGuess: WordGuess = { word: upper, results }
  const guesses = [...state.guesses, wordGuess]
  const attemptsLeft = state.attemptsLeft - 1

  const letterStates = { ...state.letterStates }
  upper.split('').forEach((letter, i) => {
    const existing = letterStates[letter]
    const newResult = results[i]
    if (existing === 'correct') return
    if (existing === 'present' && newResult !== 'correct') return
    letterStates[letter] = newResult
  })

  let phase: WordDuelState['phase'] = 'playing'
  if (results.every(r => r === 'correct')) phase = 'won'
  else if (attemptsLeft === 0) phase = 'lost'

  return { ...state, guesses, currentGuess: '', attemptsLeft, phase, letterStates }
}
