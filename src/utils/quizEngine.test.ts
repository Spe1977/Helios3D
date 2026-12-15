import test from 'node:test';
import assert from 'node:assert/strict';
import {BODY_BY_ID} from '../data/solarSystemData';
import {QUIZ_QUESTIONS} from '../data/quizData';
import {
  advanceQuizQuestion,
  createInitialQuizState,
  evaluateQuizPick,
} from './quizEngine';

test('Quiz Data — all 15 missions reference valid celestial bodies with full IT/EN prompts, hints & explanations', () => {
  assert.equal(QUIZ_QUESTIONS.length, 15);
  const seenIds = new Set<string>();

  for (const q of QUIZ_QUESTIONS) {
    assert.ok(!seenIds.has(q.id), `Duplicate quiz question ID: ${q.id}`);
    seenIds.add(q.id);
    assert.ok(BODY_BY_ID.has(q.targetBodyId), `Invalid target body: ${q.targetBodyId}`);
    assert.ok(q.prompt.it.length > 15 && q.prompt.en.length > 15);
    assert.ok(q.hint.it.length > 10 && q.hint.en.length > 10);
    assert.ok(q.explanation.it.length > 15 && q.explanation.en.length > 15);
  }

  const targets = new Set(QUIZ_QUESTIONS.map((q) => q.targetBodyId));
  assert.ok(targets.has('vesta'));
  assert.ok(targets.has('comet_67p'));
  assert.ok(targets.has('iapetus'));
});

test('Quiz Engine — evaluates wrong answers, tracks retries, and preserves score until right body is picked', () => {
  let state = createInitialQuizState(3);
  assert.equal(state.currentIndex, 0);
  assert.equal(state.status, 'asking');
  assert.equal(state.score, 0);
  assert.equal(state.bestScore, 3);
  assert.equal(state.showHint, false);

  const target = QUIZ_QUESTIONS[0].targetBodyId;
  const wrongA = target === 'earth' ? 'mars' : 'earth';
  const wrongB = target === 'saturn' ? 'venus' : 'saturn';

  state = evaluateQuizPick(state, wrongA);
  assert.equal(state.status, 'wrong');
  assert.equal(state.score, 0);
  assert.equal(state.attemptsOnCurrent, 1);
  assert.equal(state.lastPickedBodyId, wrongA);

  state = evaluateQuizPick(state, wrongB);
  assert.equal(state.status, 'wrong');
  assert.equal(state.score, 0);
  assert.equal(state.attemptsOnCurrent, 2);

  state = evaluateQuizPick(state, target);
  assert.equal(state.status, 'correct');
  assert.equal(state.score, 1);
  assert.equal(state.bestScore, 3); // Does not overwrite higher prior bestScore
});

test('Quiz Engine — prevents duplicate points on repeated clicks and resets hint/attempts on advance', () => {
  let state = createInitialQuizState(0);
  state = {...state, showHint: true};

  const target0 = QUIZ_QUESTIONS[0].targetBodyId;
  state = evaluateQuizPick(state, target0);
  assert.equal(state.score, 1);
  assert.equal(state.bestScore, 1);

  // Clicking again while status is already 'correct' must not award extra points
  const dup = evaluateQuizPick(state, target0);
  assert.equal(dup.score, 1);

  const next = advanceQuizQuestion(state);
  assert.equal(next.currentIndex, 1);
  assert.equal(next.status, 'asking');
  assert.equal(next.showHint, false);
  assert.equal(next.attemptsOnCurrent, 0);
  assert.equal(next.lastPickedBodyId, null);
});

test('Quiz Engine — completes cleanly after all 15 missions, ignores post-completion clicks, and preserves bestScore on restart', () => {
  let state = createInitialQuizState(2);

  for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
    state = evaluateQuizPick(state, QUIZ_QUESTIONS[i].targetBodyId);
    assert.equal(state.status, 'correct');
    state = advanceQuizQuestion(state);
  }

  assert.equal(state.status, 'completed');
  assert.equal(state.score, QUIZ_QUESTIONS.length);
  assert.equal(state.bestScore, QUIZ_QUESTIONS.length);

  // Picking or advancing after completion is a safe no-op
  const afterPick = evaluateQuizPick(state, 'earth');
  assert.equal(afterPick.status, 'completed');
  assert.equal(afterPick.score, QUIZ_QUESTIONS.length);

  // Restarting resets run score while keeping bestScore intact
  const restarted = createInitialQuizState(state.bestScore);
  assert.equal(restarted.score, 0);
  assert.equal(restarted.currentIndex, 0);
  assert.equal(restarted.status, 'asking');
  assert.equal(restarted.bestScore, QUIZ_QUESTIONS.length);
});
