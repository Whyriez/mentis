"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Calculator,
  HelpCircle,
  BarChart3,
  Map,
  Flame,
  Activity,
} from "lucide-react";
import { MentisLogo } from "@/components/ui/mentis-logo";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { LanguageToggle } from "./language-toggle";
import { UserNav } from "./user-nav";
import { useLanguage } from "@/components/providers/language-provider";

export interface HeaderProps {
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
  streakDays?: number | null;
  pending?: boolean;
}

export function Header({
  userName = "",
  userEmail = "",
  avatarUrl = "",
  streakDays = null,
  pending = false,
}: HeaderProps) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { label: t.nav.dashboard, href: "/dashboard", icon: LayoutDashboard },
    { label: t.nav.learn, href: "/learn", icon: BookOpen },
    { label: t.nav.arithmetic, href: "/arithmetic", icon: Calculator },
    { label: t.nav.kraepelin, href: "/kraepelin", icon: Activity },
    { label: t.nav.quiz, href: "/quiz", icon: HelpCircle },
    { label: t.nav.analytics, href: "/analytics", icon: BarChart3 },
    { label: t.nav.roadmap, href: "/roadmap", icon: Map },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="transition-transform group-hover:scale-105">
              <MentisLogo size={36} className="rounded-lg" />
            </div>
            <span className="font-display text-2xl tracking-tight text-foreground max-[374px]:sr-only">
              Mentis
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap px-2 py-2 text-xs font-semibold rounded-lg transition-colors 2xl:px-3",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Action Items */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Streak Counter */}
          <div className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full border border-warning/25 bg-warning/10 text-warning text-xs font-semibold shrink-0">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>{streakDays ?? "?"} <span className="hidden sm:inline">{t.nav.dayStreak}</span></span>
          </div>

          <LanguageToggle size="sm" />
          <ThemeToggle />
          {pending ? <div aria-hidden="true" className="size-8 animate-pulse rounded-full bg-muted" /> : <UserNav
            userName={userName}
            userEmail={userEmail}
            avatarUrl={avatarUrl}
          />}
        </div>
      </div>

      {/* Mobile Navigation bar at bottom of header */}
      <div className="xl:hidden flex items-center justify-between overflow-x-auto no-scrollbar border-t border-border/60 bg-card px-2 py-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[10px] font-medium rounded-md transition-colors shrink-0 touch-tap",
                isActive ? "text-primary font-bold bg-accent" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
