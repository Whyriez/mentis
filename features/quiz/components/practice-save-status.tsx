"use client";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/language-provider";

export type SaveStatus = "idle" | "saving" | "failed" | "guest";

export function PracticeSaveStatus({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  const { language } = useLanguage();
  if (status === "idle") return null;
  const id = language === "id";
  const message = status === "saving"
    ? (id ? "Menyimpan hasil latihan…" : "Saving your practice result…")
    : status === "guest"
      ? (id ? "Masuk agar latihan berikutnya tercatat dalam streak." : "Sign in to count future practice toward your streak.")
      : (id ? "Hasil gagal disimpan. Streak belum diperbarui." : "Could not save the result. Your streak has not updated.");
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <p role={status === "failed" ? "alert" : "status"}>{message}</p>
      {status === "failed" && <Button type="button" variant="outline" size="sm" onClick={onRetry}>{id ? "Coba simpan lagi" : "Retry saving"}</Button>}
    </div>
  );
}
