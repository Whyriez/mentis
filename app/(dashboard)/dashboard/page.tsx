import { LearnerTerm, Localized as L } from "@/components/ui/localized";
import { Metadata } from "next";
import { Brain, AlertTriangle, CheckCircle2, Activity } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/supabase/server";
import { getLearnerProfile } from "@/features/gamification/repositories/gamification-repository";
import { ContinueLearningCard } from "@/features/dashboard/components/continue-learning-card";
import { TodaysGoalCard } from "@/features/dashboard/components/todays-goal-card";
import { CurrentStreakCard } from "@/features/dashboard/components/current-streak-card";
import { LatestQuizCard } from "@/features/dashboard/components/latest-quiz-card";
import { OverallProgressCard } from "@/features/dashboard/components/overall-progress-card";
import { AnalyticsService } from "@/features/analytics/services/analytics-service";
import { RoadmapService } from "@/features/roadmap/services/roadmap-service";
import { GamificationService } from "@/features/gamification/services/gamification-service";
import { DailyMissionWidget } from "@/features/roadmap/components/daily-mission-widget";
import { ReviewQueueWidget } from "@/features/roadmap/components/review-queue-widget";
import { XPLevelCard } from "@/features/gamification/components/xp-level-card";
import { StreakWidget } from "@/features/gamification/components/streak-widget";
import { AchievementsGrid } from "@/features/gamification/components/achievements-grid";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard | Mentis",
  description: "Adaptive training dashboard and speed metrics overview.",
};

const analyticsService = new AnalyticsService();
const roadmapService = new RoadmapService();
const gamificationService = new GamificationService();

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const userId = user?.id || "guest";

  // Concurrently fetch profile and all dashboard services in parallel
  const [profile, analytics, roadmapSummary, gamification] = await Promise.all([
    getLearnerProfile(userId),
    analyticsService.getUserAnalytics(userId),
    roadmapService.getUserRoadmap(userId),
    gamificationService.getUserGamificationProfile(userId),
  ]);

  const userName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Learner";
  const targetMinutes = profile?.daily_goal_minutes || 20;

  const weakest = analytics.weaknesses[0];
  const strongest = analytics.strengths[0];

  const latestAttempt = analytics.history[0];

  const continueModuleData = latestAttempt
    ? {
        title: latestAttempt.moduleTitle,
        currentLesson: `Recent Practice (${latestAttempt.correctCount}/${latestAttempt.totalQuestions} Correct)`,
        progress: latestAttempt.accuracy,
        estimatedMinutes: 5,
        difficulty: latestAttempt.accuracy >= 80 ? "Advanced" : "Intermediate",
        lessonHref: "/learn",
      }
    : null;

  const goalData = {
    targetMinutes,
    completedMinutes: analytics.totalStudyMinutes,
    drillsCompleted: analytics.totalAttempts,
    targetDrills: 5,
  };

  const latestQuizData = latestAttempt
    ? {
        title: latestAttempt.moduleTitle,
        score: latestAttempt.accuracy,
        correctCount: latestAttempt.correctCount,
        totalQuestions: latestAttempt.totalQuestions,
        avgResponseTime: `${latestAttempt.avgTimeSec}s`,
        finishedAt: latestAttempt.date,
      }
    : null;

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-7 mentis-panel">
        <div className="min-w-0 space-y-2">
          <h1 className="mentis-heading">
            <L id="Selamat datang kembali, " en="Welcome back, " /> <LearnerTerm text={userName} />
          </h1>
          <p className="text-sm text-muted-foreground">
            <L id="Target " en="Targeting " /><LearnerTerm text={roadmapSummary.preferences.purpose} /> (<LearnerTerm text={roadmapSummary.preferences.timeline} />).
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/quiz" className={buttonVariants()}>
            <Brain aria-hidden="true" /> <L id=" Mulai latihan hitung" en=" Start Mental Drill" />
          </Link>
          <Link href="/kraepelin" className={buttonVariants({ variant: "outline" })}>
            <Activity aria-hidden="true" /> Tes Koran (Kraepelin)
          </Link>
        </div>
      </div>

      {/* Level Progression & Daily Streak Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <XPLevelCard levelInfo={gamification.levelInfo} />
        {gamification.streak && <StreakWidget streak={gamification.streak} />}
      </div>

      {/* Daily Mission & Spaced Repetition Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DailyMissionWidget mission={roadmapSummary.dailyMission} />
        <ReviewQueueWidget queue={roadmapSummary.reviewQueue} />
      </div>

      {/* Achievements Showcase */}
      <AchievementsGrid achievements={gamification.achievements} />

      {/* Weakest vs Strongest Insight Widgets */}
      {(weakest || strongest) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {weakest && (
            <Card className="border-amber-500/30 bg-amber-500/5 p-4 shadow-2xs">
              <CardContent className="p-0 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-warning flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <L id="Topik yang perlu dilatih" en="Weakest Topic Detected" />
                  </span>
                  <h4 className="text-sm font-bold text-foreground">{weakest.topic}</h4>
                  <p className="text-xs text-muted-foreground"><L id="Akurasi: " en="Accuracy: " /> {weakest.accuracy}% ({weakest.avgTimeSec}s)</p>
                </div>
                <Link href="/quiz">
                  <Button size="xs" variant="outline" className="font-semibold text-xs">
                    <L id="Latihan sekarang" en="Practice Now" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {strongest && (
            <Card className="border-emerald-500/30 bg-emerald-500/5 p-4 shadow-2xs">
              <CardContent className="p-0 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-success flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <L id="Keahlian terkuat" en="Strongest Skill" />
                  </span>
                  <h4 className="text-sm font-bold text-foreground">{strongest.topic}</h4>
                  <p className="text-xs text-muted-foreground"><L id="Akurasi: " en="Accuracy: " /> {strongest.accuracy}% ({strongest.avgTimeSec}s)</p>
                </div>
                <Link href="/quiz">
                  <Button size="xs" variant="secondary" className="font-semibold text-xs">
                    <L id="Latihan cepat" en="Blitz Drill" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Main Grid: Core Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ContinueLearningCard currentModule={continueModuleData} />
        <TodaysGoalCard goalData={goalData} />
        {gamification.streak ? <CurrentStreakCard streakData={gamification.streak} /> : <p role="status" className="text-sm text-muted-foreground"><L id="Runtutan latihan belum bisa dimuat." en="Could not load your streak." /></p>}
        <LatestQuizCard quizData={latestQuizData} />
        <OverallProgressCard accuracy={analytics.overallAccuracy} totalQuestions={analytics.totalQuestionsAnswered} />
      </div>
    </div>
  );
}
