"use server";

import { QuizRepository } from "../repositories/quiz-repository";
import { UserAnswerRecord } from "../components/quiz-result-view";
import { Question } from "../types";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const repository = new QuizRepository();
const arithmeticModule = /^mod-arithmetic-(multiplication|subtraction|division|addition|remainder|zero|mixed)$/;
const mentalMathModule = "mod-mental-math-speed";
const uuid = z.string().uuid();
const answerRecords = z.array(z.object({
  question: z.object({ id: z.string().max(150) }),
  selectedOption: z.string().max(250).nullable(),
  isCorrect: z.boolean(),
  timeTakenMs: z.number().int().nonnegative(),
})).min(1).max(100);

export async function getDrillQuestionsAction(
  moduleSlug: string = "multiplication",
  difficulty: "Easy" | "Medium" | "Hard" = "Medium",
  count: number = 10
): Promise<Question[]> {
  return repository.getQuestions(moduleSlug, difficulty, count);
}

const practiceSummary = z.object({
  id: uuid,
  moduleId: z.union([z.string().regex(arithmeticModule), z.literal(mentalMathModule)]),
  totalQuestions: z.number().int().min(1).max(100),
  correctCount: z.number().int().min(0).max(100),
  durationMs: z.number().int().min(0).max(86_400_000),
});

export async function saveCompletedPracticeAction(summary: z.input<typeof practiceSummary>) {
  const parsed = practiceSummary.safeParse(summary);
  if (!parsed.success || parsed.data.correctCount > parsed.data.totalQuestions) return { success: false };

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (!user) return { success: !error || error.name === "AuthSessionMissingError", saved: false };
  const saved = await repository.saveCompletedPractice({
    ...parsed.data,
    userId: user.id,
    score: Math.round(parsed.data.correctCount / parsed.data.totalQuestions * 100),
  });
  if (saved) revalidatePath("/(dashboard)", "layout");
  return { success: saved, saved };
}

export async function submitQuizAttemptAction(payload: {
  attemptId?: string | null;
  moduleId?: string;
  lessonId?: string;
  records: UserAnswerRecord[];
}): Promise<{ success: boolean; score: number; accuracy: number }> {
  const { attemptId } = payload;
  const parsed = answerRecords.safeParse(payload.records);
  if (!parsed.success) {
    return { success: false, score: 0, accuracy: 0 };
  }

  const records = parsed.data;
  const totalQuestions = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  // If real attemptId exists or user is authenticated, update database
  if (attemptId && !attemptId.startsWith("guest-session")) {
    if (!uuid.safeParse(attemptId).success) return { success: false, score: 0, accuracy: 0 };
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, score: 0, accuracy: 0 };
    const { data: attempt } = await supabase.from("quiz_attempts")
      .select("total_questions, finished_at, score")
      .eq("id", attemptId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!attempt || attempt.total_questions !== totalQuestions) {
      return { success: false, score: 0, accuracy: 0 };
    }
    if (attempt.finished_at) {
      revalidatePath("/(dashboard)", "layout");
      return { success: true, score: attempt.score, accuracy: attempt.score };
    }
    const formattedAnswers = records.map((r) => ({
      questionId: r.question.id,
      selectedAnswer: r.selectedOption,
      isCorrect: r.isCorrect,
      timeTakenMs: r.timeTakenMs,
    }));

    const generated = arithmeticModule.test(payload.moduleId ?? "") &&
      formattedAnswers.every((answer) => answer.questionId.startsWith("gen-"));
    if (!generated && !(await repository.saveQuizAnswers(attemptId, formattedAnswers))) {
      return { success: false, score: 0, accuracy: 0 };
    }
    if (!(await repository.finalizeQuizAttempt(attemptId, accuracy))) {
      return { success: false, score: 0, accuracy: 0 };
    }

    if (!generated && payload.moduleId && uuid.safeParse(payload.lessonId).success && payload.lessonId) {
      await repository.updateLearningProgress(user.id, payload.moduleId, payload.lessonId, accuracy);
    }
    revalidatePath("/(dashboard)", "layout");
  }

  return {
    success: true,
    score: accuracy,
    accuracy,
  };
}
