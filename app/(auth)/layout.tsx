
import { Localized as L } from "@/components/ui/localized";
import type { ReactNode } from "react";
import Link from "next/link";
import { MentisLogo } from "@/components/ui/mentis-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl">
            <MentisLogo size={34} aria-hidden="true" /> Mentis
          </Link>
          <div className="flex items-center gap-2"><LanguageToggle size="xs" /><ThemeToggle /></div>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_1fr] lg:py-12">
        <aside className="mentis-board hidden space-y-4 p-8 lg:block">
          <p className="font-display text-4xl leading-tight"><L id="Jadikan latihan sebagai kebiasaan." en="Make practice a habit." /></p>
          <p className="max-w-xs text-sm leading-relaxed text-board-muted"><L id="Akunmu menyimpan runtutan, riwayat latihan, dan target belajar di satu tempat." en="Your account keeps your study streak, practice history, and learning goals in one place." /></p>
        </aside>
        <div className="mx-auto w-full min-w-0 max-w-md">{children}</div>
      </main>
    </div>
  );
}
