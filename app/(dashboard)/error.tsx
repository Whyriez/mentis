"use client";

import { ErrorState } from "@/components/ui/ui-states";
import { useLanguage } from "@/components/providers/language-provider";

export default function LearnerError({ reset }: { reset: () => void }) {
  const { language } = useLanguage();
  const id = language === "id";
  return (
    <div role="alert">
      <ErrorState
        title={id ? "Halaman belum bisa dibuka" : "This page could not be opened"}
        description={id ? "Muat ulang halaman untuk mencoba lagi." : "Reload the page to try again."}
        onRetry={reset}
      />
    </div>
  );
}
