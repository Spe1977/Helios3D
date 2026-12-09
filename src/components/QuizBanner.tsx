import React from 'react';
import {CheckCircle2, Compass, HelpCircle, RotateCcw, Trophy, X, XCircle} from 'lucide-react';
import {QUIZ_QUESTIONS} from '../data/quizData';
import type {Dictionary} from '../data/i18n';
import type {Language} from '../types/astronomy';
import type {QuizState} from '../utils/quizEngine';

interface QuizBannerProps {
  quiz: QuizState;
  language: Language;
  dict: Dictionary;
  isLimMode: boolean;
  onOpenCatalog?: () => void;
  onShowHint: () => void;
  onNext: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export const QuizBanner: React.FC<QuizBannerProps> = ({
  quiz,
  language,
  dict,
  isLimMode,
  onOpenCatalog,
  onShowHint,
  onNext,
  onRestart,
  onExit,
}) => {
  const question = QUIZ_QUESTIONS[quiz.currentIndex];

  return (
    <section
      aria-label={dict.quizTitle}
      data-testid="quiz-banner"
      className="observatory-surface observatory-scroll fixed left-1/2 top-[60px] sm:top-[68px] z-25 w-[calc(100%-16px)] sm:w-[calc(100%-24px)] max-w-xl max-h-[calc(100dvh-8.75rem-env(safe-area-inset-bottom))] overflow-y-auto -translate-x-1/2 rounded-xl border-amber-400/40 p-3.5 sm:p-4 text-slate-100"
    >
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-semibold text-amber-300 truncate">{dict.quizTitle}</span>
          {quiz.status !== 'completed' && (
            <>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {quiz.currentIndex + 1}/{QUIZ_QUESTIONS.length}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono tabular-nums text-slate-200 whitespace-nowrap">
            {dict.quizScore}: <strong className="text-amber-300">{quiz.score}</strong>
          </span>
          <span className="hidden sm:inline font-mono tabular-nums text-slate-400 whitespace-nowrap">
            {dict.quizBestScore}: {quiz.bestScore}
          </span>
          <button
            type="button"
            onClick={onExit}
            aria-label={dict.quizExit}
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {quiz.status === 'completed' ? (
        <div className="mt-3 flex flex-col items-center text-center py-2">
          <Trophy className="h-8 w-8 text-amber-400" aria-hidden="true" />
          <h3 className="mt-2 font-display text-lg font-bold text-slate-50">
            {dict.quizCompletedTitle}
          </h3>
          <p className="mt-1 text-xs text-slate-300">{dict.quizCompletedSub}</p>
          <p className="mt-2 font-mono text-base font-bold tabular-nums text-amber-300">
            {quiz.score} / {QUIZ_QUESTIONS.length}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.quizRestart}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-slate-700 bg-[#131B2E] px-4 py-2 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
            >
              {dict.quizExit}
            </button>
          </div>
        </div>
      ) : (
        question && (
          <div className="mt-2.5 space-y-2.5">
            <p
              className={`font-medium leading-snug text-slate-50 ${
                isLimMode ? 'text-base' : 'text-sm'
              }`}
            >
              {question.prompt[language]}
            </p>

            {quiz.status === 'asking' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-400 flex-1 min-w-[160px]">{dict.quizInstruction}</p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenCatalog && (
                    <button
                      type="button"
                      onClick={onOpenCatalog}
                      className="flex md:hidden min-h-9 items-center gap-1 rounded-md border border-slate-700 bg-[#131B2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/60 transition-colors whitespace-nowrap"
                    >
                      <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      {dict.openCatalog}
                    </button>
                  )}
                  {!quiz.showHint && (
                    <button
                      type="button"
                      onClick={onShowHint}
                      className="flex min-h-9 items-center gap-1 rounded-md border border-slate-700 bg-[#131B2E] px-3 py-1.5 text-xs font-medium text-sky-300 hover:border-sky-400/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.quizHintButton}
                    </button>
                  )}
                </div>
              </div>
            )}

            {quiz.showHint && quiz.status !== 'correct' && (
              <p className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                {question.hint[language]}
              </p>
            )}

            {quiz.status === 'wrong' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                <span className="flex items-center gap-1.5 flex-1 min-w-[160px]">
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  {dict.quizWrong}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {onOpenCatalog && (
                    <button
                      type="button"
                      onClick={onOpenCatalog}
                      className="flex md:hidden min-h-9 items-center gap-1 rounded-md border border-slate-700 bg-[#131B2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/60 transition-colors whitespace-nowrap"
                    >
                      <Compass className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      {dict.openCatalog}
                    </button>
                  )}
                  {!quiz.showHint && (
                    <button
                      type="button"
                      onClick={onShowHint}
                      className="flex min-h-9 items-center gap-1 rounded-md border border-sky-400/35 bg-[#131B2E] px-3 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/70 transition-colors whitespace-nowrap shrink-0"
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.quizHintButton}
                    </button>
                  )}
                </div>
              </div>
            )}

            {quiz.status === 'correct' && (
              <div className="space-y-2.5 rounded-lg border border-emerald-400/45 bg-emerald-500/12 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{dict.quizCorrect}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-100">
                  {question.explanation[language]}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onNext}
                    className="min-h-9 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                  >
                    {dict.quizNext}
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
};
