"use client";

import Link from "next/link";
import { useRef } from "react";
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
  Ellipsis,
  Settings,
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
  const { t, language } = useLanguage();
  const moreMenu = useRef<HTMLDetailsElement>(null);
  const id = language === "id";

  const navItems = [
    { label: t.nav.dashboard, href: "/dashboard", icon: LayoutDashboard },
    { label: t.nav.learn, href: "/learn", icon: BookOpen },
    { label: t.nav.arithmetic, href: "/arithmetic", icon: Calculator },
    { label: t.nav.kraepelin, href: "/kraepelin", icon: Activity },
    { label: t.nav.quiz, href: "/quiz", icon: HelpCircle },
    { label: t.nav.analytics, href: "/analytics", icon: BarChart3 },
    { label: t.nav.roadmap, href: "/roadmap", icon: Map },
  ];

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const primaryItems = [navItems[0], navItems[1], navItems[2], navItems[5]];
  const moreItems = [navItems[3], navItems[4], navItems[6], { label: t.nav.accountSettings, href: "/settings", icon: Settings }];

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

      <nav aria-label={id ? "Menu utama" : "Main navigation"} className="fixed inset-x-0 bottom-0 grid grid-cols-5 border-t border-border bg-card px-2 pt-1 pb-[max(.25rem,env(safe-area-inset-bottom))] xl:hidden">
        {primaryItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => { if (moreMenu.current) moreMenu.current.open = false; }}
            aria-current={isCurrent(href) ? "page" : undefined}
            className={cn(
              "flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-[11px] leading-tight",
              isCurrent(href) ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span>{href === "/arithmetic" && !id ? "Math" : label}</span>
          </Link>
        ))}
        <details
          ref={moreMenu}
          className="group min-w-0"
          onKeyDown={(event) => {
            if (event.key === "Escape" && moreMenu.current?.open) {
              moreMenu.current.open = false;
              moreMenu.current.querySelector("summary")?.focus();
            }
          }}
        >
          <summary className={cn(
            "relative z-20 flex min-h-12 cursor-pointer list-none flex-col items-center justify-center gap-1 rounded-lg text-[11px] leading-tight [&::-webkit-details-marker]:hidden",
            moreItems.some(({ href }) => isCurrent(href)) ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground",
          )}>
            <Ellipsis className="size-4" aria-hidden="true" />
            {id ? "Lainnya" : "More"}
          </summary>
          <button type="button" aria-label={id ? "Tutup menu" : "Close menu"} className="fixed inset-x-0 top-0 bottom-14 z-10 bg-board/30" onClick={() => { if (moreMenu.current) moreMenu.current.open = false; }} />
          <div className="absolute inset-x-2 bottom-full z-20 mb-2 grid grid-cols-2 gap-1 rounded-xl border bg-card p-2 shadow-lg">
            {moreItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => { if (moreMenu.current) moreMenu.current.open = false; }}
                aria-current={isCurrent(href) ? "page" : undefined}
                className={cn("flex min-h-11 items-center gap-2 rounded-lg px-2 text-xs font-medium hover:bg-muted", isCurrent(href) && "bg-accent text-accent-foreground")}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" /> {label}
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </header>
  );
}
