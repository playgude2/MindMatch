import type { TwoTruthsState, Statement } from '@/lib/types/game'

export function getInitialState(): TwoTruthsState {
  return {
    statements: [],
    lieIndex: 0,
    userPick: null,
    phase: 'picking',
    score: 0,
    streak: 0,
    round: 1,
    isUserGiving: false,
  }
}

export function setStatements(
  state: TwoTruthsState,
  statements: Statement[],
  lieIndex: number
): TwoTruthsState {
  return { ...state, statements, lieIndex, userPick: null, phase: 'picking' }
}

export function pickStatement(state: TwoTruthsState, index: number): TwoTruthsState {
  const correct = index === state.lieIndex
  const score = correct ? state.score + 10 + state.streak * 2 : state.score
  const streak = correct ? state.streak + 1 : 0

  return {
    ...state,
    userPick: index,
    phase: 'revealed',
    score,
    streak,
  }
}

export function nextRound(state: TwoTruthsState): TwoTruthsState {
  return {
    ...state,
    statements: [],
    lieIndex: 0,
    userPick: null,
    phase: 'picking',
    round: state.round + 1,
  }
}
