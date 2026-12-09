import {QUIZ_QUESTIONS} from '../data/quizData';

export interface QuizState {
  readonly currentIndex: number;
  readonly score: number;
  readonly bestScore: number;
  readonly status: 'asking' | 'correct' | 'wrong' | 'completed';
  readonly lastPickedBodyId: string | null;
  readonly showHint: boolean;
  readonly attemptsOnCurrent: number;
}

export function createInitialQuizState(bestScore = 0): QuizState {
  return {
    currentIndex: 0,
    score: 0,
    bestScore: Math.max(0, bestScore),
    status: 'asking',
    lastPickedBodyId: null,
    showHint: false,
    attemptsOnCurrent: 0,
  };
}

export function evaluateQuizPick(state: QuizState, pickedBodyId: string): QuizState {
  if (state.status === 'completed' || state.status === 'correct') {
    return state;
  }
  const currentQuestion = QUIZ_QUESTIONS[state.currentIndex];
  if (!currentQuestion) {
    return {...state, status: 'completed'};
  }

  if (pickedBodyId === currentQuestion.targetBodyId) {
    // Award full point if solved on first try without hint, or still +1 for correct discovery
    const nextScore = state.score + 1;
    return {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      status: 'correct',
      lastPickedBodyId: pickedBodyId,
      attemptsOnCurrent: state.attemptsOnCurrent + 1,
    };
  }

  return {
    ...state,
    status: 'wrong',
    lastPickedBodyId: pickedBodyId,
    attemptsOnCurrent: state.attemptsOnCurrent + 1,
  };
}

export function advanceQuizQuestion(state: QuizState): QuizState {
  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= QUIZ_QUESTIONS.length) {
    return {
      ...state,
      status: 'completed',
      showHint: false,
    };
  }
  return {
    ...state,
    currentIndex: nextIndex,
    status: 'asking',
    lastPickedBodyId: null,
    showHint: false,
    attemptsOnCurrent: 0,
  };
}
