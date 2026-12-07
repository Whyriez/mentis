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
    <div className="min-h-screen flex flex-col bg-background text-foreground pb-[calc(3.5rem+env(safe-area-inset-bottom))] xl:pb-0">
      <Suspense fallback={<Header pending />}>
        <LearnerHeader />
      </Suspense>
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-5 sm:py-7 lg:py-9 max-w-6xl">
        {children}
      </main>
      <footer className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Mentis</span>
      </footer>
    </div>
  );
}
