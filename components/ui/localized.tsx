"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { learnerTerms } from "@/lib/i18n/learner-terms";

export function Localized({ id, en }: { id: ReactNode; en: ReactNode }) {
  const { language } = useLanguage();
  return language === "id" ? id : en;
}

export function LearnerTerm({ text }: { text: string }) {
  const { language } = useLanguage();
  return language === "id" && Object.hasOwn(learnerTerms, text) ? learnerTerms[text] : text;
}
