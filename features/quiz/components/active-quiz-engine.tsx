"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Timer,
  Pause,
  Play,
  AlertCircle,
  Keyboard,
  HelpCircle,
  PenLine,
  Send,
  Delete,
  CornerDownLeft,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Question } from "../types";
import { QuizResultView, UserAnswerRecord } from "./quiz-result-view";
import { submitQuizAttemptAction } from "../actions/quiz-actions";
import { useLanguage } from "@/components/providers/language-provider";

export type QuizInputMode = "mcq" | "direct";

interface ActiveQuizEngineProps {
  questions: Question[];
  secondsPerQuestion: number;
  attemptId?: string | null;
  inputMode?: QuizInputMode;
  onExit?: () => void;
  onRestart?: () => void;
  arithmetic?: boolean;
  restarting?: boolean;
}

export function ActiveQuizEngine({
  questions,
  secondsPerQuestion,
  attemptId,
  inputMode = "mcq",
  onRestart,
  arithmetic = false,
  restarting = false,
}: ActiveQuizEngineProps) {
  const { language, t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const isUntimed = secondsPerQuestion >= 9999;
  const [timeLeft, setTimeLeft] = useState(isUntimed ? 0 : secondsPerQuestion);
  const [isPaused, setIsPaused] = useState(false);
  const [records, setRecords] = useState<UserAnswerRecord[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  // Direct typing state
  const [typedAnswer, setTypedAnswer] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);
  const runningSince = useRef(0);
  const elapsedBeforePause = useRef(0);
  const lastAnsweredIndex = useRef(-1);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "failed">("idle");

  const elapsedTime = useCallback(() => elapsedBeforePause.current +
    (runningSince.current ? performance.now() - runningSince.current : 0), []);

  function togglePause() {
    if (isPaused) {
      runningSince.current = performance.now();
    } else {
      elapsedBeforePause.current = elapsedTime();
      runningSince.current = 0;
    }
    setIsPaused(!isPaused);
  }

  useEffect(() => {
    runningSince.current = performance.now();
    if (inputMode === "direct") {
      // Auto-focus input on next question
      const timer = setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, inputMode]);

  useEffect(() => {
    if (!isPaused && !isFinished && inputMode === "direct") inputRef.current?.focus({ preventScroll: true });
  }, [isPaused, isFinished, inputMode]);

  const currentQuestion = questions[currentIndex];

  // Handle answer selection / submission
  const handleSelectAnswer = useCallback(
    async (option: string | null) => {
      if (!currentQuestion || isPaused || lastAnsweredIndex.current >= currentIndex) return;
      lastAnsweredIndex.current = currentIndex;
      const elapsed = Math.round(elapsedTime());
      if (!isUntimed && elapsed >= secondsPerQuestion * 1000) option = null;
      const timeTakenMs = isUntimed ? elapsed : Math.min(elapsed, secondsPerQuestion * 1000);
      const normalized = arithmetic && inputMode === "direct" && option !== null ? String(Number(option)) : option?.trim();
      const isCorrect = option !== null && normalized === currentQuestion.answer.trim();

      const record: UserAnswerRecord = {
        question: currentQuestion,
        selectedOption: option,
        isCorrect,
        timeTakenMs,
      };

      const updatedRecords = [...records, record];
      setRecords(updatedRecords);

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
        setTypedAnswer("");
        setTimeLeft(isUntimed ? 0 : secondsPerQuestion);
        elapsedBeforePause.current = 0;
        runningSince.current = performance.now();
      } else {
        setIsFinished(true);
        if (!arithmetic || (attemptId && !attemptId.startsWith("guest-session"))) {
          setSaveStatus("saving");
          try {
            const result = await submitQuizAttemptAction({
              attemptId,
              moduleId: currentQuestion.moduleId,
              lessonId: currentQuestion.lessonId,
              records: updatedRecords,
            });
            setSaveStatus(result.success ? "idle" : "failed");
          } catch {
            setSaveStatus("failed");
          }
        }
      }
    },
    [currentQuestion, currentIndex, questions.length, records, secondsPerQuestion, isUntimed, attemptId, elapsedTime, isPaused, arithmetic, inputMode]
  );

  // Submit direct typed answer
  const handleSubmitDirectAnswer = useCallback(() => {
    const trimmed = typedAnswer.trim();
    if (!/^-?\d+$/.test(trimmed)) return;
    handleSelectAnswer(trimmed);
  }, [typedAnswer, handleSelectAnswer]);

  // Timer effect (countdown or stopwatch for untimed)
  useEffect(() => {
    if (isPaused || isFinished || !currentQuestion) return;

    const timer = setInterval(() => {
      const elapsed = elapsedTime();
      const remaining = secondsPerQuestion * 1000 - elapsed;
      setTimeLeft(isUntimed ? Math.floor(elapsed / 1000) : Math.max(0, Math.ceil(remaining / 1000)));
      if (!isUntimed && remaining <= 0) void handleSelectAnswer(null);
    }, 100);

    return () => clearInterval(timer);
  }, [currentQuestion, elapsedTime, isPaused, isFinished, isUntimed, secondsPerQuestion, handleSelectAnswer]);

  // Keyboard shortcuts: 1-4 for MCQ only
  useEffect(() => {
    if (!currentQuestion || isPaused || isFinished || inputMode === "direct") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey ||
        (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest("input, textarea, select")))) return;
      const key = e.key.toUpperCase();
      let selectedIdx = -1;

      if (["1", "A"].includes(key)) selectedIdx = 0;
      if (["2", "B"].includes(key)) selectedIdx = 1;
      if (["3", "C"].includes(key)) selectedIdx = 2;
      if (["4", "D"].includes(key)) selectedIdx = 3;

      if (selectedIdx >= 0 && selectedIdx < currentQuestion.options.length) {
        handleSelectAnswer(currentQuestion.options[selectedIdx]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused, isFinished, inputMode, currentQuestion, handleSelectAnswer]);

  const handleRestart = () => {
    if (arithmetic && onRestart) {
      onRestart();
      return;
    }
    lastAnsweredIndex.current = -1;
    elapsedBeforePause.current = 0;
    setCurrentIndex(0);
    setRecords([]);
    setIsFinished(false);
    setIsPaused(false);
    setTypedAnswer("");
    setTimeLeft(isUntimed ? 0 : secondsPerQuestion);
    runningSince.current = performance.now();
    if (onRestart) {
      onRestart();
    }
  };

  if (!currentQuestion) {
    return <p role="status">{language === "id" ? "Soal belum tersedia." : "No questions available."}</p>;
  }

  if (isFinished) {
    return (
      <>
      {saveStatus !== "idle" && (
        <p role="status" className="text-sm text-muted-foreground">
          {saveStatus === "saving" ? t.common.loading : language === "id" ? "Hasil sesi belum tersimpan ke akun." : "This session’s results could not be saved to your account."}
        </p>
      )}
      <QuizResultView
        records={records}
        totalQuestions={questions.length}
        onRestart={handleRestart}
        restarting={restarting || saveStatus === "saving"}
        arithmetic={arithmetic}
      />
      </>
    );
  }

  const progressPercent = Math.round(
    ((arithmetic ? currentIndex : currentIndex + 1) / questions.length) * 100
  );

  let timerColorClass = "text-emerald-500 border-emerald-500/30 bg-emerald-500/10";
  if (!isUntimed) {
    const timerRatio = timeLeft / secondsPerQuestion;
    if (timerRatio <= 0.3) {
      timerColorClass = "text-destructive border-destructive/30 bg-destructive/10 animate-pulse";
    } else if (timerRatio <= 0.6) {
      timerColorClass = "text-amber-500 border-amber-500/30 bg-amber-500/10";
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Top Header Bar: Question Counter & Timer */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-border bg-card shadow-xs">
        <div className={arithmetic ? "min-w-0 flex-1 space-y-1.5" : "space-y-1"}>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs font-semibold">
              {t.quiz.questionCounter} {currentIndex + 1} / {questions.length}
            </Badge>
            <Badge variant="secondary" className="text-[10px]">
              {currentQuestion.category}
            </Badge>
          </div>
          <Progress aria-label={t.quiz.questionCounter} value={progressPercent} className={arithmetic ? "mt-1.5 h-1.5 w-full" : "mt-1.5 h-1.5 w-28 sm:w-48"} />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold font-mono transition-colors ${timerColorClass}`}
          >
            <Timer className="h-4 w-4" />
            <span>{isUntimed && arithmetic
              ? (language === "id" ? "Tanpa batas" : "Untimed")
              : isUntimed ? `${timeLeft} ${t.common.secondsShort} (${t.common.practicing})` : `${timeLeft} ${t.common.secondsShort}`}</span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={togglePause}
            aria-label={isPaused ? t.common.resume : t.common.pause}
            title={isPaused ? t.common.resume : t.common.pause}
            className="touch-tap"
          >
            {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Paused Overlay State */}
      {isPaused ? (
        <Card className="border-amber-500/40 bg-card p-12 text-center shadow-lg space-y-4">
          <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
          <h2 className="text-2xl font-bold">{t.quiz.pausedTitle}</h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            {t.quiz.pausedDesc}
          </p>
          <Button onClick={togglePause} size="lg" className="gap-2 font-bold shadow-md">
            <Play className="h-4 w-4 fill-current" />
            {t.quiz.resumeBtn}
          </Button>
        </Card>
      ) : (
        /* Active Question Card */
        <Card className={arithmetic ? "border-border bg-card shadow-none" : "border-border/80 bg-card shadow-md"}>
          <CardHeader className="space-y-2 pb-4">
            <div className="flex justify-between items-center text-xs text-muted-foreground font-medium">
              <span hidden={arithmetic}>
                {t.common.difficulty}:{" "}
                {currentQuestion.difficulty === "Easy"
                  ? t.common.easy
                  : currentQuestion.difficulty === "Medium"
                  ? t.common.medium
                  : t.common.hard}
              </span>
              {inputMode === "direct" ? (
                <span className="flex items-center gap-1 text-primary font-semibold">
                  <PenLine className="h-3.5 w-3.5" />
                  {t.quiz.essayModeBadge}
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Keyboard className="h-3.5 w-3.5" />
                  {t.quiz.keysShortcuts}
                </span>
              )}
            </div>
            {arithmetic ? (
              <h1 className="break-words pt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {currentQuestion.expression ? (
                  <>
                    <span className="block text-sm font-medium tracking-normal text-muted-foreground">
                      {currentQuestion.moduleId === "mod-arithmetic-remainder"
                        ? (language === "id" ? "Berapa sisa pembagiannya?" : "What is the remainder?")
                        : (language === "id" ? "Berapa hasilnya?" : "What is the result?")}
                    </span>
                    <span className="mt-2 block text-4xl tabular-nums sm:text-5xl">{currentQuestion.expression}</span>
                  </>
                ) : currentQuestion.question}
              </h1>
            ) : (
              <CardTitle className="text-2xl sm:text-3xl font-extrabold text-foreground pt-2">
                {currentQuestion.question}
              </CardTitle>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            {inputMode === "direct" ? (
              /* Direct Typing / Active Recall (Essay) Interface */
              <div className="space-y-5 pt-2">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                  <div className="relative flex-1">
                    <input
                      ref={inputRef}
                      type="text"
                      inputMode="numeric"
                      aria-label={t.quiz.typeAnswerPlaceholder}
                      autoComplete="off"
                      pattern="[0-9]*"
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value.replace(/[^0-9-]/g, ""))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.repeat && !e.nativeEvent.isComposing) {
                          e.preventDefault();
                          handleSubmitDirectAnswer();
                        }
                      }}
                      placeholder={t.quiz.typeAnswerPlaceholder}
                      className="w-full h-14 px-4 text-2xl sm:text-3xl font-mono font-bold tracking-wider rounded-xl border-2 border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none bg-background text-foreground transition-all shadow-inner"
                      autoFocus
                    />
                    {typedAnswer && (
                      <button
                        type="button"
                        onClick={() => {
                          setTypedAnswer("");
                          inputRef.current?.focus();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground hover:text-foreground px-2 py-1 rounded bg-muted/60"
                        title={t.quiz.clear}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    onClick={handleSubmitDirectAnswer}
                    disabled={!/^-?\d+$/.test(typedAnswer.trim())}
                    className="h-14 px-7 gap-2 text-base font-bold shadow-md cursor-pointer shrink-0 touch-tap"
                  >
                    <Send className="h-4 w-4" />
                    {t.quiz.submitAnswer}
                  </Button>
                </div>

                {/* Tactile Virtual Numpad */}
                <div className={arithmetic ? "mx-auto max-w-xs space-y-2 pt-2 sm:hidden" : "mx-auto max-w-xs space-y-2 pt-2"}>
                  <div className="grid grid-cols-3 gap-2">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        onClick={() => {
                          setTypedAnswer((prev) => prev + digit);
                          inputRef.current?.focus();
                        }}
                        className="h-12 rounded-xl border border-border/80 bg-card hover:bg-primary/10 hover:border-primary/50 text-xl font-bold font-mono text-foreground transition-all active:scale-90 shadow-2xs cursor-pointer touch-tap"
                      >
                        {digit}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setTypedAnswer("");
                        inputRef.current?.focus();
                      }}
                      className="h-12 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-all active:scale-90 cursor-pointer touch-tap"
                    >
                      {t.quiz.clear}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTypedAnswer((prev) => prev + "0");
                        inputRef.current?.focus();
                      }}
                      className="h-12 rounded-xl border border-border/80 bg-card hover:bg-primary/10 hover:border-primary/50 text-xl font-bold font-mono text-foreground transition-all active:scale-90 shadow-2xs cursor-pointer touch-tap"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTypedAnswer((prev) => prev.slice(0, -1));
                        inputRef.current?.focus();
                      }}
                      className="h-12 rounded-xl border border-border/80 bg-muted/40 hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-all active:scale-90 flex items-center justify-center cursor-pointer touch-tap"
                      title={t.quiz.backspace}
                    >
                      <Delete className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-2 text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                  <CornerDownLeft className="h-3.5 w-3.5 text-primary" />
                  <span>{t.quiz.pressEnterTip}</span>
                </div>
              </div>
            ) : (
              /* Multiple Choice Options */
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {currentQuestion.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={(event) => { if (event.detail < 2) void handleSelectAnswer(opt); }}
                      className="p-4 rounded-xl border border-border/80 bg-card hover:border-primary hover:bg-primary/5 transition-all text-left flex items-center justify-between group cursor-pointer shadow-2xs touch-tap active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-7 w-7 rounded-lg bg-muted text-muted-foreground font-bold text-xs flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                          {idx + 1}
                        </div>
                        <span className="text-base font-bold text-foreground">{opt}</span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="pt-4 text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <HelpCircle className="h-3.5 w-3.5" />
                  {t.quiz.shortcutsTip}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
