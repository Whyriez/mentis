"use client";

import { ErrorState } from "@/components/ui/ui-states";
import { useLanguage } from "@/components/providers/language-provider";

export default function ArithmeticError({ reset }: { reset: () => void }) {
  const { language } = useLanguage();
  const id = language === "id";

  return (
    <div role="alert">
      <ErrorState
        title={id ? "Latihan belum bisa dibuka" : "Practice could not be opened"}
        description={id ? "Coba muat ulang halaman latihan." : "Try loading the practice page again."}
        onRetry={reset}
      />
    </div>
  );
}
