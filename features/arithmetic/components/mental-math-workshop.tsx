"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { mentalMathTopics } from "../data/mental-math-lessons";
import { localizeMath, makePracticeSet, type MentalMathProblem } from "../services/mental-math";
import { CalculationSteps, MentalMathPractice } from "./mental-math-practice";

export function MentalMathWorkshop() {
  const { language } = useLanguage();
  const id = language === "id";
  const [topicIndex, setTopicIndex] = useState(0);
  const [techniqueIndex, setTechniqueIndex] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [practice, setPractice] = useState<{ id: string; startedAt: number; questions: MentalMathProblem[] } | null>(null);
  const topic = mentalMathTopics[topicIndex];
  const technique = topic.techniques[techniqueIndex];
  const { example } = technique;

  function resetExample() {
    setVisibleSteps(0);
    setPractice(null);
  }

  function beginPractice() {
    setPractice({
      id: crypto.randomUUID(),
      startedAt: Date.now(),
      questions: makePracticeSet(technique.pool, practice?.questions ?? []),
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <header className="space-y-3 border-b pb-5">
        <Link href="/arithmetic" className={buttonVariants({ size: "sm", variant: "outline" })}>
          <ArrowLeft aria-hidden="true" /> {id ? "Aritmatika" : "Arithmetic"}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{id ? "Hitung Cepat" : "Fast Mental Math"}</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          {id ? "Ikuti cara menghitungnya, lalu kerjakan lima soal dengan teknik yang sama." : "Follow the worked example, then solve five problems using the same technique."}
        </p>
      </header>
      <div className="grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label={id ? "Topik hitung cepat" : "Mental math topics"} className="grid grid-cols-2 content-start gap-2 md:grid-cols-1">
          {mentalMathTopics.map((item, index) => (
            <Button
              key={item.title.en}
              type="button"
              aria-pressed={index === topicIndex}
              variant={index === topicIndex ? "default" : "outline"}
              className="h-auto min-h-10 justify-start whitespace-normal text-left"
              onClick={() => {
                if (index === topicIndex) return;
                setTopicIndex(index);
                setTechniqueIndex(0);
                resetExample();
              }}
            >
              {item.title[language]}
            </Button>
          ))}
        </nav>
        <section aria-labelledby="mental-math-topic" className="min-w-0 space-y-5 rounded-xl border bg-card p-4 sm:p-6">
          <h2 id="mental-math-topic" className="text-2xl font-bold">{topic.title[language]}</h2>
          {topic.techniques.length > 1 && (
            <div className="space-y-2">
              <Label htmlFor="mental-math-technique">{id ? "Teknik" : "Technique"}</Label>
              <select
                id="mental-math-technique"
                className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={techniqueIndex}
                onChange={(event) => { setTechniqueIndex(Number(event.target.value)); resetExample(); }}
              >
                {topic.techniques.map((item, index) => <option key={item.title.en} value={index}>{item.title[language]}</option>)}
              </select>
            </div>
          )}
          {practice ? (
            <>
              <Button type="button" variant="outline" size="sm" onClick={resetExample}>{id ? "Kembali ke contoh" : "Back to example"}</Button>
              <MentalMathPractice key={practice.id} sessionId={practice.id} startedAt={practice.startedAt} questions={practice.questions} onRepeat={beginPractice} onExample={resetExample} />
            </>
          ) : (
            <>
              <div className="space-y-1">
                <h3 className="font-semibold">{id ? "Yang perlu dipahami" : "What to understand"}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{topic.foundation[language]}</p>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">{technique.title[language]}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{technique.rule[language]}</p>
              </div>
              <div className="space-y-3 rounded-xl border bg-muted/50 p-4">
                <h3 className="text-sm font-semibold">{id ? "Contoh" : "Worked example"}</h3>
                <p className="font-mono text-2xl font-bold tabular-nums">{localizeMath(example.prompt, language)}</p>
                <div aria-live="polite">
                  {visibleSteps > 0 && <CalculationSteps steps={example.steps.slice(0, visibleSteps)} />}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {visibleSteps < example.steps.length ? (
                  <Button type="button" onClick={() => setVisibleSteps(visibleSteps + 1)}>
                    {id ? "Lihat langkah" : "Show step"} {visibleSteps + 1} / {example.steps.length}
                  </Button>
                ) : (
                  <Button type="button" onClick={beginPractice}>{id ? "Mulai latihan" : "Start practice"}</Button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
