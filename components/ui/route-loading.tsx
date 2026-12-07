"use client";

import { useLanguage } from "@/components/providers/language-provider";
import { MentisLogo } from "./mentis-logo";

export function RouteLoading({ compact = false }: { compact?: boolean }) {
  const { language } = useLanguage();
  return (
    <div role="status" className={`mx-auto grid place-items-center px-4 ${compact ? "min-h-36" : "min-h-[50svh]"}`}>
      <div className="flex w-52 flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center">
        <MentisLogo size={32} aria-hidden="true" />
        <span className="text-sm font-medium text-muted-foreground">
          {language === "id" ? "Sedang memuat…" : "Loading…"}
        </span>
        <span className="mentis-loading-track" aria-hidden="true"><span /></span>
      </div>
    </div>
  );
}
