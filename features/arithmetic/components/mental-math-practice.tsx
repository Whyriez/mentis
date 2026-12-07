"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/ui-states";
import { useLanguage } from "@/components/providers/language-provider";
import { saveCompletedPracticeAction } from "@/features/quiz/actions/quiz-actions";
import { PracticeSaveStatus, type SaveStatus } from "@/features/quiz/components/practice-save-status";
import { checkMentalMathAnswer, localizeMath, type MentalMathProblem } from "../services/mental-math";

export function CalculationSteps({ steps }: { steps: string[] }) {
  const { language } = useLanguage();
  return (
    <ol className="list-decimal space-y-2 pl-6 font-mono text-sm tabular-nums sm:text-base">
      {steps.map((step, index) => <li key={index}>{localizeMath(step, language)}</li>)}
    </ol>
  );
}

export function MentalMathPractice({ sessionId, startedAt, questions, onRepeat, onExample }: {
  sessionId: string;
  startedAt: number;
  questions: MentalMathProblem[];
  onRepeat: () => void;
  onExample: () => void;
}) {
  const { language, t } = useLanguage();
  const id = language === "id";
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const duration = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const problem = questions[index];

  useEffect(() => {
    if (!problem) summary.current?.focus();
    else if (result !== null) next.current?.focus();
    else input.current?.focus();
  }, [problem, result]);

  const hint = problem?.format === "fraction"
    ? (id ? "Gunakan format seperti 3/4. Pecahan senilai diterima." : "Use a format like 3/4. Equivalent fractions are accepted.")
    : problem?.format === "decimal"
      ? (id ? "Gunakan koma atau titik desimal, misalnya 0,72." : "Use a decimal point or comma, for example 0.72.")
      : (id ? "Masukkan bilangan bulat, misalnya 42." : "Enter a whole number, for example 42.");

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!problem || result !== null) return;
    const correct = checkMentalMathAnswer(answer, problem);
    if (correct === null) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    setInvalid(false);
    setResult(correct);
    const correctCount = score + Number(correct);
    setScore(correctCount);
    if (index + 1 === questions.length) {
      duration.current = Math.min(86_400_000, Date.now() - startedAt);
      void save(correctCount);
    }
  }

  async function save(correctCount: number) {
    setSaveStatus("saving");
    try {
      const result = await saveCompletedPracticeAction({
        id: sessionId,
        moduleId: "mod-mental-math-speed",
        totalQuestions: questions.length,
        correctCount,
        durationMs: duration.current,
      });
      setSaveStatus(result.success ? (result.saved ? "idle" : "guest") : "failed");
    } catch {
      setSaveStatus("failed");
    }
  }

  function advance() {
    setIndex(index + 1);
    setAnswer("");
    setResult(null);
  }

  if (!questions.length) {
    return (
      <div>
        <EmptyState
          title={id ? "Belum ada soal" : "No questions available"}
          description={id ? "Kembali ke contoh untuk memilih teknik latihan." : "Return to the example to choose a technique."}
        />
        <Button type="button" onClick={onExample}>{t.common.back}</Button>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="space-y-4">
        <h3 ref={summary} tabIndex={-1} className="text-xl font-bold">{id ? "Latihan selesai" : "Practice complete"}</h3>
        <p>{id ? `${score} dari ${questions.length} jawaban benar.` : `${score} of ${questions.length} answers correct.`}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={saveStatus === "saving"} onClick={onRepeat}>{id ? "Latihan lagi" : "Practice again"}</Button>
          <Button type="button" disabled={saveStatus === "saving"} variant="outline" onClick={onExample}>{id ? "Lihat contoh lagi" : "Review example"}</Button>
        </div>
        <PracticeSaveStatus status={saveStatus} onRetry={() => void save(score)} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{id ? "Soal" : "Question"} {index + 1} / {questions.length}</p>
      <h3 id="mental-math-question" className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">
        {localizeMath(problem.prompt, language)}
      </h3>
      <form onSubmit={check} noValidate className="space-y-3">
        <Label htmlFor="mental-math-answer">{id ? "Jawaban" : "Answer"}</Label>
        <Input
          ref={input}
          id="mental-math-answer"
          aria-describedby={invalid ? "mental-math-question mental-math-error mental-math-hint" : "mental-math-question mental-math-hint"}
          aria-invalid={invalid}
          inputMode={problem.format === "fraction" ? "text" : problem.format === "decimal" ? "decimal" : "numeric"}
          autoComplete="off"
          maxLength={32}
          readOnly={result !== null}
          value={answer}
          onChange={(event) => { setAnswer(event.target.value); setInvalid(false); }}
          className="max-w-xs"
        />
        <p id="mental-math-hint" className="text-sm text-muted-foreground">{hint}</p>
        {invalid && <p id="mental-math-error" role="alert" className="text-sm text-destructive">{id ? "Periksa format jawabanmu." : "Check your answer format."}</p>}
        {result === null && <Button type="submit">{id ? "Periksa jawaban" : "Check answer"}</Button>}
      </form>
      {result !== null && (
        <div className="space-y-3 rounded-xl border bg-muted/50 p-4">
          <p role="status" className="font-semibold">{result ? t.common.correct : t.common.incorrect}</p>
          <CalculationSteps steps={problem.steps} />
          <Button ref={next} type="button" onClick={advance}>
            {index + 1 === questions.length ? (id ? "Lihat hasil" : "See results") : t.common.next}
          </Button>
        </div>
      )}
    </div>
  );
}
