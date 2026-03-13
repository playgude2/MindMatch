import type { TwentyQuestionsState } from '@/lib/types/game'

export function getInitialState(isAIAsking: boolean = false): TwentyQuestionsState {
  return {
    questions: [],
    remainingQuestions: 20,
    phase: 'guessing',
    isAIAsking,
  }
}

export function addQuestion(
  state: TwentyQuestionsState,
  question: string,
  answer: string
): TwentyQuestionsState {
  const questions = [...state.questions, { question, answer }]
  const remainingQuestions = state.remainingQuestions - 1

  let phase: TwentyQuestionsState['phase'] = 'guessing'
  if (remainingQuestions === 0) phase = 'lost'

  return { ...state, questions, remainingQuestions, phase }
}

export function setWon(state: TwentyQuestionsState): TwentyQuestionsState {
  return { ...state, phase: 'won' }
}

export function setLost(state: TwentyQuestionsState): TwentyQuestionsState {
  return { ...state, phase: 'lost' }
}
