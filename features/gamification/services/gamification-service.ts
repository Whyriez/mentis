import { getLearnerProfile } from "../repositories/gamification-repository";
import { getUserStreak } from "../repositories/streak-repository";
import { AnalyticsRepository } from "@/features/analytics/repositories/analytics-repository";
import {
  UserGamificationProfile,
  LevelInfo,
  Achievement,
  WeeklyChallenge,
} from "../types";

export interface XPAwardConfig {
  LESSON_COMPLETE: number;
  QUIZ_COMPLETE: number;
  HIGH_ACCURACY_BONUS: number;
  DAILY_MISSION_COMPLETE: number;
  DAILY_STREAK_BONUS: number;
}

export const XP_CONFIG: XPAwardConfig = {
  LESSON_COMPLETE: 20,
  QUIZ_COMPLETE: 50,
  HIGH_ACCURACY_BONUS: 25,
  DAILY_MISSION_COMPLETE: 100,
  DAILY_STREAK_BONUS: 10,
};

export class GamificationService {
  private analyticsRepository: AnalyticsRepository;

  constructor() {
    this.analyticsRepository = new AnalyticsRepository();
  }

  /**
   * Get complete gamification profile for user
   */
  async getUserGamificationProfile(userId: string = "guest"): Promise<UserGamificationProfile> {
    const [rawData, attempts, progress, streak] = await Promise.all([
      getLearnerProfile(userId),
      this.analyticsRepository.getUserAttempts(userId),
      this.analyticsRepository.getUserProgress(userId),
      getUserStreak(userId),
    ]);

    const completedLessonsCount = progress.filter((p) => p.completed).length;
    const totalAttempts = attempts.length;
    const totalQuestionsAnswered = attempts.reduce((acc, a) => acc + (a.total_questions || 0), 0);

    const totalXP = rawData?.total_xp ?? 0;

    const levelInfo = this.calculateLevel(totalXP);
    const achievements = this.getAchievements(
      totalXP,
      streak?.currentStreak ?? 0,
      completedLessonsCount,
      totalAttempts,
      totalQuestionsAnswered
    );
    const weeklyChallenge = this.getWeeklyChallenge(totalQuestionsAnswered);

    const recentUnlocks = achievements.filter((a) => a.isUnlocked).slice(0, 2);

    return {
      totalXP,
      levelInfo,
      streak,
      achievements,
      weeklyChallenge,
      recentUnlocks,
    };
  }

  /**
   * Calculate User Level Progression
   */
  calculateLevel(totalXP: number): LevelInfo {
    const levels = [
      { level: 1, title: "Novice Calculator", minXP: 0 },
      { level: 2, title: "Mental Apprentice", minXP: 250 },
      { level: 3, title: "Speed Mathematician", minXP: 600 },
      { level: 4, title: "Psychometric Specialist", minXP: 1000 },
      { level: 5, title: "Mental Math Master", minXP: 1500 },
    ];

    let currentLevel = levels[0];
    let nextLevel = levels[1];

    for (let i = 0; i < levels.length; i++) {
      if (totalXP >= levels[i].minXP) {
        currentLevel = levels[i];
        nextLevel = levels[i + 1] || levels[i];
      }
    }

    const isMaxLevel = currentLevel.level === nextLevel.level;
    const levelStartXP = currentLevel.minXP;
    const nextLevelXP = nextLevel.minXP;

    const xpEarnedInTier = totalXP - levelStartXP;
    const tierRange = nextLevelXP - levelStartXP;
    const progressPercent = isMaxLevel ? 100 : Math.min(100, Math.round((xpEarnedInTier / tierRange) * 100));
    const xpToNextLevel = isMaxLevel ? 0 : nextLevelXP - totalXP;

    return {
      level: currentLevel.level,
      title: currentLevel.title,
      currentXP: totalXP,
      levelStartXP,
      nextLevelXP,
      progressPercent,
      xpToNextLevel,
    };
  }

  /**
   * Get Achievements list with real completion progress
   */
  getAchievements(
    totalXP: number,
    streakDays: number,
    completedLessonsCount: number = 0,
    totalAttempts: number = 0,
    totalQuestionsAnswered: number = 0
  ): Achievement[] {
    return [
      {
        id: "ach-1",
        title: "First Mental Lesson",
        description: "Complete your first lesson module.",
        category: "lesson",
        iconName: "BookOpen",
        targetValue: 1,
        currentProgress: completedLessonsCount,
        isUnlocked: completedLessonsCount >= 1,
        unlockedAt: completedLessonsCount >= 1 ? "Unlocked" : undefined,
        rewardXP: 50,
      },
      {
        id: "ach-2",
        title: "Speed Blitz Starter",
        description: "Complete 5 timed quiz drills.",
        category: "quiz",
        iconName: "Zap",
        targetValue: 5,
        currentProgress: Math.min(5, totalAttempts),
        isUnlocked: totalAttempts >= 5,
        unlockedAt: totalAttempts >= 5 ? "Unlocked" : undefined,
        rewardXP: 100,
      },
      {
        id: "ach-3",
        title: "7-Day Consistent Learner",
        description: "Maintain a learning streak for 7 consecutive days.",
        category: "streak",
        iconName: "Flame",
        targetValue: 7,
        currentProgress: streakDays,
        isUnlocked: streakDays >= 7,
        unlockedAt: streakDays >= 7 ? "Unlocked" : undefined,
        rewardXP: 150,
      },
      {
        id: "ach-4",
        title: "100 Questions Answered",
        description: "Solve 100 mental math drill questions.",
        category: "mastery",
        iconName: "Target",
        targetValue: 100,
        currentProgress: Math.min(100, totalQuestionsAnswered),
        isUnlocked: totalQuestionsAnswered >= 100,
        unlockedAt: totalQuestionsAnswered >= 100 ? "Unlocked" : undefined,
        rewardXP: 200,
      },
    ];
  }

  /**
   * Get Active Weekly Challenge
   */
  getWeeklyChallenge(totalQuestionsAnswered: number = 0): WeeklyChallenge {
    return {
      id: "wc-1",
      title: "Mental Multiplication Mastery",
      description: "Achieve 90% accuracy across 30 multiplication drill questions this week.",
      targetValue: 30,
      currentValue: Math.min(30, totalQuestionsAnswered),
      rewardXP: 250,
      deadlineDaysLeft: 3,
      isCompleted: totalQuestionsAnswered >= 30,
    };
  }
}
