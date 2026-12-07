import { Suspense, type ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { getCurrentUser } from "@/lib/supabase/server";
import { getLearnerProfile } from "@/features/gamification/repositories/gamification-repository";
import { getUserStreak } from "@/features/gamification/repositories/streak-repository";

async function LearnerHeader() {
  const user = await getCurrentUser();
  if (!user) return <Header streakDays={0} />;

  const [profile, streak] = await Promise.all([getLearnerProfile(user.id), getUserStreak(user.id)]);
  return (
    <Header
      userName={profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Learner"}
      userEmail={user.email || ""}
      avatarUrl={profile?.avatar_url || user.user_metadata?.avatar_url || ""}
      streakDays={streak?.currentStreak ?? null}
    />
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Suspense fallback={<Header pending />}>
        <LearnerHeader />
      </Suspense>
      <main className="flex-1 container mx-auto px-3 sm:px-6 py-4 sm:py-6 lg:py-8 max-w-7xl">
        {children}
      </main>
      <footer className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        <div className="container mx-auto px-3 sm:px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} Mentis — Adaptive Brain Training Platform</span>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy</a>
            <a href="#" className="hover:underline">Terms</a>
            <a href="#" className="hover:underline">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
