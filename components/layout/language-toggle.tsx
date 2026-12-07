"use client";

import React from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/language-provider";

interface LanguageToggleProps {
  className?: string;
  variant?: "outline" | "ghost" | "default";
  size?: "default" | "sm" | "xs";
}

export function LanguageToggle({
  className = "",
  variant = "outline",
  size = "sm",
}: LanguageToggleProps) {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={toggleLanguage}
      className={`gap-1.5 text-xs font-semibold ${className}`}
      title={t.common.switchLang}
      aria-label={t.common.switchLang}
    >
      <Globe className="h-3.5 w-3.5 text-primary" />
      <span>{language.toUpperCase()}</span>
    </Button>
  );
}
