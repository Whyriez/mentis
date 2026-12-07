"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Check, Zap } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/language-provider";
import { ActiveQuizEngine, type QuizInputMode } from "@/features/quiz/components/active-quiz-engine";
import { saveCompletedPracticeAction } from "@/features/quiz/actions/quiz-actions";
import type { UserAnswerRecord } from "@/features/quiz/components/quiz-result-view";
import "./arithmetic-workspace.css";
import type { Question } from "@/features/quiz/types";
import type { ArithmeticOperation, ArithmeticTier } from "../services/arithmetic-generator";

interface ArithmeticQuizViewProps {
  initialOperation?: ArithmeticOperation;
  initialTier?: ArithmeticTier;
  initialMode?: QuizInputMode;
  onBackToOverview?: () => void;
}

interface Drill {
  key: string;
  questions: Question[];
}

const questionCounts = [5, 10, 15, 20, 30, 50, 75, 100];
const optionClass = "arithmetic-choice";

export function ArithmeticQuizView({
  initialOperation = "multiplication",
  initialTier = "1-10",
  initialMode = "direct",
  onBackToOverview,
}: ArithmeticQuizViewProps) {
  const { language, t } = useLanguage();
  const id = language === "id";
  const [operation, setOperation] = useState(initialOperation);
  const [tier, setTier] = useState(initialTier);
  const [inputMode, setInputMode] = useState(initialMode);
  const [questionCount, setQuestionCount] = useState(20);
  const [seconds, setSeconds] = useState(0);
  const [drill, setDrill] = useState<Drill | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const launching = useRef(false);


  const operations: { value: ArithmeticOperation; label: string; symbol: string }[] = [
    { value: "multiplication", label: t.arithmetic.multiplication, symbol: "×" },
    { value: "division", label: t.arithmetic.division, symbol: "÷" },
    { value: "subtraction", label: t.arithmetic.subtraction, symbol: "−" },
    { value: "remainder", label: id ? "Sisa bagi" : "Remainder", symbol: "%" },
    { value: "zero", label: id ? "Kali nol" : "Times zero", symbol: "×0" },
    { value: "addition", label: t.arithmetic.addition, symbol: "+" },
    { value: "mixed", label: id ? "Campuran" : "Mixed", symbol: "±" },
  ];

  const getTiersForOperation = (op: ArithmeticOperation): Array<{ id: ArithmeticTier; label: string; desc: string }> => {
    if (op === "zero") return [];
    if (op === "remainder" || op === "mixed") {
      return [
        { id: op === "mixed" ? "1-10" : "1-20", label: id ? "Dasar" : "Basic", desc: id ? "Angka lebih kecil" : "Smaller numbers" },
        { id: "1-100", label: id ? "Lanjutan" : "Advanced", desc: id ? "Angka lebih besar" : "Larger numbers" },
      ];
    }
    if (op === "multiplication") {
      return [
        { id: "1-10", label: id ? "Dasar · Faktor 2–9" : "Foundation · Factors 2–9", desc: id ? "Latih 36 pasangan faktor. Sesi panjang mengacak ulang pasangan setelah semuanya muncul." : "Practice 36 factor pairs. Longer sessions reshuffle after every pair has appeared." },
        { id: "1-20", label: t.arithmetic.tier1to20Title, desc: t.arithmetic.tier1to20Desc },
        { id: "1-30", label: t.arithmetic.tier1to30Title, desc: t.arithmetic.tier1to30Desc },
        { id: "1-100", label: t.arithmetic.tier1to100Title, desc: t.arithmetic.tier1to100Desc },
      ];
    }
    if (op === "subtraction") {
      return [
        { id: "1-20", label: t.arithmetic.subTier1Title, desc: t.arithmetic.subTier1Desc },
        { id: "1-50", label: t.arithmetic.subTier2Title, desc: t.arithmetic.subTier2Desc },
        { id: "1-100", label: t.arithmetic.subTier3Title, desc: t.arithmetic.subTier3Desc },
        { id: "1-1000", label: t.arithmetic.subTier4Title, desc: t.arithmetic.subTier4Desc },
      ];
    }
    if (op === "division") {
      return [
        { id: "1-10", label: t.arithmetic.divTier1Title, desc: t.arithmetic.divTier1Desc },
        { id: "1-20", label: t.arithmetic.divTier2Title, desc: t.arithmetic.divTier2Desc },
        { id: "1-50", label: t.arithmetic.divTier3Title, desc: t.arithmetic.divTier3Desc },
        { id: "1-100", label: t.arithmetic.divTier4Title, desc: t.arithmetic.divTier4Desc },
      ];
    }
    return [
      { id: "1-20", label: language === "id" ? "Tier 1: Penjumlahan 1–20" : "Tier 1: Addition 1–20", desc: language === "id" ? "Refleks dasar buat 10/20" : "Basic reflex make 10/20" },
      { id: "1-50", label: language === "id" ? "Tier 2: Penjumlahan Kompensasi" : "Tier 2: Compensation Addition", desc: language === "id" ? "Kompensasi +19, +29" : "Add nearby tens and subtract 1" },
      { id: "1-100", label: language === "id" ? "Tier 3: Penjumlahan Puluhan" : "Tier 3: Tens Addition", desc: language === "id" ? "Jumlahkan dari kiri ke kanan" : "Left-to-right addition" },
      { id: "1-1000", label: language === "id" ? "Tier 4: Penjumlahan Ratusan" : "Tier 4: Hundreds Addition", desc: language === "id" ? "Kalkulasi mental 3 digit" : "3-digit mental addition" },
    ];
  };

  const availableTiers = getTiersForOperation(operation);
  const selectedTier = availableTiers.find((item) => item.id === tier) ?? availableTiers[0];
  const activeTier = selectedTier?.id ?? "1-10";
  const selectedOperation = operations.find((item) => item.value === operation);

  async function launch() {
    if (launching.current) return;
    launching.current = true;
    setIsLoading(true);
    setError(false);
    try {
      const { generateArithmeticQuestions } = await import("../services/arithmetic-generator");
      const questions = generateArithmeticQuestions({ operation, tier: activeTier, count: questionCount, language });
      if (questions.length !== questionCount) {
        setError(true);
        return;
      }
      setDrill({ key: crypto.randomUUID(), questions });
      window.scrollTo({ top: 0 });
    } catch {
      setError(true);
    } finally {
      launching.current = false;
      setIsLoading(false);
    }
  }

  const errorMessage = id ? "Soal belum berhasil disiapkan. Coba mulai lagi." : "Questions could not be prepared. Try starting again.";

  if (drill) {
    const saveSession = (records: UserAnswerRecord[]) => saveCompletedPracticeAction({
      id: drill.key,
      moduleId: `mod-arithmetic-${operation}`,
      totalQuestions: records.length,
      correctCount: records.filter((record) => record.isCorrect).length,
      durationMs: Math.min(86_400_000, records.reduce((total, record) => total + record.timeTakenMs, 0)),
    });
    return (
      <div className="arithmetic-workspace arithmetic-session mx-auto max-w-4xl px-3 pb-4 pt-2 sm:px-8">
        <Button type="button" variant="ghost" disabled={isLoading} className="-ml-3 gap-2 text-muted-foreground" onClick={() => setDrill(null)}>
          <ArrowLeft className="size-4" />
          {id ? "Pengaturan latihan" : "Practice settings"}
        </Button>
        {error && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
        <ActiveQuizEngine
          key={drill.key}
          questions={drill.questions}
          secondsPerQuestion={seconds || 9999}
          onComplete={saveSession}
          inputMode={inputMode}
          onRestart={launch}
          restarting={isLoading}
          arithmetic
        />
      </div>
    );
  }

  return (
    <section className="arithmetic-workspace mx-auto max-w-6xl px-4 pb-7 pt-5 sm:px-8 sm:pb-9 lg:px-12">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[var(--arithmetic-line)] pb-5 sm:mb-7 sm:pb-7">
        <div>
          <h1 className="arithmetic-title text-4xl leading-none sm:text-6xl lg:text-7xl">
            {id ? "Latihan aritmatika" : "Arithmetic practice"}
          </h1>
          <p className="mt-3 text-sm text-[var(--arithmetic-muted)] sm:text-base">
            {id ? "Pilih operasi, jumlah soal, dan waktu menjawab." : "Choose an operation, session length, and time limit."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onBackToOverview && <Button type="button" variant="ghost" onClick={onBackToOverview} className="gap-2 text-[var(--arithmetic-ink)]"><BookOpen className="size-4" />{id ? "Materi dan rumus" : "Lessons and formulas"}</Button>}
          <Link href="/arithmetic/hitung-cepat" className={buttonVariants({ variant: "outline" })}>
            <Zap aria-hidden="true" /> {id ? "Hitung Cepat" : "Fast Mental Math"}
          </Link>
        </div>
      </header>
      <form className="grid items-start gap-5 lg:grid-cols-[1fr_20rem] lg:gap-9" onSubmit={(event) => {
        event.preventDefault();
        void launch();
      }}>
        <fieldset disabled={isLoading} className="min-w-0 space-y-5">
          <fieldset className="min-w-0">
            <legend className="mb-3 text-sm font-semibold">{t.arithmetic.selectOperation}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {operations.map(({ value, label, symbol }) => (
                <label key={value} className={value === "mixed" ? "col-span-full min-w-0" : "min-w-0"}>
                  <input className="peer sr-only" type="radio" name="operation" value={value} checked={value === operation} onChange={() => {
                    setOperation(value);
                    setTier(getTiersForOperation(value)[0]?.id ?? "1-10");
                  }} />
                  <span className={`arithmetic-operation ${value === "mixed" ? "arithmetic-operation-mixed" : ""}`}>
                    <span aria-hidden="true" className="arithmetic-symbol">{symbol}</span>
                    <span>{label}</span>
                    {value === operation && <Check aria-hidden="true" className="arithmetic-check size-4" />}
                  </span>
                </label>
              ))}
            </div>
            {operation === "multiplication" && <p className="mt-3 text-sm text-muted-foreground">{id ? "Faktor 0, 1, dan kelipatan 10 dilewati." : "Factors of 0, 1, and multiples of 10 are skipped."}</p>}
          </fieldset>

          {selectedTier && (
            <div className="border-t border-[var(--arithmetic-line)] pt-4">
              <label htmlFor="arithmetic-tier" className="text-sm font-semibold">{id ? "Tingkat kesulitan" : "Difficulty"}</label>
              <select id="arithmetic-tier" value={activeTier} onChange={(event) => {
                const next = availableTiers.find((item) => item.id === event.target.value);
                if (next) setTier(next.id);
              }} className="mt-2 min-h-11 w-full rounded-md border border-[var(--arithmetic-line)] bg-[var(--arithmetic-surface)] px-3 text-sm">
                {availableTiers.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <p className="mt-2 text-sm text-muted-foreground">{selectedTier.desc}</p>
            </div>
          )}

          <fieldset className="min-w-0 border-t border-[var(--arithmetic-line)] pt-4">
            <legend className="sr-only">{t.quiz.inputModeLabel}</legend>
            <p aria-hidden="true" className="mb-3 text-sm font-semibold">{t.quiz.inputModeLabel}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["direct", "mcq"] as const).map((value) => (
                <label key={value}>
                  <input className="peer sr-only" type="radio" name="inputMode" value={value} checked={value === inputMode} onChange={() => setInputMode(value)} />
                  <span className={optionClass}>{value === "direct" ? (id ? "Ketik jawaban" : "Type an answer") : (id ? "Pilihan ganda" : "Multiple choice")}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </fieldset>

        <fieldset disabled={isLoading} className="arithmetic-ticket min-w-0 space-y-4 p-4 sm:p-5 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between gap-2 border-b border-[var(--arithmetic-line)] pb-3">
            <span className="arithmetic-title text-5xl tabular-nums">{questionCount}</span>
            <span className="text-right text-sm text-[var(--arithmetic-muted)]">{t.common.questions} · {selectedOperation?.label}</span>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t.arithmetic.questionCount}</legend>
            <div className="grid grid-cols-4 gap-2">
              {questionCounts.map((count) => (
                <label key={count}>
                  <input className="peer sr-only" type="radio" name="count" value={count} checked={count === questionCount} onChange={() => setQuestionCount(count)} />
                  <span className={`${optionClass} tabular-nums`}>{count}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="arithmetic-timer" className="text-sm font-semibold">{t.arithmetic.timerPerQuestion}</label>
            <select id="arithmetic-timer" value={seconds} onChange={(event) => setSeconds(Number(event.target.value))} className="mt-2 min-h-11 w-full rounded-md border border-[var(--arithmetic-line)] bg-[var(--arithmetic-surface)] px-3 text-sm">
              <option value={0}>{id ? "Tanpa batas waktu" : "Untimed"}</option>
              {[5, 10, 15].map((value) => <option key={value} value={value}>{value} {id ? "detik" : "seconds"}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            {error && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
            <Button type="submit" size="lg" className="arithmetic-primary min-h-12 w-full justify-between">
              {isLoading ? t.common.loading : (id ? "Mulai latihan" : "Start practice")}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
